import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';

/** Shared by Modal and Drawer: the dimmed backdrop. */
export const OVERLAY_CLASS =
  'fixed inset-0 z-[var(--mahak-z-overlay)] bg-overlay animate-fade-in data-[state=closed]:animate-fade-out motion-reduce:animate-none';

export const SURFACE_CLASS =
  'z-[var(--mahak-z-modal)] flex flex-col bg-surface-raised text-foreground shadow-xl outline-none';

export function CloseButton({ label }: { label: string }) {
  return (
    <DialogPrimitive.Close
      aria-label={label}
      className={cn(
        'absolute end-3 top-3 inline-flex size-8 items-center justify-center rounded-md',
        'border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
        TRANSITION,
        FOCUS_RING,
      )}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
        <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
      </svg>
    </DialogPrimitive.Close>
  );
}

export interface DialogBodyProps {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}

/** Title, description, scrollable body and footer. Footer children start at the reading-start edge. */
export function DialogBody({ title, description, children, footer }: DialogBodyProps) {
  return (
    <>
      <div className="flex flex-col gap-1 p-6 pb-4 pe-14">
        <DialogPrimitive.Title className="m-0 text-lg font-bold leading-7">{title}</DialogPrimitive.Title>
        {description !== undefined && (
          <DialogPrimitive.Description className="m-0 text-sm text-muted-foreground">
            {description}
          </DialogPrimitive.Description>
        )}
      </div>
      {children !== undefined && children !== null && (
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">{children}</div>
      )}
      {footer !== undefined && footer !== null && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border p-4 ps-6">{footer}</div>
      )}
    </>
  );
}

/**
 * Escape should first close an open Combobox list or DatePicker calendar inside a Modal or Drawer, and only the next Escape
 * closes the dialog. Radix listens on the document in the capture phase, so stopping propagation in the
 * Combobox is too late; the dialog has to opt out here.
 */
export function ignoreEscapeInOpenCombobox(event: KeyboardEvent): void {
  const target = event.target;
  if (target instanceof Element && target.closest('[role="combobox"][aria-expanded="true"], [data-mahak-popover-open]') !== null) {
    event.preventDefault();
  }
}
