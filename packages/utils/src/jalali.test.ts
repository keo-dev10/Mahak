import { describe, expect, it } from 'vitest';

import {
  JALALI_MONTHS,
  addJalaliDays,
  addJalaliMonths,
  compareJalali,
  daysBetween,
  endOfJalaliMonth,
  formatJalali,
  formatJalaliIntl,
  fromISODate,
  isJalaliLeapYear,
  isSameJalaliDay,
  isValidJalaliDate,
  jalaliMonthLength,
  jalaliToDate,
  jalaliWeekday,
  parseJalali,
  startOfJalaliMonth,
  toGregorian,
  toISODate,
  toJalali,
  todayJalali,
  type GregorianDate,
  type JalaliDate,
} from './jalali';

const J = (year: number, month: number, day: number): JalaliDate => ({ year, month, day });
const G = (year: number, month: number, day: number): GregorianDate => ({ year, month, day });

describe('known conversions', () => {
  it.each([
    [J(1405, 9, 10), G(2026, 12, 1)],
    [J(1357, 11, 22), G(1979, 2, 11)], // 22 Bahman 1357
    [J(1399, 1, 1), G(2020, 3, 20)], // Nowruz 1399
    [J(1400, 1, 1), G(2021, 3, 21)],
    [J(1403, 1, 1), G(2024, 3, 20)],
    [J(1404, 1, 1), G(2025, 3, 21)],
    [J(1403, 12, 30), G(2025, 3, 20)], // last day of a leap year
    [J(1404, 12, 29), G(2026, 3, 20)], // last day of a common year
  ])('%j ⇄ %j', (jalali, gregorian) => {
    expect(toGregorian(jalali)).toEqual(gregorian);
    expect(toJalali(gregorian)).toEqual(jalali);
  });

  it('accepts a Date and uses its local calendar day', () => {
    expect(toJalali(new Date(2026, 11, 1, 23, 59))).toEqual(J(1405, 9, 10));
    expect(toJalali(new Date(2026, 11, 1, 0, 0))).toEqual(J(1405, 9, 10));
  });

  it('todayJalali defaults to now and accepts an injected clock', () => {
    expect(todayJalali(new Date(2026, 2, 21))).toEqual(toJalali(G(2026, 3, 21)));
    expect(isValidJalaliDate(todayJalali())).toBe(true);
  });
});

describe('leap years', () => {
  it.each([1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403, 1408])('%i is a leap year', (year) => {
    expect(isJalaliLeapYear(year)).toBe(true);
    expect(jalaliMonthLength(year, 12)).toBe(30);
  });

  it.each([1376, 1377, 1378, 1400, 1401, 1402, 1404, 1405, 1406, 1407])(
    '%i is a common year',
    (year) => {
      expect(isJalaliLeapYear(year)).toBe(false);
      expect(jalaliMonthLength(year, 12)).toBe(29);
    },
  );

  it('leap years have exactly 366 days and common years 365', () => {
    for (const year of [1399, 1400, 1403, 1404, 1408]) {
      const days = daysBetween(J(year, 1, 1), J(year + 1, 1, 1));
      expect(days).toBe(isJalaliLeapYear(year) ? 366 : 365);
    }
  });

  it('never leaves more than 5 years between leap years', () => {
    let last = 1300;
    for (let year = 1301; year <= 1600; year += 1) {
      if (!isJalaliLeapYear(year)) continue;
      expect(year - last).toBeLessThanOrEqual(5);
      last = year;
    }
  });
});

describe('month lengths', () => {
  it('has 31 days in months 1–6, 30 in 7–11', () => {
    for (let month = 1; month <= 6; month += 1) expect(jalaliMonthLength(1405, month)).toBe(31);
    for (let month = 7; month <= 11; month += 1) expect(jalaliMonthLength(1405, month)).toBe(30);
  });

  it('rejects months outside 1–12', () => {
    expect(() => jalaliMonthLength(1405, 0)).toThrow(RangeError);
    expect(() => jalaliMonthLength(1405, 13)).toThrow(RangeError);
    expect(() => jalaliMonthLength(1405, 1.5)).toThrow(RangeError);
  });

  it('startOfJalaliMonth and endOfJalaliMonth return the first and last day', () => {
    expect(startOfJalaliMonth(1405, 12)).toEqual(J(1405, 12, 1));
    expect(endOfJalaliMonth(1405, 12)).toEqual(J(1405, 12, 29));
    expect(endOfJalaliMonth(1403, 12)).toEqual(J(1403, 12, 30));
    expect(endOfJalaliMonth(1405, 1)).toEqual(J(1405, 1, 31));
    expect(endOfJalaliMonth(1405, 7)).toEqual(J(1405, 7, 30));
  });

  it('the day after the end of a month is the start of the next', () => {
    for (let month = 1; month <= 12; month += 1) {
      const next = addJalaliDays(endOfJalaliMonth(1403, month), 1);
      expect(next).toEqual(month === 12 ? J(1404, 1, 1) : J(1403, month + 1, 1));
    }
  });
});

describe('validation', () => {
  it.each([
    [J(1405, 12, 29), true],
    [J(1405, 12, 30), false], // common year
    [J(1403, 12, 30), true], // leap year
    [J(1405, 7, 31), false],
    [J(1405, 1, 31), true],
    [J(1405, 0, 1), false],
    [J(1405, 13, 1), false],
    [J(1405, 1, 0), false],
    [J(0, 1, 1), false],
    [J(3178, 1, 1), false],
    [J(1405.5, 1, 1), false],
  ])('%j → %s', (date, valid) => {
    expect(isValidJalaliDate(date)).toBe(valid);
  });

  it('throws a RangeError for invalid dates in every function that needs a real date', () => {
    const bad = J(1405, 12, 30);
    expect(() => toGregorian(bad)).toThrow(RangeError);
    expect(() => jalaliWeekday(bad)).toThrow(RangeError);
    expect(() => addJalaliDays(bad, 1)).toThrow(RangeError);
    expect(() => addJalaliMonths(bad, 1)).toThrow(RangeError);
    expect(() => daysBetween(bad, J(1405, 1, 1))).toThrow(RangeError);
    expect(() => daysBetween(J(1405, 1, 1), bad)).toThrow(RangeError);
    expect(() => formatJalali(bad)).toThrow(RangeError);
    expect(() => toISODate(bad)).toThrow(RangeError);
    expect(() => startOfJalaliMonth(1405, 13)).toThrow(RangeError);
  });

  it('throws for Gregorian input outside the supported range', () => {
    expect(() => toJalali(G(100, 1, 1))).toThrow(RangeError);
    expect(() => isJalaliLeapYear(5000)).toThrow(RangeError);
  });
});

describe('round trips', () => {
  it('toJalali(toGregorian(d)) returns d for every day from 1300 to 1500', () => {
    let count = 0;
    for (let year = 1300; year <= 1500; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        for (let day = 1; day <= jalaliMonthLength(year, month); day += 1) {
          const date = J(year, month, day);
          expect(toJalali(toGregorian(date))).toEqual(date);
          count += 1;
        }
      }
    }
    expect(count).toBeGreaterThan(73000);
  });

  it('jalaliToDate and toJalali(Date) are inverse', () => {
    for (const date of [J(1405, 9, 10), J(1403, 12, 30), J(1399, 1, 1), J(1300, 6, 31)]) {
      expect(toJalali(jalaliToDate(date))).toEqual(date);
    }
  });
});

describe('agreement with Intl (fa-IR-u-ca-persian)', () => {
  it('matches the platform calendar for every day from 1900 to 2100', () => {
    const formatter = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    const mismatches: string[] = [];
    const end = Date.UTC(2100, 0, 1);

    for (let time = Date.UTC(1900, 0, 1); time < end; time += 86_400_000) {
      const utc = new Date(time);
      const gregorian = G(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate());
      const parts = Object.fromEntries(
        formatter.formatToParts(utc).map((part) => [part.type, part.value]),
      );
      const expected = J(
        Number(parts['relatedYear'] ?? parts['year']),
        Number(parts['month']),
        Number(parts['day']),
      );
      const actual = toJalali(gregorian);
      if (compareJalali(actual, expected) !== 0) {
        mismatches.push(`${toISODate(actual)} expected ${JSON.stringify(expected)}`);
        if (mismatches.length > 3) break;
      }
    }
    expect(mismatches).toEqual([]);
  });
});

describe('weekday', () => {
  it('uses Saturday = 0 … Friday = 6', () => {
    expect(jalaliWeekday(J(1405, 9, 10))).toBe(3); // Tuesday, 2026-12-01
    expect(jalaliWeekday(J(1357, 11, 22))).toBe(1); // Sunday, 1979-02-11
    expect(jalaliWeekday(J(1404, 1, 1))).toBe(6); // Friday, 2025-03-21
  });

  it('agrees with the JavaScript weekday for a full leap cycle', () => {
    for (let time = Date.UTC(2020, 0, 1); time < Date.UTC(2024, 0, 1); time += 86_400_000) {
      const utc = new Date(time);
      const jalali = toJalali(G(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate()));
      expect(jalaliWeekday(jalali)).toBe((utc.getUTCDay() + 1) % 7);
    }
  });
});

describe('arithmetic', () => {
  it('adds and subtracts days across month and year boundaries', () => {
    expect(addJalaliDays(J(1405, 1, 31), 1)).toEqual(J(1405, 2, 1));
    expect(addJalaliDays(J(1405, 12, 29), 1)).toEqual(J(1406, 1, 1));
    expect(addJalaliDays(J(1403, 12, 29), 1)).toEqual(J(1403, 12, 30));
    expect(addJalaliDays(J(1406, 1, 1), -1)).toEqual(J(1405, 12, 29));
    expect(addJalaliDays(J(1405, 9, 10), 0)).toEqual(J(1405, 9, 10));
    expect(addJalaliDays(J(1405, 1, 1), 365)).toEqual(J(1406, 1, 1));
  });

  it('adds months and clamps the day to the target month', () => {
    expect(addJalaliMonths(J(1405, 6, 31), 1)).toEqual(J(1405, 7, 30));
    expect(addJalaliMonths(J(1405, 1, 31), 11)).toEqual(J(1405, 12, 29));
    expect(addJalaliMonths(J(1403, 1, 31), 11)).toEqual(J(1403, 12, 30));
    expect(addJalaliMonths(J(1405, 12, 15), 1)).toEqual(J(1406, 1, 15));
    expect(addJalaliMonths(J(1405, 1, 15), -1)).toEqual(J(1404, 12, 15));
    expect(addJalaliMonths(J(1405, 5, 10), 24)).toEqual(J(1407, 5, 10));
    expect(addJalaliMonths(J(1405, 5, 10), -17)).toEqual(J(1403, 12, 10));
  });

  it('counts days between dates in either direction', () => {
    expect(daysBetween(J(1405, 9, 10), J(1405, 9, 10))).toBe(0);
    expect(daysBetween(J(1405, 9, 10), J(1405, 9, 15))).toBe(5);
    expect(daysBetween(J(1405, 9, 15), J(1405, 9, 10))).toBe(-5);
    expect(daysBetween(J(1403, 12, 29), J(1404, 1, 1))).toBe(2); // leap Esfand has a day 30
    expect(daysBetween(J(1404, 12, 29), J(1405, 1, 1))).toBe(1);
  });

  it('compares dates', () => {
    expect(compareJalali(J(1405, 1, 1), J(1405, 1, 2))).toBe(-1);
    expect(compareJalali(J(1405, 2, 1), J(1405, 1, 31))).toBe(1);
    expect(compareJalali(J(1406, 1, 1), J(1405, 12, 29))).toBe(1);
    expect(compareJalali(J(1405, 5, 5), J(1405, 5, 5))).toBe(0);
    expect(isSameJalaliDay(J(1405, 5, 5), J(1405, 5, 5))).toBe(true);
    expect(isSameJalaliDay(J(1405, 5, 5), J(1405, 5, 6))).toBe(false);
  });
});

describe('ISO dates', () => {
  it('formats the Gregorian ISO date of a Jalali day', () => {
    expect(toISODate(J(1405, 9, 10))).toBe('2026-12-01');
    expect(toISODate(J(1404, 1, 1))).toBe('2025-03-21');
  });

  it('parses ISO dates, with or without a time part', () => {
    expect(fromISODate('2026-12-01')).toEqual(J(1405, 9, 10));
    expect(fromISODate('2026-12-01T23:30:00Z')).toEqual(J(1405, 9, 10));
    expect(fromISODate(' 2025-03-20 ')).toEqual(J(1403, 12, 30));
  });

  it('rejects malformed and impossible ISO dates', () => {
    expect(fromISODate('')).toBeNull();
    expect(fromISODate('2026/12/01')).toBeNull();
    expect(fromISODate('2026-13-01')).toBeNull();
    expect(fromISODate('2026-02-30')).toBeNull();
    expect(fromISODate('2026-00-10')).toBeNull();
    expect(fromISODate('0100-01-01')).toBeNull();
  });
});

describe('parseJalali', () => {
  it.each([
    ['1405/09/10', J(1405, 9, 10)],
    ['1405/9/10', J(1405, 9, 10)],
    ['1405-09-10', J(1405, 9, 10)],
    ['1405.09.10', J(1405, 9, 10)],
    ['۱۴۰۵/۰۹/۱۰', J(1405, 9, 10)],
    ['١٤٠٥/٠٩/١٠', J(1405, 9, 10)],
    ['14050910', J(1405, 9, 10)],
    ['  1403/12/30  ', J(1403, 12, 30)],
  ])('parses %s', (text, expected) => {
    expect(parseJalali(text)).toEqual(expected);
  });

  it.each([
    '',
    'abc',
    '1405/12/30', // Esfand 1405 has 29 days
    '1405/13/01',
    '1405/00/10',
    '1405/09/31',
    '1405/09',
    '05/09/10',
    '1405/09/10/1',
    '0000/01/01',
  ])('rejects %j', (text) => {
    expect(parseJalali(text)).toBeNull();
  });
});

describe('formatJalali', () => {
  const date = J(1405, 9, 10);

  it('uses yyyy/MM/dd by default', () => {
    expect(formatJalali(date)).toBe('1405/09/10');
    expect(formatJalali(J(1405, 1, 2))).toBe('1405/01/02');
  });

  it('supports every token', () => {
    expect(formatJalali(date, 'yyyy-M-d')).toBe('1405-9-10');
    expect(formatJalali(J(1405, 1, 2), 'yy/MM/dd')).toBe('05/01/02');
    expect(formatJalali(date, 'EEEE d MMMM yyyy')).toBe('سه‌شنبه 10 آذر 1405');
    expect(formatJalali(J(1405, 12, 29), 'd MMMM')).toBe('29 اسفند');
  });

  it('can output Persian digits without touching names or literals', () => {
    expect(formatJalali(date, 'EEEE d MMMM yyyy', { persianDigits: true })).toBe(
      'سه‌شنبه ۱۰ آذر ۱۴۰۵',
    );
    expect(formatJalali(date, 'yyyy/MM/dd', { persianDigits: true })).toBe('۱۴۰۵/۰۹/۱۰');
    expect(formatJalali(date, '[روز 7:] d', { persianDigits: true })).toBe('روز 7: ۱۰');
  });

  it('names every month', () => {
    JALALI_MONTHS.forEach((monthName, index) => {
      expect(formatJalali(J(1405, index + 1, 1), 'MMMM')).toBe(monthName);
    });
  });
});

describe('formatJalaliIntl', () => {
  it('formats through the platform Persian calendar', () => {
    const text = formatJalaliIntl(new Date(2026, 11, 1));
    expect(text).toContain('آذر');
    expect(text).toContain('۱۴۰۵');
  });

  it('accepts custom options', () => {
    expect(formatJalaliIntl(new Date(2026, 11, 1), { month: 'long' })).toBe('آذر');
  });
});
