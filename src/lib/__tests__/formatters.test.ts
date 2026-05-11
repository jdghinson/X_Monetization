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
