import {
  addJalaliDays,
  addJalaliMonths,
  compareJalali,
  formatJalali,
  isSameJalaliDay,
  JALALI_MAX_YEAR,
  JALALI_MIN_YEAR,
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  jalaliMonthLength,
  jalaliWeekday,
  toISODate,
  todayJalali,
  toPersianDigits,
  type JalaliDate,
} from '@keo/utils';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

import { cn, FOCUS_RING, MIRROR_IN_RTL, TRANSITION } from '../cn';
import { useDirection, type Direction } from '../provider';
import { resolveHoliday, type HolidayProvider } from './holidays';

export interface JalaliRange {
  from: JalaliDate | null;
  to: JalaliDate | null;
}

export interface MonthView {
  year: number;
  /** 1 (فروردین) … 12 (اسفند) */
  month: number;
}

interface CalendarBaseProps {
  /** The month on display (controlled). */
  month?: MonthView;
  defaultMonth?: MonthView;
  onMonthChange?: (month: MonthView) => void;
  /** Days before `minDate` or after `maxDate` cannot be chosen. */
  minDate?: JalaliDate;
  maxDate?: JalaliDate;
  /** Extra rule for days that cannot be chosen, such as booked days. */
  disabledDate?: (date: JalaliDate) => boolean;
  /** Holidays: a list of dates, or a function returning a label. See `fixedIranHolidays`. */
  holidays?: HolidayProvider;
  /** Weekday indexes (0 = شنبه … 6 = جمعه) drawn like holidays. Default: Friday only. */
  weekendDays?: readonly number[];
  /** Overrides «today» (useful in tests and demos). */
  today?: JalaliDate;
  /** Move keyboard focus into the grid when it mounts (used by popovers). */
  autoFocus?: boolean;
  /** Show the «امروز» button. Default `true`. */
  showTodayButton?: boolean;
  dir?: Direction;
  className?: string;
  'aria-label'?: string;
}

export interface SingleCalendarProps extends CalendarBaseProps {
  mode?: 'single';
  value?: JalaliDate | null;
  defaultValue?: JalaliDate | null;
  onValueChange?: (value: JalaliDate) => void;
}

export interface RangeCalendarProps extends CalendarBaseProps {
  mode: 'range';
  value?: JalaliRange;
  defaultValue?: JalaliRange;
  onValueChange?: (value: JalaliRange) => void;
}

export type CalendarProps = SingleCalendarProps | RangeCalendarProps;

type View = 'days' | 'months' | 'years';

const WEEKDAY_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const;
const EMPTY_RANGE: JalaliRange = { from: null, to: null };
const YEARS_PER_PAGE = 12;

/** First year of the list that opens from the title: the current year sits in the middle of it. */
const yearPageFor = (year: number): number =>
  Math.max(1, Math.min(year - 5, JALALI_MAX_YEAR - YEARS_PER_PAGE + 1));

const fullLabel = (date: JalaliDate): string => formatJalali(date, 'EEEE d MMMM yyyy', { persianDigits: true });
const monthTitle = (view: MonthView): string =>
  `${JALALI_MONTHS[view.month - 1] ?? ''} ${toPersianDigits(view.year)}`;
const isoKey = (date: JalaliDate): string => toISODate(date);

/** Runs `fn`, or returns `fallback` when a date would leave the supported years. */
function safely<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

function Chevron({ pointsToEnd }: { pointsToEnd: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={MIRROR_IN_RTL}
    >
      <path d={pointsToEnd ? 'M6 3.5L10.5 8 6 12.5' : 'M10 3.5L5.5 8l4.5 4.5'} />
    </svg>
  );
}

const navButton = cn(
  'inline-flex size-9 items-center justify-center rounded-md border-0 bg-transparent text-foreground',
  'hover:bg-muted disabled:pointer-events-none disabled:opacity-40',
  TRANSITION,
  FOCUS_RING,
);

/**
 * A Jalali (Persian) calendar. Pick one day (`mode="single"`) or a range (`mode="range"`).
 *
 * Keyboard: arrows move by day (in RTL ArrowLeft is the next day), Up/Down by week, Home/End to the week's
 * first/last day, PageUp/PageDown by month (with Shift: by year). Enter or Space chooses the day.
 * The title opens a month list, then a year list, so far-away dates are two clicks away.
 */
export function Calendar(props: CalendarProps) {
  const {
    month: monthProp,
    defaultMonth,
    onMonthChange,
    minDate,
    maxDate,
    disabledDate,
    holidays,
    weekendDays = [6],
    autoFocus = false,
    showTodayButton = true,
    dir,
    className,
    'aria-label': ariaLabel = 'تقویم',
  } = props;
  const direction = useDirection(dir);
  const rtl = direction === 'rtl';
  const today = props.today ?? todayJalali();
  const titleId = useId();

  const isRange = props.mode === 'range';
  const [innerSingle, setInnerSingle] = useState<JalaliDate | null>(
    props.mode === 'range' ? null : (props.defaultValue ?? null),
  );
  const [innerRange, setInnerRange] = useState<JalaliRange>(
    props.mode === 'range' ? (props.defaultValue ?? EMPTY_RANGE) : EMPTY_RANGE,
  );
  const single: JalaliDate | null =
    props.mode === 'range' ? null : props.value !== undefined ? props.value : innerSingle;
  const range: JalaliRange =
    props.mode === 'range' ? (props.value !== undefined ? props.value : innerRange) : EMPTY_RANGE;

  const anchor: JalaliDate = (isRange ? range.from : single) ?? today;
  const [innerMonth, setInnerMonth] = useState<MonthView>(
    defaultMonth ?? { year: anchor.year, month: anchor.month },
  );
  const viewMonth = monthProp ?? innerMonth;
  const [focused, setFocused] = useState<JalaliDate>(() => {
    const start = defaultMonth === undefined ? anchor : { ...defaultMonth, day: 1 };
    return start;
  });
  const [view, setView] = useState<View>('days');
  const [yearPage, setYearPage] = useState(() => yearPageFor(viewMonth.year));
  const [hover, setHover] = useState<JalaliDate | null>(null);
  const gridRef = useRef<HTMLTableElement>(null);

  // Remembers what was shown last render so a month change can slide in from the side it moved to.
  const ordinal = viewMonth.year * 12 + viewMonth.month;
  const motion = useRef<{ ordinal: number; view: View; page: number; from: string | null }>({
    ordinal,
    view,
    page: yearPage,
    from: null,
  });
  const shown = motion.current;
  if (shown.ordinal !== ordinal || shown.view !== view || shown.page !== yearPage) {
    // Moving forward comes in from the inline-end side (left in RTL), backward from the inline-start side.
    shown.from = view === 'days' && shown.view === 'days' ? `${(ordinal > shown.ordinal) === rtl ? '-' : ''}1.5rem 0` : '0 0.5rem';
    shown.ordinal = ordinal;
    shown.view = view;
    shown.page = yearPage;
  }
  const panelKey = view === 'days' ? `d${viewMonth.year}-${viewMonth.month}` : view === 'months' ? `m${viewMonth.year}` : `y${yearPage}`;
  const pendingFocus = useRef(autoFocus);

  const setViewMonth = (next: MonthView): void => {
    if (monthProp === undefined) setInnerMonth(next);
    if (next.year !== viewMonth.year || next.month !== viewMonth.month) onMonthChange?.(next);
  };

  const isOutOfBounds = (date: JalaliDate): boolean =>
    (minDate !== undefined && compareJalali(date, minDate) < 0) ||
    (maxDate !== undefined && compareJalali(date, maxDate) > 0);
  const isDisabled = (date: JalaliDate): boolean => isOutOfBounds(date) || disabledDate?.(date) === true;

  /** Moves the focus target (and the displayed month with it); `move` also moves real DOM focus. */
  const focusDate = (date: JalaliDate, move: boolean): void => {
    let target = date;
    if (minDate !== undefined && compareJalali(target, minDate) < 0) target = minDate;
    if (maxDate !== undefined && compareJalali(target, maxDate) > 0) target = maxDate;
    setFocused(target);
    if (target.year !== viewMonth.year || target.month !== viewMonth.month) {
      setViewMonth({ year: target.year, month: target.month });
    }
    pendingFocus.current = move;
  };

  // The date that gets Tab focus must be in the displayed month; if not, use its first day.
  const tabStop: JalaliDate =
    focused.year === viewMonth.year && focused.month === viewMonth.month
      ? focused
      : { year: viewMonth.year, month: viewMonth.month, day: 1 };

  useEffect(() => {
    if (!pendingFocus.current || view !== 'days') return;
    pendingFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`button[data-date="${isoKey(tabStop)}"]`)?.focus();
  });

  const select = (date: JalaliDate): void => {
    if (isDisabled(date)) return;
    focusDate(date, false);
    if (props.mode === 'range') {
      const { from, to } = range;
      let next: JalaliRange;
      if (from === null || to !== null || compareJalali(date, from) < 0) next = { from: date, to: null };
      else next = { from, to: date };
      if (props.value === undefined) setInnerRange(next);
      props.onValueChange?.(next);
    } else {
      if (props.value === undefined) setInnerSingle(date);
      props.onValueChange?.(date);
    }
  };

  const shiftMonth = (delta: number): void => {
    const base: JalaliDate = { year: viewMonth.year, month: viewMonth.month, day: 1 };
    const next = safely(() => addJalaliMonths(base, delta), base);
    setViewMonth({ year: next.year, month: next.month });
    setFocused((previous) => safely(() => addJalaliMonths(previous, delta), previous));
  };

  const monthBefore = (delta: -1 | 1): boolean => {
    const base: JalaliDate = { year: viewMonth.year, month: viewMonth.month, day: 1 };
    const target = safely(() => addJalaliMonths(base, delta), null);
    if (target === null) return false;
    if (delta < 0 && minDate !== undefined) {
      return compareJalali({ ...target, day: jalaliMonthLength(target.year, target.month) }, minDate) >= 0;
    }
    if (delta > 0 && maxDate !== undefined) return compareJalali(target, maxDate) <= 0;
    return true;
  };

  const handleGridKeyDown = (event: KeyboardEvent<HTMLTableElement>): void => {
    let next: JalaliDate | null = null;
    const step = (days: number): JalaliDate | null => safely(() => addJalaliDays(tabStop, days), null);
    switch (event.key) {
      case 'ArrowRight':
        next = step(rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        next = step(rtl ? 1 : -1);
        break;
      case 'ArrowDown':
        next = step(7);
        break;
      case 'ArrowUp':
        next = step(-7);
        break;
      case 'Home':
        next = step(-jalaliWeekday(tabStop));
        break;
      case 'End':
        next = step(6 - jalaliWeekday(tabStop));
        break;
      case 'PageUp':
        next = safely(() => addJalaliMonths(tabStop, event.shiftKey ? -12 : -1), null);
        break;
      case 'PageDown':
        next = safely(() => addJalaliMonths(tabStop, event.shiftKey ? 12 : 1), null);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (next !== null) focusDate(next, true);
  };

  const goToday = (): void => {
    if (view !== 'days') setView('days');
    if (!isRange) select(today);
    focusDate(today, true);
  };

  // ---- the day grid ----------------------------------------------------------------------------------
  const firstWeekday = jalaliWeekday({ year: viewMonth.year, month: viewMonth.month, day: 1 });
  const length = jalaliMonthLength(viewMonth.year, viewMonth.month);
  const cells: Array<JalaliDate | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length }, (_, index) => ({ year: viewMonth.year, month: viewMonth.month, day: index + 1 })),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));

  // While a range is half-chosen, the hovered or focused day previews the end.
  const previewEnd = isRange && range.from !== null && range.to === null ? (hover ?? tabStop) : null;
  const rangeEnd = isRange ? (range.to ?? previewEnd) : null;
  const inRange = (date: JalaliDate): boolean => {
    if (!isRange || range.from === null || rangeEnd === null) return false;
    return compareJalali(date, range.from) >= 0 && compareJalali(date, rangeEnd) <= 0;
  };

  const renderDay = (date: JalaliDate): ReactNode => {
    const weekday = jalaliWeekday(date);
    const holiday = resolveHoliday(holidays, date);
    const isHoliday = holiday !== undefined;
    const isWeekend = weekendDays.includes(weekday);
    const disabled = isDisabled(date);
    const isToday = isSameJalaliDay(date, today);
    const isStart = isRange ? range.from !== null && isSameJalaliDay(date, range.from) : false;
    const isEnd = isRange ? range.to !== null && isSameJalaliDay(date, range.to) : false;
    const selected = isRange ? isStart || isEnd : single !== null && isSameJalaliDay(date, single);
    const between = isRange && inRange(date);
    const label = `${fullLabel(date)}${isHoliday ? (holiday === '' ? '، تعطیل' : `، تعطیل: ${holiday}`) : ''}`;

    return (
      <td
        key={date.day}
        role="gridcell"
        aria-selected={selected || (isRange && between && range.to !== null)}
        className={cn(
          'p-0 text-center',
          between && 'bg-accent',
          isStart && 'rounded-s-md',
          isEnd && 'rounded-e-md',
        )}
      >
        <button
          type="button"
          data-date={isoKey(date)}
          tabIndex={isSameJalaliDay(date, tabStop) ? 0 : -1}
          aria-label={label}
          aria-disabled={disabled || undefined}
          aria-current={isToday ? 'date' : undefined}
          title={isHoliday && holiday !== '' ? holiday : undefined}
          onClick={() => select(date)}
          onMouseEnter={() => isRange && setHover(date)}
          onMouseLeave={() => isRange && setHover(null)}
          className={cn(
            'relative inline-flex h-10 w-full max-w-10 items-center justify-center rounded-md border border-transparent bg-transparent text-base [font-family:inherit]',
            'cursor-pointer tabular-nums',
            TRANSITION,
            FOCUS_RING,
            !selected && 'hover:bg-muted',
            (isHoliday || isWeekend) && !selected && 'text-danger',
            isToday && !selected && 'border-border-strong font-bold',
            selected && 'bg-primary font-bold text-primary-foreground hover:bg-primary-hover',
            disabled && 'cursor-not-allowed opacity-40 hover:bg-transparent',
          )}
        >
          {toPersianDigits(date.day)}
          {isHoliday && !selected && (
            <span aria-hidden="true" className="absolute bottom-1 size-1 rounded-full bg-danger" />
          )}
        </button>
      </td>
    );
  };

  // ---- months and years views -------------------------------------------------------------------------
  const monthDisabled = (year: number, month: number): boolean => {
    const first = { year, month, day: 1 };
    const last = { year, month, day: jalaliMonthLength(year, month) };
    return (
      (minDate !== undefined && compareJalali(last, minDate) < 0) ||
      (maxDate !== undefined && compareJalali(first, maxDate) > 0)
    );
  };
  const yearDisabled = (year: number): boolean =>
    year < JALALI_MIN_YEAR ||
    year > JALALI_MAX_YEAR ||
    (minDate !== undefined && year < minDate.year) ||
    (maxDate !== undefined && year > maxDate.year);

  const pickerButton = (key: string, text: string, active: boolean, disabled: boolean, onPick: () => void): ReactNode => (
    <button
      key={key}
      type="button"
      disabled={disabled}
      aria-pressed={active}
      onClick={onPick}
      className={cn(
        'h-10 rounded-md border border-transparent bg-transparent px-2 text-base [font-family:inherit] tabular-nums',
        'hover:bg-muted disabled:pointer-events-none disabled:opacity-40',
        active && 'bg-primary font-bold text-primary-foreground hover:bg-primary-hover',
        TRANSITION,
        FOCUS_RING,
      )}
    >
      {text}
    </button>
  );

  const title =
    view === 'days'
      ? monthTitle(viewMonth)
      : view === 'months'
        ? toPersianDigits(viewMonth.year)
        : `${toPersianDigits(yearPage)} – ${toPersianDigits(Math.min(yearPage + YEARS_PER_PAGE - 1, JALALI_MAX_YEAR))}`;

  const onPrev = (): void => {
    if (view === 'days') shiftMonth(-1);
    else if (view === 'months') setViewMonth({ ...viewMonth, year: Math.max(JALALI_MIN_YEAR, viewMonth.year - 1) });
    else setYearPage((page) => Math.max(1, page - YEARS_PER_PAGE));
  };
  const onNext = (): void => {
    if (view === 'days') shiftMonth(1);
    else if (view === 'months') setViewMonth({ ...viewMonth, year: Math.min(JALALI_MAX_YEAR, viewMonth.year + 1) });
    else setYearPage((page) => Math.min(JALALI_MAX_YEAR - YEARS_PER_PAGE + 1, page + YEARS_PER_PAGE));
  };
  const prevDisabled =
    view === 'days'
      ? !monthBefore(-1)
      : view === 'months'
        ? viewMonth.year <= JALALI_MIN_YEAR
        : yearPage <= 1;
  const nextDisabled =
    view === 'days'
      ? !monthBefore(1)
      : view === 'months'
        ? viewMonth.year >= JALALI_MAX_YEAR
        : yearPage + YEARS_PER_PAGE > JALALI_MAX_YEAR;
  const prevLabel = view === 'days' ? 'ماه قبل' : view === 'months' ? 'سال قبل' : 'صفحه قبل';
  const nextLabel = view === 'days' ? 'ماه بعد' : view === 'months' ? 'سال بعد' : 'صفحه بعد';

  const onTitleClick = (): void => {
    if (view === 'days') setView('months');
    else if (view === 'months') {
      setYearPage(yearPageFor(viewMonth.year));
      setView('years');
    } else setView('days');
  };

  return (
    <div
      dir={dir}
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-block w-[21.5rem] max-w-full rounded-lg border border-border bg-surface-raised p-3 text-foreground',
        className,
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-1">
        <button type="button" aria-label={prevLabel} disabled={prevDisabled} onClick={onPrev} className={navButton}>
          <Chevron pointsToEnd={false} />
        </button>
        <button
          type="button"
          aria-label={view === 'days' ? `${title}، انتخاب ماه` : view === 'months' ? `${title}، انتخاب سال` : title}
          onClick={onTitleClick}
          className={cn(
            'h-9 flex-1 rounded-md border-0 bg-transparent px-2 text-base font-bold text-foreground [font-family:inherit]',
            'hover:bg-muted',
            TRANSITION,
            FOCUS_RING,
          )}
        >
          <span id={titleId} aria-live="polite">
            {title}
          </span>
        </button>
        <button type="button" aria-label={nextLabel} disabled={nextDisabled} onClick={onNext} className={navButton}>
          <Chevron pointsToEnd />
        </button>
      </div>

      <div
        key={panelKey}
        className={cn(shown.from !== null && 'animate-slide-in motion-reduce:animate-none', view === 'days' && 'min-h-[17.5rem]')}
        style={shown.from === null ? undefined : ({ '--mahak-slide-from': shown.from } as CSSProperties)}
      >
        {view === 'days' && (
          <table
            ref={gridRef}
            role="grid"
            aria-labelledby={titleId}
            onKeyDown={handleGridKeyDown}
            className="w-full table-fixed border-collapse"
          >
            <thead>
              <tr>
                {WEEKDAY_SHORT.map((short, index) => (
                  <th
                    key={short}
                    scope="col"
                    aria-label={JALALI_WEEKDAYS[index]}
                    className={cn(
                      'h-10 p-0 pb-1 text-center text-sm font-semibold text-muted-foreground',
                      weekendDays.includes(index) && 'text-danger',
                    )}
                  >
                    {short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, index) => (
                <tr key={index}>
                  {week.map((date, column) => (date === null ? <td key={`b${column}`} /> : renderDay(date)))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {view === 'months' && (
          <div className="grid grid-cols-3 gap-1">
            {JALALI_MONTHS.map((name, index) =>
              pickerButton(
                name,
                name,
                viewMonth.month === index + 1,
                monthDisabled(viewMonth.year, index + 1),
                () => {
                  const next = { year: viewMonth.year, month: index + 1 };
                  setViewMonth(next);
                  setFocused({ ...next, day: Math.min(focused.day, jalaliMonthLength(next.year, next.month)) });
                  setView('days');
                },
              ),
            )}
          </div>
        )}

        {view === 'years' && (
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: YEARS_PER_PAGE }, (_, index) => yearPage + index)
              .filter((year) => year <= JALALI_MAX_YEAR)
              .map((year) =>
                pickerButton(String(year), toPersianDigits(year), viewMonth.year === year, yearDisabled(year), () => {
                  setViewMonth({ ...viewMonth, year });
                  setView('months');
                }),
              )}
          </div>
        )}
      </div>

      {showTodayButton && (
        <div className="mt-2 flex justify-start border-t border-border pt-2">
          <button
            type="button"
            onClick={goToday}
            className={cn(
              'h-8 rounded-md border-0 bg-transparent px-3 text-sm font-semibold text-primary [font-family:inherit] hover:bg-accent',
              TRANSITION,
              FOCUS_RING,
            )}
          >
            امروز
          </button>
        </div>
      )}
    </div>
  );
}
