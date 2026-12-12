import { describe, expect, it } from 'vitest';

import { filterBySearch, matchesSearch, normalizePersian, searchKey } from './text';

// Written with escapes so the Arabic and Persian look-alikes cannot be confused.
const ARABIC_YEH = 'ي'; // ي
const ALEF_MAKSURA = 'ى'; // ى
const ARABIC_KAF = 'ك'; // ك
const PERSIAN_YEH = 'ی'; // ی
const PERSIAN_KAF = 'ک'; // ک

describe('normalizePersian', () => {
  it('converts Arabic yeh, alef maksura and kaf to the Persian letters', () => {
    expect(normalizePersian(`عل${ARABIC_YEH}`)).toBe(`عل${PERSIAN_YEH}`);
    expect(normalizePersian(`مصطف${ALEF_MAKSURA}`)).toBe(`مصطف${PERSIAN_YEH}`);
    expect(normalizePersian(`${ARABIC_KAF}تاب`)).toBe(`${PERSIAN_KAF}تاب`);
    expect(normalizePersian('كتابهاي يزد')).toBe('کتابهای یزد');
  });

  it('leaves correct Persian text untouched', () => {
    const text = 'کتاب‌های من، یک دو سه!';
    expect(normalizePersian(text)).toBe(text);
  });

  it('removes harakat and kashida', () => {
    expect(normalizePersian('مُحَمَّد')).toBe('محمد');
    expect(normalizePersian('دَرس')).toBe('درس');
    expect(normalizePersian('ســلام')).toBe('سلام');
  });

  it('can keep harakat and kashida', () => {
    expect(normalizePersian('دَرس', { removeDiacritics: false })).toBe('دَرس');
    expect(normalizePersian('ســلام', { removeTatweel: false })).toBe('ســلام');
  });

  it('preserves the ZWNJ', () => {
    expect(normalizePersian('می‌روم')).toBe('می‌روم');
  });

  it('folds Arabic presentation forms with NFKC', () => {
    expect(normalizePersian('ﻛﺘﺎﺏ')).toBe('کتاب');
    expect(normalizePersian('ﻛﺘﺎﺏ', { unicodeCompat: false })).not.toBe('کتاب');
  });

  it('converts digits on request', () => {
    expect(normalizePersian('۱۲ و ٣٤ و 56')).toBe('۱۲ و ٣٤ و 56');
    expect(normalizePersian('۱۲ و ٣٤ و 56', { digits: 'persian' })).toBe('۱۲ و ۳۴ و ۵۶');
    expect(normalizePersian('۱۲ و ٣٤ و 56', { digits: 'latin' })).toBe('12 و 34 و 56');
  });

  it('is idempotent', () => {
    const once = normalizePersian('كتاب‌هاي مُحَمَّد ـــ ١٢٣', { digits: 'persian' });
    expect(normalizePersian(once, { digits: 'persian' })).toBe(once);
  });
});

describe('searchKey', () => {
  it('gives the same key to spellings a reader considers equal', () => {
    expect(searchKey('کرمان')).toBe(searchKey('كرمان'));
    expect(searchKey('یزد')).toBe(searchKey('يزد'));
    expect(searchKey('می‌روم')).toBe(searchKey('میروم'));
    expect(searchKey('مُحَمَّد')).toBe(searchKey('محمد'));
    expect(searchKey('۱۲۳')).toBe(searchKey('123'));
  });

  it('lowercases, collapses whitespace and trims', () => {
    expect(searchKey('  Mahak   UI \n')).toBe('mahak ui');
  });

  it('removes invisible characters', () => {
    expect(searchKey('‏سلام‎​')).toBe('سلام');
  });
});

describe('matchesSearch', () => {
  it('matches Arabic-typed queries against Persian text and vice versa', () => {
    expect(matchesSearch('کرمان', 'كرمان')).toBe(true);
    expect(matchesSearch('كرمان', 'کرمان')).toBe(true);
    expect(matchesSearch('اصفهان', 'اصفه')).toBe(true);
  });

  it('requires every word of the query', () => {
    expect(matchesSearch('خیابان ولیعصر، تهران', 'تهران ولیعصر')).toBe(true);
    expect(matchesSearch('خیابان ولیعصر، تهران', 'تهران شیراز')).toBe(false);
  });

  it('matches everything for an empty query', () => {
    expect(matchesSearch('هر چیزی', '')).toBe(true);
    expect(matchesSearch('هر چیزی', '   ')).toBe(true);
  });

  it('does not match unrelated text', () => {
    expect(matchesSearch('تهران', 'شیراز')).toBe(false);
  });
});

describe('filterBySearch', () => {
  const cities = ['کرمانشاه', 'کرمان', 'شهرکرد', 'یزد', 'بندر کرمان'];
  const identity = (city: string): string => city;

  it('ranks exact, then prefix, then word-start, then substring matches', () => {
    expect(filterBySearch(cities, 'كرمان', identity)).toEqual([
      'کرمان',
      'کرمانشاه',
      'بندر کرمان',
    ]);
    expect(filterBySearch(cities, 'کرد', identity)).toEqual(['شهرکرد']);
  });

  it('keeps the original order for equal ranks', () => {
    expect(filterBySearch(['ب۱', 'ب۲', 'ب۳'], 'ب', identity)).toEqual(['ب۱', 'ب۲', 'ب۳']);
  });

  it('returns a copy of every item for an empty query', () => {
    const result = filterBySearch(cities, '', identity);
    expect(result).toEqual(cities);
    expect(result).not.toBe(cities);
  });

  it('returns an empty array when nothing matches', () => {
    expect(filterBySearch(cities, 'تبریز', identity)).toEqual([]);
  });

  it('works on objects through the text getter', () => {
    const users = [
      { id: 1, name: 'علی رضایی' },
      { id: 2, name: 'علیرضا کریمی' },
    ];
    expect(filterBySearch(users, 'علي', (user) => user.name).map((user) => user.id)).toEqual([1, 2]);
  });

  it('matches multi-word queries in any order', () => {
    expect(filterBySearch(['علی رضایی', 'رضا علوی'], 'رضا علی', identity)).toEqual(['علی رضایی']);
  });
});
