import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useState,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';
import { ChoiceField, descriptionId, joinIds } from './choice';

interface RadioGroupContextValue {
  name: string;
  value: string | undefined;
  onValueChange: (value: string) => void;
  disabled: boolean;
  required: boolean;
  invalid: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Shared `name` of the radios; generated if omitted. Needed for native form submission. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  orientation?: 'vertical' | 'horizontal';
}

/**
 * A group of native radio inputs. The browser provides arrow-key navigation and roving focus,
 * and it already follows the page direction (in RTL, the arrow toward the end moves forward).
 * Label the group with `aria-labelledby` or `aria-label`.
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    className,
    name,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    required = false,
    invalid = false,
    orientation = 'vertical',
    children,
    ...props
  },
  ref,
) {
  const generatedName = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;

  const context: RadioGroupContextValue = {
    name: name ?? generatedName,
    value: current,
    onValueChange: (next) => {
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    disabled,
    required,
    invalid,
  };

  return (
    <RadioGroupContext.Provider value={context}>
      <div
        ref={ref}
        role="radiogroup"
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        className={cn(
          'flex gap-3',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-x-6',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
});

export interface RadioGroupItemProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'name' | 'checked' | 'defaultChecked' | 'value' | 'onChange'> {
  value: string;
  label?: ReactNode;
  description?: ReactNode;
}

export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(function RadioGroupItem(
  { className, value, label, description, id: idProp, disabled, 'aria-describedby': describedBy, ...props },
  ref,
) {
  const generatedId = useId();
  const context = useContext(RadioGroupContext);
  if (!context) throw new Error('RadioGroupItem must be rendered inside a RadioGroup');

  const id = idProp ?? generatedId;
  const isDisabled = context.disabled || disabled === true;

  const control = (
    <span className="relative inline-flex size-5 shrink-0">
      <input
        {...props}
        ref={ref}
        id={id}
        type="radio"
        name={context.name}
        value={value}
        checked={context.value === value}
        onChange={() => context.onValueChange(value)}
        disabled={isDisabled}
        required={context.required}
        aria-invalid={context.invalid || undefined}
        aria-describedby={joinIds(describedBy, description ? descriptionId(id) : undefined)}
        className={cn(
          'peer absolute inset-0 m-0 box-border size-5 cursor-pointer appearance-none rounded-full border border-border-strong bg-surface-raised',
          'checked:border-primary checked:bg-primary',
          'aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50',
          TRANSITION,
          FOCUS_RING,
          className,
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 m-auto hidden size-2.5 rounded-full bg-primary-foreground peer-checked:block"
      />
    </span>
  );

  return (
    <ChoiceField id={id} control={control} label={label} description={description} disabled={isDisabled} />
  );
});
