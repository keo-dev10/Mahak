import { describe, expect, it } from 'vitest';

import {
  RIALS_PER_TOMAN,
  convertCurrency,
  currencyToWords,
  formatCurrency,
  rialToToman,
  tomanToRial,
} from './currency';
import { formatNumber, numberToPersianWords, parseNumber } from './number';

describe('parseNumber', () => {
  it.each([
    ['12345', 12345],
    ['۱۲۳۴۵', 12345],
    ['١٢٣٤٥', 12345],
    ['۱۲۳4٥', 12345], // mixed scripts
    ['۱٬۲۵۰٬۰۰۰', 1250000], // Arabic thousands separator
    ['1,250,000', 1250000],
    ['۱،۲۵۰،۰۰۰', 1250000], // Arabic comma
    ['۱ ۲۵۰ ۰۰۰', 1250000], // spaces
    ['۱۲٫۵', 12.5], // Arabic decimal separator
    ['12.5', 12.5],
    ['.5', 0.5],
    ['5.', 5],
    ['-۳۰', -30],
    ['−۳۰', -30], // Unicode minus
    ['+۷', 7],
    ['‏۱۲۳‎', 123], // bidi marks
    ['۱‌۲۳', 123], // ZWNJ
    ['0', 0],
    ['۰۰۷', 7],
  ])('parses %j as %j', (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });

  it.each(['', '   ', 'abc', '۱۲abc', '1.2.3', '--5', '1e5', '۱۲-۳', '-', '.', '٫'])(
    'returns null for %j',
    (input) => {
      expect(parseNumber(input)).toBeNull();
    },
  );

  it('passes finite numbers through and rejects NaN and Infinity', () => {
    expect(parseNumber(42)).toBe(42);
    expect(parseNumber(Number.NaN)).toBeNull();
    expect(parseNumber(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('is the safe replacement for Number() on Persian input', () => {
    expect(Number('۱۲۳۴۵')).toBeNaN();
    expect(parseNumber('۱۲۳۴۵')).toBe(12345);
  });
});

describe('formatNumber', () => {
  it('groups thousands and uses Persian digits by default', () => {
    expect(formatNumber(1250000)).toBe('۱٬۲۵۰٬۰۰۰');
    expect(formatNumber(999)).toBe('۹۹۹');
    expect(formatNumber(1000)).toBe('۱٬۰۰۰');
    expect(formatNumber(0)).toBe('۰');
  });

  it('supports Latin output', () => {
    expect(formatNumber(1250000, { persianDigits: false })).toBe('1,250,000');
    expect(formatNumber(-1234.5, { persianDigits: false })).toBe('-1,234.5');
  });

  it('formats decimals with the Persian decimal separator', () => {
    expect(formatNumber(1234.5)).toBe('۱٬۲۳۴٫۵');
    expect(formatNumber(1234.5, { decimals: 2 })).toBe('۱٬۲۳۴٫۵۰');
    expect(formatNumber(0.126, { decimals: 2, persianDigits: false })).toBe('0.13');
  });

  it('can turn grouping off', () => {
    expect(formatNumber(1250000, { grouping: false })).toBe('۱۲۵۰۰۰۰');
  });

  it('handles negatives, negative zero and values that round to zero', () => {
    expect(formatNumber(-1250000)).toBe('-۱٬۲۵۰٬۰۰۰');
    expect(formatNumber(-0)).toBe('۰');
    expect(formatNumber(-0.001, { decimals: 2 })).toBe('۰٫۰۰');
  });

  it('never uses exponent notation', () => {
    expect(formatNumber(1e21, { persianDigits: false })).toBe('1,000,000,000,000,000,000,000');
    expect(formatNumber(1e-7, { persianDigits: false })).toBe('0.0000001');
  });

  it('returns an empty string for non-finite values', () => {
    expect(formatNumber(Number.NaN)).toBe('');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('');
  });

  it('is the inverse of parseNumber', () => {
    for (const value of [0, 7, 1234, 1250000, -987654321, 12.75]) {
      expect(parseNumber(formatNumber(value))).toBe(value);
    }
  });
});

describe('numberToPersianWords', () => {
  it.each([
    [0, 'صفر'],
    [1, 'یک'],
    [10, 'ده'],
    [11, 'یازده'],
    [19, 'نوزده'],
    [20, 'بیست'],
    [21, 'بیست و یک'],
    [99, 'نود و نه'],
    [100, 'صد'],
    [101, 'صد و یک'],
    [123, 'صد و بیست و سه'],
    [200, 'دویست'],
    [900, 'نهصد'],
    [1000, 'هزار'],
    [1001, 'هزار و یک'],
    [1405, 'هزار و چهارصد و پنج'],
    [2000, 'دو هزار'],
    [2500, 'دو هزار و پانصد'],
    [12000, 'دوازده هزار'],
    [100000, 'صد هزار'],
    [1000000, 'یک میلیون'],
    [1250000, 'یک میلیون و دویست و پنجاه هزار'],
    [1000001, 'یک میلیون و یک'],
    [2000000000, 'دو میلیارد'],
    [1000000000000, 'یک تریلیون'],
    [-5, 'منفی پنج'],
    [-1250000, 'منفی یک میلیون و دویست و پنجاه هزار'],
    [
      123456789,
      'صد و بیست و سه میلیون و چهارصد و پنجاه و شش هزار و هفتصد و هشتاد و نه',
    ],
  ])('%i → %s', (value, words) => {
    expect(numberToPersianWords(value)).toBe(words);
  });

  it('handles the largest safe integer', () => {
    expect(numberToPersianWords(Number.MAX_SAFE_INTEGER)).toBe(
      'نه کوادریلیون و هفت تریلیون و صد و نود و نه میلیارد و دویست و پنجاه و چهار میلیون و هفتصد و چهل هزار و نهصد و نود و یک',
    );
  });

  it('throws for non-integers and unsafe integers', () => {
    expect(() => numberToPersianWords(1.5)).toThrow(RangeError);
    expect(() => numberToPersianWords(Number.NaN)).toThrow(RangeError);
    expect(() => numberToPersianWords(2 ** 60)).toThrow(RangeError);
  });
});

describe('currency', () => {
  it('converts between Rial and Toman', () => {
    expect(RIALS_PER_TOMAN).toBe(10);
    expect(tomanToRial(1250)).toBe(12500);
    expect(rialToToman(12500)).toBe(1250);
    expect(rialToToman(15)).toBe(1.5);
    expect(convertCurrency(100, 'toman', 'rial')).toBe(1000);
    expect(convertCurrency(1000, 'rial', 'toman')).toBe(100);
    expect(convertCurrency(100, 'toman', 'toman')).toBe(100);
  });

  it('formats with the unit label', () => {
    expect(formatCurrency(1250000, 'toman')).toBe('۱٬۲۵۰٬۰۰۰ تومان');
    expect(formatCurrency(12500000, 'rial')).toBe('۱۲٬۵۰۰٬۰۰۰ ریال');
    expect(formatCurrency(1250000, 'toman', { persianDigits: false })).toBe('1,250,000 تومان');
    expect(formatCurrency(1250000, 'toman', { withUnit: false })).toBe('۱٬۲۵۰٬۰۰۰');
    expect(formatCurrency(Number.NaN, 'toman')).toBe('');
  });

  it('spells amounts with the unit', () => {
    expect(currencyToWords(2500, 'toman')).toBe('دو هزار و پانصد تومان');
    expect(currencyToWords(25000, 'rial')).toBe('بیست و پنج هزار ریال');
    expect(() => currencyToWords(2.5, 'toman')).toThrow(RangeError);
  });
});
