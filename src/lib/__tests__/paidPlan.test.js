import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PAID_PLAN_OPEN } from '../constants';

const read = (...path) => readFileSync(join(process.cwd(), ...path), 'utf8');

describe('paid plan switch', () => {
  it('is closed until payments have been tested end to end', () => {
    expect(PAID_PLAN_OPEN).toBe(false);
  });

  it('is checked by the page and by the checkout route', () => {
    expect(read('app', '(app)', 'premium', 'page.jsx')).toContain('!PAID_PLAN_OPEN');
    expect(read('app', 'api', 'stripe', 'checkout', 'route.js')).toContain('!PAID_PLAN_OPEN');
  });
});
