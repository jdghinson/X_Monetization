import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../lib/easings';

export type TweetKey = 'A' | 'B';

interface MobileTabsProps {
  active: TweetKey;
  onChange: (k: TweetKey) => void;
}

export function MobileTabs({ active, onChange }: MobileTabsProps) {
  const reduce = useReducedMotion();
  const tabs: { key: TweetKey; label: string }[] = [
    { key: 'A', label: 'Tweet A' },
    { key: 'B', label: 'Tweet B' },
  ];
  return (
    <div className="flex border-b border-ink/20">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          className="relative flex-1 px-3 py-2 text-sm font-medium text-ink/70 transition-colors duration-150 ease-out hover:text-ink"
        >
          <span className={active === t.key ? 'text-ink' : ''}>{t.label}</span>
          {active === t.key && (
            <motion.span
              layoutId="mobileTabUnderline"
              className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-ink"
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 0.2, ease: EASE_OUT }
              }
            />
          )}
        </button>
      ))}
    </div>
  );
}
