const pad = (n: number) => String(n).padStart(2, '0');

/** Today as "YYYY-MM-DD" in the user's time zone. toISOString() would give the date in UTC. */
export function today(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Values as in "YYYY-MM-DD", with names in the user's language. */
export const monthOptions = Array.from({ length: 12 }, (_, i) => ({
  value: pad(i + 1),
  name: new Date(2000, i, 1).toLocaleString(undefined, { month: 'long' }),
}));

export const digits = (text: string) => text.replace(/\D/g, '');

/** Moves a "YYYY-MM" month forwards or backwards. */
export function shiftMonth(month: string, by: number): string {
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 1 + by, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

/**
 * While a year is being typed, a date input reports every step as a complete value:
 * 0001, 0019, 0199, 1998. This tells those steps apart from the year the user meant.
 */
export const isYearTyped = (value: string) => value >= '1900';
