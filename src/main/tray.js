const path = require('path');
const { Tray, Menu, app, shell, nativeImage } = require('electron');
const { ensureDayFileExists } = require('../core/journal');

let trayInstance = null;
let trayJournalDirectory = null;
let trayShowBarCallback = null;
let trayHotkeyLabel = '';

/** Open today's journal file in the default editor, creating it when needed. */
function openTodayJournalFile() {
  const todayFilePath = ensureDayFileExists(trayJournalDirectory, new Date());
  shell.openPath(todayFilePath);
}

/** Open the journal directory in the file explorer. */
function openJournalDirectory() {
  shell.openPath(trayJournalDirectory);
}

/** Return true when the app is registered to start with Windows. */
function isLoginItemEnabled() {
  return app.getLoginItemSettings({ path: process.execPath, args: [app.getAppPath()] }).openAtLogin;
}

/** Toggle start-with-Windows and rebuild the menu to reflect the new state. */
function toggleLoginItem() {
  const shouldEnable = !isLoginItemEnabled();
  app.setLoginItemSettings({ openAtLogin: shouldEnable, path: process.execPath, args: [app.getAppPath()] });
  rebuildTrayMenu();
}

/** Show the capture bar from the tray. */
function showBarFromTray() {
  trayShowBarCallback();
}

/** Quit the application. */
function quitApplication() {
  app.quit();
}

/** Build and attach the tray context menu (French labels from the spec). */
function rebuildTrayMenu() {
  const contextMenu = Menu.buildFromTemplate([
    { label: `Saisir une entrée — ${trayHotkeyLabel}`, click: showBarFromTray },
    { type: 'separator' },
    { label: 'Ouvrir le journal du jour', click: openTodayJournalFile },
    { label: 'Ouvrir le dossier journal', click: openJournalDirectory },
    { type: 'separator' },
    { label: 'Démarrer avec Windows', type: 'checkbox', checked: isLoginItemEnabled(), click: toggleLoginItem },
    { label: 'Quitter', click: quitApplication },
  ]);
  trayInstance.setContextMenu(contextMenu);
}

/** Create the tray icon with its menu and double-click capture action. */
function createTray(journalDirectoryPath, showBarCallback, hotkeyLabel) {
  trayJournalDirectory = journalDirectoryPath;
  trayShowBarCallback = showBarCallback;
  trayHotkeyLabel = hotkeyLabel;
  const iconImage = nativeImage.createFromPath(path.join(__dirname, '..', '..', 'assets', 'icon.png'));
  trayInstance = new Tray(iconImage);
  trayInstance.setToolTip('Carnet — journal de bord');
  trayInstance.on('double-click', showBarFromTray);
  rebuildTrayMenu();
  return trayInstance;
}

module.exports = { createTray };
