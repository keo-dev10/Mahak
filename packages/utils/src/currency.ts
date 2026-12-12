import { formatNumber, numberToPersianWords } from './number';

export type CurrencyUnit = 'rial' | 'toman';

const LABELS: Record<CurrencyUnit, string> = { rial: 'ریال', toman: 'تومان' };

/** 1 Toman = 10 Rial. */
export const RIALS_PER_TOMAN = 10;

export function tomanToRial(toman: number): number {
  return toman * RIALS_PER_TOMAN;
}

export function rialToToman(rial: number): number {
  return rial / RIALS_PER_TOMAN;
}

export function convertCurrency(value: number, from: CurrencyUnit, to: CurrencyUnit): number {
  if (from === to) return value;
  return from === 'toman' ? tomanToRial(value) : rialToToman(value);
}

export interface FormatCurrencyOptions {
  /** Output Persian digits (default `true`). */
  persianDigits?: boolean;
  /** Append «ریال» / «تومان» (default `true`). */
  withUnit?: boolean;
}

/** Formats an amount that is already in `unit`, e.g. `1250000, 'toman'` → «۱٬۲۵۰٬۰۰۰ تومان». */
export function formatCurrency(
  value: number,
  unit: CurrencyUnit,
  { persianDigits = true, withUnit = true }: FormatCurrencyOptions = {},
): string {
  const amount = formatNumber(value, { persianDigits });
  if (amount === '') return '';
  return withUnit ? `${amount} ${LABELS[unit]}` : amount;
}

/** Spells an integer amount, e.g. `2500, 'toman'` → «دو هزار و پانصد تومان». Throws on non-integers. */
export function currencyToWords(value: number, unit: CurrencyUnit): string {
  return `${numberToPersianWords(value)} ${LABELS[unit]}`;
}
