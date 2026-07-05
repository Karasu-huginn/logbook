import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_CONFIG, loadConfig, resolveJournalDirectory, formatHotkeyDisplayLabel } from '../src/core/config.js';

let tempDir;
beforeEach(() => { tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'carnet-config-')); });

describe('loadConfig', () => {
  it('creates the file with defaults when missing', () => {
    const configPath = path.join(tempDir, 'config.json');
    const { config, isFallback } = loadConfig(configPath);
    expect(config).toEqual({ hotkey: 'Control+Alt+L', journalDir: '../journal' });
    expect(isFallback).toBe(false);
    expect(JSON.parse(fs.readFileSync(configPath, 'utf8'))).toEqual(DEFAULT_CONFIG);
  });

  it('returns the file values when valid', () => {
    const configPath = path.join(tempDir, 'config.json');
    fs.writeFileSync(configPath, JSON.stringify({ hotkey: 'Alt+Space', journalDir: 'D:\\notes' }), 'utf8');
    const { config, isFallback } = loadConfig(configPath);
    expect(config).toEqual({ hotkey: 'Alt+Space', journalDir: 'D:\\notes' });
    expect(isFallback).toBe(false);
  });

  it('falls back on invalid JSON', () => {
    const configPath = path.join(tempDir, 'config.json');
    fs.writeFileSync(configPath, '{pas du json', 'utf8');
    const { config, isFallback } = loadConfig(configPath);
    expect(config).toEqual(DEFAULT_CONFIG);
    expect(isFallback).toBe(true);
  });

  it('falls back when a key is missing or empty', () => {
    const configPath = path.join(tempDir, 'config.json');
    fs.writeFileSync(configPath, JSON.stringify({ hotkey: '' }), 'utf8');
    const { config, isFallback } = loadConfig(configPath);
    expect(config).toEqual(DEFAULT_CONFIG);
    expect(isFallback).toBe(true);
  });
});

describe('resolveJournalDirectory', () => {
  it('keeps absolute paths', () => {
    expect(resolveJournalDirectory('C:\\app\\config.json', 'D:\\notes')).toBe('D:\\notes');
  });
  it('resolves relative paths from the config file directory', () => {
    expect(resolveJournalDirectory(path.join('C:', 'app', 'config.json'), '../journal'))
      .toBe(path.resolve(path.join('C:', 'app'), '../journal'));
  });
});

describe('formatHotkeyDisplayLabel', () => {
  it('maps the Control modifier to Ctrl', () => {
    expect(formatHotkeyDisplayLabel('Control+Alt+L')).toBe('Ctrl+Alt+L');
  });
  it('leaves other accelerators untouched', () => {
    expect(formatHotkeyDisplayLabel('Alt+Space')).toBe('Alt+Space');
  });
});
