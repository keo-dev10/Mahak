import type { ReactNode } from 'react';

import { cn } from '../cn';

export interface ChoiceFieldProps {
  /** The id of the control, used for `htmlFor` and the description id. */
  id: string;
  control: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export const descriptionId = (id: string): string => `${id}-description`;

/** Joins ids for `aria-describedby`, skipping empty values. */
export function joinIds(...ids: Array<string | undefined | false>): string | undefined {
  const joined = ids.filter(Boolean).join(' ');
  return joined === '' ? undefined : joined;
}

/**
 * Lays out a checkbox, radio or switch with its label and optional description.
 * Without a label or description the bare control is returned.
 */
export function ChoiceField({
  id,
  control,
  label,
  description,
  disabled,
  className,
}: ChoiceFieldProps) {
  const hasLabel = label !== undefined && label !== null && label !== false;
  const hasDescription = description !== undefined && description !== null && description !== false;
  if (!hasLabel && !hasDescription) return <>{control}</>;

  return (
    <div className={cn('flex items-start gap-3', className)}>
      <span className="mt-1 flex shrink-0">{control}</span>
      <div className="grid min-w-0 gap-0.5">
        {hasLabel && (
          <label
            htmlFor={id}
            className={cn(
              'cursor-pointer text-base leading-7 text-foreground',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            {label}
          </label>
        )}
        {hasDescription && (
          <span id={descriptionId(id)} className="text-sm text-muted-foreground">
            {description}
          </span>
        )}
      </div>
    </div>
  );
}
