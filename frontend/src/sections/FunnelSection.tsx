import { ArrowDown } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Section } from '@/components/Section';
import { SegmentedControl } from '@/components/SegmentedControl';
import { funnel } from '@/content/texts';
import { funnels, type SegmentId } from '@/data/report';
import { funnelConversion } from '@/lib/calculations';
import { formatPercent } from '@/lib/format';

const options = (['warm', 'hot'] as const).map((id) => ({ value: id, label: funnels[id].label }));

export function FunnelSection() {
  const [segment, setSegment] = useState<SegmentId>('warm');
  const data = funnels[segment];
  const conversion = funnelConversion(segment);

  const stages = [
    { id: 'total', label: funnel.stages.total[segment], value: data.total },
    { id: 'dialog', label: funnel.stages.dialog, value: data.dialog },
    { id: 'order', label: funnel.stages.order, value: data.order, next: conversion.dialogToOrderPercent },
    { id: 'paid', label: funnel.stages.paid, value: data.paid, next: conversion.orderToPaidPercent },
  ];

  return (
    <Section id="funnel" title={funnel.title} tinted>
      <div className="grid gap-6">
        <SegmentedControl label={funnel.switchLabel} value={segment} options={options} onChange={setSegment} />
        <p className="max-w-3xl text-lg font-semibold md:text-xl" aria-live="polite">
          {funnel.conclusions[segment]}
        </p>
        <ol className="grid gap-3 rounded-2xl border bg-background p-4 md:p-8">
          {stages.map((stage) => (
            <Fragment key={stage.id}>
              {stage.next !== undefined && (
                <li className="flex items-center gap-2 text-sm text-muted-foreground" data-testid={`conversion-${stage.id}`}>
                  <ArrowDown className="size-4" aria-hidden />
                  <span>
                    <strong className="font-bold text-foreground">{formatPercent(stage.next)}</strong> переходят дальше
                  </span>
                </li>
              )}
              <li className="grid gap-2" data-testid={`stage-${stage.id}`}>
                <div className="flex items-end justify-between gap-4">
                  <span className="font-semibold">{stage.label}</span>
                  <span className="text-3xl leading-none font-extrabold">{stage.value}</span>
                </div>
                <svg className="h-4 w-full overflow-hidden rounded-full" aria-hidden>
                  <rect width="100%" height="100%" className="fill-muted" />
                  <rect
                    width={`${stage.value}%`}
                    height="100%"
                    className="fill-primary transition-all duration-300"
                  />
                </svg>
              </li>
            </Fragment>
          ))}
        </ol>
      </div>
    </Section>
  );
}
