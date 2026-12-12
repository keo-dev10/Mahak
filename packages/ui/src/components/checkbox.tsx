import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';
import { ChoiceField, descriptionId, joinIds } from './choice';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** The "some selected" state. It is visual only: the value still follows `checked`. */
  indeterminate?: boolean;
  invalid?: boolean;
  label?: ReactNode;
  description?: ReactNode;
}

/**
 * A native `<input type="checkbox">`, so it takes part in forms, autofill and
 * `FormData` without extra work. The check mark follows the theme.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    className,
    indeterminate = false,
    invalid,
    label,
    description,
    id: idProp,
    disabled,
    'aria-describedby': describedBy,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const innerRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const control = (
    <span className="relative inline-flex size-5 shrink-0">
      <input
        {...props}
        ref={innerRef}
        id={id}
        type="checkbox"
        disabled={disabled}
        aria-invalid={invalid ? true : props['aria-invalid']}
        aria-describedby={joinIds(describedBy, description ? descriptionId(id) : undefined)}
        className={cn(
          'peer absolute inset-0 m-0 box-border size-5 cursor-pointer appearance-none rounded-sm border border-border-strong bg-surface-raised',
          'checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary',
          'aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50',
          TRANSITION,
          FOCUS_RING,
          className,
        )}
      />
      <svg
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden size-5 text-primary-foreground peer-checked:peer-not-indeterminate:block"
      >
        <path d="M5 10.5l3.2 3.2L15 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden size-5 text-primary-foreground peer-indeterminate:block"
      >
        <path d="M5.5 10h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );

  return (
    <ChoiceField id={id} control={control} label={label} description={description} disabled={disabled} />
  );
});
