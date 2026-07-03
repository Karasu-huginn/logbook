import { describe, it, expect } from 'vitest';
import { generateIconPngBuffer } from '../scripts/make-icon.js';

describe('generateIconPngBuffer', () => {
  it('starts with the PNG signature', () => {
    const pngBuffer = generateIconPngBuffer();
    expect([...pngBuffer.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  });
  it('declares an IHDR chunk right after the signature', () => {
    const pngBuffer = generateIconPngBuffer();
    expect(pngBuffer.subarray(12, 16).toString('ascii')).toBe('IHDR');
  });
  it('is a plausible non-empty image', () => {
    expect(generateIconPngBuffer().length).toBeGreaterThan(60);
  });
});
