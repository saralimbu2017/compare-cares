export function barWidth(value: number, max: number): number {
  if (max === 0) return 2;
  const pct = (value / max) * 100;
  return Math.min(100, Math.max(2, pct));
}
