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
