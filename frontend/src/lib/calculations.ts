import {
  assumptions,
  contractor,
  evening,
  funnels,
  launch,
  periods,
  workload,
  type PeriodId,
  type SegmentId,
} from '../data/report.ts';

export type LoadStatus = 'deficit' | 'balance' | 'reserve';

export function managersPerShift(requiredHours: number): number {
  return Math.ceil(requiredHours / workload.hoursPerManager);
}

export function staffForSchedule(weeklyShifts: number, shiftsPerEmployee: number): number {
  return Math.ceil(weeklyShifts / shiftsPerEmployee);
}

export function staffWithReserve(baseStaff: number, reservePercent: number): number {
  // Сначала умножаем целые числа, чтобы не получить ошибку округления float.
  return Math.ceil((baseStaff * (100 + reservePercent)) / 100);
}

export function staffPlan() {
  const perShift = managersPerShift(workload.requiredHours);
  const weeklyShifts = perShift * 7;
  const base = staffForSchedule(weeklyShifts, assumptions.scheduleShiftsPerWeek);
  return {
    perShift,
    weeklyShifts,
    base,
    baseSixShifts: staffForSchedule(weeklyShifts, workload.shiftsPerWeek),
    withReserve: staffWithReserve(base, assumptions.reservePercent),
  };
}

/** Запас смен в неделю при заданном числе работающих (отрицательный — нехватка). */
export function weeklyShiftMargin(working: number): number {
  return working * assumptions.scheduleShiftsPerWeek - staffPlan().weeklyShifts;
}

export function shiftLoad(managers: number) {
  const { requiredHours, hoursPerManager } = workload;
  const hoursPerPerson = requiredHours / managers;
  let status: LoadStatus = 'balance';
  if (hoursPerPerson > hoursPerManager) status = 'deficit';
  else if (hoursPerPerson * 100 < hoursPerManager * assumptions.balanceMinPercent) status = 'reserve';

  return {
    hoursPerPerson,
    utilizationPercent: Math.round((hoursPerPerson / hoursPerManager) * 100),
    /** Свободные часы команды в день; отрицательное значение — нехватка. */
    hoursBalance: managers * hoursPerManager - requiredHours,
    status,
  };
}

export function growthPercent(from: number, to: number): number {
  return Math.round((to / from - 1) * 100);
}

export function periodKpis(id: PeriodId) {
  const index = periods.findIndex((period) => period.id === id);
  const current = periods[index];
  if (!current) throw new Error(`Неизвестный период: ${id}`);
  const previous = index > 0 ? periods[index - 1] : undefined;

  return {
    warm: current.warm,
    hot: current.hot,
    warmGrowthPercent: previous ? growthPercent(previous.warm, current.warm) : null,
    hotGrowthPercent: previous ? growthPercent(previous.hot, current.hot) : null,
    contactsPerHot: current.warm / current.hot,
    eveningContacts: Math.round((current.warm * evening.sharePercent) / 100),
  };
}

export function periodTotals() {
  const first = periods[0];
  const last = periods[periods.length - 1];
  return {
    firstWarm: first.warm,
    lastWarm: last.warm,
    warmGrowthPercent: growthPercent(first.warm, last.warm),
    hotRatio: last.hot / first.hot,
  };
}

export function funnelConversion(segment: SegmentId) {
  const { dialog, order, paid } = funnels[segment];
  return {
    dialogToOrderPercent: Math.round((order / dialog) * 100),
    orderToPaidPercent: Math.round((paid / order) * 100),
  };
}

export function hotToWarmPaidRatio(): number {
  return funnels.hot.paid / funnels.warm.paid;
}

export function contractorLoad() {
  return {
    ...shiftLoad(contractor.perShift),
    recordedHours: contractor.perShift * contractor.activeHours,
  };
}

/** Оценка дня запуска: трудозатраты растут пропорционально контактам. */
export function launchDay(contacts: number) {
  const baseline = periodKpis(assumptions.baselinePeriod).warm;
  const hours = (workload.requiredHours * contacts) / baseline;
  const perShift = managersPerShift(hours);
  return {
    contacts,
    ratio: contacts / baseline,
    hours: Math.round(hours),
    perShift,
    extra: perShift - staffPlan().perShift,
  };
}

export function launchDays() {
  return {
    average: launchDay(launch.averageContacts),
    peak: launchDay(launch.peakContacts),
  };
}
