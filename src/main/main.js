const path = require('path');
const { app, globalShortcut, Notification } = require('electron');
const { loadConfig, resolveJournalDirectory, DEFAULT_CONFIG, formatHotkeyDisplayLabel } = require('../core/config');
const { registerIpcHandlers } = require('./ipc');
const { createTray } = require('./tray');
const windowControl = require('./window');

const CONFIG_FILE_PATH = path.join(__dirname, '..', '..', 'config.json');

let mainBarWindow = null;

/** Show the capture bar window. */
function showCaptureBar() {
  windowControl.showBarWindow(mainBarWindow);
}

/** Hide the capture bar when it loses focus, keeping the typed text. */
function handleWindowBlur() {
  windowControl.hideBarWindow(mainBarWindow);
}

/** Display a Windows notification from Carnet. */
function notifyUser(bodyText) {
  new Notification({ title: 'Carnet', body: bodyText }).show();
}

/** Try to register the accelerator for the capture bar; return false when it throws or is rejected. */
function tryRegisterHotkey(hotkeyAccelerator) {
  try {
    return globalShortcut.register(hotkeyAccelerator, showCaptureBar);
  } catch {
    return false;
  }
}

/** Build the whole app: config, window, IPC, tray, hotkey, startup notifications. */
function startApplication() {
  app.setAppUserModelId('com.erwann.carnet');
  const { config, isFallback } = loadConfig(CONFIG_FILE_PATH);
  const journalDirectoryPath = resolveJournalDirectory(CONFIG_FILE_PATH, config.journalDir);
  mainBarWindow = windowControl.createBarWindow();
  mainBarWindow.on('blur', handleWindowBlur);
  registerIpcHandlers(mainBarWindow, journalDirectoryPath);
  createTray(journalDirectoryPath, showCaptureBar, formatHotkeyDisplayLabel(config.hotkey));
  const isConfiguredHotkeyRegistered = tryRegisterHotkey(config.hotkey);
  if (!isConfiguredHotkeyRegistered) {
    if (config.hotkey !== DEFAULT_CONFIG.hotkey) tryRegisterHotkey(DEFAULT_CONFIG.hotkey);
    notifyUser(`Raccourci ${formatHotkeyDisplayLabel(config.hotkey)} indisponible — modifiez-le dans config.json.`);
  }
  if (isFallback) notifyUser('config.json invalide — valeurs par défaut utilisées.');
}

/** Release the global shortcut before quitting. */
function releaseGlobalShortcuts() {
  globalShortcut.unregisterAll();
}

/** Keep the app alive in the tray when all windows are closed. */
function keepRunningInTray() {}

const hasSingleInstanceLock = app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
  return;
}

app.on('second-instance', showCaptureBar);
app.on('window-all-closed', keepRunningInTray);
app.on('will-quit', releaseGlobalShortcuts);
app.whenReady().then(startApplication);
