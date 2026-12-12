import { describe, expect, it } from 'vitest';

import { cn, MIRROR_IN_RTL } from './cn';

describe('cn', () => {
  it('joins class names and skips falsy values', () => {
    expect(cn('a', false, undefined, null, 'b', 0 && 'c')).toBe('a b');
  });

  it('keeps only the last of conflicting Tailwind classes', () => {
    expect(cn('px-4 py-2', 'px-2')).toBe('py-2 px-2');
    expect(cn('bg-primary', 'bg-danger')).toBe('bg-danger');
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
  });

  it('does not treat a text size and a text color as conflicting', () => {
    expect(cn('text-sm', 'text-foreground')).toBe('text-sm text-foreground');
  });

  it('keeps logical-property classes apart', () => {
    expect(cn('ps-10', 'pe-10')).toBe('ps-10 pe-10');
  });

  it('accepts conditional objects and arrays', () => {
    expect(cn(['a', { b: true, c: false }])).toBe('a b');
  });

  it('exports the RTL mirror class', () => {
    expect(MIRROR_IN_RTL).toBe('rtl:-scale-x-100');
  });
});
