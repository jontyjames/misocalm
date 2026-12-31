/**
 * Sign-in messages in plain words.
 * The service answers in computer language; people should never have to read it.
 */

const CONNECTION = "We couldn't connect just now. Check your internet, then try again.";
const SEND_FAILED = "We couldn't send a code just now. Please try again in a moment.";
const BAD_EMAIL = "That email address didn't work. Check it, then try again.";
const BAD_CODE = "That code didn't work. Check your email and try again.";

function isConnectionProblem(message) {
  return /timed out|failed to fetch|fetch failed|network|load failed/i.test(message);
}

export function sendCodeMessage(raw = '') {
  if (isConnectionProblem(raw)) return CONNECTION;
  if (/email/i.test(raw) && /invalid|validate/i.test(raw)) return BAD_EMAIL;
  return SEND_FAILED;
}

export function verifyCodeMessage(raw = '') {
  return isConnectionProblem(raw) ? CONNECTION : BAD_CODE;
}
