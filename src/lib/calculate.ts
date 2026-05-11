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
