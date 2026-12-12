import { forwardRef, type HTMLAttributes } from 'react';

import { cn } from '../cn';

/**
 * A loading placeholder. It is hidden from assistive technology; mark the region that is loading with
 * `aria-busy="true"` (and swap the skeletons for real content when it finishes).
 */
export const Skeleton = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Skeleton(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-border motion-reduce:animate-none', className)}
      {...props}
    />
  );
});
