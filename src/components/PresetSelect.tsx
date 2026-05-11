import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../lib/easings';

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
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = OPTIONS.find((o) => o.value === value) ?? null;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handlePick = (v: PresetChoice) => {
    onChange(v);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-ink/70"
      >
        Scenario
      </label>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 rounded-md border border-ink/30 bg-cream px-3 py-2 text-left text-sm text-ink shadow-[0_0_0_0_transparent] outline-none transition-[box-shadow,border-color] duration-150 ease-out hover:border-ink/50 focus-visible:border-ink focus-visible:shadow-[0_0_0_3px_rgba(45,13,1,0.10)] data-[open=true]:border-ink"
        data-open={open}
      >
        <span className={selected ? 'text-ink' : 'text-ink/50'}>
          {selected ? selected.label : 'Select scenario…'}
        </span>
        <span
          aria-hidden="true"
          className="font-mono text-xs leading-none text-ink/60"
        >
          ▾
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-labelledby={id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: 'top center' }}
            className="absolute left-0 right-0 top-full z-50 mt-1.5 flex flex-col gap-0.5 overflow-hidden rounded-md border border-ink/20 bg-cream p-1 shadow-lg"
          >
            {OPTIONS.map((o) => {
              const active = o.value === value;
              return (
                <li key={o.value} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => handlePick(o.value)}
                    className={
                      'group flex w-full flex-col items-start gap-0.5 rounded-sm px-3 py-2 text-left outline-none transition-colors duration-150 ease-out hover:bg-ink focus-visible:bg-ink ' +
                      (active ? 'bg-ink/10' : '')
                    }
                  >
                    <span className="text-sm font-medium text-ink group-hover:text-cream group-focus-visible:text-cream">
                      {o.label}
                    </span>
                    <span className="text-xs leading-snug text-ink/70 group-hover:text-cream/85 group-focus-visible:text-cream/85">
                      {o.description}
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
