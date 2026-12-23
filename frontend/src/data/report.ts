/** Исходные данные задания. Единственное место, где они записаны. Все цифры вымышлены. */

export const periods = [
  { id: 'june', label: 'Июнь', warm: 92, hot: 9 },
  { id: 'july', label: 'Июль', warm: 127, hot: 14 },
  { id: 'august', label: 'Август', warm: 176, hot: 18 },
] as const;

export type PeriodId = (typeof periods)[number]['id'];

export const observation = { label: 'июнь–август 2026', year: 2026, daysPerWeek: 7 };

export const launch = { averageContacts: 420, peakContacts: 690, peakHot: 86, durationDays: 2 };

export const evening = { sharePercent: 64, from: '18:30', to: '22:30' };

export const contractor = {
  staff: 12,
  perShift: 9.2,
  callsPerDay: 96,
  messagesPerDay: 118,
  phoneMinutes: 128,
  activeHours: 6.2,
};

export const responseSpeed = {
  medianMinutes: 8 * 60 + 40,
  within15MinPercent: 6,
  within3HoursPercent: 34,
  autoOnlyPercent: 65,
};

export const funnels = {
  warm: { label: 'Тёплые контакты', total: 100, dialog: 64, order: 18, paid: 7 },
  hot: { label: 'Горячие заявки', total: 100, dialog: 82, order: 61, paid: 43 },
} as const;

export type SegmentId = keyof typeof funnels;

export const paymentWindowDays = 14;

/** Допущения задания. */
export const workload = {
  requiredHours: 48,
  hoursPerManager: 7,
  shiftsPerWeek: 6,
};

/** Решения и допущения авторов отчёта. */
export const assumptions = {
  scheduleShiftsPerWeek: 5,
  /** Целое число процентов: 10 * 1.1 в JavaScript даёт 11.000000000000002. */
  reservePercent: 10,
  /** Нижняя граница статуса «Баланс», процент загрузки. */
  balanceMinPercent: 85,
  slider: { min: 4, max: 14 },
  /** Период, по потоку которого посчитаны 48 часов. */
  baselinePeriod: 'august' satisfies PeriodId as PeriodId,
};
