import { Rocket } from 'lucide-react';
import { useState } from 'react';
import { Section } from '@/components/Section';
import { SegmentedControl } from '@/components/SegmentedControl';
import { dynamics } from '@/content/texts';
import { assumptions, periods, type PeriodId } from '@/data/report';
import { periodKpis } from '@/lib/calculations';
import { formatNumber, formatSigned, NBSP } from '@/lib/format';
import { PeriodChart } from '@/sections/PeriodChart';

const options = periods.map((period) => ({ value: period.id, label: period.label }));

function growthText(percent: number | null): string {
  if (percent === null) return '—';
  return `${formatSigned(percent)}${NBSP}%`;
}

export function DynamicsSection() {
  const [period, setPeriod] = useState<PeriodId>(assumptions.baselinePeriod);
  const kpis = periodKpis(period);

  const cards = [
    {
      id: 'warm',
      label: dynamics.warm,
      value: formatNumber(kpis.warm),
      note: `${growthText(kpis.warmGrowthPercent)} ${dynamics.toPrevious}`,
    },
    {
      id: 'hot',
      label: dynamics.hot,
      value: formatNumber(kpis.hot),
      note: `${growthText(kpis.hotGrowthPercent)} ${dynamics.toPrevious}`,
    },
    { id: 'per-hot', label: dynamics.perHot, value: formatNumber(kpis.contactsPerHot, 1), note: dynamics.perHotNote },
    { id: 'evening', label: dynamics.evening, value: `≈${NBSP}${kpis.eveningContacts}`, note: dynamics.eveningNote },
  ];

  return (
    <Section id="dynamics" title={dynamics.title} lead={dynamics.lead} tinted>
      <div className="grid gap-6">
        <SegmentedControl label={dynamics.switchLabel} value={period} options={options} onChange={setPeriod} />

        <dl className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4" aria-live="polite">
          {cards.map((card) => (
            <div key={card.id} data-testid={`kpi-${card.id}`} className="flex flex-col gap-1 rounded-2xl border bg-background p-4 md:p-5">
              <dt className="text-sm font-semibold">{card.label}</dt>
              <dd className="text-4xl font-extrabold tracking-tight md:text-5xl">{card.value}</dd>
              <dd className="text-sm text-muted-foreground">{card.note}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PeriodChart title={dynamics.warm} metric="warm" selected={period} />
          <PeriodChart title={dynamics.hot} metric="hot" selected={period} />
        </div>

        <div className="flex gap-4 rounded-2xl bg-accent p-5 md:p-6">
          <Rocket className="mt-1 size-6 shrink-0 text-primary" aria-hidden />
          <div className="grid gap-1">
            <p className="text-lg font-bold md:text-xl">{dynamics.launch}</p>
            <p className="text-muted-foreground">{dynamics.launchNote}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
