/**
 * Sign-in messages in plain words.
 * The service answers in computer language; people should never have to read it.
 */

const CONNECTION = "We couldn't connect just now. Check your internet, then try again.";
const SEND_FAILED = "We couldn't send a code just now. Please try again in a moment.";
const BAD_EMAIL = "That email address didn't work. Check it, then try again.";
const BAD_CODE = "That code didn't work. Check your email and try again.";

export const RESEND_TOO_SOON = 'A code may already be on its way. Wait a minute, then try again.';

function isConnectionProblem(message) {
  return /timed out|failed to fetch|fetch failed|network|load failed/i.test(message);
}

export function sendCodeMessage(raw = '') {
  if (isConnectionProblem(raw)) return CONNECTION;
  if (/email/i.test(raw) && /invalid|validate/i.test(raw)) return BAD_EMAIL;
  return SEND_FAILED;
}

export function sessionMessage(raw = '') {
  return isConnectionProblem(raw) ? CONNECTION : "We couldn't open your space just now. Please try again in a moment.";
}

export function verifyCodeMessage(raw = '') {
  return isConnectionProblem(raw) ? CONNECTION : BAD_CODE;
}
