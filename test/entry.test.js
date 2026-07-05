import { describe, it, expect } from 'vitest';
import { collapseWhitespace, parseLeadingTimeToken, formatEntryLine } from '../src/core/entry.js';

describe('collapseWhitespace', () => {
  it('collapses newlines, tabs and runs of spaces to single spaces', () => {
    expect(collapseWhitespace('a\n\nb\t c  d')).toBe('a b c d');
  });
  it('trims edges', () => {
    expect(collapseWhitespace('  bord  ')).toBe('bord');
  });
});

describe('parseLeadingTimeToken', () => {
  it('extracts "12h15 : " with the French colon habit', () => {
    expect(parseLeadingTimeToken('12h15 : review doc')).toEqual({ timeLabel: '12:15', remainingText: 'review doc' });
  });
  it('extracts "12:15 " without a colon', () => {
    expect(parseLeadingTimeToken('12:15 review doc')).toEqual({ timeLabel: '12:15', remainingText: 'review doc' });
  });
  it('zero-pads "9h05"', () => {
    expect(parseLeadingTimeToken('9h05 réunion')).toEqual({ timeLabel: '09:05', remainingText: 'réunion' });
  });
  it('rejects invalid times as plain text', () => {
    expect(parseLeadingTimeToken('25h70 nawak')).toEqual({ timeLabel: null, remainingText: '25h70 nawak' });
  });
  it('leaves a bare time token as text (no empty entries)', () => {
    expect(parseLeadingTimeToken('12h15')).toEqual({ timeLabel: null, remainingText: '12h15' });
  });
  it('ignores times that are not leading', () => {
    expect(parseLeadingTimeToken('réunion à 14h30 ok')).toEqual({ timeLabel: null, remainingText: 'réunion à 14h30 ok' });
  });
  it('accepts an hour-only token when followed by a colon', () => {
    expect(parseLeadingTimeToken('15h : chronométrage du banc')).toEqual({ timeLabel: '15:00', remainingText: 'chronométrage du banc' });
  });
  it('rejects an hour-only token without a colon separator', () => {
    expect(parseLeadingTimeToken('3h de debug')).toEqual({ timeLabel: null, remainingText: '3h de debug' });
  });
  it('rejects an invalid hour-only token', () => {
    expect(parseLeadingTimeToken('25h : nawak')).toEqual({ timeLabel: null, remainingText: '25h : nawak' });
  });
});

describe('formatEntryLine', () => {
  const fridayMidnight = new Date(2026, 6, 3);
  const fridayAfternoon = new Date(2026, 6, 3, 16, 42);
  const thursdayMidnight = new Date(2026, 6, 2);

  it('stamps today entries with the save time', () => {
    expect(formatEntryLine('fix du banc de test', fridayMidnight, fridayAfternoon))
      .toBe('- **16:42** : fix du banc de test');
  });
  it('honors an explicit leading time for today', () => {
    expect(formatEntryLine('9h30 réunion tuteur', fridayMidnight, fridayAfternoon))
      .toBe('- **09:30** : réunion tuteur');
  });
  it('marks backfilled entries with the save date and keeps the explicit time', () => {
    expect(formatEntryLine('9h30 réunion tuteur', thursdayMidnight, fridayAfternoon))
      .toBe('- **09:30** *(saisi le 03/07)* : réunion tuteur');
  });
  it('omits the time on backfilled entries without an explicit time', () => {
    expect(formatEntryLine('réunion tuteur', thursdayMidnight, fridayAfternoon))
      .toBe('- *(saisi le 03/07)* : réunion tuteur');
  });
  it('returns null for whitespace-only input', () => {
    expect(formatEntryLine('   \n ', fridayMidnight, fridayAfternoon)).toBeNull();
  });
  it('collapses pasted multi-line text to one line', () => {
    expect(formatEntryLine('doc\nlangchain\trelue', fridayMidnight, fridayAfternoon))
      .toBe('- **16:42** : doc langchain relue');
  });
});
