import NumberFlow, { type Format } from '@number-flow/react';
import type { CalculationResult } from '../lib/types';

interface ResultsPanelProps {
  result: CalculationResult | null;
  label?: string;
}

const PERCENT_FMT: Format = {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

const MULT_FMT: Format = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

const INT_FMT: Format = { maximumFractionDigits: 0 };

function currencyFormat(n: number): Format {
  return Math.abs(n) >= 100
    ? { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }
    : {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      };
}

type RowKind = 'currency' | 'percent' | 'multiplier' | 'int';

interface RowDef {
  name: string;
  kind: RowKind;
  pick: (r: CalculationResult) => number;
}

const ROWS: RowDef[] = [
  { name: 'Base Revenue', kind: 'currency', pick: (r) => r.baseRevenue },
  { name: 'Engagement Score (BES)', kind: 'int', pick: (r) => r.bes },
  { name: 'Engagement Rate', kind: 'percent', pick: (r) => r.engagementRate },
  { name: 'Engagement Rate Multiplier (ERM)', kind: 'multiplier', pick: (r) => r.erm },
  { name: 'Like Ratio', kind: 'percent', pick: (r) => r.likeRatio },
  { name: 'Sentiment Multiplier (LDR)', kind: 'multiplier', pick: (r) => r.ldr },
  { name: 'Audience Quality Score (AQS)', kind: 'multiplier', pick: (r) => r.aqs },
  { name: 'Flag Rate', kind: 'percent', pick: (r) => r.flagRate },
  { name: 'Flag Penalty (FP)', kind: 'multiplier', pick: (r) => r.fp },
  { name: 'Quality Multiplier (QM)', kind: 'multiplier', pick: (r) => r.qm },
  { name: 'Content Category Multiplier (CCM)', kind: 'multiplier', pick: (r) => r.ccm },
];

function FlowValue({ kind, value }: { kind: RowKind; value: number }) {
  switch (kind) {
    case 'currency':
      return <NumberFlow value={value} format={currencyFormat(value)} />;
    case 'percent':
      return <NumberFlow value={value} format={PERCENT_FMT} />;
    case 'multiplier':
      return <NumberFlow value={value} format={MULT_FMT} suffix="x" />;
    case 'int':
      return <NumberFlow value={value} format={INT_FMT} />;
  }
}

const Dash = () => <span className="text-ink/40">—</span>;

export function ResultsPanel({ result, label }: ResultsPanelProps) {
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
        {result ? (
          <NumberFlow
            value={result.earnings}
            format={currencyFormat(result.earnings)}
          />
        ) : (
          <Dash />
        )}
      </div>
      <dl className="flex flex-col gap-2 text-sm">
        {ROWS.map((row) => (
          <div
            key={row.name}
            className="flex flex-col justify-between gap-1 border-t border-ink/10 pt-2 sm:flex-row"
          >
            <dt className="text-ink/80">{row.name}</dt>
            <dd className="font-medium tabular-nums">
              {result ? (
                <FlowValue kind={row.kind} value={row.pick(result)} />
              ) : (
                <Dash />
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
