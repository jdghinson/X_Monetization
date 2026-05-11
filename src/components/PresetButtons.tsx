import { motion, useReducedMotion } from 'framer-motion';
import { PRESETS, type Preset } from '../lib/presets';
import type { TweetInput } from '../lib/types';
import { EASE_OUT } from '../lib/easings';

interface PresetButtonsProps {
  onApply: (values: TweetInput) => void;
}

export function PresetButtons({ onApply }: PresetButtonsProps) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map((p: Preset) => (
        <motion.button
          key={p.id}
          type="button"
          onClick={() => onApply(p.values)}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          className="rounded-full border border-ink/40 bg-cream px-3 py-1.5 text-xs font-medium text-ink transition-colors duration-150 ease-out hover:bg-ink hover:text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
        >
          {p.label}
        </motion.button>
      ))}
    </div>
  );
}
