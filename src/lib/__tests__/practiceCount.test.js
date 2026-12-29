import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../constants';
import { getPracticesCompleted, recordPracticeCompleted } from '../practiceCount';

describe('practice count', () => {
  beforeEach(() => localStorage.clear());

  it('starts at zero and adds one each time a practice is finished', () => {
    expect(getPracticesCompleted()).toBe(0);
    recordPracticeCompleted();
    recordPracticeCompleted();
    expect(getPracticesCompleted()).toBe(2);
  });

  it('reads a damaged value as zero', () => {
    localStorage.setItem(STORAGE_KEYS.PRACTICES_COMPLETED, 'oops');
    expect(getPracticesCompleted()).toBe(0);
  });
});
