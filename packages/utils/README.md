# @keo/utils

Persian utilities with **zero dependencies** and full tree-shaking: Jalali (Shamsi) dates, Persian/Arabic
digit handling, Rial/Toman formatting, and text normalization for search.

```bash
pnpm add @keo/utils
```

## Jalali dates

Conversion, leap years and month lengths use our own implementation (no date library). It is
cross-checked against `Intl` (`fa-IR-u-ca-persian`) for every day from 1900 to 2100 in the test suite.

```ts
import {
  toJalali, toGregorian, toISODate, parseJalali, formatJalali,
  isJalaliLeapYear, jalaliMonthLength, addJalaliMonths, daysBetween,
} from '@keo/utils';

toJalali(new Date(2026, 11, 1));          // { year: 1405, month: 9, day: 10 }
toGregorian({ year: 1405, month: 9, day: 10 }); // { year: 2026, month: 12, day: 1 }
toISODate({ year: 1405, month: 9, day: 10 });   // '2026-12-01'  ← send this to your server

isJalaliLeapYear(1403);                   // true
jalaliMonthLength(1403, 12);              // 30
jalaliMonthLength(1405, 12);              // 29

parseJalali('۱۴۰۵/۰۹/۱۰');                // { year: 1405, month: 9, day: 10 }
parseJalali('1405/12/30');                // null  (Esfand 1405 has 29 days)

formatJalali({ year: 1405, month: 9, day: 10 }, 'EEEE d MMMM yyyy', { persianDigits: true });
// 'سه‌شنبه ۱۰ آذر ۱۴۰۵'

addJalaliMonths({ year: 1405, month: 6, day: 31 }, 1); // { year: 1405, month: 7, day: 30 }  (day clamped)
daysBetween({ year: 1403, month: 12, day: 29 }, { year: 1404, month: 1, day: 1 }); // 2
```

Dates are plain `{ year, month, day }` objects, so they are serializable and easy to compare.
Weekdays start on Saturday: `jalaliWeekday` returns `0` (شنبه) … `6` (جمعه).
Invalid dates throw a `RangeError`; parsers return `null` instead.

Supported years: 1 – 3177.

## Digits and numbers

```ts
import { toPersianDigits, toLatinDigits, parseNumber, formatNumber, numberToPersianWords } from '@keo/utils';

toPersianDigits('0912 345 6789');   // '۰۹۱۲ ۳۴۵ ۶۷۸۹'
toLatinDigits('۱۲ و ٣٤');            // '12 و 34'

Number('۱۲۳۴۵');                     // NaN  😬
parseNumber('۱۲۳۴۵');                // 12345
parseNumber('۱٬۲۵۰٬۰۰۰');            // 1250000   (also , ، spaces, ٫ decimals, Unicode minus)
parseNumber('abc');                  // null      (never NaN)

formatNumber(1250000);               // '۱٬۲۵۰٬۰۰۰'
formatNumber(1250000, { persianDigits: false }); // '1,250,000'

numberToPersianWords(1250000);       // 'یک میلیون و دویست و پنجاه هزار'
```

A dot is always treated as the decimal separator when parsing.

## Rial and Toman

```ts
import { formatCurrency, tomanToRial, convertCurrency, currencyToWords } from '@keo/utils';

formatCurrency(1250000, 'toman');     // '۱٬۲۵۰٬۰۰۰ تومان'
tomanToRial(1250);                    // 12500
convertCurrency(12500, 'rial', 'toman'); // 1250
currencyToWords(2500, 'toman');       // 'دو هزار و پانصد تومان'
```

## Text normalization and search

```ts
import { normalizePersian, searchKey, matchesSearch, filterBySearch } from '@keo/utils';

normalizePersian('كتاب‌هاي مُحَمَّد');        // 'کتاب‌های محمد'   (ي ك → ی ک, harakat removed, ZWNJ kept)
matchesSearch('کرمان', 'كرمان');              // true
matchesSearch('می‌روم', 'میروم');             // true

filterBySearch(['کرمانشاه', 'کرمان', 'بندر کرمان'], 'كرمان', (c) => c);
// ['کرمان', 'کرمانشاه', 'بندر کرمان']  ← exact, then prefix, then word-start, then anywhere
```

`searchKey` produces a comparison key: normalized, Latin digits, no ZWNJ, lowercase, collapsed spaces.
It is what Mahak's Select and Command Palette use.

## Development

```bash
pnpm --filter @keo/utils test
pnpm --filter @keo/utils build
```

## Credits

The Jalali leap-year table follows [jalaali-js](https://github.com/jalaali/jalaali-js) (MIT).

## License

MIT
