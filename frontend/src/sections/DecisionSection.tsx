import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { decision, modal } from '@/content/texts';
import { responseSpeed } from '@/data/report';
import { staffPlan } from '@/lib/calculations';
import { formatDuration } from '@/lib/format';

const RECOMMENDATION_ID = 'recommendation';

export function DecisionSection() {
  const [open, setOpen] = useState(false);
  const goToPlan = useRef(false);
  const plan = staffPlan();

  const figures = [
    { value: String(plan.perShift), label: decision.perShift },
    { value: String(plan.base), label: decision.base, note: decision.sixShifts },
    { value: String(plan.withReserve), label: decision.withReserve },
    { value: formatDuration(responseSpeed.medianMinutes), label: decision.median },
  ];

  return (
    <section id="decision" aria-labelledby="decision-title" className="py-10 md:py-16">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-10 px-5 md:px-8">
        <div className="grid justify-items-start gap-5">
          <h1
            id="decision-title"
            className="max-w-4xl text-4xl leading-tight font-extrabold tracking-tight md:text-6xl md:leading-[1.1]"
          >
            {decision.title}
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground md:text-xl">{decision.lead}</p>
          <Dialog
            open={open}
            onOpenChange={(next) => {
              goToPlan.current = false;
              setOpen(next);
            }}
          >
            <DialogTrigger asChild>
              <Button className="h-12 px-6 text-base font-semibold">{decision.button}</Button>
            </DialogTrigger>
            <DialogContent
              closeLabel={modal.close}
              className="gap-6 p-6 pt-14 sm:max-w-xl sm:p-8 sm:pt-14"
              onCloseAutoFocus={(event) => {
                if (!goToPlan.current) return;
                // Переход к плану: не возвращаем фокус на кнопку, иначе страница прокрутится обратно.
                event.preventDefault();
                goToPlan.current = false;
                document.getElementById(`${RECOMMENDATION_ID}-title`)?.focus({ preventScroll: true });
                document.getElementById(RECOMMENDATION_ID)?.scrollIntoView();
              }}
            >
              <DialogTitle className="text-3xl font-extrabold">{modal.title}</DialogTitle>
              <DialogDescription className="text-lg text-foreground">{modal.body}</DialogDescription>
              <Button
                className="h-auto min-h-12 justify-self-start px-6 py-3 text-base font-semibold whitespace-normal"
                onClick={() => {
                  goToPlan.current = true;
                  setOpen(false);
                }}
              >
                {modal.action}
                <ArrowRight aria-hidden />
              </Button>
            </DialogContent>
          </Dialog>
        </div>

        <dl className="grid grid-cols-2 gap-x-5 gap-y-8 border-t pt-8 lg:grid-cols-[1fr_1fr_1fr_1.6fr]">
          {figures.map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse justify-end gap-2">
              {figure.note && <dd className="text-sm text-muted-foreground">{figure.note}</dd>}
              <dt className="text-base font-medium">{figure.label}</dt>
              <dd className="text-3xl font-extrabold tracking-tight text-primary sm:text-5xl lg:text-6xl">
                {figure.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
