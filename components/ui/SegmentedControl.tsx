type SegmentedControlProps<T extends string> = {
  values: readonly T[];
  value: T;
  set: (value: T) => void;
  label?: string;
  className?: string;
};

export function SegmentedControl<T extends string>({
  values, value, set, label, className = 'segments',
}: SegmentedControlProps<T>) {
  return (
    <div className={className} role="group" aria-label={label}>
      {values.map(option => (
        <button
          key={option}
          type="button"
          className={option === value ? 'active' : undefined}
          aria-pressed={option === value}
          onClick={() => set(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
