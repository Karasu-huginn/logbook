import { describe, it, expect } from 'vitest';
import {
  parseIsoDateAsLocal,
  isSameCalendarDay,
  formatDayFileName,
  formatShortDate,
  formatTimeLabel,
  formatDayHeader,
} from '../src/core/dates.js';

describe('parseIsoDateAsLocal', () => {
  it('returns a local-midnight Date for an ISO day string', () => {
    const parsedDate = parseIsoDateAsLocal('2026-07-03');
    expect(parsedDate.getFullYear()).toBe(2026);
    expect(parsedDate.getMonth()).toBe(6);
    expect(parsedDate.getDate()).toBe(3);
    expect(parsedDate.getHours()).toBe(0);
  });
});

describe('isSameCalendarDay', () => {
  it('is true for two moments of the same local day', () => {
    expect(isSameCalendarDay(new Date(2026, 6, 3, 0, 1), new Date(2026, 6, 3, 23, 59))).toBe(true);
  });
  it('is false across midnight', () => {
    expect(isSameCalendarDay(new Date(2026, 6, 3, 23, 59), new Date(2026, 6, 4, 0, 0))).toBe(false);
  });
});

describe('formatDayFileName', () => {
  it('zero-pads month and day', () => {
    expect(formatDayFileName(new Date(2026, 6, 3))).toBe('2026-07-03.md');
  });
});

describe('formatShortDate', () => {
  it('formats DD/MM', () => {
    expect(formatShortDate(new Date(2026, 6, 3))).toBe('03/07');
  });
});

describe('formatTimeLabel', () => {
  it('zero-pads hours and minutes', () => {
    expect(formatTimeLabel(new Date(2026, 6, 3, 9, 5))).toBe('09:05');
  });
});

describe('formatDayHeader', () => {
  it('builds the capitalized French header', () => {
    expect(formatDayHeader(new Date(2026, 6, 3))).toBe('# Vendredi 3 juillet 2026');
  });
  it('uses no leading zero on the day number', () => {
    expect(formatDayHeader(new Date(2026, 8, 7))).toBe('# Lundi 7 septembre 2026');
  });
});
