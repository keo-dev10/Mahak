import { forwardRef, type LabelHTMLAttributes } from 'react';

import { cn } from '../cn';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Adds a visual asterisk and a screen-reader "(الزامی)". Set `required` on the control too. */
  required?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { className, required, children, ...props },
  ref,
) {
  return (
    // eslint-disable-next-line jsx-a11y/label-has-associated-control -- `htmlFor` arrives through props
    <label ref={ref} className={cn('text-sm font-semibold leading-6 text-foreground', className)} {...props}>
      {children}
      {required && (
        <>
          <span aria-hidden="true" className="ms-1 text-danger-subtle-foreground">
            *
          </span>
          <span className="sr-only"> (الزامی)</span>
        </>
      )}
    </label>
  );
});
