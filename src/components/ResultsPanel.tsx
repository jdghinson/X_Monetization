import { AnimatePresence, motion } from 'framer-motion';
import type { CalculationResult } from '../lib/types';
import {
  formatCurrency,
  formatPercent,
  formatMultiplier,
  formatInt,
} from '../lib/formatters';
import { EASE_OUT } from '../lib/easings';

interface ResultsPanelProps {
  result: CalculationResult | null;
  label?: string;
}

interface Row {
  name: string;
  value: string;
}

function rows(r: CalculationResult): Row[] {
  return [
    { name: 'Base Revenue', value: formatCurrency(r.baseRevenue) },
    { name: 'Engagement Score (BES)', value: formatInt(r.bes) },
    { name: 'Engagement Rate', value: formatPercent(r.engagementRate) },
    { name: 'Engagement Rate Multiplier (ERM)', value: formatMultiplier(r.erm) },
    { name: 'Like Ratio', value: formatPercent(r.likeRatio) },
    { name: 'Sentiment Multiplier (LDR)', value: formatMultiplier(r.ldr) },
    { name: 'Audience Quality Score (AQS)', value: formatMultiplier(r.aqs) },
    { name: 'Flag Rate', value: formatPercent(r.flagRate) },
    { name: 'Flag Penalty (FP)', value: formatMultiplier(r.fp) },
    { name: 'Quality Multiplier (QM)', value: formatMultiplier(r.qm) },
    { name: 'Content Category Multiplier (CCM)', value: formatMultiplier(r.ccm) },
  ];
}

export function ResultsPanel({ result, label }: ResultsPanelProps) {
  if (!result) {
    return (
      <div className="rounded-lg border border-ink/15 p-6">
        {label && (
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/60">
            {label}
          </div>
        )}
        <p className="text-sm text-ink/70">
          Enter values or pick a preset to see the result.
        </p>
      </div>
    );
  }

  const earningsStr = formatCurrency(result.earnings);

  return (
    <div className="rounded-lg border border-ink/15 p-6">
      {label && (
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/60">
          {label}
        </div>
      )}
      <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink/60">
        Estimated Earnings
      </div>
      <div className="mb-6 text-5xl font-semibold tracking-tight tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={earningsStr}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="inline-block"
          >
            {earningsStr}
          </motion.span>
        </AnimatePresence>
      </div>
      <dl className="flex flex-col gap-2 text-sm">
        {rows(result).map((r) => (
          <div
            key={r.name}
            className="flex flex-col justify-between gap-1 border-t border-ink/10 pt-2 sm:flex-row"
          >
            <dt className="text-ink/80">{r.name}</dt>
            <dd className="font-medium tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
