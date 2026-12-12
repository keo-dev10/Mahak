import { isSameJalaliDay, type JalaliDate } from '@keo/utils';

/**
 * Holidays can be given as a list of dates (with optional labels) or as a function.
 * A function returns a label (or `true`) for a holiday and `undefined`/`false` for other days.
 */
export type HolidayProvider =
  | ReadonlyArray<JalaliDate | { date: JalaliDate; label?: string }>
  | ((date: JalaliDate) => string | boolean | undefined);

/** `undefined` for a normal day, otherwise the holiday's label (an empty string when it has none). */
export function resolveHoliday(provider: HolidayProvider | undefined, date: JalaliDate): string | undefined {
  if (provider === undefined) return undefined;
  if (typeof provider === 'function') {
    const result = provider(date);
    if (result === undefined || result === false) return undefined;
    return result === true ? '' : result;
  }
  for (const entry of provider) {
    if ('date' in entry) {
      if (isSameJalaliDay(entry.date, date)) return entry.label ?? '';
    } else if (isSameJalaliDay(entry, date)) {
      return '';
    }
  }
  return undefined;
}

const FIXED_HOLIDAYS: Record<string, string> = {
  '1/1': 'عید نوروز',
  '1/2': 'عید نوروز',
  '1/3': 'عید نوروز',
  '1/4': 'عید نوروز',
  '1/12': 'روز جمهوری اسلامی',
  '1/13': 'روز طبیعت',
  '3/14': 'رحلت امام خمینی',
  '3/15': 'قیام ۱۵ خرداد',
  '11/22': 'پیروزی انقلاب اسلامی',
  '12/29': 'ملی شدن صنعت نفت',
};

/**
 * The official holidays that fall on the same Jalali day every year. Religious holidays follow the lunar
 * calendar and change yearly, so they are not included: add them yourself with the `holidays` prop.
 *
 * @example <Calendar holidays={fixedIranHolidays} />
 */
export function fixedIranHolidays(date: JalaliDate): string | undefined {
  return FIXED_HOLIDAYS[`${date.month}/${date.day}`];
}
