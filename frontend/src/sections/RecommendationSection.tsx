import { Handshake, TriangleAlert, Users } from 'lucide-react';
import { Section } from '@/components/Section';
import { recommendation } from '@/content/texts';

const roleIcons = [Users, Handshake];

export function RecommendationSection() {
  return (
    <Section id="recommendation" title={recommendation.title} lead={recommendation.verdict} tinted>
      <div className="grid gap-4">
        <h3 className="text-xl font-bold md:text-2xl">{recommendation.reasonsTitle}</h3>
        <ul className="grid gap-4 md:grid-cols-3">
          {recommendation.reasons.map((reason) => (
            <li key={reason} className="border-t-4 border-primary pt-4 text-lg">
              {reason}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4">
        <h3 className="text-xl font-bold md:text-2xl">{recommendation.stepsTitle}</h3>
        <ol className="grid gap-3">
          {recommendation.steps.map((step, index) => (
            <li key={step} className="flex gap-4 rounded-2xl border bg-background p-4 md:p-5">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground"
                aria-hidden
              >
                {index + 1}
              </span>
              <p className="self-center text-lg">{step}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-4">
        <h3 className="text-xl font-bold md:text-2xl">{recommendation.rolesTitle}</h3>
        <dl className="grid gap-4 md:grid-cols-2">
          {recommendation.roles.map((role, index) => {
            const Icon = roleIcons[index] ?? Users;
            return (
              <div key={role.name} className="flex gap-4 rounded-2xl bg-accent p-5">
                <Icon className="mt-1 size-6 shrink-0 text-primary" aria-hidden />
                <div className="grid gap-1">
                  <dt className="text-lg font-bold">{role.name}</dt>
                  <dd>{role.text}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>

      <div className="grid gap-4">
        <h3 className="text-xl font-bold md:text-2xl">{recommendation.risksTitle}</h3>
        <ul className="grid gap-3">
          {recommendation.risks.map((risk) => (
            <li key={risk} className="flex gap-3">
              <TriangleAlert className="mt-1 size-5 shrink-0 text-muted-foreground" aria-hidden />
              <p className="max-w-3xl">{risk}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
