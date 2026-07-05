const { isSameCalendarDay, formatShortDate, formatTimeLabel } = require('./dates');

const LEADING_TIME_PATTERN = /^(\d{1,2})[h:](\d{2})(?:\s*:)?\s+/;
const HOUR_ONLY_TIME_PATTERN = /^(\d{1,2})h\s*:\s+/;

/** Return text trimmed with all whitespace runs collapsed to single spaces. */
function collapseWhitespace(rawText) {
  return rawText.replace(/\s+/g, ' ').trim();
}

/** Return {timeLabel, remainingText} from a leading hour-only "HHh :" token, timeLabel null when absent or invalid. */
function parseHourOnlyTimeToken(collapsedText) {
  const tokenMatch = collapsedText.match(HOUR_ONLY_TIME_PATTERN);
  if (!tokenMatch) return { timeLabel: null, remainingText: collapsedText };
  const hourNumber = Number(tokenMatch[1]);
  if (hourNumber > 23) return { timeLabel: null, remainingText: collapsedText };
  const timeLabel = `${String(hourNumber).padStart(2, '0')}:00`;
  return { timeLabel, remainingText: collapsedText.slice(tokenMatch[0].length) };
}

/** Return {timeLabel, remainingText} from a leading HHhMM/HH:MM or hour-only "HHh :" token, timeLabel null when absent or invalid. */
function parseLeadingTimeToken(collapsedText) {
  const tokenMatch = collapsedText.match(LEADING_TIME_PATTERN);
  if (!tokenMatch) return parseHourOnlyTimeToken(collapsedText);
  const hourNumber = Number(tokenMatch[1]);
  const minuteNumber = Number(tokenMatch[2]);
  const isValidTime = hourNumber <= 23 && minuteNumber <= 59;
  if (!isValidTime) return { timeLabel: null, remainingText: collapsedText };
  const timeLabel = `${String(hourNumber).padStart(2, '0')}:${tokenMatch[2]}`;
  return { timeLabel, remainingText: collapsedText.slice(tokenMatch[0].length) };
}

/** Return the markdown line for text logged to entryDate at saveDate, or null when text is empty. */
function formatEntryLine(rawText, entryDate, saveDate) {
  const collapsedText = collapseWhitespace(rawText);
  if (collapsedText === '') return null;
  const { timeLabel, remainingText } = parseLeadingTimeToken(collapsedText);
  const isBackfill = !isSameCalendarDay(entryDate, saveDate);
  const effectiveTimeLabel = pickEffectiveTimeLabel(timeLabel, isBackfill, saveDate);
  const timePart = effectiveTimeLabel === null ? '' : `**${effectiveTimeLabel}** `;
  const markPart = isBackfill ? `*(saisi le ${formatShortDate(saveDate)})* ` : '';
  return `- ${timePart}${markPart}: ${remainingText}`;
}

/** Return the explicit time when given, the save time for live entries, or null for unmarked backfills. */
function pickEffectiveTimeLabel(explicitTimeLabel, isBackfill, saveDate) {
  if (explicitTimeLabel !== null) return explicitTimeLabel;
  if (isBackfill) return null;
  return formatTimeLabel(saveDate);
}

module.exports = { collapseWhitespace, parseLeadingTimeToken, formatEntryLine };
