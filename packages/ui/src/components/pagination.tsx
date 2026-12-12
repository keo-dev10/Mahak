import { toPersianDigits } from '@keo/utils';
import { forwardRef, type HTMLAttributes } from 'react';

import { cn, MIRROR_IN_RTL } from '../cn';
import { buttonVariants } from './button';

export type PaginationItem = number | 'ellipsis-start' | 'ellipsis-end';

/**
 * Which page buttons to show: always the first and last page, the current page with `siblingCount`
 * neighbours on each side, and ellipses for the gaps. The length stays constant (`2 * siblingCount + 5`)
 * so the control does not jump while paging.
 */
export function getPaginationRange(page: number, pageCount: number, siblingCount = 1): PaginationItem[] {
  const total = Math.max(0, Math.floor(pageCount));
  const sibling = Math.max(0, Math.floor(siblingCount));
  const current = Math.min(Math.max(1, Math.floor(page)), Math.max(1, total));
  const slots = sibling * 2 + 5;
  const range = (from: number, to: number): number[] =>
    Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);

  if (total <= slots) return range(1, total);

  const left = Math.max(current - sibling, 1);
  const right = Math.min(current + sibling, total);
  const showStartDots = left > 2;
  const showEndDots = right < total - 1;
  const edgeCount = 3 + sibling * 2;

  if (!showStartDots && showEndDots) return [...range(1, edgeCount), 'ellipsis-end', total];
  if (showStartDots && !showEndDots) return [1, 'ellipsis-start', ...range(total - edgeCount + 1, total)];
  return [1, 'ellipsis-start', ...range(left, right), 'ellipsis-end', total];
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Current page, starting at 1. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Pages shown on each side of the current one. Default 1. */
  siblingCount?: number;
  previousLabel?: string;
  nextLabel?: string;
  /** Accessible name of a page button. Default «صفحه ۳». */
  pageLabel?: (page: number) => string;
}

const Chevron = ({ pointsToEnd }: { pointsToEnd: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={MIRROR_IN_RTL}
  >
    <path d={pointsToEnd ? 'M6 3.5L10.5 8 6 12.5' : 'M10 3.5L5.5 8l4.5 4.5'} />
  </svg>
);

/** Page navigation with Persian digits. The previous/next arrows mirror in RTL. */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page,
    pageCount,
    onPageChange,
    siblingCount = 1,
    previousLabel = 'صفحه قبل',
    nextLabel = 'صفحه بعد',
    pageLabel = (value) => `صفحه ${toPersianDigits(value)}`,
    className,
    'aria-label': ariaLabel = 'صفحه‌بندی',
    ...props
  },
  ref,
) {
  const total = Math.max(1, Math.floor(pageCount));
  const current = Math.min(Math.max(1, Math.floor(page)), total);
  const items = getPaginationRange(current, total, siblingCount);

  return (
    <nav ref={ref} aria-label={ariaLabel} className={className} {...props}>
      <ul className="m-0 flex list-none flex-wrap items-center gap-1 p-0">
        <li>
          <button
            type="button"
            aria-label={previousLabel}
            disabled={current <= 1}
            onClick={() => onPageChange(current - 1)}
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          >
            <Chevron pointsToEnd={false} />
          </button>
        </li>
        {items.map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                aria-label={pageLabel(item)}
                aria-current={item === current ? 'page' : undefined}
                onClick={() => onPageChange(item)}
                className={cn(
                  buttonVariants({ variant: item === current ? 'primary' : 'ghost', size: 'icon' }),
                  'tabular-nums',
                )}
              >
                {toPersianDigits(item)}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="inline-flex size-10 items-center justify-center text-muted-foreground">
              …
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            aria-label={nextLabel}
            disabled={current >= total}
            onClick={() => onPageChange(current + 1)}
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          >
            <Chevron pointsToEnd />
          </button>
        </li>
      </ul>
    </nav>
  );
});
