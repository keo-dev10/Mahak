import { toLatinDigits, toPersianDigits } from './digits';

export interface JalaliDate {
  readonly year: number;
  readonly month: number; // 1 (فروردین) … 12 (اسفند)
  readonly day: number;
}

export interface GregorianDate {
  readonly year: number;
  readonly month: number; // 1 … 12
  readonly day: number;
}

export const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
] as const;

/** The Persian week starts on Saturday: index 0 = شنبه … 6 = جمعه. */
export const JALALI_WEEKDAYS = [
  'شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه',
] as const;

export const JALALI_MIN_YEAR = 1;
export const JALALI_MAX_YEAR = 3177;

/*
 * Conversion uses the Jalali calendar's 33-year leap cycle with the table of cycle breaks from
 * jalaali-js (MIT, Behrang Noruzi Niya), re-implemented here with strict types. Results were
 * cross-checked against `Intl` ("fa-IR-u-ca-persian") for every day from 1900 to 2100.
 */
const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394,
  2456, 3178,
] as const;

const div = (a: number, b: number): number => Math.trunc(a / b);
const mod = (a: number, b: number): number => a - Math.trunc(a / b) * b;
const at = (list: readonly number[], index: number): number => list[index] ?? 0;
const name = (list: readonly string[], index: number): string => list[index] ?? '';

interface JalCal {
  /** 0 = leap year; 1…3 = years since the last leap year; 4 = common year after a leap. */
  readonly leap: number;
  /** The Gregorian year in which this Jalali year starts. */
  readonly gy: number;
  /** The March day on which Nowruz falls. */
  readonly march: number;
}

function jalCal(jy: number): JalCal {
  const last = at(BREAKS, BREAKS.length - 1);
  let jp = at(BREAKS, 0);
  if (!Number.isInteger(jy) || jy < jp || jy >= last) {
    throw new RangeError(`Jalali year must be an integer in [${JALALI_MIN_YEAR}, ${JALALI_MAX_YEAR}]`);
  }

  const gy = jy + 621;
  let leapJ = -14;
  let jump = 0;
  for (let i = 1; i < BREAKS.length; i += 1) {
    const jm = at(BREAKS, i);
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

/** Gregorian date → Julian Day Number. */
function gregorianToJdn(gy: number, gm: number, gd: number): number {
  const d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
}

function jdnToGregorian(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631;
  j += div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const day = div(mod(i, 153), 5) + 1;
  const month = mod(div(i, 153), 12) + 1;
  const year = div(j, 1461) - 100100 + div(8 - month, 6);
  return { year, month, day };
}

function jalaliToJdn(year: number, month: number, day: number): number {
  const { gy, march } = jalCal(year);
  return gregorianToJdn(gy, 3, march) + (month - 1) * 31 - div(month, 7) * (month - 7) + day - 1;
}

function jdnToJalali(jdn: number): JalaliDate {
  const gy = jdnToGregorian(jdn).year;
  let year = gy - 621;
  const { leap, march } = jalCal(year);
  let k = jdn - gregorianToJdn(gy, 3, march);

  if (k >= 0) {
    if (k <= 185) return { year, month: 1 + div(k, 31), day: mod(k, 31) + 1 };
    k -= 186;
  } else {
    year -= 1;
    k += 179;
    if (leap === 1) k += 1;
  }
  return { year, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
}

/** True if `year` has 366 days (Esfand has 30 days). */
export function isJalaliLeapYear(year: number): boolean {
  return jalCal(year).leap === 0;
}

/** Number of days in a Jalali month: 31 for 1–6, 30 for 7–11, and 29 or 30 for Esfand. */
export function jalaliMonthLength(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError('Jalali month must be an integer in [1, 12]');
  }
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return isJalaliLeapYear(year) ? 30 : 29;
}

export function isValidJalaliDate(date: JalaliDate): boolean {
  const { year, month, day } = date;
  if (![year, month, day].every(Number.isInteger)) return false;
  if (year < JALALI_MIN_YEAR || year > JALALI_MAX_YEAR) return false;
  if (month < 1 || month > 12) return false;
  return day >= 1 && day <= jalaliMonthLength(year, month);
}

function assertValid(date: JalaliDate): void {
  if (!isValidJalaliDate(date)) {
    throw new RangeError(`Invalid Jalali date: ${date.year}/${date.month}/${date.day}`);
  }
}

const isDate = (value: Date | GregorianDate): value is Date => value instanceof Date;

/** Converts a `Date` (using its local calendar day) or a Gregorian `{ year, month, day }` to Jalali. */
export function toJalali(input: Date | GregorianDate): JalaliDate {
  const g = isDate(input)
    ? { year: input.getFullYear(), month: input.getMonth() + 1, day: input.getDate() }
    : input;
  return jdnToJalali(gregorianToJdn(g.year, g.month, g.day));
}

export function toGregorian(date: JalaliDate): GregorianDate {
  assertValid(date);
  return jdnToGregorian(jalaliToJdn(date.year, date.month, date.day));
}

/** A `Date` at local midnight of the given Jalali day. */
export function jalaliToDate(date: JalaliDate): Date {
  const g = toGregorian(date);
  const result = new Date(2000, 0, 1);
  result.setFullYear(g.year, g.month - 1, g.day);
  return result;
}

export function todayJalali(now: Date = new Date()): JalaliDate {
  return toJalali(now);
}

/** Day of the week with Saturday = 0 … Friday = 6. */
export function jalaliWeekday(date: JalaliDate): number {
  assertValid(date);
  return mod(jalaliToJdn(date.year, date.month, date.day) + 2, 7);
}

export function startOfJalaliMonth(year: number, month: number): JalaliDate {
  const date = { year, month, day: 1 };
  assertValid(date);
  return date;
}

export function endOfJalaliMonth(year: number, month: number): JalaliDate {
  return { year, month, day: jalaliMonthLength(year, month) };
}

export function addJalaliDays(date: JalaliDate, days: number): JalaliDate {
  assertValid(date);
  return jdnToJalali(jalaliToJdn(date.year, date.month, date.day) + days);
}

/**
 * Adds months, clamping the day to the target month's length
 * (e.g. 31 Shahrivar + 1 month → 30 Mehr).
 */
export function addJalaliMonths(date: JalaliDate, months: number): JalaliDate {
  assertValid(date);
  const index = date.year * 12 + (date.month - 1) + months;
  const year = Math.floor(index / 12);
  const month = mod(index, 12) + 1;
  const result = { year, month, day: Math.min(date.day, jalaliMonthLength(year, month)) };
  assertValid(result);
  return result;
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: JalaliDate, to: JalaliDate): number {
  assertValid(from);
  assertValid(to);
  return jalaliToJdn(to.year, to.month, to.day) - jalaliToJdn(from.year, from.month, from.day);
}

export function compareJalali(a: JalaliDate, b: JalaliDate): -1 | 0 | 1 {
  const diff = a.year - b.year || a.month - b.month || a.day - b.day;
  return diff < 0 ? -1 : diff > 0 ? 1 : 0;
}

export function isSameJalaliDay(a: JalaliDate, b: JalaliDate): boolean {
  return compareJalali(a, b) === 0;
}

const pad = (value: number, length = 2): string => String(value).padStart(length, '0');

/** The Gregorian ISO date (`YYYY-MM-DD`) of a Jalali day: the standard value to send to a server. */
export function toISODate(date: JalaliDate): string {
  const g = toGregorian(date);
  return `${pad(g.year, 4)}-${pad(g.month)}-${pad(g.day)}`;
}

/** Parses a Gregorian ISO date (`YYYY-MM-DD`, optionally followed by a time) into a Jalali date. */
export function fromISODate(iso: string): JalaliDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(iso.trim());
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  try {
    const jalali = toJalali({ year, month, day });
    // Reject impossible Gregorian dates such as 2026-02-30, which would silently roll over.
    return toISODate(jalali) === `${pad(year, 4)}-${pad(month)}-${pad(day)}` ? jalali : null;
  } catch {
    return null;
  }
}

export interface FormatJalaliOptions {
  /** Output Persian digits for numeric tokens (default `false`). */
  persianDigits?: boolean;
}

/**
 * Formats a Jalali date with a pattern.
 *
 * Tokens: `yyyy` `yy` · `MMMM` (month name) `MM` `M` · `dd` `d` · `EEEE` (weekday name).
 * Wrap literal text in brackets: `[روز] d`.
 *
 * @example formatJalali(date, 'EEEE d MMMM yyyy', { persianDigits: true }) // «سه‌شنبه ۱۰ آذر ۱۴۰۵»
 */
export function formatJalali(
  date: JalaliDate,
  pattern = 'yyyy/MM/dd',
  { persianDigits = false }: FormatJalaliOptions = {},
): string {
  assertValid(date);
  const digits = (text: string): string => (persianDigits ? toPersianDigits(text) : text);

  return pattern.replace(
    /\[([^\]]*)\]|yyyy|yy|MMMM|MM|M|dd|d|EEEE/g,
    (token: string, literal: string | undefined) => {
      if (literal !== undefined) return literal;
      switch (token) {
        case 'yyyy': return digits(pad(date.year, 4));
        case 'yy': return digits(pad(date.year % 100));
        case 'MMMM': return name(JALALI_MONTHS, date.month - 1);
        case 'MM': return digits(pad(date.month));
        case 'M': return digits(String(date.month));
        case 'dd': return digits(pad(date.day));
        case 'd': return digits(String(date.day));
        default: return name(JALALI_WEEKDAYS, jalaliWeekday(date));
      }
    },
  );
}

/**
 * Parses `1405/09/10`, `1405-9-10`, `۱۴۰۵/۰۹/۱۰` or `14050910` (any digit script; `/ - . ،` as separators).
 * Returns `null` when the text is not a real Jalali date, e.g. `1405/12/30` (Esfand 1405 has 29 days).
 */
export function parseJalali(input: string): JalaliDate | null {
  const text = toLatinDigits(input).trim().replace(/[\-.٫،٬]/g, '/');
  const match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(text) ?? /^(\d{4})(\d{2})(\d{2})$/.exec(text);
  if (!match) return null;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  return isValidJalaliDate(date) ? date : null;
}

/**
 * Locale-aware formatting through the platform's own Persian calendar
 * (`fa-IR-u-ca-persian`). Useful for long, localized output; for arithmetic use the functions above.
 */
export function formatJalaliIntl(
  date: Date,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'long' },
): string {
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', options).format(date);
}
