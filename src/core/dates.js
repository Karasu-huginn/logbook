const FRENCH_WEEKDAY_FORMATTER = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' });
const FRENCH_MONTH_FORMATTER = new Intl.DateTimeFormat('fr-FR', { month: 'long' });

/** Return a Date at local midnight for a YYYY-MM-DD string. */
function parseIsoDateAsLocal(dateIso) {
  const [yearText, monthText, dayText] = dateIso.split('-');
  return new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
}

/** Return true when both dates fall on the same local calendar day. */
function isSameCalendarDay(firstDate, secondDate) {
  return firstDate.getFullYear() === secondDate.getFullYear()
    && firstDate.getMonth() === secondDate.getMonth()
    && firstDate.getDate() === secondDate.getDate();
}

/** Return the day file name for a date, e.g. "2026-07-03.md". */
function formatDayFileName(date) {
  const monthText = String(date.getMonth() + 1).padStart(2, '0');
  const dayText = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${monthText}-${dayText}.md`;
}

/** Return a short French date, e.g. "03/07". */
function formatShortDate(date) {
  const dayText = String(date.getDate()).padStart(2, '0');
  const monthText = String(date.getMonth() + 1).padStart(2, '0');
  return `${dayText}/${monthText}`;
}

/** Return the HH:MM label of a date's local time, e.g. "09:05". */
function formatTimeLabel(date) {
  const hourText = String(date.getHours()).padStart(2, '0');
  const minuteText = String(date.getMinutes()).padStart(2, '0');
  return `${hourText}:${minuteText}`;
}

/** Return the French day header line, e.g. "# Vendredi 3 juillet 2026". */
function formatDayHeader(date) {
  const weekdayName = FRENCH_WEEKDAY_FORMATTER.format(date);
  const capitalizedWeekday = weekdayName.charAt(0).toUpperCase() + weekdayName.slice(1);
  const monthName = FRENCH_MONTH_FORMATTER.format(date);
  return `# ${capitalizedWeekday} ${date.getDate()} ${monthName} ${date.getFullYear()}`;
}

module.exports = {
  parseIsoDateAsLocal,
  isSameCalendarDay,
  formatDayFileName,
  formatShortDate,
  formatTimeLabel,
  formatDayHeader,
};
