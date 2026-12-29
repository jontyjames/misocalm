import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CRISIS_LINES } from '../crisisLines';

const read = (...path) => readFileSync(join(process.cwd(), ...path), 'utf8');

describe('crisis support', () => {
  it('has a number to tap for each country listed', () => {
    CRISIS_LINES.forEach((line) => expect(line.href).toMatch(/^tel:\d+$/));
    expect(CRISIS_LINES.map((line) => line.href)).toEqual(['tel:988', 'tel:116123', 'tel:131114', 'tel:1737']);
  });

  it('opens without an account', () => {
    expect(read('app', '(app)', 'resources', 'page.jsx')).not.toContain('useAuthGuard');
  });

  it('is linked from the screens people see before signing up', () => {
    expect(read('app', '(cosmic)', 'page.jsx')).toContain('ROUTES.RESOURCES');
    expect(read('app', '(cosmic)', 'onboarding', 'first-practice', 'page.jsx')).toContain('ROUTES.RESOURCES');
  });

  it('never sends someone who asked for support to a locked page', () => {
    const support = read('app', '(app)', 'log', 'support', 'page.jsx');
    expect(support).toMatch(/PAID_PLAN_OPEN\s*\?[\s\S]*ROUTES\.CHAT[\s\S]*:[\s\S]*ROUTES\.RESOURCES/);
  });

  it('is on the offline page', () => {
    const offline = read('public', 'offline.html');
    CRISIS_LINES.forEach((line) => {
      expect(offline).toContain(`href="${line.href}">${line.label.replace('&', '&amp;')}</a>`);
    });
  });

  it('shows an offline page that loads nothing else', () => {
    expect(read('public', 'sw.js')).toContain("const OFFLINE_URL = '/offline.html'");
    expect(read('public', 'offline.html')).not.toMatch(/<script|<link|src=|url\(/);
  });
});
