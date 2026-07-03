const { contextBridge, ipcRenderer } = require('electron');

/** Send the entry to the main process and return its {status, message} result. */
function saveEntry(entryPayload) {
  return ipcRenderer.invoke('save-entry', entryPayload);
}

/** Ask the main process to hide the capture bar. */
function requestHideBar() {
  ipcRenderer.send('hide-bar');
}

/** Register a callback fired every time the bar is shown. */
function onBarShown(barShownCallback) {
  ipcRenderer.on('bar-shown', barShownCallback);
}

contextBridge.exposeInMainWorld('carnet', { saveEntry, requestHideBar, onBarShown });
