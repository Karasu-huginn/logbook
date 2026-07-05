const path = require('path');
const { BrowserWindow, screen } = require('electron');

const BAR_WINDOW_WIDTH = 600;
const BAR_WINDOW_HEIGHT = 400;

/** Create the hidden frameless always-on-top capture-bar window. */
function createBarWindow() {
  const barWindow = new BrowserWindow({
    width: BAR_WINDOW_WIDTH,
    height: BAR_WINDOW_HEIGHT,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  barWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  return barWindow;
}

/** Center the bar horizontally at 35% screen height, show it and notify the renderer. */
function showBarWindow(barWindow) {
  if (barWindow === null) return;
  const workArea = screen.getPrimaryDisplay().workArea;
  const xPosition = workArea.x + Math.round((workArea.width - BAR_WINDOW_WIDTH) / 2);
  const yPosition = workArea.y + Math.round(workArea.height * 0.35);
  barWindow.setPosition(xPosition, yPosition);
  barWindow.show();
  barWindow.focus();
  barWindow.webContents.send('bar-shown');
}

/** Hide the capture bar, keeping its renderer state intact. */
function hideBarWindow(barWindow) {
  if (barWindow === null) return;
  if (barWindow.isVisible()) barWindow.hide();
}

module.exports = { createBarWindow, showBarWindow, hideBarWindow };
