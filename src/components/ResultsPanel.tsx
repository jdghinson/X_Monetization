import NumberFlow, { type Format } from '@number-flow/react';
import type { CalculationResult } from '../lib/types';
import { Tooltip } from './Tooltip';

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
  help: string;
  pick: (r: CalculationResult) => number;
}

const ROWS: RowDef[] = [
  {
    name: 'Base Revenue',
    kind: 'currency',
    help: 'Impressions × the regional CPM. The starting pool before any quality checks are applied.',
    pick: (r) => r.baseRevenue,
  },
  {
    name: 'Engagement Score (BES)',
    kind: 'int',
    help: 'Weighted engagement count. Bookmarks 5×, quotes 4×LDR, replies 3×LDR, retweets 2×, likes 1×.',
    pick: (r) => r.bes,
  },
  {
    name: 'Engagement Rate',
    kind: 'percent',
    help: 'BES divided by impressions. How engaged the audience was per view.',
    pick: (r) => r.engagementRate,
  },
  {
    name: 'Engagement Rate Multiplier (ERM)',
    kind: 'multiplier',
    help: 'Tier multiplier from the engagement rate: 0.1× up to 2× as the rate climbs.',
    pick: (r) => r.erm,
  },
  {
    name: 'Like Ratio',
    kind: 'percent',
    help: 'Likes ÷ (likes + dislikes). A read on audience sentiment.',
    pick: (r) => r.likeRatio,
  },
  {
    name: 'Sentiment Multiplier (LDR)',
    kind: 'multiplier',
    help: 'Tier multiplier from the like ratio: 0 up to 1×. Strong negative sentiment zeroes it out.',
    pick: (r) => r.ldr,
  },
  {
    name: 'Audience Quality Score (AQS)',
    kind: 'multiplier',
    help: 'Weighted by who saw it: verified 1.1×, real users 1×, low-activity 0.5×, bots 0.05×. Heavy bot share triggers a hive penalty (×0.1 or ×0.3).',
    pick: (r) => r.aqs,
  },
  {
    name: 'Flag Rate',
    kind: 'percent',
    help: 'Reports filed divided by total engagements.',
    pick: (r) => r.flagRate,
  },
  {
    name: 'Flag Penalty (FP)',
    kind: 'multiplier',
    help: '1 − √(flag rate) × 3, floored at 0.05 so coordinated reporting can\'t zero a creator out.',
    pick: (r) => r.fp,
  },
  {
    name: 'Quality Multiplier (QM)',
    kind: 'multiplier',
    help: 'LDR × AQS × FP. The combined quality penalty.',
    pick: (r) => r.qm,
  },
  {
    name: 'Content Category Multiplier (CCM)',
    kind: 'multiplier',
    help: 'Content classification multiplier: 5× original, 1× rage bait, 0× false information, 0× adult.',
    pick: (r) => r.ccm,
  },
];

const EARNINGS_HELP =
  'Base Revenue × ERM × QM × CCM. The final payout under the proposed system.';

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
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink/60">
        <span>Estimated Earnings</span>
        <Tooltip content={EARNINGS_HELP} label="Estimated Earnings explanation" />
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
            <dt className="flex items-center gap-1.5 text-ink/80">
              <span>{row.name}</span>
              <Tooltip content={row.help} label={`${row.name} explanation`} />
            </dt>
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
