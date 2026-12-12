import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { MahakProvider } from '../provider';
import { Calendar, type JalaliRange } from './calendar';
import { fixedIranHolidays, resolveHoliday } from './holidays';

const TODAY = { year: 1405, month: 9, day: 12 }; // Thursday 12 Azar 1405 (3 Dec 2026)

const grid = (): HTMLElement => screen.getByRole('grid');
const dayButtons = (): HTMLElement[] => within(grid()).getAllByRole('button');
const day = (label: string | RegExp): HTMLElement => within(grid()).getByRole('button', { name: label });
const title = (): string => document.getElementById(grid().getAttribute('aria-labelledby') ?? '')?.textContent ?? '';

describe('Calendar: month grid', () => {
  it('shows the month of today with Persian digits and a labelled grid', () => {
    render(<Calendar today={TODAY} />);
    expect(title()).toBe('آذر ۱۴۰۵');
    expect(screen.getByRole('grid', { name: 'آذر ۱۴۰۵' })).toBeInTheDocument();
    expect(dayButtons()).toHaveLength(30);
    expect(day('پنجشنبه ۱۲ آذر ۱۴۰۵')).toHaveAttribute('aria-current', 'date');
  });

  it('starts the week on Saturday and lists weekday names for screen readers', () => {
    render(<Calendar today={TODAY} />);
    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((header) => header.textContent)).toEqual(['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']);
    expect(headers[0]).toHaveAccessibleName('شنبه');
    expect(headers[6]).toHaveAccessibleName('جمعه');
  });

  it('puts the 1st of the month under the right weekday (1 Azar 1405 is a Sunday)', () => {
    render(<Calendar today={TODAY} />);
    const firstCell = day('یکشنبه ۱ آذر ۱۴۰۵').closest('td') as HTMLElement;
    expect(Array.from(firstCell.parentElement?.children ?? []).indexOf(firstCell)).toBe(1);
  });

  it.each([
    [1405, 12, 29, 'اسفند ۱۴۰۵'], // common year
    [1403, 12, 30, 'اسفند ۱۴۰۳'], // leap year
    [1405, 1, 31, 'فروردین ۱۴۰۵'],
    [1405, 7, 30, 'مهر ۱۴۰۵'],
  ])('%i/%i has %i days', (year, month, days, expectedTitle) => {
    render(<Calendar defaultMonth={{ year, month }} today={TODAY} />);
    expect(title()).toBe(expectedTitle);
    expect(dayButtons()).toHaveLength(days);
  });

  it('is a labelled group', () => {
    render(<Calendar today={TODAY} aria-label="تاریخ تولد" />);
    expect(screen.getByRole('group', { name: 'تاریخ تولد' })).toBeInTheDocument();
  });
});

describe('Calendar: single selection', () => {
  it('selects a day and reports it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar today={TODAY} onValueChange={onValueChange} />);
    await user.click(day(/^دوشنبه ۱۶ آذر/));
    expect(onValueChange).toHaveBeenCalledWith({ year: 1405, month: 9, day: 16 });
    expect(day(/^دوشنبه ۱۶ آذر/).closest('td')).toHaveAttribute('aria-selected', 'true');
  });

  it('shows the month of the selected value', () => {
    render(<Calendar today={TODAY} defaultValue={{ year: 1403, month: 12, day: 30 }} />);
    expect(title()).toBe('اسفند ۱۴۰۳');
    expect(day(/ ۳۰ اسفند ۱۴۰۳/).closest('td')).toHaveAttribute('aria-selected', 'true');
  });

  it('works controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<{ year: number; month: number; day: number } | null>(null);
      return (
        <>
          <Calendar today={TODAY} value={value} onValueChange={setValue} />
          <output>{value === null ? '' : `${value.month}/${value.day}`}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(day(/^سه‌شنبه ۱۰ آذر/));
    expect(screen.getByRole('status')).toHaveTextContent('9/10');
  });
});

describe('Calendar: navigation', () => {
  it('moves between months with the header buttons', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(<Calendar today={TODAY} onMonthChange={onMonthChange} />);
    await user.click(screen.getByRole('button', { name: 'ماه بعد' }));
    expect(title()).toBe('دی ۱۴۰۵');
    expect(onMonthChange).toHaveBeenLastCalledWith({ year: 1405, month: 10 });
    await user.click(screen.getByRole('button', { name: 'ماه قبل' }));
    await user.click(screen.getByRole('button', { name: 'ماه قبل' }));
    expect(title()).toBe('آبان ۱۴۰۵');
  });

  it('crosses the year boundary', async () => {
    const user = userEvent.setup();
    render(<Calendar defaultMonth={{ year: 1405, month: 12 }} today={TODAY} />);
    await user.click(screen.getByRole('button', { name: 'ماه بعد' }));
    expect(title()).toBe('فروردین ۱۴۰۶');
  });

  it('can be controlled with `month`', () => {
    const { rerender } = render(<Calendar today={TODAY} month={{ year: 1404, month: 1 }} />);
    expect(title()).toBe('فروردین ۱۴۰۴');
    rerender(<Calendar today={TODAY} month={{ year: 1404, month: 2 }} />);
    expect(title()).toBe('اردیبهشت ۱۴۰۴');
  });

  it('jumps by month and year through the title', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    await user.click(screen.getByRole('button', { name: /انتخاب ماه/ }));
    expect(screen.getByRole('button', { name: 'آذر', pressed: true })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /انتخاب سال/ }));
    await user.click(screen.getByRole('button', { name: '۱۴۰۱' }));
    await user.click(screen.getByRole('button', { name: 'مهر' }));
    expect(title()).toBe('مهر ۱۴۰۱');
  });

  it('pages through years', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    await user.click(screen.getByRole('button', { name: /انتخاب ماه/ }));
    await user.click(screen.getByRole('button', { name: /انتخاب سال/ }));
    expect(screen.getByRole('button', { name: '۱۴۰۵' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'صفحه قبل' }));
    expect(screen.queryByRole('button', { name: '۱۴۰۵' })).not.toBeInTheDocument();
  });

  it('«امروز» selects today and shows its month', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar defaultMonth={{ year: 1400, month: 1 }} today={TODAY} onValueChange={onValueChange} />);
    await user.click(screen.getByRole('button', { name: 'امروز' }));
    expect(onValueChange).toHaveBeenCalledWith(TODAY);
    expect(title()).toBe('آذر ۱۴۰۵');
  });

  it('can hide the «امروز» button', () => {
    render(<Calendar today={TODAY} showTodayButton={false} />);
    expect(screen.queryByRole('button', { name: 'امروز' })).not.toBeInTheDocument();
  });
});

describe('Calendar: keyboard (RTL by default)', () => {
  const focusDay = (label: RegExp): void => day(label).focus();
  const active = (): string => document.activeElement?.getAttribute('aria-label') ?? '';

  it('has exactly one tab stop: the selected day, else today', () => {
    const { unmount } = render(<Calendar today={TODAY} defaultValue={{ year: 1405, month: 9, day: 3 }} />);
    expect(grid().querySelectorAll('button[tabindex="0"]')).toHaveLength(1);
    expect(day(/^.* ۳ آذر/)).toHaveAttribute('tabindex', '0');
    unmount();
    render(<Calendar today={TODAY} />);
    expect(day(/^پنجشنبه ۱۲ آذر/)).toHaveAttribute('tabindex', '0');
  });

  it('ArrowLeft goes to the next day and ArrowRight to the previous in RTL', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    focusDay(/^پنجشنبه ۱۲ آذر/);
    await user.keyboard('{ArrowLeft}');
    expect(active()).toMatch(/^جمعه ۱۳ آذر/);
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(active()).toMatch(/^چهارشنبه ۱۱ آذر/);
  });

  it('is mirrored under LTR', async () => {
    const user = userEvent.setup();
    render(
      <MahakProvider dir="ltr">
        <Calendar today={TODAY} />
      </MahakProvider>,
    );
    focusDay(/^پنجشنبه ۱۲ آذر/);
    await user.keyboard('{ArrowRight}');
    expect(active()).toMatch(/^جمعه ۱۳ آذر/);
  });

  it('ArrowDown/ArrowUp move by a week', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    focusDay(/^پنجشنبه ۱۲ آذر/);
    await user.keyboard('{ArrowDown}');
    expect(active()).toMatch(/^پنجشنبه ۱۹ آذر/);
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(active()).toMatch(/^پنجشنبه ۵ آذر/);
  });

  it('Home/End go to the first (Saturday) and last (Friday) day of the week', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    focusDay(/^پنجشنبه ۱۲ آذر/);
    await user.keyboard('{Home}');
    expect(active()).toMatch(/^شنبه ۷ آذر/);
    await user.keyboard('{End}');
    expect(active()).toMatch(/^جمعه ۱۳ آذر/);
  });

  it('moves into the next month when arrowing past the last day', async () => {
    const user = userEvent.setup();
    render(<Calendar defaultMonth={{ year: 1405, month: 9 }} today={{ year: 1405, month: 9, day: 30 }} />);
    focusDay(/ ۳۰ آذر ۱۴۰۵/);
    await user.keyboard('{ArrowLeft}');
    expect(title()).toBe('دی ۱۴۰۵');
    expect(active()).toMatch(/^.* ۱ دی ۱۴۰۵/);
  });

  it('PageDown/PageUp change the month and Shift changes the year', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    focusDay(/^پنجشنبه ۱۲ آذر/);
    await user.keyboard('{PageDown}');
    expect(title()).toBe('دی ۱۴۰۵');
    await user.keyboard('{Shift>}{PageUp}{/Shift}');
    expect(title()).toBe('دی ۱۴۰۴');
    expect(active()).toMatch(/۱۲ دی ۱۴۰۴/);
  });

  it('clamps the day when the next month is shorter (31 Shahrivar → 30 Mehr)', async () => {
    const user = userEvent.setup();
    render(<Calendar defaultMonth={{ year: 1405, month: 6 }} today={{ year: 1405, month: 6, day: 31 }} />);
    day(/^.* ۳۱ شهریور ۱۴۰۵/).focus();
    await user.keyboard('{PageDown}');
    expect(title()).toBe('مهر ۱۴۰۵');
    expect(active()).toMatch(/۳۰ مهر ۱۴۰۵/);
  });

  it('selects with Enter and Space', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar today={TODAY} onValueChange={onValueChange} />);
    focusDay(/^پنجشنبه ۱۲ آذر/);
    await user.keyboard('{ArrowLeft}{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 1405, month: 9, day: 13 });
    await user.keyboard('{ArrowLeft} ');
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 1405, month: 9, day: 14 });
  });

  it('focuses the grid on mount with autoFocus', () => {
    render(<Calendar today={TODAY} autoFocus />);
    expect(day(/^پنجشنبه ۱۲ آذر/)).toHaveFocus();
  });
});

describe('Calendar: holidays and weekends', () => {
  it('marks Fridays as weekend by default and lets you change it', () => {
    const { rerender } = render(<Calendar today={TODAY} />);
    expect(day(/^جمعه ۶ آذر/)).toHaveClass('text-danger');
    expect(day(/^شنبه ۷ آذر/)).not.toHaveClass('text-danger');
    rerender(<Calendar today={TODAY} weekendDays={[5, 6]} />);
    expect(day(/^پنجشنبه ۵ آذر/)).toHaveClass('text-danger');
  });

  it('injects holidays as a list with labels and puts them in the accessible name', () => {
    render(<Calendar today={TODAY} holidays={[{ date: { year: 1405, month: 9, day: 20 }, label: 'جشن ملی' }, { year: 1405, month: 9, day: 21 }]} />);
    expect(day(/^.* ۲۰ آذر ۱۴۰۵، تعطیل: جشن ملی$/)).toHaveClass('text-danger');
    expect(day(/^.* ۲۱ آذر ۱۴۰۵، تعطیل$/)).toBeInTheDocument();
    expect(day(/^.* ۱۹ آذر ۱۴۰۵$/)).not.toHaveClass('text-danger');
  });

  it('injects holidays as a function', () => {
    render(<Calendar today={TODAY} holidays={(date) => (date.day === 15 ? 'تعطیل ویژه' : undefined)} />);
    expect(day(/^.* ۱۵ آذر ۱۴۰۵، تعطیل: تعطیل ویژه$/)).toBeInTheDocument();
  });

  it('knows the fixed Iranian holidays', () => {
    render(<Calendar defaultMonth={{ year: 1405, month: 11 }} today={TODAY} holidays={fixedIranHolidays} />);
    expect(day(/۲۲ بهمن ۱۴۰۵، تعطیل: پیروزی انقلاب اسلامی$/)).toBeInTheDocument();
  });

  it('resolveHoliday handles every provider shape', () => {
    const date = { year: 1405, month: 1, day: 1 };
    expect(resolveHoliday(undefined, date)).toBeUndefined();
    expect(resolveHoliday([date], date)).toBe('');
    expect(resolveHoliday([{ date, label: 'نوروز' }], date)).toBe('نوروز');
    expect(resolveHoliday([], date)).toBeUndefined();
    expect(resolveHoliday(() => true, date)).toBe('');
    expect(resolveHoliday(() => false, date)).toBeUndefined();
    expect(fixedIranHolidays(date)).toBe('عید نوروز');
    expect(fixedIranHolidays({ year: 1405, month: 5, day: 5 })).toBeUndefined();
  });
});

describe('Calendar: limits', () => {
  it('disables days outside min/max and does not select them', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Calendar
        today={TODAY}
        minDate={{ year: 1405, month: 9, day: 10 }}
        maxDate={{ year: 1405, month: 9, day: 20 }}
        onValueChange={onValueChange}
      />,
    );
    expect(day(/^.* ۹ آذر ۱۴۰۵/)).toHaveAttribute('aria-disabled', 'true');
    expect(day(/^.* ۲۱ آذر ۱۴۰۵/)).toHaveAttribute('aria-disabled', 'true');
    expect(day(/^.* ۱۰ آذر ۱۴۰۵/)).not.toHaveAttribute('aria-disabled');
    await user.click(day(/^.* ۹ آذر ۱۴۰۵/));
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(day(/^.* ۱۵ آذر ۱۴۰۵/));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('disables month navigation past the limits', () => {
    render(<Calendar today={TODAY} minDate={{ year: 1405, month: 9, day: 1 }} maxDate={{ year: 1405, month: 9, day: 30 }} />);
    expect(screen.getByRole('button', { name: 'ماه قبل' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'ماه بعد' })).toBeDisabled();
  });

  it('keeps keyboard focus inside min/max', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} maxDate={{ year: 1405, month: 9, day: 13 }} />);
    day(/^پنجشنبه ۱۲ آذر/).focus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^جمعه ۱۳ آذر/);
  });

  it('supports a disabledDate rule', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar today={TODAY} disabledDate={(date) => date.day % 2 === 0} onValueChange={onValueChange} />);
    await user.click(day(/^.* ۱۰ آذر ۱۴۰۵/));
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(day(/^.* ۱۱ آذر ۱۴۰۵/));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('disables months and years outside the limits in the pickers', async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} minDate={{ year: 1405, month: 7, day: 1 }} maxDate={{ year: 1406, month: 3, day: 31 }} />);
    await user.click(screen.getByRole('button', { name: /انتخاب ماه/ }));
    expect(screen.getByRole('button', { name: 'شهریور' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'مهر' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: /انتخاب سال/ }));
    expect(screen.getByRole('button', { name: '۱۴۰۴' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '۱۴۰۷' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '۱۴۰۶' })).toBeEnabled();
  });
});

describe('Calendar: range', () => {
  const none: JalaliRange = { from: null, to: null };

  it('picks a start, then an end', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar mode="range" today={TODAY} onValueChange={onValueChange} />);
    await user.click(day(/^.* ۳ آذر ۱۴۰۵/));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: { year: 1405, month: 9, day: 3 }, to: null });
    await user.click(day(/^.* ۷ آذر ۱۴۰۵/));
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: { year: 1405, month: 9, day: 3 },
      to: { year: 1405, month: 9, day: 7 },
    });
  });

  it('starts over when the second click is before the start, or after a complete range', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar mode="range" today={TODAY} onValueChange={onValueChange} />);
    await user.click(day(/^.* ۱۰ آذر ۱۴۰۵/));
    await user.click(day(/^.* ۴ آذر ۱۴۰۵/));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: { year: 1405, month: 9, day: 4 }, to: null });
    await user.click(day(/^.* ۸ آذر ۱۴۰۵/));
    await user.click(day(/^.* ۲۰ آذر ۱۴۰۵/));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: { year: 1405, month: 9, day: 20 }, to: null });
  });

  it('highlights every day in a controlled range, with logical rounded ends', () => {
    render(
      <Calendar
        mode="range"
        today={TODAY}
        value={{ from: { year: 1405, month: 9, day: 3 }, to: { year: 1405, month: 9, day: 6 } }}
      />,
    );
    const cell = (label: RegExp): HTMLElement => day(label).closest('td') as HTMLElement;
    expect(cell(/^.* ۲ آذر ۱۴۰۵/)).not.toHaveClass('bg-accent');
    for (const d of ['۳', '۴', '۵', '۶']) expect(cell(new RegExp(`^.* ${d} آذر ۱۴۰۵`))).toHaveClass('bg-accent');
    expect(cell(/^.* ۷ آذر ۱۴۰۵/)).not.toHaveClass('bg-accent');
    expect(cell(/^.* ۳ آذر ۱۴۰۵/)).toHaveClass('rounded-s-md');
    expect(cell(/^.* ۶ آذر ۱۴۰۵/)).toHaveClass('rounded-e-md');
    expect(day(/^.* ۳ آذر ۱۴۰۵/)).toHaveClass('bg-primary');
  });

  it('previews the range while hovering the end', async () => {
    const user = userEvent.setup();
    render(<Calendar mode="range" today={TODAY} defaultValue={none} />);
    await user.click(day(/^.* ۳ آذر ۱۴۰۵/));
    await user.hover(day(/^.* ۶ آذر ۱۴۰۵/));
    expect(day(/^.* ۵ آذر ۱۴۰۵/).closest('td')).toHaveClass('bg-accent');
  });

  it('works across months', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar mode="range" today={TODAY} onValueChange={onValueChange} />);
    await user.click(day(/^.* ۲۸ آذر ۱۴۰۵/));
    await user.click(screen.getByRole('button', { name: 'ماه بعد' }));
    await user.click(day(/^.* ۳ دی ۱۴۰۵/));
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: { year: 1405, month: 9, day: 28 },
      to: { year: 1405, month: 10, day: 3 },
    });
  });
});

describe('Calendar: accessibility', () => {
  it('has no violations (single, range, holidays, month and year views)', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div>
        <Calendar today={TODAY} holidays={fixedIranHolidays} defaultValue={{ year: 1405, month: 9, day: 3 }} />
        <Calendar today={TODAY} mode="range" aria-label="بازه" minDate={{ year: 1405, month: 9, day: 5 }} />
      </div>,
    );
    await expectNoA11yViolations(container);
    await user.click(screen.getAllByRole('button', { name: /انتخاب ماه/ })[0] as HTMLElement);
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole('button', { name: /انتخاب سال/ }));
    await expectNoA11yViolations(container);
  });
});
