import {
  compareJalali,
  formatJalali,
  isSameJalaliDay,
  parseJalali,
  toISODate,
  toPersianDigits,
  type JalaliDate,
} from '@keo/utils';
import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';
import type { Direction } from '../provider';
import { Calendar, type JalaliRange } from './calendar';
import type { HolidayProvider } from './holidays';
import { Input, type InputProps } from './input';

type DateError = 'format' | 'range' | 'order';

export interface DatePickerMessages {
  /** Text that is not a real date, such as «۱۴۰۵/۱۲/۳۰» (Esfand 1405 has 29 days). */
  invalid?: string;
  /** A real date that is before `minDate`, after `maxDate`, or rejected by `disabledDate`. */
  outOfRange?: string;
  /** (Range picker) the end is before the start. */
  order?: string;
  /** Accessible name of the calendar button. */
  openCalendar?: string;
  /** Accessible name of the popover. */
  calendar?: string;
}

const DEFAULT_MESSAGES: Required<DatePickerMessages> = {
  invalid: 'تاریخ نامعتبر است. نمونه: ۱۴۰۵/۰۹/۱۰',
  outOfRange: 'این تاریخ در بازه مجاز نیست.',
  order: 'تاریخ پایان نمی‌تواند قبل از شروع باشد.',
  openCalendar: 'باز کردن تقویم',
  calendar: 'تقویم',
};

interface DatePickerBaseProps {
  minDate?: JalaliDate;
  maxDate?: JalaliDate;
  disabledDate?: (date: JalaliDate) => boolean;
  holidays?: HolidayProvider;
  weekendDays?: readonly number[];
  today?: JalaliDate;
  messages?: DatePickerMessages;
  size?: InputProps['size'];
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  dir?: Direction;
  className?: string;
}

const format = (date: JalaliDate | null): string =>
  date === null ? '' : formatJalali(date, 'yyyy/MM/dd', { persianDigits: true });

/** Text ⇄ date for one field: live Persian digits, validation on commit, resync from a controlled value. */
function useDateText(
  value: JalaliDate | null,
  isAllowed: (date: JalaliDate) => boolean,
) {
  const [text, setText] = useState(() => format(value));
  const [error, setError] = useState<DateError | null>(null);
  const key = value === null ? '' : toISODate(value);

  useEffect(() => {
    const parsed = parseJalali(text);
    const same = value === null ? text.trim() === '' : parsed !== null && isSameJalaliDay(parsed, value);
    if (!same) {
      setText(format(value));
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only an outside change of the value resyncs
  }, [key]);

  /** Validates the text. `valid` carries the date (or `null` for an empty field). */
  const check = (): { status: 'valid'; date: JalaliDate | null } | { status: 'error'; error: DateError } => {
    if (text.trim() === '') return { status: 'valid', date: null };
    const parsed = parseJalali(text);
    if (parsed === null) return { status: 'error', error: 'format' };
    if (!isAllowed(parsed)) return { status: 'error', error: 'range' };
    return { status: 'valid', date: parsed };
  };

  return {
    text,
    error,
    setError,
    check,
    onTextChange: (raw: string): void => {
      setText(toPersianDigits(raw));
      setError(null);
    },
    setFormatted: (date: JalaliDate | null): void => {
      setText(format(date));
      setError(null);
    },
  };
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
      <path d="M3 8.5h14M7 2.75v3.5M13 2.75v3.5" />
    </svg>
  );
}

function CalendarButton({
  label,
  expanded,
  controls,
  disabled,
  onClick,
}: {
  label: string;
  expanded: boolean;
  controls: string;
  disabled: boolean | undefined;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls={expanded ? controls : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'absolute end-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md',
        'border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
        'disabled:pointer-events-none disabled:opacity-50',
        TRANSITION,
        FOCUS_RING,
      )}
    >
      <CalendarIcon />
    </button>
  );
}

const POPOVER_CLASS =
  'absolute start-0 top-full z-[var(--mahak-z-dropdown)] mt-1 max-w-[calc(100vw-2rem)] animate-popover-in rounded-lg shadow-lg motion-reduce:animate-none';

/** Closes on outside pointer presses while `open`. */
function useOutsideClose(open: boolean, ref: { current: HTMLElement | null }, close: () => void): void {
  useEffect(() => {
    if (!open) return undefined;
    const handler = (event: PointerEvent): void => {
      if (event.target instanceof Node && ref.current?.contains(event.target) !== true) close();
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [open, ref, close]);
}

// ---------------------------------------------------------------------------------------------------
// DatePicker
// ---------------------------------------------------------------------------------------------------

export interface DatePickerProps extends DatePickerBaseProps {
  value?: JalaliDate | null;
  defaultValue?: JalaliDate | null;
  /** Called with a valid date, or `null` when the field is cleared. Invalid text never calls it. */
  onValueChange?: (value: JalaliDate | null) => void;
  placeholder?: string;
  id?: string;
  /** Adds a hidden input with the Gregorian ISO date (`2026-12-01`), ready for a server. */
  name?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
}

/**
 * Date field with a Jalali calendar popover. Typing works too: any digit script and `/ - .` separators are
 * accepted, and a wrong date such as «۱۴۰۵/۱۲/۳۰» is rejected with a message instead of being rolled over.
 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  {
    value,
    defaultValue,
    onValueChange,
    placeholder = 'سال/ماه/روز',
    id,
    name,
    minDate,
    maxDate,
    disabledDate,
    holidays,
    weekendDays,
    today,
    messages,
    size,
    disabled,
    required,
    invalid,
    dir,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': describedBy,
  },
  ref,
) {
  const text = { ...DEFAULT_MESSAGES, ...messages };
  const popoverId = useId();
  const errorId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const [inner, setInner] = useState<JalaliDate | null>(defaultValue ?? null);
  const current = value !== undefined ? value : inner;
  const [open, setOpen] = useState(false);

  const isAllowed = (date: JalaliDate): boolean =>
    !(minDate !== undefined && compareJalali(date, minDate) < 0) &&
    !(maxDate !== undefined && compareJalali(date, maxDate) > 0) &&
    disabledDate?.(date) !== true;

  const field = useDateText(current, isAllowed);

  const setValue = (next: JalaliDate | null): void => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const commit = (): void => {
    const result = field.check();
    if (result.status === 'error') {
      field.setError(result.error);
      return;
    }
    field.setFormatted(result.date);
    const unchanged = result.date === null ? current === null : current !== null && isSameJalaliDay(result.date, current);
    if (!unchanged) setValue(result.date);
  };

  const close = (): void => setOpen(false);
  useOutsideClose(open, wrapperRef, close);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      inputRef.current?.focus();
    } else if (event.key === 'ArrowDown' && event.altKey && event.target === inputRef.current) {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === 'Enter' && event.target === inputRef.current) {
      commit();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;
    if (next instanceof Node && wrapperRef.current?.contains(next)) return;
    setOpen(false);
  };

  const errorText = field.error === null ? undefined : field.error === 'range' ? text.outOfRange : text.invalid;
  const describedIds = [describedBy, errorText === undefined ? undefined : errorId].filter(Boolean).join(' ');

  return (
    <div
      ref={wrapperRef}
      dir={dir}
      data-mahak-popover-open={open || undefined}
      className={cn('relative w-full', className)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <Input
        ref={inputRef}
        id={id}
        size={size}
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={field.text}
        disabled={disabled}
        required={required}
        invalid={invalid === true || field.error !== null}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={describedIds === '' ? undefined : describedIds}
        onChange={(event) => field.onTextChange(event.target.value)}
        onBlur={commit}
        className="pe-12 tabular-nums"
      />
      <CalendarButton
        label={text.openCalendar}
        expanded={open}
        controls={popoverId}
        disabled={disabled}
        onClick={() => setOpen((previous) => !previous)}
      />
      {name !== undefined && <input type="hidden" name={name} value={current === null ? '' : toISODate(current)} />}
      {errorText !== undefined && (
        <p id={errorId} role="alert" className="m-0 mt-1 text-sm text-danger">
          {errorText}
        </p>
      )}
      {open && (
        <div id={popoverId} role="dialog" aria-label={text.calendar} className={POPOVER_CLASS}>
          <Calendar
            autoFocus
            value={current}
            {...(minDate === undefined ? {} : { minDate })}
            {...(maxDate === undefined ? {} : { maxDate })}
            {...(disabledDate === undefined ? {} : { disabledDate })}
            {...(holidays === undefined ? {} : { holidays })}
            {...(weekendDays === undefined ? {} : { weekendDays })}
            {...(today === undefined ? {} : { today })}
            {...(dir === undefined ? {} : { dir })}
            onValueChange={(date) => {
              setValue(date);
              field.setFormatted(date);
              setOpen(false);
              inputRef.current?.focus();
            }}
          />
        </div>
      )}
    </div>
  );
});

// ---------------------------------------------------------------------------------------------------
// DateRangePicker
// ---------------------------------------------------------------------------------------------------

export interface DateRangePickerProps extends DatePickerBaseProps {
  value?: JalaliRange;
  defaultValue?: JalaliRange;
  /** Called whenever either end changes. An end that is empty is `null`. */
  onValueChange?: (value: JalaliRange) => void;
  /** Labels above the two fields. */
  fromLabel?: ReactNode;
  toLabel?: ReactNode;
  /** Adds hidden inputs `${name}-from` and `${name}-to` with Gregorian ISO dates. */
  name?: string;
  'aria-label'?: string;
}

/** Two date fields that share one range calendar: pick the start, then the end. */
export const DateRangePicker = forwardRef<HTMLInputElement, DateRangePickerProps>(function DateRangePicker(
  {
    value,
    defaultValue,
    onValueChange,
    fromLabel = 'از تاریخ',
    toLabel = 'تا تاریخ',
    name,
    minDate,
    maxDate,
    disabledDate,
    holidays,
    weekendDays,
    today,
    messages,
    size,
    disabled,
    required,
    invalid,
    dir,
    className,
    'aria-label': ariaLabel = 'بازه تاریخ',
  },
  ref,
) {
  const text = { ...DEFAULT_MESSAGES, ...messages };
  const popoverId = useId();
  const fromId = useId();
  const toId = useId();
  const errorId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef<HTMLInputElement>(null);
  const toRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => fromRef.current as HTMLInputElement);

  const [inner, setInner] = useState<JalaliRange>(defaultValue ?? { from: null, to: null });
  const current = value !== undefined ? value : inner;
  const [open, setOpen] = useState(false);

  const isAllowed = (date: JalaliDate): boolean =>
    !(minDate !== undefined && compareJalali(date, minDate) < 0) &&
    !(maxDate !== undefined && compareJalali(date, maxDate) > 0) &&
    disabledDate?.(date) !== true;

  const from = useDateText(current.from, isAllowed);
  const to = useDateText(current.to, isAllowed);

  const setRange = (next: JalaliRange): void => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const commit = (): void => {
    const fromResult = from.check();
    const toResult = to.check();
    if (fromResult.status === 'error') from.setError(fromResult.error);
    if (toResult.status === 'error') to.setError(toResult.error);
    if (fromResult.status === 'error' || toResult.status === 'error') return;

    const start = fromResult.date;
    const end = toResult.date;
    if (start !== null && end !== null && compareJalali(start, end) > 0) {
      to.setError('order');
      return;
    }
    from.setFormatted(start);
    to.setFormatted(end);
    const same = (a: JalaliDate | null, b: JalaliDate | null): boolean =>
      a === null ? b === null : b !== null && isSameJalaliDay(a, b);
    if (!same(start, current.from) || !same(end, current.to)) setRange({ from: start, to: end });
  };

  const close = (): void => setOpen(false);
  useOutsideClose(open, wrapperRef, close);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    const onInput = event.target === fromRef.current || event.target === toRef.current;
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      fromRef.current?.focus();
    } else if (event.key === 'ArrowDown' && event.altKey && onInput) {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === 'Enter' && onInput) {
      commit();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;
    if (next instanceof Node && wrapperRef.current?.contains(next)) return;
    setOpen(false);
  };

  const message = (error: DateError | null): string | undefined =>
    error === null ? undefined : error === 'range' ? text.outOfRange : error === 'order' ? text.order : text.invalid;
  const fromError = message(from.error);
  const toError = message(to.error);
  const errorText = fromError ?? toError;

  const labelClass = 'mb-1 block text-sm font-semibold';

  return (
    <div
      ref={wrapperRef}
      dir={dir}
      role="group"
      aria-label={ariaLabel}
      data-mahak-popover-open={open || undefined}
      className={cn('relative w-full', className)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={fromId} className={labelClass}>
            {fromLabel}
          </label>
          <div className="relative">
            <Input
              ref={fromRef}
              id={fromId}
              size={size}
              inputMode="numeric"
              autoComplete="off"
              placeholder="سال/ماه/روز"
              value={from.text}
              disabled={disabled}
              required={required}
              invalid={invalid === true || from.error !== null}
              aria-describedby={fromError === undefined ? undefined : errorId}
              onChange={(event) => from.onTextChange(event.target.value)}
              onBlur={commit}
              className="pe-12 tabular-nums"
            />
            <CalendarButton
              label={`${text.openCalendar}، ${typeof fromLabel === 'string' ? fromLabel : ''}`.replace(/،\s*$/, '')}
              expanded={open}
              controls={popoverId}
              disabled={disabled}
              onClick={() => setOpen((previous) => !previous)}
            />
          </div>
        </div>
        <div>
          <label htmlFor={toId} className={labelClass}>
            {toLabel}
          </label>
          <Input
            ref={toRef}
            id={toId}
            size={size}
            inputMode="numeric"
            autoComplete="off"
            placeholder="سال/ماه/روز"
            value={to.text}
            disabled={disabled}
            invalid={invalid === true || to.error !== null}
            aria-describedby={toError === undefined ? undefined : errorId}
            onChange={(event) => to.onTextChange(event.target.value)}
            onBlur={commit}
            className="tabular-nums"
          />
        </div>
      </div>
      {name !== undefined && (
        <>
          <input type="hidden" name={`${name}-from`} value={current.from === null ? '' : toISODate(current.from)} />
          <input type="hidden" name={`${name}-to`} value={current.to === null ? '' : toISODate(current.to)} />
        </>
      )}
      {errorText !== undefined && (
        <p id={errorId} role="alert" className="m-0 mt-1 text-sm text-danger">
          {errorText}
        </p>
      )}
      {open && (
        <div id={popoverId} role="dialog" aria-label={text.calendar} className={POPOVER_CLASS}>
          <Calendar
            mode="range"
            autoFocus
            value={current}
            {...(minDate === undefined ? {} : { minDate })}
            {...(maxDate === undefined ? {} : { maxDate })}
            {...(disabledDate === undefined ? {} : { disabledDate })}
            {...(holidays === undefined ? {} : { holidays })}
            {...(weekendDays === undefined ? {} : { weekendDays })}
            {...(today === undefined ? {} : { today })}
            {...(dir === undefined ? {} : { dir })}
            onValueChange={(range) => {
              setRange(range);
              from.setFormatted(range.from);
              to.setFormatted(range.to);
              if (range.from !== null && range.to !== null) {
                setOpen(false);
                toRef.current?.focus();
              }
            }}
          />
        </div>
      )}
    </div>
  );
});
