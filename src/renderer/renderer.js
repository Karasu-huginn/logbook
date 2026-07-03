const entryInput = document.getElementById('entry-input');
const dateChip = document.getElementById('date-chip');
const datePicker = document.getElementById('date-picker');
const errorBanner = document.getElementById('error-banner');

const CHIP_DATE_FORMATTER = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' });

let isSaveInFlight = false;

/** Return today's date as a local YYYY-MM-DD string. */
function formatTodayIso() {
  const nowDate = new Date();
  const monthText = String(nowDate.getMonth() + 1).padStart(2, '0');
  const dayText = String(nowDate.getDate()).padStart(2, '0');
  return `${nowDate.getFullYear()}-${monthText}-${dayText}`;
}

/** Update the chip label and style from the picker's current value. */
function refreshDateChip() {
  const isToday = datePicker.value === formatTodayIso();
  const pickedDate = new Date(`${datePicker.value}T00:00:00`);
  dateChip.textContent = isToday ? 'Auj. ▾' : `${CHIP_DATE_FORMATTER.format(pickedDate)} ▾`;
  dateChip.classList.toggle('is-past', !isToday);
}

/** Reset the target date to today and refresh the chip label. */
function resetTargetDateToToday() {
  datePicker.value = formatTodayIso();
  datePicker.max = formatTodayIso();
  refreshDateChip();
}

/** Hide the error banner. */
function clearErrorBanner() {
  errorBanner.hidden = true;
  errorBanner.textContent = '';
}

/** Show an error message under the bar. */
function showErrorBanner(messageText) {
  errorBanner.textContent = messageText;
  errorBanner.hidden = false;
}

/** Save the current entry, ignoring re-entrant calls; on success clear the input (main hides the bar). */
async function submitEntry() {
  if (isSaveInFlight) return;
  isSaveInFlight = true;
  try {
    const saveResult = await window.carnet.saveEntry({ text: entryInput.value, dateIso: datePicker.value });
    if (saveResult.status === 'error') {
      showErrorBanner(saveResult.message);
      return;
    }
    entryInput.value = '';
    clearErrorBanner();
    resetTargetDateToToday();
  } finally {
    isSaveInFlight = false;
  }
}

/** Discard the current text and hide the bar. */
function discardAndHide() {
  entryInput.value = '';
  clearErrorBanner();
  resetTargetDateToToday();
  window.carnet.requestHideBar();
}

/** Open the native date picker anchored near the chip. */
function openDatePicker() {
  datePicker.max = formatTodayIso();
  datePicker.showPicker();
}

/** Route the bar's keyboard shortcuts. */
function handleInputKeydown(keyboardEvent) {
  if (keyboardEvent.key === 'Enter') { submitEntry(); return; }
  if (keyboardEvent.key === 'Escape') { discardAndHide(); return; }
  if (keyboardEvent.key === 'j' && keyboardEvent.ctrlKey) { keyboardEvent.preventDefault(); openDatePicker(); }
}

/** Refresh the chip and refocus the input after a date is picked. */
function handleDatePicked() {
  refreshDateChip();
  entryInput.focus();
}

/** Return focus to the input when the picker is dismissed with Escape. */
function handlePickerKeydown(keyboardEvent) {
  if (keyboardEvent.key !== 'Escape') return;
  keyboardEvent.stopPropagation();
  entryInput.focus();
}

/** Prepare the bar each time the main process shows it: today, clean errors, focus. */
function handleBarShown() {
  resetTargetDateToToday();
  clearErrorBanner();
  entryInput.focus();
}

entryInput.addEventListener('keydown', handleInputKeydown);
dateChip.addEventListener('click', openDatePicker);
datePicker.addEventListener('change', handleDatePicked);
datePicker.addEventListener('keydown', handlePickerKeydown);
window.carnet.onBarShown(handleBarShown);
resetTargetDateToToday();
