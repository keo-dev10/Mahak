import { describe, expect, it } from 'vitest';

import { hasDigits, toLatinDigits, toPersianDigits } from './digits';

describe('toPersianDigits', () => {
  it.each([
    ['0123456789', '۰۱۲۳۴۵۶۷۸۹'],
    ['٠١٢٣٤٥٦٧٨٩', '۰۱۲۳۴۵۶۷۸۹'],
    ['۰۱۲۳۴۵۶۷۸۹', '۰۱۲۳۴۵۶۷۸۹'],
    ['ص ۱۲:30', 'ص ۱۲:۳۰'],
    ['', ''],
  ])('%j → %j', (input, expected) => {
    expect(toPersianDigits(input)).toBe(expected);
  });

  it('accepts numbers', () => {
    expect(toPersianDigits(1405)).toBe('۱۴۰۵');
    expect(toPersianDigits(-3.5)).toBe('-۳.۵');
  });
});

describe('toLatinDigits', () => {
  it.each([
    ['۰۱۲۳۴۵۶۷۸۹', '0123456789'],
    ['٠١٢٣٤٥٦٧٨٩', '0123456789'],
    ['۱۲ و ٣٤ و 56', '12 و 34 و 56'],
    ['بدون رقم', 'بدون رقم'],
  ])('%j → %j', (input, expected) => {
    expect(toLatinDigits(input)).toBe(expected);
  });

  it('accepts numbers', () => {
    expect(toLatinDigits(42)).toBe('42');
  });

  it('round-trips with toPersianDigits', () => {
    expect(toLatinDigits(toPersianDigits('0912 345 6789'))).toBe('0912 345 6789');
  });
});

describe('hasDigits', () => {
  it('detects digits of all three scripts', () => {
    expect(hasDigits('a1')).toBe(true);
    expect(hasDigits('م۲')).toBe(true);
    expect(hasDigits('ع٣')).toBe(true);
    expect(hasDigits('سلام')).toBe(false);
    expect(hasDigits('')).toBe(false);
  });
});
