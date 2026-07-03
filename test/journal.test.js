import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveDayFilePath, appendEntryLine, ensureDayFileExists } from '../src/core/journal.js';

const FRIDAY = new Date(2026, 6, 3);

/** Return a fresh temp directory path for one test. */
function makeTempJournalDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'carnet-test-'));
}

describe('resolveDayFilePath', () => {
  it('joins the journal dir and the day file name', () => {
    expect(resolveDayFilePath('C:\\journal', FRIDAY)).toBe(path.join('C:\\journal', '2026-07-03.md'));
  });
});

describe('appendEntryLine', () => {
  let journalDir;
  beforeEach(() => { journalDir = makeTempJournalDir(); });

  it('creates the file with the French header on first entry', () => {
    appendEntryLine(journalDir, FRIDAY, '- **12:15** : premier essai');
    const fileContent = fs.readFileSync(path.join(journalDir, '2026-07-03.md'), 'utf8');
    expect(fileContent).toBe('# Vendredi 3 juillet 2026\n\n- **12:15** : premier essai\n');
  });

  it('appends below existing entries without rewriting them', () => {
    appendEntryLine(journalDir, FRIDAY, '- **12:15** : premier essai');
    appendEntryLine(journalDir, FRIDAY, '- **14:00** : deuxième essai');
    const fileContent = fs.readFileSync(path.join(journalDir, '2026-07-03.md'), 'utf8');
    expect(fileContent).toBe('# Vendredi 3 juillet 2026\n\n- **12:15** : premier essai\n- **14:00** : deuxième essai\n');
  });

  it('creates the journal directory when missing', () => {
    const nestedDir = path.join(journalDir, 'sub', 'journal');
    const writtenPath = appendEntryLine(nestedDir, FRIDAY, '- **12:15** : essai');
    expect(fs.existsSync(writtenPath)).toBe(true);
  });

  it('throws when the journal directory path is actually a file', () => {
    const blockedDir = path.join(journalDir, 'blocked');
    fs.writeFileSync(blockedDir, 'je bloque', 'utf8');
    expect(() => appendEntryLine(blockedDir, FRIDAY, '- x')).toThrow();
  });
});

describe('ensureDayFileExists', () => {
  it('creates the header-only file and returns its path', () => {
    const journalDir = makeTempJournalDir();
    const dayFilePath = ensureDayFileExists(journalDir, FRIDAY);
    expect(fs.readFileSync(dayFilePath, 'utf8')).toBe('# Vendredi 3 juillet 2026\n\n');
  });
  it('leaves an existing file untouched', () => {
    const journalDir = makeTempJournalDir();
    appendEntryLine(journalDir, FRIDAY, '- **12:15** : garde-moi');
    const dayFilePath = ensureDayFileExists(journalDir, FRIDAY);
    expect(fs.readFileSync(dayFilePath, 'utf8')).toContain('garde-moi');
  });
});
