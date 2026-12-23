import type { PropsWithChildren } from 'react';
import { cn } from '@/lib/utils';

interface SectionProps extends PropsWithChildren {
  id: string;
  title: string;
  lead?: string;
  tinted?: boolean;
}

/** Блок отчёта: заголовок-вывод и содержимое. */
export function Section({ id, title, lead, tinted, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('py-16 md:py-24', tinted && 'bg-surface')}>
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-10 px-5 md:px-8">
        <div className="grid max-w-3xl gap-4">
          <h2 id={`${id}-title`} tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none md:text-5xl">
            {title}
          </h2>
          {lead && <p className="text-lg text-muted-foreground md:text-xl">{lead}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
