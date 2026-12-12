import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '../cn';
import { useDirection, type Direction } from '../provider';
import { CloseButton, DialogBody, ignoreEscapeInOpenCombobox, OVERLAY_CLASS, SURFACE_CLASS } from './dialog-parts';

/**
 * `start` and `end` follow the reading direction (start = right in RTL). The slide offset is stored in
 * `--mahak-drawer-from` so one keyframe serves both directions.
 */
export const drawerVariants = cva(
  [
    SURFACE_CLASS,
    'fixed animate-drawer-in data-[state=closed]:animate-drawer-out motion-reduce:animate-none',
  ],
  {
    variants: {
      side: {
        start:
          'inset-y-0 start-0 h-dvh w-80 max-w-[85vw] border-e border-border [--mahak-drawer-from:-100%_0] rtl:[--mahak-drawer-from:100%_0]',
        end: 'inset-y-0 end-0 h-dvh w-80 max-w-[85vw] border-s border-border [--mahak-drawer-from:100%_0] rtl:[--mahak-drawer-from:-100%_0]',
        bottom:
          'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t border-border [--mahak-drawer-from:0_100%]',
      },
    },
    defaultVariants: { side: 'end' },
  },
);

export interface DrawerProps extends VariantProps<typeof drawerVariants> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  /** Required: it is the drawer's accessible name. */
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  dir?: Direction;
  className?: string;
}

/** A panel that slides in from the start, end or bottom edge. Same focus handling as `Modal`. */
export function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  side,
  closeLabel = 'بستن',
  dir,
  className,
}: DrawerProps) {
  const direction = useDirection(dir);
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger !== undefined && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={OVERLAY_CLASS} />
        <DialogPrimitive.Content
          dir={direction}
          onEscapeKeyDown={ignoreEscapeInOpenCombobox}
          className={cn(drawerVariants({ side }), className)}
          {...(description === undefined ? { 'aria-describedby': undefined } : {})}
        >
          <DialogBody title={title} description={description} footer={footer}>
            {children}
          </DialogBody>
          <CloseButton label={closeLabel} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export const DrawerClose = DialogPrimitive.Close;
