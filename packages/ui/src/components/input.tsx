import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';

export const inputVariants = cva(
  [
    'box-border block w-full rounded-md border border-border-strong bg-surface-raised text-foreground',
    '[font-family:inherit] placeholder:text-muted-foreground',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'aria-invalid:border-danger aria-invalid:bg-danger-subtle',
    'focus-visible:border-ring',
    TRANSITION,
    FOCUS_RING,
  ],
  {
    variants: {
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-3 text-base',
        lg: 'h-12 px-4 text-lg',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  /** Sets `aria-invalid` and the error styling. Pair it with a visible error message. */
  invalid?: boolean;
  /** Decoration at the start edge (right in RTL), such as an icon. Not interactive. */
  startElement?: ReactNode;
  /** Decoration at the end edge (left in RTL). Not interactive. */
  endElement?: ReactNode;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, size, invalid, startElement, endElement, wrapperClassName, type = 'text', ...props },
  ref,
) {
  const hasStart = startElement !== undefined && startElement !== null;
  const hasEnd = endElement !== undefined && endElement !== null;

  const control = (
    <input
      {...props}
      ref={ref}
      type={type}
      aria-invalid={invalid ? true : props['aria-invalid']}
      className={cn(inputVariants({ size }), hasStart && 'ps-10', hasEnd && 'pe-10', className)}
    />
  );

  if (!hasStart && !hasEnd) return control;

  return (
    // The wrapper takes the input's `dir` so the start/end decorations stay on the right edges.
    <div dir={props.dir} className={cn('relative w-full', wrapperClassName)}>
      {hasStart && (
        <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted-foreground [&>svg]:size-4">
          {startElement}
        </span>
      )}
      {control}
      {hasEnd && (
        <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-muted-foreground [&>svg]:size-4">
          {endElement}
        </span>
      )}
    </div>
  );
});
