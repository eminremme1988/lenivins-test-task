/**
 * Telegram-бот, который сохраняет присланные email на лист «Задача 2».
 *
 * Функции для запуска из редактора: setup, connectWebhook, checkWebhook, switchToPolling.
 * Функции с «_» в конце имени внутренние и в списке запуска не показываются.
 * Токен и секрет хранятся только в свойствах скрипта.
 */

const SHEET_NAME = 'Задача 2';
const SHEET_TITLE = 'Задача №2. Telegram-бот, который сохраняет email';
const CODE_URL = 'https://github.com/eminremme1988/lenivins-test-task/tree/main/bot';
const TIME_ZONE = 'Europe/Moscow';
const DATE_FORMAT = 'yyyy-MM-dd HH:mm:ss';
const HEADER_ROW = 5;
const FIRST_DATA_ROW = 6;
const LOCK_TIMEOUT_MS = 20000;
const PROCESSED_LIMIT = 100;
const REPLY_LINES_LIMIT = 10;
const MESSAGE_LIMIT = 4096;
const POLL_HANDLER = 'pollUpdates';

const TEXT_START = [
  'Привет! Пришлите мне email, и я сохраню его в Google Таблицу, на лист «Задача 2».',
  '',
  'Можно отправить несколько адресов в одном сообщении.',
  '',
  'Важно: таблица открыта всем, у кого есть ссылка. Не отправляйте адреса, которые нельзя показывать другим.',
].join('\n');
const TEXT_POLLING_DELAY = 'Ответ может прийти с задержкой до минуты.';
const TEXT_INVALID =
  'Это не похоже на email. Проверьте адрес и отправьте ещё раз. Пример: ivan@example.com';
const TEXT_ONLY_EMAIL =
  'Я сохраняю только email. Отправьте адрес текстом, например: ivan@example.com';
const TEXT_UNKNOWN_COMMAND =
  'Я не знаю такой команды. Просто отправьте email, например: ivan@example.com';
const TEXT_WRITE_ERROR =
  'Не получилось сохранить адрес. Попробуйте отправить его ещё раз через минуту.';

// ---------------------------------------------------------------------------
// Функции, запускаемые из редактора
// ---------------------------------------------------------------------------

/** Проверяет токен, готовит свойства и лист. Повторный запуск не трогает данные. */
function setup() {
  const bot = callTelegram_('getMe');
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('Скрипт не привязан к таблице. Откройте редактор из таблицы: «Расширения» → «Apps Script».');
  }

  const props = scriptProperties_();
  const previousBotId = props.getProperty('BOT_ID');
  if (previousBotId && previousBotId !== String(bot.id)) {
    // Номера обновлений у каждого бота свои: старые значения помешали бы новому.
    props.deleteProperty('POLL_OFFSET');
    props.deleteProperty('PROCESSED_UPDATES');
    props.deleteProperty('WEBHOOK_SET_AT');
    console.log('Бот сменился. Запустите connectWebhook (или switchToPolling), чтобы подключить нового.');
  }
  props.setProperty('BOT_ID', String(bot.id));
  props.setProperty('SPREADSHEET_ID', spreadsheet.getId());
  if (!props.getProperty('WEBHOOK_SECRET')) {
    props.setProperty('WEBHOOK_SECRET', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  }

  prepareSheet_(spreadsheet, 'https://t.me/' + bot.username);
  console.log('Готово. Бот: @' + bot.username + '. Лист «' + SHEET_NAME + '» подготовлен.');
}

/** Подключает вебхук и отключает опрос. */
function connectWebhook() {
  const props = scriptProperties_();
  const webAppUrl = (props.getProperty('WEB_APP_URL') || '').trim();
  if (!/^https:\/\/[^?#\s]+\/exec$/.test(webAppUrl)) {
    throw new Error('Свойство WEB_APP_URL должно быть адресом веб-приложения, который начинается с https:// и оканчивается на /exec.');
  }
  const secret = props.getProperty('WEBHOOK_SECRET');
  if (!secret || !props.getProperty('SPREADSHEET_ID')) {
    throw new Error('Сначала запустите setup.');
  }

  deletePollTriggers_();
  const setAt = Math.floor(Date.now() / 1000);
  callTelegram_('setWebhook', {
    url: webAppUrl + '?key=' + encodeURIComponent(secret),
    allowed_updates: ['message'],
  });
  props.setProperty('WEBHOOK_SET_AT', String(setAt));
  console.log('Вебхук подключён. Отправьте боту пару сообщений и через 2 минуты запустите checkWebhook.');
}

/** Печатает состояние вебхука без секретов. */
function checkWebhook() {
  const info = callTelegram_('getWebhookInfo');
  const setAt = Number(scriptProperties_().getProperty('WEBHOOK_SET_AT') || 0);
  const lines = [
    'Адрес задан: ' + (info.url ? 'да' : 'нет'),
    'pending_update_count: ' + info.pending_update_count,
  ];

  if (info.last_error_date) {
    let age = 'время подключения вебхука неизвестно';
    if (setAt) {
      age = info.last_error_date >= setAt
        ? 'НОВЕЕ подключения вебхука'
        : 'старше подключения вебхука, можно не учитывать';
    }
    lines.push('last_error_date (МСК): ' + formatMoscow_(new Date(info.last_error_date * 1000)) + ' (' + age + ')');
    lines.push('last_error_message: ' + sanitize_(info.last_error_message || ''));
  } else {
    lines.push('Ошибок доставки нет.');
  }
  console.log(lines.join('\n'));
}

/** Отключает вебхук и включает опрос раз в минуту. */
function switchToPolling() {
  if (!scriptProperties_().getProperty('SPREADSHEET_ID')) {
    throw new Error('Сначала запустите setup.');
  }
  callTelegram_('deleteWebhook', { drop_pending_updates: false });
  if (callTelegram_('getWebhookInfo').url) {
    throw new Error('Вебхук не отключился. Запустите switchToPolling ещё раз.');
  }
  deletePollTriggers_();
  ScriptApp.newTrigger(POLL_HANDLER).timeBased().everyMinutes(1).create();
  console.log('Опрос включён: бот проверяет сообщения раз в минуту.');
}

/** Обработчик триггера опроса. */
function pollUpdates() {
  const props = scriptProperties_();
  let updates;
  try {
    updates = callTelegram_('getUpdates', {
      offset: Number(props.getProperty('POLL_OFFSET') || 0),
      timeout: 0,
      limit: 100,
      allowed_updates: ['message'],
    });
  } catch (err) {
    logError_('Опрос не удался', err);
    return;
  }

  updates.forEach(function (update) {
    try {
      processUpdate_(update, true);
    } catch (err) {
      logError_('Не удалось обработать обновление', err);
    }
    props.setProperty('POLL_OFFSET', String(update.update_id + 1));
  });
}

// ---------------------------------------------------------------------------
// Веб-приложение
// ---------------------------------------------------------------------------

function doGet() {
  return ok_();
}

/** Приём вебхука. Всегда отвечает через HtmlService: ContentService даёт 302. */
function doPost(e) {
  try {
    const secret = scriptProperties_().getProperty('WEBHOOK_SECRET');
    if (!secret || !e || !e.parameter || e.parameter.key !== secret) {
      return ok_();
    }
    processUpdate_(JSON.parse(e.postData.contents), false);
  } catch (err) {
    // Текст ошибки разбора может содержать фрагмент сообщения, поэтому пишем только тип.
    if (err && err.name === 'SyntaxError') {
      console.error('Не удалось разобрать запрос.');
    } else {
      logError_('Ошибка обработки запроса', err);
    }
  }
  return ok_();
}

function ok_() {
  return HtmlService.createHtmlOutput('OK');
}

// ---------------------------------------------------------------------------
// Обработка обновления (общая для вебхука и опроса)
// ---------------------------------------------------------------------------

function processUpdate_(update, isPolling) {
  const message = update && update.message;
  if (!message || !message.chat || message.chat.type !== 'private') {
    return;
  }

  const reply = handleMessage_(update.update_id, message.text || message.caption || '', isPolling);
  if (reply === null) {
    return;
  }
  try {
    callTelegram_('sendMessage', {
      chat_id: message.chat.id,
      text: reply.slice(0, MESSAGE_LIMIT),
      link_preview_options: { is_disabled: true },
    });
  } catch (err) {
    logError_('Не удалось отправить ответ', err);
  }
}

/**
 * Под блокировкой проверяет повторную доставку и записывает адреса.
 * Возвращает текст ответа или null, если это обновление уже обработано.
 */
function handleMessage_(updateId, text, isPolling) {
  // Telegram-команда: «/имя» или «/имя@бот», дальше пробел или конец строки.
  const command = /^\/([A-Za-z0-9_]+)(?:@[A-Za-z0-9_]+)?(?=\s|$)/.exec(text);
  const parsed = command ? { emails: [], invalid: 0 } : parseEmails_(text);

  let fixedReply = null; // ответ, для которого не нужна запись
  if (command) {
    const name = command[1].toLowerCase();
    if (name === 'start' || name === 'help') {
      fixedReply = isPolling ? TEXT_START + '\n\n' + TEXT_POLLING_DELAY : TEXT_START;
    } else {
      fixedReply = TEXT_UNKNOWN_COMMAND;
    }
  } else if (parsed.emails.length === 0) {
    fixedReply = parsed.invalid > 0 ? TEXT_INVALID : TEXT_ONLY_EMAIL;
  }

  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    locked = lock.tryLock(LOCK_TIMEOUT_MS);
    if (!locked) {
      throw new Error('Не дождались блокировки.');
    }
    const processed = readProcessed_();
    if (processed.indexOf(updateId) !== -1) {
      return null;
    }
    const reply = fixedReply !== null
      ? fixedReply
      : formatSaveReply_(saveEmails_(parsed.emails), parsed.invalid);
    markProcessed_(processed, updateId);
    return reply;
  } catch (err) {
    logError_('Ошибка записи', err);
    return fixedReply !== null ? fixedReply : TEXT_WRITE_ERROR;
  } finally {
    if (locked) {
      lock.releaseLock();
    }
  }
}

function readProcessed_() {
  try {
    const list = JSON.parse(scriptProperties_().getProperty('PROCESSED_UPDATES') || '[]');
    return Array.isArray(list) ? list : [];
  } catch (err) {
    return [];
  }
}

function markProcessed_(processed, updateId) {
  // Сбой здесь не должен превращать успешную запись в ответ об ошибке.
  try {
    const list = processed.concat(updateId).slice(-PROCESSED_LIMIT);
    scriptProperties_().setProperty('PROCESSED_UPDATES', JSON.stringify(list));
  } catch (err) {
    logError_('Не удалось отметить обновление', err);
  }
}

// ---------------------------------------------------------------------------
// Распознавание email
// ---------------------------------------------------------------------------

/** Возвращает { emails: уникальные адреса в порядке появления, invalid: число неверных }. */
function parseEmails_(text) {
  const emails = [];
  const seen = new Set();
  let invalid = 0;

  String(text).split(/[\s,;:<>()\[\]"«»]+/).forEach(function (fragment) {
    const candidate = fragment
      .replace(/^['’‘*`]+/, '')
      .replace(/['’‘*`.!?]+$/, '');
    if (candidate.indexOf('@') === -1) {
      return;
    }
    if (!isEmail_(candidate)) {
      invalid += 1;
      return;
    }
    const key = candidate.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      emails.push(candidate);
    }
  });

  return { emails: emails, invalid: invalid };
}

function isEmail_(value) {
  if (Array.from(value).length > 254) {
    return false;
  }
  const parts = value.split('@');
  if (parts.length !== 2) {
    return false;
  }

  const local = parts[0];
  const atom = /^[\p{L}\p{M}\p{Nd}!#$%&'*+\/=?^_`{|}~-]+$/u;
  if (Array.from(local).length > 64 || !local.split('.').every(function (s) { return atom.test(s); })) {
    return false;
  }

  const labels = parts[1].split('.');
  const label = /^[\p{L}\p{M}\p{Nd}](?:[\p{L}\p{M}\p{Nd}-]*[\p{L}\p{M}\p{Nd}])?$/u;
  if (labels.length < 2 || !labels.every(function (s) { return label.test(s); })) {
    return false;
  }
  const zone = labels[labels.length - 1];
  return Array.from(zone).length >= 2 && /\p{L}/u.test(zone);
}

// ---------------------------------------------------------------------------
// Таблица
// ---------------------------------------------------------------------------

function prepareSheet_(spreadsheet, botUrl) {
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME, spreadsheet.getSheets().length);
    sheet.setColumnWidth(1, 200);
    sheet.setColumnWidth(2, 460);
    sheet.getRange(FIRST_DATA_ROW, 1, sheet.getMaxRows() - HEADER_ROW, 2).setNumberFormat('@');
  }

  // Меняются только строки 1–5: данные начинаются с шестой.
  sheet.getRange(1, 1, HEADER_ROW, 2).setValues([
    [SHEET_TITLE, ''],
    ['Бот', botUrl],
    ['Исходный код', CODE_URL],
    ['', ''],
    ['Дата и время (МСК)', 'Email'],
  ]);
  sheet.getRange(1, 1).setFontWeight('bold');
  sheet.getRange(HEADER_ROW, 1, 1, 2).setFontWeight('bold');
  sheet.setFrozenRows(HEADER_ROW);
  SpreadsheetApp.flush();
}

/**
 * Записывает новые адреса. Вызывать только под блокировкой.
 * Возвращает [{ email, row, isNew }] в порядке исходного списка.
 */
function saveEmails_(emails) {
  const id = scriptProperties_().getProperty('SPREADSHEET_ID');
  const sheet = id ? SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME) : null;
  if (!sheet) {
    throw new Error('Лист «' + SHEET_NAME + '» не найден. Запустите setup.');
  }

  const rowByEmail = new Map();
  let lastDataRow = HEADER_ROW;
  const lastRow = sheet.getLastRow();
  if (lastRow >= FIRST_DATA_ROW) {
    sheet.getRange(FIRST_DATA_ROW, 2, lastRow - HEADER_ROW, 1).getValues().forEach(function (cells, index) {
      const value = String(cells[0]).replace(/^'/, '').trim().toLowerCase();
      if (!value) {
        return;
      }
      lastDataRow = FIRST_DATA_ROW + index;
      if (!rowByEmail.has(value)) {
        rowByEmail.set(value, lastDataRow);
      }
    });
  }

  const now = formatMoscow_(new Date());
  const newRows = [];
  const results = emails.map(function (email) {
    const existing = rowByEmail.get(email.toLowerCase());
    if (existing) {
      return { email: email, row: existing, isNew: false };
    }
    // Апостроф не даёт таблице принять адрес за формулу и в ячейке не виден.
    newRows.push([now, /^[=+\-]/.test(email) ? "'" + email : email]);
    return { email: email, row: lastDataRow + newRows.length, isNew: true };
  });

  if (newRows.length > 0) {
    const missingRows = lastDataRow + newRows.length - sheet.getMaxRows();
    if (missingRows > 0) {
      sheet.insertRowsAfter(sheet.getMaxRows(), missingRows);
    }
    const range = sheet.getRange(lastDataRow + 1, 1, newRows.length, 2);
    range.setNumberFormat('@');
    range.setValues(newRows);
    SpreadsheetApp.flush();
  }
  return results;
}

// ---------------------------------------------------------------------------
// Ответы
// ---------------------------------------------------------------------------

function formatSaveReply_(results, invalidCount) {
  let reply;
  if (results.length === 1) {
    const item = results[0];
    reply = item.isNew
      ? 'Готово! ' + item.email + ' сохранён, строка ' + item.row + '.'
      : 'Адрес ' + item.email + ' уже есть в таблице, строка ' + item.row + '.';
  } else {
    const saved = results.filter(function (item) { return item.isNew; }).length;
    const lines = [
      'Сохранено: ' + saved + ', уже были в таблице: ' + (results.length - saved) + '.',
      '',
    ];
    results.slice(0, REPLY_LINES_LIMIT).forEach(function (item) {
      lines.push(item.email + (item.isNew ? ': сохранён, строка ' : ': уже есть, строка ') + item.row);
    });
    if (results.length > REPLY_LINES_LIMIT) {
      lines.push('и ещё ' + (results.length - REPLY_LINES_LIMIT));
    }
    reply = lines.join('\n');
  }
  if (invalidCount > 0) {
    reply += '\nНе удалось распознать адресов: ' + invalidCount + '.';
  }
  return reply;
}

// ---------------------------------------------------------------------------
// Служебное
// ---------------------------------------------------------------------------

function scriptProperties_() {
  return PropertiesService.getScriptProperties();
}

function deletePollTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === POLL_HANDLER) {
      ScriptApp.deleteTrigger(trigger);
    }
  });
}

/**
 * Единственное место обращения к Telegram. Адрес запроса содержит токен,
 * поэтому любой текст ошибки очищается до того, как покинет эту функцию.
 */
function callTelegram_(method, payload) {
  const token = (scriptProperties_().getProperty('BOT_TOKEN') || '').trim();
  if (!token) {
    throw new Error('Не задано свойство BOT_TOKEN: «Настройки проекта» → «Свойства скрипта».');
  }
  if (!/^\d+:[A-Za-z0-9_-]+$/.test(token)) {
    throw new Error('BOT_TOKEN имеет неверный формат. Скопируйте токен из BotFather целиком.');
  }

  let status;
  let body;
  try {
    const response = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload || {}),
      muteHttpExceptions: true,
    });
    status = response.getResponseCode();
    body = response.getContentText();
  } catch (err) {
    throw new Error('Telegram ' + method + ': сетевая ошибка: ' + sanitize_(err && err.message));
  }

  let data = null;
  try {
    data = JSON.parse(body);
  } catch (err) {
    // ниже сообщим только код ответа
  }
  if (!data || !data.ok) {
    const hint = status === 401 || status === 404 ? ' Проверьте BOT_TOKEN.' : '';
    throw new Error(
      'Telegram ' + method + ': ошибка ' + status + ' ' + sanitize_((data && data.description) || '') + '.' + hint);
  }
  return data.result;
}

/** Убирает из текста токен, секрет и адреса email. */
function sanitize_(text) {
  const props = scriptProperties_();
  let result = String(text === undefined || text === null ? '' : text);
  ['BOT_TOKEN', 'WEBHOOK_SECRET'].forEach(function (name) {
    const value = (props.getProperty(name) || '').trim();
    if (value) {
      result = result.split(value).join('***');
    }
  });
  return result
    .replace(/\d+:[A-Za-z0-9_-]{20,}/g, '***')
    .replace(/key=[^&\s"']+/g, 'key=***')
    .replace(/[^\s\/"'<>]+@[^\s\/"'<>]+/g, '<email>');
}

function logError_(context, err) {
  console.error(context + ': ' + sanitize_((err && err.message) || err));
}

function formatMoscow_(date) {
  return Utilities.formatDate(date, TIME_ZONE, DATE_FORMAT);
}
