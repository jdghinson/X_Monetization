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
