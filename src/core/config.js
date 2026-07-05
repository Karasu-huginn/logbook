const fs = require('fs');
const path = require('path');

const DEFAULT_CONFIG = Object.freeze({ hotkey: 'Control+Alt+L', journalDir: '../journal' });

/** Return true when the parsed config value has the expected shape. */
function isValidConfigShape(parsedValue) {
  if (typeof parsedValue !== 'object' || parsedValue === null) return false;
  if (typeof parsedValue.hotkey !== 'string' || parsedValue.hotkey.trim() === '') return false;
  if (typeof parsedValue.journalDir !== 'string' || parsedValue.journalDir.trim() === '') return false;
  return true;
}

/** Return {config, isFallback}; create the file with defaults when missing, fall back on invalid content. */
function loadConfig(configFilePath) {
  if (!fs.existsSync(configFilePath)) {
    fs.writeFileSync(configFilePath, `${JSON.stringify(DEFAULT_CONFIG, null, 2)}\n`, 'utf8');
    return { config: { ...DEFAULT_CONFIG }, isFallback: false };
  }
  try {
    const parsedValue = JSON.parse(fs.readFileSync(configFilePath, 'utf8'));
    if (!isValidConfigShape(parsedValue)) return { config: { ...DEFAULT_CONFIG }, isFallback: true };
    return { config: { hotkey: parsedValue.hotkey, journalDir: parsedValue.journalDir }, isFallback: false };
  } catch {
    return { config: { ...DEFAULT_CONFIG }, isFallback: true };
  }
}

/** Return the absolute journal directory, resolving relative values from the config file's folder. */
function resolveJournalDirectory(configFilePath, journalDirValue) {
  if (path.isAbsolute(journalDirValue)) return journalDirValue;
  return path.resolve(path.dirname(configFilePath), journalDirValue);
}

/** Return "Ctrl" for the "Control" modifier segment, or the segment unchanged. */
function abbreviateModifierSegment(acceleratorSegment) {
  return acceleratorSegment === 'Control' ? 'Ctrl' : acceleratorSegment;
}

/** Return the accelerator in display form, e.g. "Control+Alt+L" -> "Ctrl+Alt+L". */
function formatHotkeyDisplayLabel(hotkeyAccelerator) {
  return hotkeyAccelerator.split('+').map(abbreviateModifierSegment).join('+');
}

module.exports = { DEFAULT_CONFIG, loadConfig, resolveJournalDirectory, formatHotkeyDisplayLabel };
