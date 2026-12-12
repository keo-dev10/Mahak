import { describe, expect, it } from 'vitest';

import {
  caretAfter,
  clampNumber,
  formatTyped,
  numberToTyped,
  roundTo,
  sanitizeTyped,
  settleTyped,
  significantBefore,
  typedToNumber,
} from './number-field';

const whole = { decimals: 0, allowNegative: false };
const money = { decimals: 2, allowNegative: true };
const persian = { persianDigits: true, grouping: true };
const latin = { persianDigits: false, grouping: true };

describe('sanitizeTyped', () => {
  it.each([
    ['1234', '1234'],
    ['۱۲۳۴', '1234'], // Persian
    ['١٢٣٤', '1234'], // Arabic-Indic
    ['۱٬۲۳۴', '1234'], // grouping separator
    ['1,234', '1234'],
    ['1 234', '1234'],
    ['12abc34', '1234'],
    ['0007', '7'],
    ['0', '0'],
    ['00', '0'],
  ])('%j keeps the digits: %j', (raw, integer) => {
    expect(sanitizeTyped(raw, whole)).toEqual({ negative: false, integer, fraction: null });
  });

  it('ignores the decimal separator when no decimals are allowed', () => {
    expect(sanitizeTyped('12.5', whole)).toEqual({ negative: false, integer: '125', fraction: null });
  });

  it('reads both decimal separators and caps the fraction', () => {
    expect(sanitizeTyped('1٫2345', money).fraction).toBe('23');
    expect(sanitizeTyped('1.2345', money).fraction).toBe('23');
    expect(sanitizeTyped('1.2.3', money)).toEqual({ negative: false, integer: '1', fraction: '23' });
  });

  it('keeps a trailing separator while typing', () => {
    expect(sanitizeTyped('12.', money)).toEqual({ negative: false, integer: '12', fraction: '' });
  });

  it('accepts a leading minus only when allowed', () => {
    expect(sanitizeTyped('-5', money).negative).toBe(true);
    expect(sanitizeTyped('−5', money).negative).toBe(true); // Unicode minus
    expect(sanitizeTyped('-5', whole).negative).toBe(false);
    expect(sanitizeTyped('5-', money).negative).toBe(false); // not at the start
  });

  it('limits the integer part so the number stays exact', () => {
    expect(sanitizeTyped('1'.repeat(30), whole).integer).toHaveLength(15);
  });
});

describe('formatTyped', () => {
  it('groups thousands and uses Persian digits and separators', () => {
    expect(formatTyped({ negative: false, integer: '1250000', fraction: null }, persian)).toBe('۱٬۲۵۰٬۰۰۰');
    expect(formatTyped({ negative: false, integer: '1234', fraction: '5' }, persian)).toBe('۱٬۲۳۴٫۵');
  });

  it('can use Latin digits and skip grouping', () => {
    expect(formatTyped({ negative: false, integer: '1250000', fraction: null }, latin)).toBe('1,250,000');
    expect(formatTyped({ negative: false, integer: '1250000', fraction: null }, { persianDigits: false, grouping: false })).toBe('1250000');
  });

  it('handles half-typed states', () => {
    expect(formatTyped({ negative: false, integer: '', fraction: null }, persian)).toBe('');
    expect(formatTyped({ negative: true, integer: '', fraction: null }, persian)).toBe('-');
    expect(formatTyped({ negative: false, integer: '', fraction: '' }, persian)).toBe('۰٫');
    expect(formatTyped({ negative: false, integer: '12', fraction: '' }, latin)).toBe('12.');
    expect(formatTyped({ negative: true, integer: '1500', fraction: null }, latin)).toBe('-1,500');
  });
});

describe('typedToNumber', () => {
  it.each([
    [{ negative: false, integer: '', fraction: null }, null],
    [{ negative: true, integer: '', fraction: null }, null],
    [{ negative: false, integer: '12', fraction: '' }, 12],
    [{ negative: false, integer: '', fraction: '5' }, 0.5],
    [{ negative: true, integer: '1500', fraction: '25' }, -1500.25],
  ])('%j → %j', (typed, expected) => {
    expect(typedToNumber(typed)).toBe(expected);
  });
});

describe('numberToTyped and settleTyped', () => {
  it('round-trips a number through the display text', () => {
    const text = formatTyped(numberToTyped(1234567.5, money), persian);
    expect(text).toBe('۱٬۲۳۴٬۵۶۷٫۵');
    expect(typedToNumber(sanitizeTyped(text, money))).toBe(1234567.5);
  });

  it('never shows exponent notation', () => {
    expect(formatTyped(numberToTyped(1e21, { decimals: 0, allowNegative: false }), latin)).not.toMatch(/e/i);
  });

  it('rounds to the allowed decimals', () => {
    expect(numberToTyped(1.239, money).fraction).toBe('24');
  });

  it('drops a dangling separator', () => {
    expect(settleTyped({ negative: false, integer: '5', fraction: '' }).fraction).toBeNull();
    expect(settleTyped({ negative: false, integer: '5', fraction: '5' }).fraction).toBe('5');
  });
});

describe('helpers', () => {
  it('clamps and rounds', () => {
    expect(clampNumber(5, 10, undefined)).toBe(10);
    expect(clampNumber(500, undefined, 100)).toBe(100);
    expect(clampNumber(50, 10, 100)).toBe(50);
    expect(roundTo(0.1 + 0.2, 2)).toBe(0.3);
  });

  it('maps the caret across grouping separators', () => {
    // «۱٬۲۳۴»: caret after the second digit has 2 significant characters before it.
    expect(significantBefore('۱٬۲۳۴', 3)).toBe(2);
    expect(caretAfter('۱٬۲۳۴', 2)).toBe(3);
    expect(caretAfter('۱٬۲۳۴', 0)).toBe(0);
    expect(caretAfter('۱٬۲۳۴', 99)).toBe(5);
  });
});
