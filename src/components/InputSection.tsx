import { useId, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../lib/easings';

interface InputSectionProps {
  title: string;
  warning?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function InputSection({
  title,
  warning,
  open,
  onOpenChange,
  children,
}: InputSectionProps) {
  const reduce = useReducedMotion();
  const panelId = useId();

  return (
    <section className="flex flex-col border-t border-ink/15 pt-2 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-[44px] w-full items-center justify-between gap-3 -mx-2 px-2 text-left transition-colors duration-150 ease-out hover:text-ink"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/70">
          {title}
        </h3>
        <span
          aria-hidden="true"
          className="font-mono text-sm leading-none text-ink/60 tabular-nums"
        >
          {open ? '−' : '+'}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={reduce ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            style={{ overflow: 'hidden' }}
            className="-mx-1.5 px-1.5"
          >
            <div className="flex flex-col gap-3 pt-3">{children}</div>
            {warning && (
              <p className="pt-3 text-xs italic text-ink/80">{warning}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
