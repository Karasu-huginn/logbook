const { ipcMain } = require('electron');
const { formatEntryLine } = require('../core/entry');
const { parseIsoDateAsLocal } = require('../core/dates');
const { appendEntryLine } = require('../core/journal');
const windowControl = require('./window');

let registeredBarWindow = null;
let registeredJournalDirectory = null;

/** Append the submitted entry to its day file and return a status for the renderer. */
function handleSaveEntry(ipcEvent, entryPayload) {
  const saveDate = new Date();
  const entryDate = parseIsoDateAsLocal(entryPayload.dateIso);
  const entryLine = formatEntryLine(entryPayload.text, entryDate, saveDate);
  if (entryLine === null) {
    windowControl.hideBarWindow(registeredBarWindow);
    return { status: 'closed' };
  }
  try {
    appendEntryLine(registeredJournalDirectory, entryDate, entryLine);
  } catch (writeError) {
    return { status: 'error', message: `Échec de l'écriture : ${writeError.message} — votre texte est conservé.` };
  }
  windowControl.hideBarWindow(registeredBarWindow);
  return { status: 'saved' };
}

/** Hide the bar on renderer request. */
function handleHideBarRequest() {
  windowControl.hideBarWindow(registeredBarWindow);
}

/** Register the capture bar's IPC channels. */
function registerIpcHandlers(barWindow, journalDirectoryPath) {
  registeredBarWindow = barWindow;
  registeredJournalDirectory = journalDirectoryPath;
  ipcMain.handle('save-entry', handleSaveEntry);
  ipcMain.on('hide-bar', handleHideBarRequest);
}

module.exports = { registerIpcHandlers };
