# X Monetization Calculator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page React + TypeScript + Tailwind calculator that scores a tweet's earnings under a proposed quality-based X monetization system, with single-tweet and side-by-side compare modes.

**Architecture:** All math lives in pure, unit-tested functions in `src/lib/`. The UI is a thin tree of presentational components driven from one stateful `Calculator` parent. Framer Motion is used surgically — compare-mode slide-in, mobile tab cross-fade, and earnings number transitions only.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS, Framer Motion, Vitest (for math tests), pnpm.

---

## Design principles (emil-design-eng)

This plan applies the skill's rules. Personality target: **professional / editorial — crisp and fast**, not playful.

- **Custom easings, never default.** Define once in `index.css` and use everywhere:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for entrances, micro-interactions, earnings number swap.
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` reserved for any morphing.
- **Never `ease-in` on UI.** Sluggish at the moment users watch most.
- **Durations:** press feedback 120–160ms, tab/segmented swap 180–220ms, Tweet B slide-in 200ms, earnings number transition 200ms. All ≤ 300ms.
- **Press feedback:** `whileTap={{ scale: 0.97 }}` on every pressable button, not 0.95 / 0.98.
- **No scale(0) entries.** Tweet B slide uses `opacity:0 + translateX(24px)` → 0, never `scale(0)`.
- **Animate transform & opacity only.** Skip layout/paint; keep GPU.
- **Reduced motion:** wrap motion components with `useReducedMotion()` and short-circuit transforms (opacity-only or no animation).
- **Touch hover false-positives:** hover effects gated by `@media (hover: hover) and (pointer: fine)`. Implemented via a custom Tailwind variant or a CSS layer.
- **Layout animations:** the segmented `ModeToggle` and `MobileTabs` use `layoutId` for the moving indicator — single shared element, no per-color cross-fades.
- **No keyboard-shortcut animations**: there are no keyboard-shortcut paths in this calculator; not applicable.

---

## Spec Source

Spec: `/Users/jeffreyhinson/Downloads/calculator_spec.md`. Acceptance criteria from §"Acceptance criteria" of that spec drive Phase 6 verification.

---

## File Structure

```
/  (repo root: "/Users/jeffreyhinson/Local Sites/X_Monetization")
├─ package.json
├─ pnpm-lock.yaml
├─ vite.config.ts
├─ tsconfig.json
├─ tsconfig.node.json
├─ tailwind.config.ts
├─ postcss.config.js
├─ index.html
├─ vercel.json
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ index.css                    (Tailwind directives + body bg/text)
│  ├─ components/
│  │  ├─ Calculator.tsx            (top-level state: mode, tweetA, tweetB)
│  │  ├─ ModeToggle.tsx            (segmented control)
│  │  ├─ TweetPanel.tsx            (one tweet's full input column + presets)
│  │  ├─ InputSection.tsx          (titled section wrapper)
│  │  ├─ NumberInput.tsx           (number input + label + helper)
│  │  ├─ ResultsPanel.tsx          (earnings + 11-row breakdown)
│  │  ├─ PresetButtons.tsx         (three preset buttons for one tweet)
│  │  └─ MobileTabs.tsx            (Tweet A / Tweet B switcher, compare+mobile only)
│  └─ lib/
│     ├─ calculate.ts              (pure math, single entry: calculate(input))
│     ├─ types.ts                  (TweetInput, CalculationResult, Region, Category)
│     ├─ presets.ts                (three preset values + names)
│     └─ formatters.ts             (currency, percentage, multiplier)
└─ src/lib/__tests__/
   ├─ calculate.test.ts
   └─ formatters.test.ts
```

---

## Phases (high-level)

- **Phase 0 — Scaffold:** Vite/React/TS project, Tailwind, Framer Motion, Vitest, palette config.
- **Phase 1 — Math (TDD):** types, calculate, presets, formatters. Pure functions, fully tested. The three preset expected-earnings figures are the acceptance gate.
- **Phase 2 — Atomic UI:** NumberInput, InputSection, PresetButtons, ResultsPanel.
- **Phase 3 — Tweet column + chrome:** TweetPanel composing all inputs/sections/presets; ModeToggle; MobileTabs.
- **Phase 4 — Calculator state shell:** Calculator owns mode + tweetA + tweetB, wires up panels for single mode end-to-end.
- **Phase 5 — Compare mode + responsive:** Two-column desktop, mobile tabs, results side-by-side / stacked, audience-sum warning, empty state.
- **Phase 6 — Framer Motion polish + QA + deploy:** Tweet-B slide-in, tab cross-fade, earnings number transition, hover/tap on buttons, manual verification of all 15 acceptance criteria, Vercel config.

---

## Phase 0 — Project Scaffold

### Task 0.1: Initialize Vite + React + TS

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`

- [ ] **Step 1: Scaffold**

Run:
```bash
pnpm create vite@latest . --template react-ts
```
Accept overwrite of README only. Keep generated `App.tsx`/`index.css` as placeholders — we will replace them in later phases.

- [ ] **Step 2: Install deps**

Run:
```bash
pnpm install
pnpm add framer-motion
pnpm add -D tailwindcss@^3 postcss autoprefixer vitest @testing-library/react @testing-library/jest-dom jsdom @types/node
```

- [ ] **Step 3: Init Tailwind**

Run:
```bash
pnpm exec tailwindcss init -p
```
This produces `tailwind.config.js` and `postcss.config.js`. Rename `tailwind.config.js` → `tailwind.config.ts` and replace contents:

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFFBE5',
        ink: '#2D0D01',
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 4: Replace `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
}

html, body, #root { height: 100%; }
body {
  background-color: #FFFBE5;
  color: #2D0D01;
  font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* Gate hover effects to pointers that can actually hover. */
@media not (hover: hover) and (pointer: fine) {
  .hover-only { transition: none !important; }
}

/* Respect reduced-motion: keep opacity and color, drop transforms. */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
```

Also export an easings module so JS (Framer Motion) shares the same curves:

Create `src/lib/easings.ts`:
```ts
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
```

- [ ] **Step 5: Configure Vitest**

Modify `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [],
  },
});
```

Add to `package.json` scripts:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 6: Verify dev server boots**

Run: `pnpm dev` (in background or briefly) — expect Vite to start without errors on `http://localhost:5173`. Stop it.

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "chore: scaffold Vite + React + TS + Tailwind + Vitest"
```

---

## Phase 1 — Math layer (TDD)

The three preset expected earnings (≈ $24,410, $116, $5,601) are the acceptance gate for this phase. All component work after this assumes `calculate()` is correct.

### Task 1.1: Types

**Files:**
- Create: `src/lib/types.ts`

- [ ] **Step 1: Write the types**

```ts
export type Region =
  | 'North America'
  | 'Europe'
  | 'Asia'
  | 'Africa'
  | 'Latin America';

export type Category =
  | 'Original content'
  | 'Rage bait'
  | 'False information'
  | 'Adult content';

export interface TweetInput {
  impressions: number;
  region: Region;
  likes: number;
  dislikes: number;
  bookmarks: number;
  quotes: number;
  replies: number;
  retweets: number;
  flags: number;
  verifiedPct: number;
  activePct: number;
  lowActivityPct: number;
  botPct: number;
  category: Category;
}

export interface CalculationResult {
  baseRevenue: number;
  bes: number;
  engagementRate: number;
  erm: number;
  likeRatio: number;
  ldr: number;
  aqs: number;
  flagRate: number;
  fp: number;
  qm: number;
  ccm: number;
  earnings: number;
}

export const EMPTY_TWEET: TweetInput = {
  impressions: 0,
  region: 'North America',
  likes: 0,
  dislikes: 0,
  bookmarks: 0,
  quotes: 0,
  replies: 0,
  retweets: 0,
  flags: 0,
  verifiedPct: 0,
  activePct: 0,
  lowActivityPct: 0,
  botPct: 0,
  category: 'Original content',
};
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/types.ts
git commit -m "feat(lib): add TweetInput and CalculationResult types"
```

### Task 1.2: Presets

**Files:**
- Create: `src/lib/presets.ts`

- [ ] **Step 1: Write presets**

```ts
import type { TweetInput } from './types';

export interface Preset {
  id: 'quality' | 'ragebait' | 'slop';
  label: string;
  values: TweetInput;
}

export const PRESETS: Preset[] = [
  {
    id: 'quality',
    label: 'Quality Original Thread',
    values: {
      impressions: 500000,
      region: 'North America',
      likes: 10000,
      dislikes: 500,
      bookmarks: 2000,
      quotes: 800,
      replies: 1500,
      retweets: 3000,
      flags: 50,
      verifiedPct: 15,
      activePct: 80,
      lowActivityPct: 0,
      botPct: 5,
      category: 'Original content',
    },
  },
  {
    id: 'ragebait',
    label: 'Rage Bait Post',
    values: {
      impressions: 500000,
      region: 'North America',
      likes: 8000,
      dislikes: 12000,
      bookmarks: 200,
      quotes: 5000,
      replies: 15000,
      retweets: 2000,
      flags: 3000,
      verifiedPct: 15,
      activePct: 80,
      lowActivityPct: 0,
      botPct: 5,
      category: 'Rage bait',
    },
  },
  {
    id: 'slop',
    label: 'Algorithm Boosted Slop',
    values: {
      impressions: 2000000,
      region: 'North America',
      likes: 3000,
      dislikes: 300,
      bookmarks: 200,
      quotes: 100,
      replies: 150,
      retweets: 500,
      flags: 30,
      verifiedPct: 12,
      activePct: 80,
      lowActivityPct: 0,
      botPct: 8,
      category: 'Original content',
    },
  },
];
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/presets.ts
git commit -m "feat(lib): add three preset tweet inputs"
```

### Task 1.3: calculate() — failing tests first

**Files:**
- Create: `src/lib/__tests__/calculate.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, it, expect } from 'vitest';
import { calculate } from '../calculate';
import { PRESETS } from '../presets';
import { EMPTY_TWEET } from '../types';

const byId = (id: string) => PRESETS.find((p) => p.id === id)!.values;

describe('calculate', () => {
  it('returns zero earnings for an empty tweet', () => {
    const r = calculate(EMPTY_TWEET);
    expect(r.earnings).toBe(0);
  });

  it('quality preset earns about $24,410', () => {
    const r = calculate(byId('quality'));
    expect(r.earnings).toBeGreaterThan(24000);
    expect(r.earnings).toBeLessThan(24800);
  });

  it('ragebait preset earns about $116', () => {
    const r = calculate(byId('ragebait'));
    expect(r.earnings).toBeGreaterThan(100);
    expect(r.earnings).toBeLessThan(135);
  });

  it('slop preset earns about $5,601', () => {
    const r = calculate(byId('slop'));
    expect(r.earnings).toBeGreaterThan(5400);
    expect(r.earnings).toBeLessThan(5800);
  });

  it('treats impressions=0 with engagement>0 as zero earnings', () => {
    const r = calculate({
      ...EMPTY_TWEET,
      likes: 100,
      retweets: 10,
      category: 'Original content',
    });
    expect(Number.isFinite(r.earnings)).toBe(true);
    expect(r.earnings).toBe(0);
  });

  it('zero-likes-and-dislikes yields LDR=0', () => {
    const r = calculate({ ...EMPTY_TWEET, impressions: 1000 });
    expect(r.ldr).toBe(0);
  });

  it('flag floor: very high flag rate clamps FP to 0.05', () => {
    const r = calculate({
      ...EMPTY_TWEET,
      impressions: 1000,
      likes: 10,
      flags: 10000,
      category: 'Original content',
    });
    expect(r.fp).toBeCloseTo(0.05, 5);
  });

  it('hive penalty: botPct > 0.40 multiplies AQS by 0.1', () => {
    const baseline = calculate({
      ...EMPTY_TWEET,
      impressions: 1000,
      verifiedPct: 0,
      activePct: 50,
      lowActivityPct: 0,
      botPct: 50,
    });
    const heavy = calculate({
      ...EMPTY_TWEET,
      impressions: 1000,
      verifiedPct: 0,
      activePct: 0,
      lowActivityPct: 0,
      botPct: 100,
    });
    expect(baseline.aqs).toBeGreaterThan(0);
    expect(heavy.aqs).toBeLessThan(baseline.aqs);
  });

  it('false information category zeroes earnings', () => {
    const r = calculate({ ...byId('quality'), category: 'False information' });
    expect(r.earnings).toBe(0);
    expect(r.ccm).toBe(0);
  });

  it('regional CPM: Asia uses effective CPM of 4', () => {
    const r = calculate({
      ...EMPTY_TWEET,
      impressions: 1000,
      region: 'Asia',
    });
    expect(r.baseRevenue).toBeCloseTo(4, 5);
  });
});
```

- [ ] **Step 2: Run; expect FAIL**

Run: `pnpm test`
Expected: imports fail, `calculate` not defined.

### Task 1.4: Implement calculate()

**Files:**
- Create: `src/lib/calculate.ts`

- [ ] **Step 1: Implement**

```ts
import type {
  TweetInput,
  CalculationResult,
  Region,
  Category,
} from './types';

const CPM_BY_REGION: Record<Region, number> = {
  'North America': 8,
  Europe: 5,
  Asia: 4,
  Africa: 4,
  'Latin America': 4,
};

const CCM_BY_CATEGORY: Record<Category, number> = {
  'Original content': 5,
  'Rage bait': 1,
  'False information': 0,
  'Adult content': 0,
};

function safe(n: number): number {
  return Number.isFinite(n) ? n : 0;
}

function ldrFromLikeRatio(ratio: number): number {
  if (ratio >= 0.8) return 1.0;
  if (ratio >= 0.5) return 0.6;
  if (ratio >= 0.3) return 0.15;
  return 0;
}

function ermFromRate(rate: number): number {
  if (rate >= 0.10) return 2.0;
  if (rate >= 0.05) return 1.5;
  if (rate >= 0.02) return 1.0;
  if (rate >= 0.01) return 0.5;
  if (rate >= 0.005) return 0.25;
  return 0.1;
}

export function calculate(input: TweetInput): CalculationResult {
  const {
    impressions,
    region,
    likes,
    dislikes,
    bookmarks,
    quotes,
    replies,
    retweets,
    flags,
    verifiedPct,
    activePct,
    lowActivityPct,
    botPct,
    category,
  } = input;

  const cpm = CPM_BY_REGION[region];
  const baseRevenue = safe(impressions * (cpm / 1000));

  const likeRatio =
    likes + dislikes === 0 ? 0 : likes / (likes + dislikes);
  const ldr = ldrFromLikeRatio(likeRatio);

  const bes =
    bookmarks * 5 +
    quotes * 4 * ldr +
    replies * 3 * ldr +
    retweets * 2 +
    likes * 1;

  const engagementRate = impressions > 0 ? bes / impressions : 0;
  const erm = ermFromRate(engagementRate);

  const v = verifiedPct / 100;
  const a = activePct / 100;
  const l = lowActivityPct / 100;
  const b = botPct / 100;

  const baseAqs = v * 1.1 + a * 1.0 + l * 0.5 + b * 0.05;
  let aqs = baseAqs;
  if (b > 0.4) aqs = baseAqs * 0.1;
  else if (b > 0.2) aqs = baseAqs * 0.3;

  const totalEngagements =
    likes + dislikes + bookmarks + quotes + replies + retweets;
  const flagRate = totalEngagements === 0 ? 0 : flags / totalEngagements;
  const fp = Math.max(0.05, 1 - Math.sqrt(flagRate) * 3);

  const qm = ldr * aqs * fp;
  const ccm = CCM_BY_CATEGORY[category];

  const earnings = safe(baseRevenue * erm * qm * ccm);

  return {
    baseRevenue: safe(baseRevenue),
    bes: safe(bes),
    engagementRate: safe(engagementRate),
    erm,
    likeRatio: safe(likeRatio),
    ldr,
    aqs: safe(aqs),
    flagRate: safe(flagRate),
    fp,
    qm: safe(qm),
    ccm,
    earnings,
  };
}
```

- [ ] **Step 2: Run; expect PASS**

Run: `pnpm test`
Expected: all `calculate` tests pass. If a preset is outside its band, re-derive by hand against the spec — do NOT widen the band silently.

- [ ] **Step 3: Commit**

```bash
git add src/lib/calculate.ts src/lib/__tests__/calculate.test.ts
git commit -m "feat(lib): implement calculate() and verify against three presets"
```

### Task 1.5: Formatters (TDD)

**Files:**
- Create: `src/lib/__tests__/formatters.test.ts`, `src/lib/formatters.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, it, expect } from 'vitest';
import { formatCurrency, formatPercent, formatMultiplier, formatInt } from '../formatters';

describe('formatters', () => {
  it('currency >= 100 has no decimals and thousand separators', () => {
    expect(formatCurrency(24410)).toBe('$24,410');
    expect(formatCurrency(100)).toBe('$100');
  });

  it('currency < 100 shows 2 decimals', () => {
    expect(formatCurrency(87.456)).toBe('$87.46');
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('percent uses 1 decimal', () => {
    expect(formatPercent(0.0671)).toBe('6.7%');
    expect(formatPercent(0)).toBe('0.0%');
  });

  it('multiplier uses 2 decimals + x', () => {
    expect(formatMultiplier(1.5)).toBe('1.50x');
    expect(formatMultiplier(0.81)).toBe('0.81x');
  });

  it('integer uses thousand separators', () => {
    expect(formatInt(1234567)).toBe('1,234,567');
  });
});
```

- [ ] **Step 2: Run; expect FAIL**

Run: `pnpm test`

- [ ] **Step 3: Implement**

```ts
export function formatCurrency(n: number): string {
  if (!Number.isFinite(n)) return '$0';
  if (Math.abs(n) >= 100) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }
  return '$' + n.toFixed(2);
}

export function formatPercent(n: number): string {
  if (!Number.isFinite(n)) return '0.0%';
  return (n * 100).toFixed(1) + '%';
}

export function formatMultiplier(n: number): string {
  if (!Number.isFinite(n)) return '0.00x';
  return n.toFixed(2) + 'x';
}

export function formatInt(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return Math.round(n).toLocaleString('en-US');
}
```

- [ ] **Step 4: Run; expect PASS**

Run: `pnpm test`

- [ ] **Step 5: Commit**

```bash
git add src/lib/formatters.ts src/lib/__tests__/formatters.test.ts
git commit -m "feat(lib): currency, percent, multiplier formatters"
```

---

## Phase 2 — Atomic UI components

### Task 2.1: NumberInput

**Files:**
- Create: `src/components/NumberInput.tsx`

- [ ] **Step 1: Implement**

```tsx
interface NumberInputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  helper?: string;
  id: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max,
  helper,
  id,
}: NumberInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const next = e.target.value === '' ? 0 : Number(e.target.value);
          onChange(Number.isFinite(next) ? next : 0);
        }}
        className="rounded-md border border-ink/30 bg-cream px-3 py-2 text-ink outline-none transition focus:border-ink focus:ring-1 focus:ring-ink"
      />
      {helper && <p className="text-xs text-ink/70">{helper}</p>}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/NumberInput.tsx
git commit -m "feat(ui): NumberInput component"
```

### Task 2.2: InputSection

**Files:**
- Create: `src/components/InputSection.tsx`

- [ ] **Step 1: Implement**

```tsx
import type { ReactNode } from 'react';

interface InputSectionProps {
  title: string;
  warning?: string;
  children: ReactNode;
}

export function InputSection({ title, warning, children }: InputSectionProps) {
  return (
    <section className="flex flex-col gap-3 border-t border-ink/15 pt-4 first:border-t-0 first:pt-0">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/70">
        {title}
      </h3>
      <div className="flex flex-col gap-3">{children}</div>
      {warning && <p className="text-xs text-ink/80 italic">{warning}</p>}
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/InputSection.tsx
git commit -m "feat(ui): InputSection wrapper"
```

### Task 2.3: PresetButtons

**Files:**
- Create: `src/components/PresetButtons.tsx`

- [ ] **Step 1: Implement**

```tsx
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
```

Notes:
- No `whileHover` scale — emil-design-eng: hover scaling is decoration that fires on touch as a false positive. Color-only hover is fine.
- `whileTap` set to `scale(0.97)`, disabled when `prefers-reduced-motion`.
- `transition-colors` (not `transition-all`) keeps us off the "don't animate `all`" anti-pattern.

- [ ] **Step 2: Commit**

```bash
git add src/components/PresetButtons.tsx
git commit -m "feat(ui): PresetButtons with hover/tap feedback"
```

### Task 2.4: ResultsPanel

**Files:**
- Create: `src/components/ResultsPanel.tsx`

- [ ] **Step 1: Implement**

```tsx
import { AnimatePresence, motion } from 'framer-motion';
import type { CalculationResult } from '../lib/types';
import {
  formatCurrency,
  formatPercent,
  formatMultiplier,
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
    { name: 'Engagement Score (BES)', value: formatMultiplier(r.bes).replace('x', '') },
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
      <div className="mb-6 text-5xl font-semibold tracking-tight">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatCurrency(result.earnings)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="inline-block tabular-nums"
          >
            {formatCurrency(result.earnings)}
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
```

> NOTE: BES is a count, not a multiplier. The row renders without the `x` suffix; we'll use `formatInt` once it's imported — change BES line to `{ name: 'Engagement Score (BES)', value: formatInt(r.bes) }` and import `formatInt` from `formatters`. (Plan correction noted; implementer should use `formatInt`.)

- [ ] **Step 2: Apply BES formatting fix**

Replace the BES row to:
```ts
{ name: 'Engagement Score (BES)', value: formatInt(r.bes) },
```
And add `formatInt` to the import:
```ts
import { formatCurrency, formatPercent, formatMultiplier, formatInt } from '../lib/formatters';
```

- [ ] **Step 3: Commit**

```bash
git add src/components/ResultsPanel.tsx
git commit -m "feat(ui): ResultsPanel with breakdown + earnings transition"
```

---

## Phase 3 — Tweet column + chrome

### Task 3.1: TweetPanel

**Files:**
- Create: `src/components/TweetPanel.tsx`

- [ ] **Step 1: Implement**

```tsx
import type { TweetInput, Region, Category } from '../lib/types';
import { InputSection } from './InputSection';
import { NumberInput } from './NumberInput';
import { PresetButtons } from './PresetButtons';

const REGIONS: Region[] = [
  'North America',
  'Europe',
  'Asia',
  'Africa',
  'Latin America',
];

const CATEGORIES: Category[] = [
  'Original content',
  'Rage bait',
  'False information',
  'Adult content',
];

interface TweetPanelProps {
  idPrefix: string;
  label?: string;
  value: TweetInput;
  onChange: (next: TweetInput) => void;
}

export function TweetPanel({ idPrefix, label, value, onChange }: TweetPanelProps) {
  const update = <K extends keyof TweetInput>(key: K, next: TweetInput[K]) =>
    onChange({ ...value, [key]: next });

  const pctSum =
    value.verifiedPct + value.activePct + value.lowActivityPct + value.botPct;
  const pctWarning =
    pctSum !== 100
      ? 'Percentages do not sum to 100. Results may not reflect your intended audience mix.'
      : undefined;

  return (
    <div className="flex flex-col gap-5">
      {label && (
        <div className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          {label}
        </div>
      )}
      <PresetButtons onApply={(values) => onChange(values)} />

      <InputSection title="Reach">
        <NumberInput
          id={`${idPrefix}-impressions`}
          label="Impressions"
          value={value.impressions}
          onChange={(v) => update('impressions', v)}
        />
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${idPrefix}-region`}
            className="text-sm font-medium text-ink"
          >
            Region
          </label>
          <select
            id={`${idPrefix}-region`}
            value={value.region}
            onChange={(e) => update('region', e.target.value as Region)}
            className="rounded-md border border-ink/30 bg-cream px-3 py-2 text-ink outline-none transition focus:border-ink focus:ring-1 focus:ring-ink"
          >
            {REGIONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
      </InputSection>

      <InputSection title="Engagement">
        <NumberInput id={`${idPrefix}-likes`} label="Likes" value={value.likes} onChange={(v) => update('likes', v)} />
        <NumberInput
          id={`${idPrefix}-dislikes`}
          label="Dislikes"
          value={value.dislikes}
          onChange={(v) => update('dislikes', v)}
          helper="Assumed dislike count. X does not show this publicly, but the system needs a negative signal."
        />
        <NumberInput id={`${idPrefix}-bookmarks`} label="Bookmarks" value={value.bookmarks} onChange={(v) => update('bookmarks', v)} />
        <NumberInput id={`${idPrefix}-quotes`} label="Quotes" value={value.quotes} onChange={(v) => update('quotes', v)} />
        <NumberInput id={`${idPrefix}-replies`} label="Replies" value={value.replies} onChange={(v) => update('replies', v)} />
        <NumberInput id={`${idPrefix}-retweets`} label="Retweets" value={value.retweets} onChange={(v) => update('retweets', v)} />
        <NumberInput
          id={`${idPrefix}-flags`}
          label="Flags"
          value={value.flags}
          onChange={(v) => update('flags', v)}
          helper="Reports filed against this tweet."
        />
      </InputSection>

      <InputSection title="Audience Mix" warning={pctWarning}>
        <NumberInput id={`${idPrefix}-verified`} label="% Verified" value={value.verifiedPct} onChange={(v) => update('verifiedPct', v)} max={100} />
        <NumberInput id={`${idPrefix}-active`} label="% Active Real Users" value={value.activePct} onChange={(v) => update('activePct', v)} max={100} />
        <NumberInput id={`${idPrefix}-lowact`} label="% Low-Activity Users" value={value.lowActivityPct} onChange={(v) => update('lowActivityPct', v)} max={100} />
        <NumberInput id={`${idPrefix}-bots`} label="% Bots" value={value.botPct} onChange={(v) => update('botPct', v)} max={100} />
      </InputSection>

      <InputSection title="Content Category">
        <div role="radiogroup" className="flex flex-col gap-2">
          {CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`${idPrefix}-category`}
                value={c}
                checked={value.category === c}
                onChange={() => update('category', c)}
                className="accent-ink"
              />
              {c}
            </label>
          ))}
        </div>
      </InputSection>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TweetPanel.tsx
git commit -m "feat(ui): TweetPanel composing all input sections"
```

### Task 3.2: ModeToggle

**Files:**
- Create: `src/components/ModeToggle.tsx`

- [ ] **Step 1: Implement**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ModeToggle.tsx
git commit -m "feat(ui): ModeToggle segmented control"
```

### Task 3.3: MobileTabs

**Files:**
- Create: `src/components/MobileTabs.tsx`

- [ ] **Step 1: Implement**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/MobileTabs.tsx
git commit -m "feat(ui): MobileTabs for Tweet A/B in compare mode"
```

---

## Phase 4 — Calculator state shell (single mode end-to-end)

### Task 4.1: Calculator (single mode only, compare stubbed)

**Files:**
- Create: `src/components/Calculator.tsx`

- [ ] **Step 1: Implement**

```tsx
import { useMemo, useState } from 'react';
import { EMPTY_TWEET, type TweetInput } from '../lib/types';
import { calculate } from '../lib/calculate';
import { TweetPanel } from './TweetPanel';
import { ResultsPanel } from './ResultsPanel';
import { ModeToggle, type Mode } from './ModeToggle';
import { MobileTabs, type TweetKey } from './MobileTabs';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../lib/easings';

function isPristine(t: TweetInput): boolean {
  return (
    t.impressions === 0 &&
    t.likes === 0 &&
    t.dislikes === 0 &&
    t.bookmarks === 0 &&
    t.quotes === 0 &&
    t.replies === 0 &&
    t.retweets === 0 &&
    t.flags === 0 &&
    t.verifiedPct === 0 &&
    t.activePct === 0 &&
    t.lowActivityPct === 0 &&
    t.botPct === 0
  );
}

export function Calculator() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>('single');
  const [tweetA, setTweetA] = useState<TweetInput>(EMPTY_TWEET);
  const [tweetB, setTweetB] = useState<TweetInput>(EMPTY_TWEET);
  const [activeMobileTab, setActiveMobileTab] = useState<TweetKey>('A');

  const resultA = useMemo(
    () => (isPristine(tweetA) ? null : calculate(tweetA)),
    [tweetA]
  );
  const resultB = useMemo(
    () => (isPristine(tweetB) ? null : calculate(tweetB)),
    [tweetB]
  );

  const handleModeChange = (next: Mode) => {
    if (next === 'single') setTweetB(EMPTY_TWEET);
    setMode(next);
  };

  return (
    <div className="flex flex-col gap-6">
      <ModeToggle mode={mode} onChange={handleModeChange} />

      {mode === 'single' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <TweetPanel idPrefix="a" value={tweetA} onChange={setTweetA} />
          <ResultsPanel result={resultA} />
        </div>
      ) : (
        <>
          {/* Mobile tabs */}
          <div className="lg:hidden">
            <MobileTabs active={activeMobileTab} onChange={setActiveMobileTab} />
            <div className="mt-4">
              {activeMobileTab === 'A' ? (
                <TweetPanel idPrefix="a" label="Tweet A" value={tweetA} onChange={setTweetA} />
              ) : (
                <TweetPanel idPrefix="b" label="Tweet B" value={tweetB} onChange={setTweetB} />
              )}
            </div>
          </div>

          {/* Desktop two-column inputs */}
          <div className="hidden gap-8 lg:grid lg:grid-cols-2">
            <TweetPanel idPrefix="a" label="Tweet A" value={tweetA} onChange={setTweetA} />
            <AnimatePresence>
              <motion.div
                key="tweet-b"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              >
                <TweetPanel idPrefix="b" label="Tweet B" value={tweetB} onChange={setTweetB} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Results: stacked on mobile, side-by-side on desktop */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ResultsPanel result={resultA} label="Tweet A" />
            <ResultsPanel result={resultB} label="Tweet B" />
          </div>
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Calculator.tsx
git commit -m "feat(ui): Calculator with mode-aware layout and empty state"
```

### Task 4.2: App shell

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace contents**

```tsx
import { Calculator } from './components/Calculator';

export default function App() {
  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            X Monetization Calculator
          </h1>
          <p className="mt-2 text-base text-ink/80">
            See how a tweet would earn under a quality-based system.
          </p>
        </header>

        <Calculator />

        <footer className="mt-16 border-t border-ink/15 pt-6 text-sm text-ink/70">
          <a
            href="#"
            className="underline underline-offset-4 hover:text-ink"
          >
            Read the thinking behind this calculator
          </a>
        </footer>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Run dev and smoke test single mode**

Run: `pnpm dev`
Manually:
- Page loads on `http://localhost:5173`
- Background is cream, text is dark brown
- Click "Quality Original Thread" → earnings should read about `$24,410`
- Click "Rage Bait Post" → about `$116`
- Click "Algorithm Boosted Slop" → about `$5,601`
- Edit any number → earnings update immediately

- [ ] **Step 3: Commit**

```bash
git add src/App.tsx
git commit -m "feat(ui): app shell with header, calculator, footer"
```

---

## Phase 5 — Compare mode + responsive polish

(Most of the compare wiring already landed in Task 4.1. This phase verifies and refines.)

### Task 5.1: Manual compare-mode QA

- [ ] **Step 1: Verify toggle behavior**

Run: `pnpm dev`

Confirm:
- Toggling to "Compare two tweets" reveals a Tweet B column on desktop with a slide-in.
- Tweet A keeps its values across the toggle.
- Toggling back to single discards Tweet B; re-toggling shows it empty.
- Each tweet has its own preset buttons; clicking a preset on Tweet B leaves Tweet A unchanged.

- [ ] **Step 2: Mobile width check**

In Chrome devtools, set viewport to 375 × 800. Verify:
- No horizontal scroll in either mode
- Compare mode shows MobileTabs above inputs
- Both result cards still appear stacked below

- [ ] **Step 3: Desktop check**

Set viewport ≥ 1024px. Verify the two-column compare view appears.

- [ ] **Step 4: Audience-sum warning**

Set audience pcts to 90 total — confirm warning shows. Set to 100 — confirm warning hides.

### Task 5.2: Empty state check

- [ ] **Step 1: Verify**

On a fresh page (no fields touched), the results panel should show the empty-state message and no breakdown rows. After typing into any field, the breakdown should appear.

If empty state does not behave correctly, inspect `isPristine` in `Calculator.tsx`.

---

## Phase 6 — Final QA + deploy

### Task 6.1: Run full test suite + typecheck

- [ ] **Step 1: Tests**

Run: `pnpm test`
Expected: all green.

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Production build**

Run: `pnpm build`
Expected: build succeeds, `dist/` produced.

### Task 6.2: Vercel config

**Files:**
- Create: `vercel.json`

- [ ] **Step 1: Add minimal Vercel config**

```json
{
  "framework": "vite",
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "installCommand": "pnpm install"
}
```

- [ ] **Step 2: Commit**

```bash
git add vercel.json
git commit -m "chore: add Vercel build config"
```

### Task 6.3: Walk acceptance criteria

Verify each of the 15 acceptance items from `calculator_spec.md` § "Acceptance criteria":

1. Three presets within $24,000–24,800 / $100–135 / $5,400–5,800.
2. Editing any field updates earnings in real time.
3. Breakdown shows all 11 listed values.
4. Mode toggle switches cleanly.
5. Compare desktop: inputs side-by-side, results side-by-side.
6. Compare mobile: tabs swap inputs; both results stacked below.
7. Compare → Single preserves Tweet A, discards Tweet B; re-enter compare → B is empty.
8. Each tweet's presets are independent in compare mode.
9. 375px width: no horizontal scroll.
10. 1024px+: compare view side-by-side.
11. Audience-sum warning at != 100.
12. Empty state on fresh load.
13. `#FFFBE5` background, `#2D0D01` text confirmed via devtools.
14. Framer Motion on toggle, mobile tabs, earnings number.
15. `pnpm build` succeeds (Vercel-ready).

Fix any failures before declaring done.

---

## Self-Review (done by author of plan)

- **Spec coverage**
  - Tech stack → Phase 0 ✓
  - Header / mode toggle / body / footer → Phase 4 (App) + Task 4.1 ✓
  - Presets (3, per-tweet in compare) → Task 1.2 + Task 2.3 ✓
  - Compare mode behavior (preserve A, discard B) → Task 4.1 `handleModeChange` ✓
  - All 4 input sections incl. helpers → Task 3.1 ✓
  - Results panel: earnings + 11 rows + empty state → Task 2.4 ✓
  - All 9 math steps → Task 1.4 ✓
  - Edge cases (1–6) → covered: empty state (Task 4.1 `isPristine`), partial inputs (math defaults to 0), audience-sum warning (Task 3.1), `min=0` (Task 2.1), impressions=0 (calculate.ts), formatting (`formatCurrency`/`formatInt`) ✓
  - Preset expected earnings → Task 1.3 tests ✓
  - File structure → matches spec §"File structure" ✓
  - Acceptance criteria 1–15 → Phase 6 walkthrough ✓
- **Placeholder scan:** Task 2.4 originally used `formatMultiplier(r.bes).replace('x', '')`; corrected to `formatInt(r.bes)` in Step 2 of that task. No other placeholders.
- **Type consistency:** `Mode`, `TweetKey`, `TweetInput`, `CalculationResult` exported from single sources and reused consistently across Calculator/Toggle/Tabs/Panels.
