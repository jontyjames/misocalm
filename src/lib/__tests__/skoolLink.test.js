import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { EXTERNAL_URLS } from '../constants';

describe('community link', () => {
  it('points at the live Skool page', () => {
    expect(EXTERNAL_URLS.SKOOL_COMMUNITY).toBe('https://www.skool.com/thriving-with-misophonia-2311');
  });

  it('is written once, in constants.js', () => {
    const files = execFileSync('git', ['grep', '-l', 'skool.com/thriving', '--', 'app', 'src', ':!*.test.js'], { encoding: 'utf8' });
    expect(files.trim().split('\n')).toEqual(['src/lib/constants.js']);
  });
});
