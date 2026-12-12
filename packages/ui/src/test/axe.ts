import { expect } from 'vitest';
import { axe } from 'vitest-axe';

/**
 * Fails with a readable list of rule ids when axe finds violations.
 * (jsdom has no layout, so axe's color-contrast rule cannot run here; contrast is covered by
 * the token tests in @keo/tokens.)
 */
export async function expectNoA11yViolations(container: Element): Promise<void> {
  const results = await axe(container);
  expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
}
