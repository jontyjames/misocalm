import { describe, expect, it } from 'vitest';
import { spokenGuide } from '../spokenGuide';

describe('spokenGuide', () => {
  it('says the same words all the way through a countdown', () => {
    ['breathe out', 'breathe out\n3', 'breathe out\n0'].forEach((line) => {
      expect(spokenGuide(line)).toBe('breathe out');
    });
  });

  it('stays quiet when the line is only a number', () => {
    expect(spokenGuide('3')).toBe('');
  });

  it('leaves every other line alone', () => {
    expect(spokenGuide('tap the screen\nwith each beat')).toBe('tap the screen\nwith each beat');
    expect(spokenGuide('')).toBe('');
    expect(spokenGuide(undefined)).toBe('');
  });
});
