const path = require('path');
const { app } = require('electron');
const { loadConfig, resolveJournalDirectory } = require('../core/config');
const { registerIpcHandlers } = require('./ipc');
const windowControl = require('./window');

const CONFIG_FILE_PATH = path.join(__dirname, '..', '..', 'config.json');

let mainBarWindow = null;

/** Show the capture bar window. */
function showCaptureBar() {
  windowControl.showBarWindow(mainBarWindow);
}

/** Load config, create the window, wire IPC, and show the bar (hotkey arrives in Task 8). */
function startApplication() {
  const { config } = loadConfig(CONFIG_FILE_PATH);
  const journalDirectoryPath = resolveJournalDirectory(CONFIG_FILE_PATH, config.journalDir);
  mainBarWindow = windowControl.createBarWindow();
  registerIpcHandlers(mainBarWindow, journalDirectoryPath);
  mainBarWindow.webContents.on('did-finish-load', showCaptureBar);
}

/** Keep the app alive in the tray when all windows are closed. */
function keepRunningInTray() {}

app.on('window-all-closed', keepRunningInTray);
app.whenReady().then(startApplication);
