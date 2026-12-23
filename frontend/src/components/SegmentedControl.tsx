import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  return (
    <ToggleGroup
      type="single"
      spacing={1}
      value={value}
      // Повторное нажатие не должно снимать выбор.
      onValueChange={(next) => {
        const option = options.find((item) => item.value === next);
        if (option) onChange(option.value);
      }}
      aria-label={label}
      className="w-full rounded-xl bg-muted p-1 sm:w-fit"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="h-auto min-h-11 flex-1 shrink rounded-lg px-2 py-2 text-base font-semibold whitespace-normal text-foreground hover:bg-background hover:text-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground sm:flex-none sm:px-6"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
