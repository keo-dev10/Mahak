import { toLatinDigits, toPersianDigits } from '@keo/utils';

/** What the user has typed, split into parts so half-typed input such as «12.» or «-» survives. */
export interface TypedNumber {
  negative: boolean;
  /** Integer digits without leading zeros (an empty string means nothing typed yet). */
  integer: string;
  /** `null` when no decimal separator was typed; `''` right after the separator. */
  fraction: string | null;
}

export interface SanitizeOptions {
  /** Most fraction digits allowed. `0` removes the decimal separator entirely. */
  decimals: number;
  allowNegative: boolean;
}

export interface FormatTypedOptions {
  persianDigits: boolean;
  grouping: boolean;
}

/** Keeps the integer part safely inside `Number.MAX_SAFE_INTEGER` (16 digits start to lose precision). */
const MAX_INTEGER_DIGITS = 15;

const DECIMAL_SEPARATORS = new Set(['.', '٫']);
const MINUS_SIGNS = new Set(['-', '−', '–', '—']);

/**
 * Turns anything a user can type or paste into a `TypedNumber`: Persian, Arabic and Latin digits are all
 * accepted, thousands separators and spaces are dropped, and `.` or `٫` start the fraction.
 */
export function sanitizeTyped(raw: string, { decimals, allowNegative }: SanitizeOptions): TypedNumber {
  let negative = false;
  let integer = '';
  let fraction: string | null = null;
  let sawSignificant = false;

  for (const char of toLatinDigits(raw)) {
    if (char >= '0' && char <= '9') {
      sawSignificant = true;
      if (fraction !== null) {
        if (fraction.length < decimals) fraction += char;
      } else if (integer.length < MAX_INTEGER_DIGITS) {
        integer += char;
      }
    } else if (DECIMAL_SEPARATORS.has(char)) {
      if (decimals > 0 && fraction === null) {
        fraction = '';
        sawSignificant = true;
      }
    } else if (MINUS_SIGNS.has(char) && allowNegative && !sawSignificant && !negative) {
      negative = true;
    }
    // Everything else (grouping separators, spaces, letters) is ignored.
  }

  return { negative, integer: integer.replace(/^0+(?=\d)/, ''), fraction };
}

/** Builds the text shown in the input, e.g. `{ integer: '1250000' }` → «۱٬۲۵۰٬۰۰۰». */
export function formatTyped(typed: TypedNumber, { persianDigits, grouping }: FormatTypedOptions): string {
  const { negative, integer, fraction } = typed;
  if (integer === '' && fraction === null) return negative ? '-' : '';

  const groupSeparator = persianDigits ? '٬' : ',';
  const decimalSeparator = persianDigits ? '٫' : '.';
  const whole = integer === '' ? '0' : integer;
  const grouped = grouping ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator) : whole;
  const text = `${negative ? '-' : ''}${grouped}${fraction === null ? '' : decimalSeparator + fraction}`;
  return persianDigits ? toPersianDigits(text) : text;
}

/** The numeric value of what was typed, or `null` when there is no number yet (empty, or just «-»). */
export function typedToNumber(typed: TypedNumber): number | null {
  if (typed.integer === '' && (typed.fraction === null || typed.fraction === '')) return null;
  const text = `${typed.negative ? '-' : ''}${typed.integer === '' ? '0' : typed.integer}${
    typed.fraction === null || typed.fraction === '' ? '' : `.${typed.fraction}`
  }`;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

/** The typed parts for a number that comes from outside (a controlled `value`). */
export function numberToTyped(value: number, options: SanitizeOptions): TypedNumber {
  const plain = value.toLocaleString('en-US', {
    useGrouping: false,
    minimumFractionDigits: 0,
    maximumFractionDigits: options.decimals,
  });
  return sanitizeTyped(plain, options);
}

/** Drops a dangling decimal separator, as in «12.» → «12». */
export function settleTyped(typed: TypedNumber): TypedNumber {
  return typed.fraction === '' ? { ...typed, fraction: null } : typed;
}

export function clampNumber(value: number, min: number | undefined, max: number | undefined): number {
  let result = value;
  if (min !== undefined && result < min) result = min;
  if (max !== undefined && result > max) result = max;
  return result;
}

/** Rounds away floating point noise from steps such as `0.1 + 0.2`. */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

const isSignificant = (char: string): boolean => /[\d٠-٩۰-۹.٫\-−]/.test(char);

/** How many digits, decimal separators and minus signs come before `caret` (grouping marks do not count). */
export function significantBefore(text: string, caret: number): number {
  let count = 0;
  for (const char of text.slice(0, caret)) if (isSignificant(char)) count += 1;
  return count;
}

/** The caret position that follows the first `count` significant characters of `text`. */
export function caretAfter(text: string, count: number): number {
  if (count <= 0) return 0;
  let seen = 0;
  let index = 0;
  for (const char of text) {
    index += char.length;
    if (isSignificant(char)) {
      seen += 1;
      if (seen === count) return index;
    }
  }
  return text.length;
}
