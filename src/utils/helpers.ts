export const toNumber = (value: unknown, fallback = 0): number => {
  const n = Number(value);
  return Number.isNaN(n) ? fallback : n;
};
