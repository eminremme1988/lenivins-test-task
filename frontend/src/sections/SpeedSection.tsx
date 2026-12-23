import { Section } from '@/components/Section';
import { speed } from '@/content/texts';
import { evening } from '@/data/report';
import { formatPercent } from '@/lib/format';

export function SpeedSection() {
  const share = evening.sharePercent;

  return (
    <Section id="speed" title={speed.title} lead={speed.lead}>
      <figure className="grid gap-3">
        <svg className="h-8 w-full overflow-hidden rounded-lg md:h-10" aria-hidden>
          <rect width="100%" height="100%" className="fill-muted" />
          <rect width={`${share}%`} height="100%" className="fill-primary" />
        </svg>
        <figcaption className="flex justify-between gap-4">
          <p>
            <span className="block text-3xl font-extrabold text-primary md:text-4xl">{formatPercent(share)}</span>
            {speed.eveningLabel}
          </p>
          <p className="text-right">
            <span className="block text-3xl font-extrabold text-muted-foreground md:text-4xl">
              {formatPercent(100 - share)}
            </span>
            {speed.restLabel}
          </p>
        </figcaption>
      </figure>

      <div className="grid gap-4">
        <dl className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {speed.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end gap-2 border-t pt-4">
              <dt className="text-base text-muted-foreground">{stat.label}</dt>
              <dd className="text-4xl font-extrabold tracking-tight">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted-foreground">{speed.note}</p>
      </div>
    </Section>
  );
}
