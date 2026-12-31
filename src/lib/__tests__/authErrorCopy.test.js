import { describe, expect, it } from 'vitest';
import { sendCodeMessage, sessionMessage, verifyCodeMessage } from '../authErrorCopy';

describe('sign-in messages', () => {
  it.each(['Request timed out after 10000ms', 'Failed to fetch', 'Load failed', 'NetworkError'])(
    'talks about the connection for "%s"',
    (raw) => {
      expect(sendCodeMessage(raw)).toMatch(/internet/);
      expect(verifyCodeMessage(raw)).toMatch(/internet/);
      expect(sessionMessage(raw)).toMatch(/internet/);
    }
  );

  it('points at the email address when that is the problem', () => {
    expect(sendCodeMessage('Unable to validate email address: invalid format')).toMatch(/email address/);
  });

  it('never repeats what the service said', () => {
    const raw = 'Token has expired or is invalid';
    expect(verifyCodeMessage(raw)).toBe("That code didn't work. Check your email and try again.");
    expect(sendCodeMessage('Error sending confirmation email')).not.toContain('Error');
    expect(sendCodeMessage(undefined)).toMatch(/try again/);
  });
});
