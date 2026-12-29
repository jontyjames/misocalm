import { describe, expect, it } from 'vitest';
import { isRobot } from '../analytics';

const phone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const laptop = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36';

describe('leaving robots out of the counts', () => {
  it('counts people', () => {
    [phone, laptop, `${phone} Instagram 400.0`, 'Mozilla/5.0 (Linux; Android 13; CUBOT P80) Mobile Safari/537.36'].forEach((userAgent) => {
      expect(isRobot({ userAgent, webdriver: false })).toBe(false);
    });
  });

  it('leaves out crawlers and test browsers', () => {
    [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      laptop.replace('Chrome', 'HeadlessChrome'),
      'vercel-screenshot/1.0',
    ].forEach((userAgent) => expect(isRobot({ userAgent })).toBe(true));
    expect(isRobot({ userAgent: laptop, webdriver: true })).toBe(true);
  });
});
