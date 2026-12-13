import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';

import { cn, FOCUS_RING } from '../cn';
import { Spinner } from './spinner';

export const buttonVariants = cva(
  [
    'inline-flex shrink-0 select-none items-center justify-center gap-2 box-border whitespace-nowrap',
    'rounded-md border border-transparent font-semibold [font-family:inherit]',
    'disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress',
    '[&>svg]:size-4 [&>svg]:shrink-0',
    // Colors ease on hover; the small press (scale) gives the click a physical feel.
    'transition-[color,background-color,border-color,scale] duration-[var(--mahak-duration-fast)] ease-standard',
    'enabled:active:scale-[0.97] motion-reduce:enabled:active:scale-100',
    FOCUS_RING,
  ],
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary: 'border-border-strong bg-surface-raised text-foreground hover:bg-muted',
        // No global reset is shipped, so variants without a fill must clear the browser's button background.
        ghost: 'bg-transparent text-accent-foreground hover:bg-accent',
        danger: 'bg-danger text-danger-foreground hover:bg-danger/90',
        link: 'bg-transparent px-0 text-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-base',
        lg: 'h-12 px-6 text-lg',
        icon: 'size-10 p-0 text-base',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md', fullWidth: false },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render the child element (for example a link) with the button's styles and behavior. */
  asChild?: boolean;
  /**
   * Shows a spinner and ignores clicks, but keeps keyboard focus (unlike `disabled`).
   * Screen readers announce `loadingLabel`.
   */
  loading?: boolean;
  loadingLabel?: string;
  /** Rendered before the label: right side in RTL, left side in LTR. Ignored with `asChild`. */
  startIcon?: ReactNode;
  /** Rendered after the label. Ignored with `asChild`. */
  endIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    size,
    fullWidth,
    asChild = false,
    loading = false,
    loadingLabel = 'در حال بارگذاری',
    startIcon,
    endIcon,
    type = 'button',
    onClick,
    children,
    ...props
  },
  ref,
) {
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className);

  if (asChild) {
    return (
      <Slot ref={ref} className={classes} onClick={onClick} {...props}>
        {children}
      </Slot>
    );
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...props}
    >
      {loading ? <Spinner /> : startIcon}
      {children}
      {!loading && endIcon}
      {loading && <span className="sr-only">{loadingLabel}</span>}
    </button>
  );
});
