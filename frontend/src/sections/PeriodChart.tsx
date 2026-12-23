import { Bar, BarChart, LabelList, Rectangle, ResponsiveContainer, XAxis, YAxis, type BarShapeProps } from 'recharts';
import { periods, type PeriodId } from '@/data/report';

interface PeriodChartProps {
  title: string;
  metric: 'warm' | 'hot';
  selected: PeriodId;
}

/** Столбцы по месяцам. Значения подписаны над столбцами, наведение не требуется. */
export function PeriodChart({ title, metric, selected }: PeriodChartProps) {
  const data = periods.map((period) => ({
    id: period.id,
    label: period.label,
    value: period[metric],
  }));

  const renderBar = (props: BarShapeProps) => {
    const isSelected = data[props.index]?.id === selected;
    return (
      <Rectangle
        {...props}
        data-selected={isSelected}
        className={isSelected ? 'fill-primary' : 'fill-primary-soft'}
      />
    );
  };

  return (
    <figure className="grid min-w-0 gap-3 rounded-2xl border bg-background p-4 md:p-6">
      <figcaption className="text-base font-bold">{title}</figcaption>
      <div className="h-56" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 28, right: 4, bottom: 0, left: 4 }} accessibilityLayer={false}>
            <XAxis dataKey="label" tickLine={false} axisLine={false} className="text-sm font-medium" />
            <YAxis hide domain={[0, 'dataMax']} />
            <Bar dataKey="value" shape={renderBar} radius={[6, 6, 0, 0]} maxBarSize={72} isAnimationActive={false}>
              <LabelList dataKey="value" position="top" offset={8} fill="var(--foreground)" fontSize={16} fontWeight={700} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {data.map((item) => (
          <li key={item.id}>
            {item.label}: {item.value}
            {item.id === selected && ' (выбранный месяц)'}
          </li>
        ))}
      </ul>
    </figure>
  );
}
