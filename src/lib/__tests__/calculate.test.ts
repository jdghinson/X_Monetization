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

  it('hive penalty: heavier bots collapse AQS', () => {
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
