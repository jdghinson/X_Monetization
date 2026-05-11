import { PRESETS } from '../lib/presets';

export type PresetChoice = 'quality' | 'ragebait' | 'slop' | 'custom';

interface PresetSelectProps {
  id: string;
  value: PresetChoice | null;
  onChange: (next: PresetChoice) => void;
}

export function PresetSelect({ id, value, onChange }: PresetSelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-ink/70"
      >
        Scenario
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value as PresetChoice)}
        className="rounded-md border border-ink/30 bg-cream px-3 py-2 text-sm text-ink outline-none transition-colors duration-150 ease-out focus:border-ink focus:ring-1 focus:ring-ink"
      >
        {value === null && (
          <option value="" disabled>
            Select scenario…
          </option>
        )}
        {PRESETS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
        <option value="custom">Custom</option>
      </select>
    </div>
  );
}
