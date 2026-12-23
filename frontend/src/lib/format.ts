export const NBSP = '\u00a0';
const MINUS = '\u2212';

/** Число в формате ru-RU с фиксированным числом знаков после запятой. */
export function formatNumber(value: number, fractionDigits = 0): string {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
    .format(value)
    .replace('-', MINUS);
}

/** Число со знаком: «+38», «−20», «0». */
export function formatSigned(value: number): string {
  return `${value > 0 ? '+' : ''}${formatNumber(value, Number.isInteger(value) ? 0 : 1)}`;
}

export function formatPercent(value: number): string {
  return `${formatNumber(value)}${NBSP}%`;
}

export function formatHours(value: number, fractionDigits = 0): string {
  return `${formatNumber(value, fractionDigits)}${NBSP}ч`;
}

export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  return `${hours}${NBSP}ч${NBSP}${totalMinutes % 60}${NBSP}мин`;
}
