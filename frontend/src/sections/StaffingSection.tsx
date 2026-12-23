import { ArrowDown, ArrowRight, CircleAlert, CircleCheck, CirclePlus, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Section } from '@/components/Section';
import { Slider } from '@/components/ui/slider';
import { staffing } from '@/content/texts';
import { assumptions } from '@/data/report';
import { shiftLoad, staffPlan, type LoadStatus } from '@/lib/calculations';
import { formatHours, formatNumber, formatPercent, formatSigned, NBSP } from '@/lib/format';
import { cn } from '@/lib/utils';

const statusStyles: Record<LoadStatus, { icon: LucideIcon; box: string; text: string }> = {
  deficit: { icon: CircleAlert, box: 'bg-deficit-soft', text: 'text-deficit' },
  balance: { icon: CircleCheck, box: 'bg-balance-soft', text: 'text-balance' },
  reserve: { icon: CirclePlus, box: 'bg-surplus-soft', text: 'text-surplus' },
};

export function StaffingSection() {
  const { min, max } = assumptions.slider;
  const [managers, setManagers] = useState(() => staffPlan().perShift);
  const load = shiftLoad(managers);
  const style = statusStyles[load.status];
  const StatusIcon = style.icon;
  const statusLabel = staffing.statusLabels[load.status];

  const metrics = [
    { id: 'hours', value: formatHours(load.hoursPerPerson, 1), label: staffing.hoursPerPerson },
    { id: 'utilization', value: formatPercent(load.utilizationPercent), label: staffing.utilization },
    { id: 'balance', value: `${formatSigned(load.hoursBalance)}${NBSP}ч`, label: staffing.balance },
  ];

  return (
    <Section id="staffing" title={staffing.title}>
      <div className="grid gap-6 rounded-2xl border p-5 md:p-8">
        <div className="grid gap-3">
          <div className="flex items-end justify-between gap-4">
            <span className="text-lg font-bold">{staffing.sliderLabel}</span>
            <output className="text-6xl leading-none font-extrabold text-primary">{managers}</output>
          </div>
          <Slider
            min={min}
            max={max}
            step={1}
            value={[managers]}
            onValueChange={([value]) => {
              if (value !== undefined) setManagers(value);
            }}
            thumbProps={{
              'aria-label': staffing.sliderLabel,
              'aria-valuetext': `${formatNumber(managers)} в смене, ${statusLabel.toLowerCase()}`,
            }}
          />
          <div className="flex justify-between gap-4 text-sm text-muted-foreground">
            <span>{min}</span>
            <span className="text-center font-medium text-foreground">{staffing.contractorMark}</span>
            <span>{max}</span>
          </div>
        </div>

        <div className={cn('flex gap-4 rounded-xl p-4 md:p-5', style.box)} aria-live="polite" aria-atomic="true">
          <StatusIcon className={cn('mt-1 size-6 shrink-0', style.text)} aria-hidden />
          <div className="grid gap-1">
            <p className={cn('text-2xl font-extrabold', style.text)} data-testid="load-status">
              {statusLabel}
            </p>
            <p className="min-h-12 text-base">{staffing.statusText(load.status, load.hoursBalance)}</p>
          </div>
        </div>

        <dl className="grid gap-4 sm:grid-cols-3">
          {metrics.map((metric) => (
            <div key={metric.id} className="flex flex-col-reverse justify-end gap-1" data-testid={`load-${metric.id}`}>
              <dt className="text-sm text-muted-foreground">{metric.label}</dt>
              <dd className="text-4xl font-extrabold tracking-tight">{metric.value}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t pt-4 text-sm text-muted-foreground">{staffing.difference}</p>
      </div>

      <div className="grid gap-4">
        <h3 className="text-xl font-bold md:text-2xl">{staffing.chainTitle}</h3>
        <ol className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
          {staffing.chain.map((step, index) => (
            <li key={step.label} className="flex flex-col items-center gap-2 lg:flex-1 lg:flex-row">
              {index > 0 && (
                <>
                  <ArrowDown className="size-4 shrink-0 text-muted-foreground lg:hidden" aria-hidden />
                  <ArrowRight className="hidden size-4 shrink-0 text-muted-foreground lg:block" aria-hidden />
                </>
              )}
              <div className="w-full self-stretch rounded-xl bg-surface p-4 text-center">
                <p className="text-3xl font-extrabold">{step.value}</p>
                <p className="text-sm text-muted-foreground">{step.label}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground">{staffing.footnote}</p>
      </div>

      <div className="grid gap-5 rounded-2xl bg-surface p-5 md:p-8">
        <p className="max-w-3xl text-lg font-bold md:text-xl">{staffing.contractorTitle}</p>
        <dl className="grid grid-cols-2 gap-5 md:grid-cols-5">
          {staffing.contractorStats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="text-2xl font-extrabold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
