import { currencyToWords, numberToPersianWords, type CurrencyUnit } from '@keo/utils';
import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { cn } from '../cn';
import { Input, type InputProps } from './input';
import {
  caretAfter,
  clampNumber,
  formatTyped,
  numberToTyped,
  roundTo,
  sanitizeTyped,
  settleTyped,
  significantBefore,
  typedToNumber,
  type FormatTypedOptions,
  type SanitizeOptions,
} from './number-field';

const UNIT_LABELS: Record<CurrencyUnit, string> = { rial: 'ریال', toman: 'تومان' };

export interface NumberInputProps
  extends Omit<InputProps, 'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step' | 'inputMode'> {
  /** The numeric value (not the text). `null` means empty. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called on every edit with a real number, or `null` while the field is empty. */
  onValueChange?: (value: number | null) => void;
  /** Applied when the field loses focus or when stepping with the arrow keys, not while typing. */
  min?: number;
  max?: number;
  /** Amount added by ArrowUp / ArrowDown. Default 1. */
  step?: number;
  /** Most digits after the decimal separator. Default 0 (whole numbers only). */
  decimals?: number;
  /** Show digits as `persian` (۱۲۳) or `latin` (123). Typing accepts both either way. Default `persian`. */
  digits?: 'persian' | 'latin';
  /** Group thousands (۱٬۲۳۴٬۵۶۷). Default `true`. */
  grouping?: boolean;
  /** Allow a leading minus. Default: only when `min` is negative. */
  allowNegative?: boolean;
  /**
   * A label shown at the end of the field. `'rial'` and `'toman'` show «ریال» / «تومان»;
   * any other string is shown as is. The value stays a plain number in that unit.
   */
  unit?: CurrencyUnit | (string & {});
  /** Spell the amount in words under the field («دو هزار و پانصد تومان»). Whole numbers only. */
  showWords?: boolean;
}

function wordsFor(value: number | null, unit: string | undefined): string {
  if (value === null || !Number.isSafeInteger(value) || value === 0) return '';
  try {
    if (unit === 'rial' || unit === 'toman') {
      return value < 0 ? `منفی ${currencyToWords(-value, unit)}` : currencyToWords(value, unit);
    }
    return value < 0 ? `منفی ${numberToPersianWords(-value)}` : numberToPersianWords(value);
  } catch {
    return '';
  }
}

/**
 * Number field for Persian forms. It accepts Persian, Arabic and Latin digits (also pasted), groups
 * thousands while typing without moving the caret, and reports a real `number`, never a string.
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    step = 1,
    decimals = 0,
    digits = 'persian',
    grouping = true,
    allowNegative,
    unit,
    showWords = false,
    name,
    disabled,
    readOnly,
    className,
    endElement,
    onBlur,
    onKeyDown,
    'aria-describedby': describedBy,
    ...props
  },
  ref,
) {
  const wordsId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const sanitizeOptions: SanitizeOptions = {
    decimals: Math.max(0, Math.floor(decimals)),
    allowNegative: allowNegative ?? (min !== undefined && min < 0),
  };
  const formatOptions: FormatTypedOptions = { persianDigits: digits === 'persian', grouping };

  const render = (number: number | null): string =>
    number === null ? '' : formatTyped(numberToTyped(number, sanitizeOptions), formatOptions);

  const [text, setText] = useState(() => render(value !== undefined ? value : (defaultValue ?? null)));
  const caret = useRef<number | null>(null);

  const current = typedToNumber(sanitizeTyped(text, sanitizeOptions));

  // A controlled `value` that differs from what the text means replaces the text. Equal values leave it
  // alone, so «12٫» (value 12) keeps its trailing separator while the user types.
  useEffect(() => {
    if (value === undefined) return;
    const next = value === null ? null : value;
    if (next !== typedToNumber(sanitizeTyped(text, sanitizeOptions))) setText(render(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new `value` should resync the text
  }, [value]);

  // Digit script or grouping changed: re-render the same number.
  useEffect(() => {
    setText((previous) => formatTyped(sanitizeTyped(previous, sanitizeOptions), formatOptions));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits, grouping]);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (caret.current !== null && input !== null && document.activeElement === input) {
      input.setSelectionRange(caret.current, caret.current);
    }
    caret.current = null;
  }, [text]);

  const emit = (next: number | null): void => onValueChange?.(next);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const raw = event.target.value;
    const position = event.target.selectionStart ?? raw.length;

    const typed = sanitizeTyped(raw, sanitizeOptions);
    const formatted = formatTyped(typed, formatOptions);

    // Where the caret belongs: after the same number of digits as before, ignoring grouping marks.
    const beforeCaret = formatTyped(sanitizeTyped(raw.slice(0, position), sanitizeOptions), formatOptions);
    caret.current = caretAfter(formatted, significantBefore(beforeCaret, beforeCaret.length));

    setText(formatted);
    emit(typedToNumber(typed));
  };

  const commit = (): void => {
    const typed = settleTyped(sanitizeTyped(text, sanitizeOptions));
    const number = typedToNumber(typed);
    if (number === null) {
      // A lone «-» is not a number: clear it.
      setText(typed.negative && typed.integer === '' ? '' : formatTyped(typed, formatOptions));
      return;
    }
    const clamped = clampNumber(number, min, max);
    setText(render(clamped));
    if (clamped !== number) emit(clamped);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>): void => {
    commit();
    onBlur?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled === true || readOnly === true) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
      if (event.key === 'Enter') commit();
      return;
    }
    event.preventDefault();
    const direction = event.key === 'ArrowUp' ? 1 : -1;
    const base = current ?? (min !== undefined && min > 0 ? min - direction * step : 0);
    const next = clampNumber(roundTo(base + direction * step, sanitizeOptions.decimals), min, max);
    setText(render(next));
    emit(next);
  };

  const unitLabel = unit === undefined ? undefined : (UNIT_LABELS[unit as CurrencyUnit] ?? unit);
  const words = showWords ? wordsFor(current, unit) : '';
  const hasUnit = unitLabel !== undefined;
  const end: ReactNode = hasUnit ? (
    <span className="text-sm" data-testid="number-input-unit">
      {unitLabel}
    </span>
  ) : (
    endElement
  );

  const field = (
    <Input
      {...props}
      ref={inputRef}
      type="text"
      inputMode={sanitizeOptions.decimals > 0 ? 'decimal' : 'numeric'}
      autoComplete="off"
      value={text}
      disabled={disabled}
      readOnly={readOnly}
      aria-describedby={cn(describedBy, words !== '' && wordsId) || undefined}
      endElement={end}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(hasUnit && 'pe-16', className)}
    />
  );

  return (
    <>
      {field}
      {name !== undefined && <input type="hidden" name={name} value={current === null ? '' : String(current)} />}
      {showWords && (
        <p id={wordsId} aria-live="polite" className="m-0 mt-1 min-h-5 text-sm text-muted-foreground">
          {words}
        </p>
      )}
    </>
  );
});
