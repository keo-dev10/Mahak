import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '../cn';

/** Optional: share one delay across many tooltips. Each `Tooltip` also works on its own. */
export const TooltipProvider = TooltipPrimitive.Provider;

export interface TooltipProps {
  /** The tooltip text. Keep it short; it is a label, not a place for interactive content. */
  content: ReactNode;
  /** A single focusable element. Disabled buttons do not fire pointer events, so wrap those in a span. */
  children: ReactElement;
  /** Vertical placement only; horizontal alignment follows the page direction. */
  side?: 'top' | 'bottom';
  align?: 'start' | 'center' | 'end';
  /** Milliseconds before it opens on hover. Default 200. Keyboard focus opens it immediately. */
  delayDuration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const isEmpty = (content: ReactNode): boolean =>
  content === undefined || content === null || content === false || content === '';

export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  delayDuration = 200,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: TooltipProps) {
  if (isEmpty(content)) return children;

  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={6}
            className={cn(
              'z-[var(--mahak-z-tooltip)] max-w-72 rounded-md bg-foreground px-3 py-1 text-sm text-background shadow-md',
              'animate-fade-in motion-reduce:animate-none',
              className,
            )}
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
