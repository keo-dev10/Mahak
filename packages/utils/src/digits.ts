const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'; // ۰-۹
const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'; // ٠-٩

const ANY_DIGIT = /[0-9۰-۹٠-٩]/g;

function digitValue(char: string): number {
  const persian = PERSIAN_DIGITS.indexOf(char);
  if (persian !== -1) return persian;
  const arabic = ARABIC_INDIC_DIGITS.indexOf(char);
  return arabic !== -1 ? arabic : Number(char);
}

/** Converts every Latin, Persian or Arabic-Indic digit to Persian digits (۰-۹). Other characters are untouched. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(ANY_DIGIT, (char) => PERSIAN_DIGITS.charAt(digitValue(char)));
}

/** Converts every Persian or Arabic-Indic digit to Latin digits (0-9). Other characters are untouched. */
export function toLatinDigits(value: string | number): string {
  return String(value).replace(ANY_DIGIT, (char) => String(digitValue(char)));
}

/** True if the string contains at least one digit in any of the three scripts. */
export function hasDigits(value: string): boolean {
  return /[0-9۰-۹٠-٩]/.test(value);
}
