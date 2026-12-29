import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => []);
const refuse = vi.hoisted(() => ({ next: null }));

vi.mock('../supabase', () => {
  const client = {
    from: (table) => {
      const op = { table, action: 'select' };
      const chain = new Proxy({}, {
        get: (_, method) => {
          if (method === 'then') return undefined;
          if (method === 'op') return op;
          return (...args) => {
            if (['upsert', 'insert', 'delete'].includes(method)) op.action = method;
            if (method === 'not') op.keep = args[2];
            return chain;
          };
        },
      });
      return chain;
    },
  };
  return {
    db: {
      query: async (build) => {
        const { op } = build(client);
        calls.push(`${op.action} ${op.table}`);
        if (refuse.next === `${op.action} ${op.table}`) return { data: null, error: 'dropped' };
        return { data: op.action === 'select' ? [{ id: 'sound-1' }] : null, error: null };
      },
      insert: vi.fn(),
    },
  };
});

import { userTriggerService } from '../userTriggerService';

describe('saving someone\'s sounds', () => {
  beforeEach(() => {
    calls.length = 0;
    refuse.next = null;
  });

  it('adds the new list before removing the old one', async () => {
    const { error } = await userTriggerService.saveUserTriggers('user-1', ['Chewing']);
    expect(error).toBeNull();
    expect(calls).toEqual(['select triggers', 'upsert user_triggers', 'delete user_triggers']);
  });

  it('removes nothing when the new list could not be saved', async () => {
    refuse.next = 'upsert user_triggers';
    const { error } = await userTriggerService.saveUserTriggers('user-1', ['Chewing']);
    expect(error).toBe('dropped');
    expect(calls).not.toContain('delete user_triggers');
  });

  it('says so when a sound could not be looked up', async () => {
    refuse.next = 'select triggers';
    const { error } = await userTriggerService.saveUserTriggers('user-1', ['Chewing']);
    expect(error).toBe('dropped');
    expect(calls).toEqual(['select triggers']);
  });
});
