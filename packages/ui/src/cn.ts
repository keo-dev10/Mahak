import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Joins class names and resolves Tailwind conflicts: `cn('px-4', cond && 'px-2')` keeps only the last `px-*`. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Add to directional icons (arrows, chevrons) so they flip in right-to-left layouts.
 * Do not use it on symmetric or non-directional icons.
 */
export const MIRROR_IN_RTL = 'rtl:-scale-x-100';

/** Shared focus ring: visible for keyboard users only. */
export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** Color/border transitions follow the motion tokens, so `prefers-reduced-motion` turns them off. */
export const TRANSITION =
  'transition-colors duration-[var(--mahak-duration-fast)] ease-standard';
