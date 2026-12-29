import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { SUPPORT_EMAIL } from '../constants';

describe('support address', () => {
  it('is on a domain that receives mail', () => {
    expect(SUPPORT_EMAIL).toMatch(/@thrivingwithmisophonia\.com$/);
  });

  it('is never written by hand on a page', () => {
    let found = '';
    try {
      found = execFileSync('git', ['grep', '-lE', '@misocalm\\.app|mailto:[a-z]', '--', 'app', 'src', 'public', ':!*.test.*'], { encoding: 'utf8' });
    } catch (error) {
      if (error.status !== 1) throw error; // 1 means nothing matched
    }
    expect(found).toBe('');
  });
});
