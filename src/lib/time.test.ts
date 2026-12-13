import { describe, expect, it } from 'vitest';
import { formatAge, formatClock, formatDate, isStale } from './logic';

describe('time', () => {
  it('formats the clock with leading zeros', () => {
    expect(formatClock(new Date(2026, 11, 13, 9, 5))).toBe('09:05');
  });

  it('formats the date in Danish', () => {
    expect(formatDate(new Date(2026, 11, 13))).toBe('søndag 13. december');
  });

  it('says how old the data is', () => {
    const now = Date.UTC(2026, 11, 13, 12);
    expect(formatAge(null, now)).toBe('ingen data endnu');
    expect(formatAge(now - 30_000, now)).toBe('opdateret lige nu');
    expect(formatAge(now - 5 * 60_000, now)).toBe('opdateret for 5 min. siden');
    expect(formatAge(now - 3 * 3_600_000, now)).toBe('opdateret for 3 t. siden');
    expect(formatAge(now - 24 * 3_600_000, now)).toBe('opdateret for 1 dag siden');
    expect(formatAge(now - 48 * 3_600_000, now)).toBe('opdateret for 2 dage siden');
  });

  it('marks old or missing data as stale', () => {
    const now = 1_000_000;
    expect(isStale(null, now, 60_000)).toBe(true);
    expect(isStale(now - 30_000, now, 60_000)).toBe(false);
    expect(isStale(now - 90_000, now, 60_000)).toBe(true);
  });
});
