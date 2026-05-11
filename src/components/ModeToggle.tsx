import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../lib/easings';

export type Mode = 'single' | 'compare';

interface ModeToggleProps {
  mode: Mode;
  onChange: (m: Mode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  const reduce = useReducedMotion();
  const options: { value: Mode; label: string }[] = [
    { value: 'single', label: 'Single tweet' },
    { value: 'compare', label: 'Compare two tweets' },
  ];
  return (
    <div className="inline-flex rounded-full border border-ink/30 bg-cream p-1">
      {options.map((o) => {
        const active = o.value === mode;
        return (
          <motion.button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            className={
              'relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ease-out ' +
              (active ? 'text-cream' : 'text-ink/80 hover:text-ink')
            }
          >
            {active && (
              <motion.span
                layoutId="modeToggleBg"
                className="absolute inset-0 rounded-full bg-ink"
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: 0.2, ease: EASE_OUT }
                }
              />
            )}
            <span className="relative">{o.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
