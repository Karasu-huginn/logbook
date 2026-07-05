import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseLogbookLine, migrateLogbook } from '../scripts/migrate-logbook.js';

const LOGBOOK_FIXTURE = `Vendredi :
12h15 : claude a fait la doc de langchain, je review et corrige
14h : questions pour banc de test des modèles récoltées
15h : chronométrage des tests de modèles ajouté au banc, documentation mise à jour pour correspondre
`;

describe('parseLogbookLine', () => {
  it('parses an HHhMM line', () => {
    expect(parseLogbookLine('12h15 : review doc')).toEqual({ timeLabel: '12:15', text: 'review doc' });
  });
  it('parses an HHh line without minutes', () => {
    expect(parseLogbookLine('14h : questions récoltées')).toEqual({ timeLabel: '14:00', text: 'questions récoltées' });
  });
  it('ignores the day label line', () => {
    expect(parseLogbookLine('Vendredi :')).toBeNull();
  });
  it('ignores empty lines', () => {
    expect(parseLogbookLine('')).toBeNull();
  });
  it('strips a trailing carriage return from CRLF files', () => {
    expect(parseLogbookLine('12h15 : review doc\r')).toEqual({ timeLabel: '12:15', text: 'review doc' });
  });
});

describe('migrateLogbook', () => {
  it('writes all logbook entries into journal/2026-07-03.md without backfill marks', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'carnet-migrate-'));
    const logbookPath = path.join(tempDir, 'logbook.txt');
    const journalDir = path.join(tempDir, 'journal');
    fs.writeFileSync(logbookPath, LOGBOOK_FIXTURE, 'utf8');
    const migratedCount = migrateLogbook(logbookPath, journalDir);
    const fileContent = fs.readFileSync(path.join(journalDir, '2026-07-03.md'), 'utf8');
    expect(migratedCount).toBe(3);
    expect(fileContent).toBe(
      '# Vendredi 3 juillet 2026\n'
      + '\n'
      + '- **12:15** : claude a fait la doc de langchain, je review et corrige\n'
      + '- **14:00** : questions pour banc de test des modèles récoltées\n'
      + '- **15:00** : chronométrage des tests de modèles ajouté au banc, documentation mise à jour pour correspondre\n'
    );
  });
});
