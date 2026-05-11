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
