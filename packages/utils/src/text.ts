import { toLatinDigits, toPersianDigits } from './digits';

// Arabic letters that Persian keyboards never produce but pasted text often contains.
const ARABIC_YEH = /[يى]/g; // ي ى  →  ی
const ARABIC_KAF = /ك/g; // ك  →  ک

// Harakat, Quranic annotation marks and the superscript alef. These are marks, not letters.
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۤۧۨ-ۭ]/g;
const TATWEEL = /ـ/g; // ـ  (kashida)

const INVISIBLE = /[​-‏‪-‮⁦-⁩﻿]/g; // ZWSP, ZWNJ, ZWJ, bidi marks

export interface NormalizeOptions {
  /**
   * Fold compatibility forms (Arabic presentation forms from PDFs, ligatures) with Unicode NFKC.
   * Default `true`.
   */
  unicodeCompat?: boolean;
  /** Remove harakat such as fatha, kasra, damma, shadda. Default `true`. */
  removeDiacritics?: boolean;
  /** Remove the kashida «ـ». Default `true`. */
  removeTatweel?: boolean;
  /** What to do with digits: leave them, or convert them all. Default `'keep'`. */
  digits?: 'keep' | 'persian' | 'latin';
}

/**
 * Normalizes Persian text for storage and display:
 * Arabic «ي ى ك» become Persian «ی ک», and harakat and kashida are removed.
 * The ZWNJ (نیم‌فاصله) is preserved, because it is part of correct Persian spelling.
 */
export function normalizePersian(text: string, options: NormalizeOptions = {}): string {
  const { unicodeCompat = true, removeDiacritics = true, removeTatweel = true, digits = 'keep' } = options;

  let result = unicodeCompat ? text.normalize('NFKC') : text;
  result = result.replace(ARABIC_YEH, 'ی').replace(ARABIC_KAF, 'ک');
  if (removeDiacritics) result = result.replace(DIACRITICS, '');
  if (removeTatweel) result = result.replace(TATWEEL, '');
  if (digits === 'persian') result = toPersianDigits(result);
  else if (digits === 'latin') result = toLatinDigits(result);
  return result;
}

/**
 * A comparison key for searching: normalized, Latin digits, no ZWNJ or invisible marks,
 * lowercase, single spaces. Two strings a Persian reader considers "the same" get the same key.
 */
export function searchKey(text: string): string {
  return normalizePersian(text, { digits: 'latin' })
    .replace(INVISIBLE, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** True when every word of `query` occurs in `text` (after normalization). An empty query matches. */
export function matchesSearch(text: string, query: string): boolean {
  const haystack = searchKey(text);
  const tokens = searchKey(query).split(' ').filter(Boolean);
  return tokens.every((token) => haystack.includes(token));
}

function rank(key: string, query: string): number {
  if (key === query) return 0;
  if (key.startsWith(query)) return 1;
  if (key.includes(` ${query}`)) return 2;
  return 3;
}

/**
 * Filters items by a search query and orders the best matches first:
 * exact, then prefix, then word-start, then anywhere. Ties keep their original order.
 * This is what Select, Combobox and Command Palette use.
 */
export function filterBySearch<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string,
): T[] {
  const normalizedQuery = searchKey(query);
  if (normalizedQuery === '') return [...items];

  const tokens = normalizedQuery.split(' ');
  const ranked: Array<{ item: T; score: number; index: number }> = [];
  items.forEach((item, index) => {
    const key = searchKey(getText(item));
    if (tokens.every((token) => key.includes(token))) {
      ranked.push({ item, score: rank(key, normalizedQuery), index });
    }
  });
  return ranked.sort((a, b) => a.score - b.score || a.index - b.index).map(({ item }) => item);
}
