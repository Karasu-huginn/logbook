const fs = require('fs');
const path = require('path');
const { formatDayFileName, formatDayHeader } = require('./dates');

/** Return the absolute day-file path for a date inside the journal directory. */
function resolveDayFilePath(journalDirectoryPath, date) {
  return path.join(journalDirectoryPath, formatDayFileName(date));
}

/** Create the day file with its French header when it does not exist yet. */
function createDayFileIfMissing(dayFilePath, date) {
  if (fs.existsSync(dayFilePath)) return;
  fs.mkdirSync(path.dirname(dayFilePath), { recursive: true });
  fs.writeFileSync(dayFilePath, `${formatDayHeader(date)}\n\n`, 'utf8');
}

/** Append one entry line to the date's day file, creating file and header when needed; return the file path. */
function appendEntryLine(journalDirectoryPath, date, entryLine) {
  const dayFilePath = resolveDayFilePath(journalDirectoryPath, date);
  createDayFileIfMissing(dayFilePath, date);
  fs.appendFileSync(dayFilePath, `${entryLine}\n`, 'utf8');
  return dayFilePath;
}

/** Return the date's day-file path, creating the file with its header when needed. */
function ensureDayFileExists(journalDirectoryPath, date) {
  const dayFilePath = resolveDayFilePath(journalDirectoryPath, date);
  createDayFileIfMissing(dayFilePath, date);
  return dayFilePath;
}

module.exports = { resolveDayFilePath, appendEntryLine, ensureDayFileExists };
