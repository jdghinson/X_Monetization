import { forwardRef, type ReactNode } from 'react';
import * as Select from '@radix-ui/react-select';

export type PresetChoice = 'quality' | 'ragebait' | 'slop' | 'custom';

interface ScenarioOption {
  value: PresetChoice;
  label: string;
  description: string;
}

const OPTIONS: ScenarioOption[] = [
  {
    value: 'quality',
    label: 'Quality Original Thread',
    description:
      'Strong likes, healthy engagement, mostly real audience. The system rewards this near fully.',
  },
  {
    value: 'ragebait',
    label: 'Rage Bait Post',
    description:
      'Heavy dislikes and reply count, with flags. Rage-bait category collapses the payout.',
  },
  {
    value: 'slop',
    label: 'Algorithm Boosted Slop',
    description:
      'Huge reach but almost no real engagement. Low engagement rate crushes the multiplier.',
  },
  {
    value: 'custom',
    label: 'Custom',
    description: 'Start blank and tune every field yourself.',
  },
];

interface PresetSelectProps {
  id: string;
  value: PresetChoice | null;
  onChange: (next: PresetChoice) => void;
}

export function PresetSelect({ id, value, onChange }: PresetSelectProps) {
  const selected = OPTIONS.find((o) => o.value === value) ?? null;

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-ink/70"
      >
        Scenario
      </label>
      <Select.Root
        value={value ?? undefined}
        onValueChange={(v) => onChange(v as PresetChoice)}
      >
        <Select.Trigger
          id={id}
          className="flex w-full items-center justify-between gap-3 rounded-md border border-ink/30 bg-cream px-3 py-2 text-left text-sm text-ink outline-none transition-colors duration-150 ease-out hover:border-ink/60 focus:border-ink focus:ring-1 focus:ring-ink data-[state=open]:border-ink"
          aria-label="Scenario"
        >
          <Select.Value placeholder="Select scenario…">
            {selected ? selected.label : undefined}
          </Select.Value>
          <Select.Icon asChild>
            <span
              aria-hidden="true"
              className="font-mono text-xs leading-none text-ink/60"
            >
              ▾
            </span>
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={6}
            className="scenario-content z-50 max-h-[--radix-select-content-available-height] w-[--radix-select-trigger-width] overflow-hidden rounded-md border border-ink/20 bg-cream shadow-lg"
          >
            <Select.Viewport className="p-1">
              {OPTIONS.map((o) => (
                <ScenarioItem key={o.value} value={o.value}>
                  <div className="flex flex-col gap-0.5">
                    <Select.ItemText>
                      <span className="text-sm font-medium text-ink">
                        {o.label}
                      </span>
                    </Select.ItemText>
                    <span className="text-xs leading-snug text-ink/70">
                      {o.description}
                    </span>
                  </div>
                </ScenarioItem>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}

interface ScenarioItemProps {
  value: PresetChoice;
  children: ReactNode;
}

const ScenarioItem = forwardRef<HTMLDivElement, ScenarioItemProps>(
  function ScenarioItem({ value, children }, ref) {
    return (
      <Select.Item
        ref={ref}
        value={value}
        className="relative flex cursor-pointer select-none items-start gap-2 rounded-sm px-3 py-2 outline-none transition-colors duration-150 ease-out data-[highlighted]:bg-ink data-[highlighted]:text-cream data-[state=checked]:bg-ink/10 data-[highlighted]:[&_*]:text-cream"
      >
        {children}
      </Select.Item>
    );
  }
);
