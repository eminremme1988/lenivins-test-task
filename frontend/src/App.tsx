import { footer, header } from '@/content/texts';
import { DecisionSection } from '@/sections/DecisionSection';
import { DynamicsSection } from '@/sections/DynamicsSection';
import { FunnelSection } from '@/sections/FunnelSection';
import { RecommendationSection } from '@/sections/RecommendationSection';
import { SpeedSection } from '@/sections/SpeedSection';
import { StaffingSection } from '@/sections/StaffingSection';

export function App() {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-x-6 px-5 py-4 text-sm md:px-8">
          <span className="font-bold">{header.title}</span>
          <span className="text-muted-foreground">{header.period}</span>
        </div>
      </header>
      <main>
        <DecisionSection />
        <DynamicsSection />
        <SpeedSection />
        <FunnelSection />
        <StaffingSection />
        <RecommendationSection />
      </main>
      <footer className="border-t">
        <p className="mx-auto w-full max-w-5xl px-5 py-8 text-sm text-muted-foreground md:px-8">{footer}</p>
      </footer>
    </>
  );
}
