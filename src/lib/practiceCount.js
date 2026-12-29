/**
 * How many practices have been finished on this device.
 * Kept in the browser, so it works offline and needs no account.
 */

import { STORAGE_KEYS } from './constants';

export function getPracticesCompleted() {
  try {
    const count = parseInt(localStorage.getItem(STORAGE_KEYS.PRACTICES_COMPLETED), 10);
    return count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

export function recordPracticeCompleted() {
  try {
    localStorage.setItem(STORAGE_KEYS.PRACTICES_COMPLETED, String(getPracticesCompleted() + 1));
  } catch { /* storage unavailable */ }
}
