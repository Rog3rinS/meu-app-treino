export function parseUserNumber(input: string) {
  const cleaned = String(input ?? '')
    .trim()
    .replace(/,/g, '.')
    .replace(/[^0-9.]/g, '');
  const value = parseFloat(cleaned);
  return Number.isFinite(value) ? value : 0;
}

export function formatNumber(value: number, decimals: number) {
  if (!Number.isFinite(value)) return '0';
  return value.toFixed(decimals);
}
