const fs = require('fs');
const path = require('path');
const { collapseWhitespace } = require('../src/core/entry');
const { appendEntryLine } = require('../src/core/journal');

const LOGBOOK_LINE_PATTERN = /^(\d{1,2})h(\d{2})? : (.*)$/;
const MIGRATION_DATE = new Date(2026, 6, 3);

/** Return {timeLabel, text} for one logbook line, or null for labels and blanks. */
function parseLogbookLine(rawLine) {
  const trimmedLine = rawLine.trim();
  const lineMatch = trimmedLine.match(LOGBOOK_LINE_PATTERN);
  if (!lineMatch) return null;
  const minuteText = lineMatch[2] === undefined ? '00' : lineMatch[2];
  const timeLabel = `${lineMatch[1].padStart(2, '0')}:${minuteText}`;
  return { timeLabel, text: collapseWhitespace(lineMatch[3]) };
}

/** Return the markdown line for one parsed logbook entry (live shape, no backfill mark). */
function formatMigratedLine(parsedEntry) {
  return `- **${parsedEntry.timeLabel}** : ${parsedEntry.text}`;
}

/** Migrate every logbook entry into journal/2026-07-03.md; return the migrated count. */
function migrateLogbook(logbookFilePath, journalDirectoryPath) {
  const logbookContent = fs.readFileSync(logbookFilePath, 'utf8');
  const parsedEntries = logbookContent.split('\n').map(parseLogbookLine).filter(Boolean);
  for (const parsedEntry of parsedEntries) {
    appendEntryLine(journalDirectoryPath, MIGRATION_DATE, formatMigratedLine(parsedEntry));
  }
  return parsedEntries.length;
}

/** Run the migration once against the repo's real files; refuse when already done. */
function runMigration() {
  const repoRootPath = path.join(__dirname, '..', '..');
  const targetFilePath = path.join(repoRootPath, 'journal', '2026-07-03.md');
  if (fs.existsSync(targetFilePath)) {
    console.log('journal/2026-07-03.md existe déjà — migration annulée.');
    return;
  }
  const migratedCount = migrateLogbook(path.join(repoRootPath, 'logbook.txt'), path.join(repoRootPath, 'journal'));
  console.log(`${migratedCount} entrées migrées vers journal/2026-07-03.md`);
}

module.exports = { parseLogbookLine, migrateLogbook };

if (require.main === module) runMigration();
