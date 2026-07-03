const { app } = require('electron');
const windowControl = require('./window');

let mainBarWindow = null;

/** Create the window and show the bar immediately (temporary until Task 8 wires the hotkey). */
function startApplication() {
  mainBarWindow = windowControl.createBarWindow();
  mainBarWindow.webContents.on('did-finish-load', showCaptureBar);
}

/** Show the capture bar window. */
function showCaptureBar() {
  windowControl.showBarWindow(mainBarWindow);
}

/** Keep the app alive in the tray when all windows are closed. */
function keepRunningInTray() {}

app.on('window-all-closed', keepRunningInTray);
app.whenReady().then(startApplication);
