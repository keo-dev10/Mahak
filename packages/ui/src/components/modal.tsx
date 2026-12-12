import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '../cn';
import { useDirection, type Direction } from '../provider';
import { CloseButton, DialogBody, ignoreEscapeInOpenCombobox, OVERLAY_CLASS, SURFACE_CLASS } from './dialog-parts';

export const modalVariants = cva(
  [
    SURFACE_CLASS,
    // fixed + inset-0 + auto margins centers the box in both directions without any left/right offsets.
    'fixed inset-0 m-auto h-fit max-h-[85dvh] w-[calc(100%-2rem)] rounded-xl',
    'animate-modal-in data-[state=closed]:animate-modal-out motion-reduce:animate-none',
  ],
  {
    variants: {
      size: { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' },
    },
    defaultVariants: { size: 'md' },
  },
);

export interface ModalProps extends VariantProps<typeof modalVariants> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the modal (rendered as-is, so use a `Button`). Omit when controlling `open`. */
  trigger?: ReactElement;
  /** Required: it is the dialog's accessible name. */
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Action buttons. The first child sits at the start edge (right in RTL). */
  footer?: ReactNode;
  /** Accessible name of the ✕ button. Default «بستن». */
  closeLabel?: string;
  hideCloseButton?: boolean;
  dir?: Direction;
  className?: string;
}

/**
 * Accessible modal dialog: focus is trapped, Escape and the backdrop close it, and focus returns to the
 * trigger. Built on Radix Dialog.
 */
export function Modal({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  size,
  closeLabel = 'بستن',
  hideCloseButton = false,
  dir,
  className,
}: ModalProps) {
  const direction = useDirection(dir);
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger !== undefined && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={OVERLAY_CLASS} />
        <DialogPrimitive.Content
          dir={direction}
          onEscapeKeyDown={ignoreEscapeInOpenCombobox}
          className={cn(modalVariants({ size }), className)}
          // Radix warns when there is no Description; opt out explicitly if none is given.
          {...(description === undefined ? { 'aria-describedby': undefined } : {})}
        >
          <DialogBody title={title} description={description} footer={footer}>
            {children}
          </DialogBody>
          {!hideCloseButton && <CloseButton label={closeLabel} />}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Put inside a modal's `footer` to close it: `<ModalClose asChild><Button variant="ghost">انصراف</Button></ModalClose>`. */
export const ModalClose = DialogPrimitive.Close;
