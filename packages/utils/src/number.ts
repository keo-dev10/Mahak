import { toLatinDigits, toPersianDigits } from './digits';

// Bidi marks, ZWNJ, and every kind of space: all are noise inside a typed number.
const NOISE = /[\s ​-‏‪-‮⁦-⁩﻿]/g;
// Thousands separators: Latin comma, Arabic thousands separator, Arabic comma.
const THOUSANDS = /[,٬،]/g;
const MINUS_SIGNS = /[−–—٭]/g;
const DECIMAL_SEPARATOR_ARABIC = /٫/g;
const VALID_NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

/**
 * Parses a number typed in any digit script.
 *
 * Accepts Persian/Arabic/Latin digits, thousands separators (`,` `٬` `،`), the Arabic decimal
 * separator `٫`, and Unicode minus signs. A dot is always the decimal separator.
 * Returns `null` for empty or invalid input instead of `NaN`.
 */
export function parseNumber(input: string | number): number | null {
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;

  const cleaned = toLatinDigits(input)
    .replace(NOISE, '')
    .replace(MINUS_SIGNS, '-')
    .replace(DECIMAL_SEPARATOR_ARABIC, '.')
    .replace(THOUSANDS, '');

  if (!VALID_NUMBER.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export interface FormatNumberOptions {
  /** Output Persian digits (default `true`). */
  persianDigits?: boolean;
  /** Group digits by thousands (default `true`). */
  grouping?: boolean;
  /** Fixed number of fraction digits. By default the value is printed as-is (up to 20 digits). */
  decimals?: number;
}

/**
 * Formats a number with thousands separators.
 * Persian output uses `٬` and `٫`; Latin output uses `,` and `.`.
 * Never uses exponent notation. Non-finite values return an empty string.
 */
export function formatNumber(value: number, options: FormatNumberOptions = {}): string {
  if (!Number.isFinite(value)) return '';
  const { persianDigits = true, grouping = true, decimals } = options;

  const plain = value.toLocaleString('en-US', {
    useGrouping: false,
    minimumFractionDigits: decimals ?? 0,
    maximumFractionDigits: decimals ?? 20,
  });

  // "-0" and values that round to zero must not keep their sign.
  const negative = plain.startsWith('-') && /[1-9]/.test(plain);
  const [integer = '0', fraction] = plain.replace('-', '').split('.');

  const groupSeparator = persianDigits ? '٬' : ',';
  const decimalSeparator = persianDigits ? '٫' : '.';
  const groupedInteger = grouping
    ? integer.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator)
    : integer;

  const text = `${negative ? '-' : ''}${groupedInteger}${fraction ? decimalSeparator + fraction : ''}`;
  return persianDigits ? toPersianDigits(text) : text;
}

const ONES = [
  '', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده',
  'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده',
] as const;
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'] as const;
const HUNDREDS = [
  '', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد',
] as const;
const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون', 'کوادریلیون'] as const;

const word = (list: readonly string[], index: number): string => list[index] ?? '';

function groupToWords(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds > 0) parts.push(word(HUNDREDS, hundreds));
  if (rest > 0 && rest < 20) {
    parts.push(word(ONES, rest));
  } else if (rest >= 20) {
    parts.push(word(TENS, Math.floor(rest / 10)));
    if (rest % 10 > 0) parts.push(word(ONES, rest % 10));
  }
  return parts.join(' و ');
}

/**
 * Spells an integer in Persian, e.g. `1250000` → «یک میلیون و دویست و پنجاه هزار».
 * Accepts any safe integer (up to about 9 کوادریلیون). Throws a `RangeError` otherwise.
 */
export function numberToPersianWords(value: number): string {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError('numberToPersianWords expects a safe integer');
  }
  if (value === 0) return 'صفر';
  if (value < 0) return `منفی ${numberToPersianWords(-value)}`;

  const groups: number[] = [];
  for (let rest = value; rest > 0; rest = Math.floor(rest / 1000)) groups.push(rest % 1000);

  const parts: string[] = [];
  for (let scale = groups.length - 1; scale >= 0; scale -= 1) {
    const group = groups[scale] ?? 0;
    if (group === 0) continue;
    // «هزار» alone means 1000; «یک میلیون» keeps the one.
    if (scale === 1 && group === 1) parts.push(word(SCALES, 1));
    else parts.push(scale === 0 ? groupToWords(group) : `${groupToWords(group)} ${word(SCALES, scale)}`);
  }
  return parts.join(' و ');
}
