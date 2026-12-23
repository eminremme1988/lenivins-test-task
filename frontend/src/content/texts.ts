/** Тексты страницы. Числа подставляются из данных и расчётов. */
import {
  assumptions,
  contractor,
  evening,
  funnels,
  launch,
  observation,
  paymentWindowDays,
  responseSpeed,
  workload,
  type SegmentId,
} from '@/data/report';
import {
  hotToWarmPaidRatio,
  launchDays,
  periodTotals,
  staffPlan,
  weeklyShiftMargin,
  type LoadStatus,
} from '@/lib/calculations';
import { NBSP, formatDuration, formatHours, formatNumber, formatPercent } from '@/lib/format';

const plan = staffPlan();
const totals = periodTotals();
const days = launchDays();
const median = formatDuration(responseSpeed.medianMinutes);
const reserve = formatPercent(assumptions.reservePercent);
const eveningShare = formatPercent(evening.sharePercent);
/** Сколько смен не хватает, если одновременно отсутствуют двое. */
const shortageWithTwoAbsent = -weeklyShiftMargin(plan.withReserve - 2);

export const header = {
  title: 'NovaSkill · отчёт об отделе продаж',
  period: `${observation.label}`,
};

export const decision = {
  title: 'Переходить к своей команде стоит, но поэтапно',
  lead: 'Своя команда берёт ежедневный поток, подрядчик остаётся на пики запусков.',
  button: 'Показать рекомендацию',
  perShift: 'менеджеров в смене',
  base: 'базовый штат при графике 5/2',
  sixShifts: `при ${workload.shiftsPerWeek}${NBSP}сменах в неделю — ${plan.baseSixShifts}`,
  withReserve: `штат с резервом ${reserve}`,
  median: 'медиана первого ответа сейчас',
};

export const modal = {
  title: 'Рекомендация',
  body: `Переходить поэтапно. Нанять ${plan.withReserve} менеджеров на ежедневный поток, по ${plan.perShift} в смене. Подрядчика оставить на дни запусков и как подстраховку.`,
  action: 'Смотреть план перехода',
  close: 'Закрыть',
};

export const dynamics = {
  title: 'За лето поток почти удвоился',
  lead: `С июня по август контактов стало больше на ${formatPercent(totals.warmGrowthPercent)}, горячих заявок — вдвое.`,
  switchLabel: 'Период',
  warm: 'Тёплые контакты в день',
  hot: 'Горячие заявки в день',
  perHot: 'Контактов на одну горячую заявку',
  evening: 'Контактов вечером в день',
  toPrevious: 'к предыдущему месяцу',
  eveningNote: `${eveningShare} от всех, с ${evening.from} до ${evening.to}`,
  perHotNote: 'чем меньше, тем больше доля горячих',
  launch: `В дни запуска приходит в среднем ${launch.averageContacts} контактов, в пик — ${launch.peakContacts}.`,
  launchNote: `Горячих заявок в пиковый день — до ${launch.peakHot}. Пиковая нагрузка обычно длится ${launch.durationDays}${NBSP}дня.`,
};

export const speed = {
  title: 'Клиенты приходят вечером, а ответа ждут часами',
  lead: `${eveningShare} контактов приходят за четыре вечерних часа. За 15${NBSP}минут ответ получают только ${formatPercent(responseSpeed.within15MinPercent)}.`,
  eveningLabel: `с ${evening.from} до ${evening.to}`,
  restLabel: 'в остальное время',
  stats: [
    { value: median, label: 'медиана первого касания' },
    { value: formatPercent(responseSpeed.within15MinPercent), label: `получают ответ за 15${NBSP}минут` },
    {
      value: formatPercent(responseSpeed.within3HoursPercent),
      label: `получают ответ за 3${NBSP}рабочих часа`,
    },
    {
      value: formatPercent(responseSpeed.autoOnlyPercent),
      label: 'входящих сообщений сначала получают ответ только от автоматики; человек подключается позже или не подключается',
    },
  ],
  note: `Скорость ответа — в среднем за ${observation.label.replace(` ${observation.year}`, '')}.`,
};

export const funnel = {
  title: `Горячие заявки оплачивают в ${formatNumber(Math.round(hotToWarmPaidRatio()))}${NBSP}раз чаще`,
  switchLabel: 'Сегмент воронки',
  stages: {
    total: { warm: funnels.warm.label, hot: funnels.hot.label },
    dialog: 'Начали диалог',
    order: 'Оформили заказ или внесли деньги',
    paid: `Полностью оплатили за ${paymentWindowDays}${NBSP}дней`,
  },
  conclusions: {
    warm: `Из ${funnels.warm.total} тёплых контактов полностью оплачивают ${funnels.warm.paid}. Больше всего людей теряется между диалогом и заказом.`,
    hot: `Из ${funnels.hot.total} горячих заявок полностью оплачивают ${funnels.hot.paid}. Их стоит обрабатывать первыми.`,
  } satisfies Record<SegmentId, string>,
};

export const staffing = {
  title: `На обычный день нужно ${plan.perShift} менеджеров в смене`,
  sliderLabel: 'Менеджеров в смене',
  contractorMark: `Сейчас у подрядчика в смене ${formatNumber(contractor.perShift, 1)}`,
  hoursPerPerson: 'часов работы на человека',
  utilization: `загрузка от ${workload.hoursPerManager}${NBSP}полезных часов`,
  balance: 'баланс часов команды в день',
  statusLabels: { deficit: 'Дефицит', balance: 'Баланс', reserve: 'Резерв' } satisfies Record<LoadStatus, string>,
  statusText(status: LoadStatus, hoursBalance: number): string {
    const hours = formatHours(Math.abs(hoursBalance));
    if (status === 'deficit') return `Команда не успевает: не хватает ${hours} работы в день.`;
    if (status === 'balance') return `Команда справляется с обычным днём. Свободно ${hours} в день.`;
    return `Есть запас: ${hours} в день сверх потребности.`;
  },
  difference: `Слайдер задаёт число людей в смене. ${plan.base} и ${plan.withReserve} — это штат: отдел работает без выходных, и смены распределяются между сотрудниками.`,
  chainTitle: 'Как получается штат',
  chain: [
    { value: formatHours(workload.requiredHours), label: 'полезной работы в день (поток августа)' },
    { value: String(plan.perShift), label: `в смене, по ${workload.hoursPerManager}${NBSP}ч на человека` },
    { value: String(plan.weeklyShifts), label: `смен в неделю, ${observation.daysPerWeek}${NBSP}дней` },
    { value: String(plan.base), label: 'человек в штате при графике 5/2' },
    { value: String(plan.withReserve), label: `с резервом ${reserve} на отпуска, болезни и пики` },
  ],
  footnote: `При ${workload.shiftsPerWeek}${NBSP}сменах в неделю — ${plan.baseSixShifts}.`,
  contractorTitle: `У подрядчика в смене ${formatNumber(contractor.perShift, 1)} человека, больше расчётных ${plan.perShift}. Похоже, дело не в числе людей.`,
  contractorStats: [
    { value: String(contractor.staff), label: 'менеджеров в штате' },
    { value: String(contractor.callsPerDay), label: 'попыток звонка на менеджера в день' },
    { value: String(contractor.messagesPerDay), label: 'сообщений на менеджера в день' },
    { value: `${contractor.phoneMinutes}${NBSP}мин`, label: 'телефон в день, включая гудки' },
    { value: formatHours(contractor.activeHours, 1), label: 'зафиксированной активности в день' },
  ],
};

export const recommendation = {
  title: 'Что делать: своя команда на каждый день, подрядчик на запуски',
  verdict: 'Переходить стоит, но поэтапно: не отказываться от подрядчика сразу.',
  reasonsTitle: 'Почему',
  reasons: [
    `Поток вырос на ${formatPercent(totals.warmGrowthPercent)} за лето.`,
    `Первый ответ занимает ${median}, хотя людей у подрядчика хватает. Своей команде проще задать вечерние смены и порядок обработки.`,
    `Обычный день закрывают ${plan.perShift} человек в смене, то есть штат из ${plan.withReserve} с резервом.`,
  ],
  stepsTitle: 'Три шага перехода',
  steps: [
    `Нанять ${plan.withReserve} менеджеров и поставить основную часть смен на вечер.`,
    'Запустить команду параллельно с подрядчиком и начать с горячих заявок.',
    `Передать ей ежедневный поток, когда первый ответ станет стабильно быстрее нынешних ${median}. Подрядчика оставить на запуски.`,
  ],
  rolesTitle: 'Кто за что отвечает',
  roles: [
    {
      name: 'Своя команда',
      text: `Ежедневный поток, ${plan.perShift} менеджеров в смене, горячие заявки — в первую очередь.`,
    },
    { name: 'Подрядчик', text: 'Дни запусков и подстраховка, когда своих сотрудников не хватает.' },
  ],
  risksTitle: 'Риски',
  risks: [
    `Резерв — один человек. Если одновременно отсутствуют двое, не хватит ${shortageWithTwoAbsent}${NBSP}смен в неделю. На такие недели тоже нужен подрядчик.`,
    `В средний день запуска нужно около ${days.average.perShift} человек в смене, в максимальный пик — около ${days.peak.perShift}. Объём помощи подрядчика надо согласовать заранее.`,
    'Стоимость вариантов не сравнивалась: таких данных нет.',
  ],
};

export const footer = `Данные условные. ${observation.label.replace(/^./, (c) => c.toUpperCase())} года. Расчёт штата — по потоку августа. Резерв ${reserve}, границы статусов и оценка дней запуска — допущения авторов отчёта.`;
