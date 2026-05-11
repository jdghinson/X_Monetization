interface NumberInputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  helper?: string;
  id: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max,
  helper,
  id,
}: NumberInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const next = e.target.value === '' ? 0 : Number(e.target.value);
          onChange(Number.isFinite(next) ? next : 0);
        }}
        className="rounded-md border border-ink/30 bg-cream px-3 py-2 text-ink shadow-[0_0_0_0_transparent] outline-none transition-[box-shadow,border-color] duration-150 ease-out hover:border-ink/50 focus:border-ink focus:shadow-[0_0_0_3px_rgba(45,13,1,0.10)]"
      />
      {helper && <p className="text-xs text-ink/70">{helper}</p>}
    </div>
  );
}
