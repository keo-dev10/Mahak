import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';
import { ChoiceField, descriptionId, joinIds } from './choice';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  invalid?: boolean;
  label?: ReactNode;
  description?: ReactNode;
}

/**
 * A native checkbox with `role="switch"`: it toggles with Space, submits with forms, and the thumb
 * moves toward the end edge (left in RTL) using logical positioning.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, invalid, label, description, id: idProp, disabled, 'aria-describedby': describedBy, ...props },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;

  const control = (
    <span className="relative inline-flex h-6 w-11 shrink-0">
      <input
        {...props}
        ref={ref}
        id={id}
        type="checkbox"
        role="switch"
        disabled={disabled}
        aria-invalid={invalid ? true : props['aria-invalid']}
        aria-describedby={joinIds(describedBy, description ? descriptionId(id) : undefined)}
        className={cn(
          'peer absolute inset-0 m-0 box-border h-6 w-11 cursor-pointer appearance-none rounded-full bg-border-strong',
          'checked:bg-primary aria-invalid:outline-2 aria-invalid:outline-danger',
          'disabled:cursor-not-allowed disabled:opacity-50',
          TRANSITION,
          FOCUS_RING,
          className,
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute start-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm',
          'transition-[inset-inline-start] duration-[var(--mahak-duration-fast)] ease-standard',
          'peer-checked:start-[1.375rem]',
        )}
      />
    </span>
  );

  return (
    <ChoiceField id={id} control={control} label={label} description={description} disabled={disabled} />
  );
});
