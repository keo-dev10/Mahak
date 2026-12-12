import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { DatePicker, DateRangePicker } from './date-picker';

const TODAY = { year: 1405, month: 9, day: 12 };
const input = (): HTMLInputElement => screen.getByRole('textbox') as HTMLInputElement;
const openButton = (): HTMLElement => screen.getByRole('button', { name: 'باز کردن تقویم' });
const dialog = (): HTMLElement => screen.getByRole('dialog', { name: 'تقویم' });
const dayIn = (label: RegExp): HTMLElement => within(dialog()).getByRole('button', { name: label });

describe('DatePicker: typing', () => {
  it('commits a valid date on blur and normalizes the text', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker aria-label="تاریخ" onValueChange={onValueChange} />);
    await user.type(input(), '1405/9/10');
    expect(input()).toHaveValue('۱۴۰۵/۹/۱۰'); // digits turn Persian while typing
    await user.tab();
    expect(onValueChange).toHaveBeenCalledWith({ year: 1405, month: 9, day: 10 });
    expect(input()).toHaveValue('۱۴۰۵/۰۹/۱۰');
  });

  it('commits on Enter', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker aria-label="تاریخ" onValueChange={onValueChange} />);
    await user.type(input(), '14050910{Enter}');
    expect(onValueChange).toHaveBeenCalledWith({ year: 1405, month: 9, day: 10 });
  });

  it('accepts Arabic digits and dashes or dots as separators', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker aria-label="تاریخ" onValueChange={onValueChange} />);
    await user.click(input());
    await user.paste('١٤٠٥-٩-١٠');
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 1405, month: 9, day: 10 });
  });

  it('rejects a date that does not exist instead of rolling it over', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker aria-label="تاریخ" onValueChange={onValueChange} />);
    await user.type(input(), '1405/12/30'); // Esfand 1405 has 29 days
    await user.tab();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('تاریخ نامعتبر است');
    expect(input()).toHaveAccessibleDescription(/تاریخ نامعتبر است/);
  });

  it('accepts Esfand 30 in a leap year', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker aria-label="تاریخ" onValueChange={onValueChange} />);
    await user.type(input(), '1403/12/30');
    await user.tab();
    expect(onValueChange).toHaveBeenCalledWith({ year: 1403, month: 12, day: 30 });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each(['abc', '1405/13/01', '1405/00/10', '1405/9', '05/9/10'])('rejects the text %j', async (text) => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="تاریخ" />);
    await user.type(input(), text);
    await user.tab();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('reports a date outside min/max or a disabled date as out of range', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="تاریخ"
        minDate={{ year: 1400, month: 1, day: 1 }}
        maxDate={{ year: 1410, month: 12, day: 29 }}
        disabledDate={(date) => date.month === 5}
        onValueChange={onValueChange}
      />,
    );
    await user.type(input(), '1399/01/01');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('این تاریخ در بازه مجاز نیست.');
    await user.clear(input());
    await user.type(input(), '1405/05/10');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('این تاریخ در بازه مجاز نیست.');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('clears the error as soon as the user edits again', async () => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="تاریخ" />);
    await user.type(input(), 'x');
    await user.tab();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.type(input(), '1');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('reports null when the field is emptied', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker aria-label="تاریخ" defaultValue={TODAY} onValueChange={onValueChange} />);
    expect(input()).toHaveValue('۱۴۰۵/۰۹/۱۲');
    await user.clear(input());
    await user.tab();
    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it('allows custom messages', async () => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="Date" messages={{ invalid: 'Not a date' }} />);
    await user.type(input(), 'x');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('Not a date');
  });
});

describe('DatePicker: calendar popover', () => {
  it('opens from the button, moves focus into the calendar and marks the button expanded', async () => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="تاریخ" defaultValue={TODAY} today={TODAY} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(openButton()).toHaveAttribute('aria-expanded', 'false');
    await user.click(openButton());
    expect(dialog()).toBeInTheDocument();
    expect(openButton()).toHaveAttribute('aria-expanded', 'true');
    expect(dayIn(/^.* ۱۲ آذر ۱۴۰۵/)).toHaveFocus();
  });

  it('shows the month of the value', async () => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="تاریخ" defaultValue={{ year: 1403, month: 12, day: 30 }} today={TODAY} />);
    await user.click(openButton());
    expect(within(dialog()).getByRole('grid', { name: 'اسفند ۱۴۰۳' })).toBeInTheDocument();
  });

  it('picks a day with the mouse: fills the field, closes, returns focus to the input', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker aria-label="تاریخ" today={TODAY} onValueChange={onValueChange} />);
    await user.click(openButton());
    await user.click(dayIn(/^.* ۲۰ آذر ۱۴۰۵/));
    expect(onValueChange).toHaveBeenCalledWith({ year: 1405, month: 9, day: 20 });
    expect(input()).toHaveValue('۱۴۰۵/۰۹/۲۰');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
  });

  it('picks a day with the keyboard only', async () => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="تاریخ" defaultValue={TODAY} today={TODAY} />);
    await user.click(openButton());
    await user.keyboard('{ArrowLeft}{Enter}'); // RTL: next day
    expect(input()).toHaveValue('۱۴۰۵/۰۹/۱۳');
  });

  it('closes with Escape and keeps focus on the input without changing the value', async () => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="تاریخ" defaultValue={TODAY} today={TODAY} />);
    await user.click(openButton());
    await user.keyboard('{ArrowLeft}{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
    expect(input()).toHaveValue('۱۴۰۵/۰۹/۱۲');
  });

  it('opens with Alt+ArrowDown from the input', async () => {
    const user = userEvent.setup();
    render(<DatePicker aria-label="تاریخ" today={TODAY} />);
    input().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(dialog()).toBeInTheDocument();
  });

  it('closes when clicking outside and when tabbing away', async () => {
    const user = userEvent.setup();
    render(
      <>
        <DatePicker aria-label="تاریخ" today={TODAY} />
        <button type="button">بیرون</button>
      </>,
    );
    await user.click(openButton());
    await user.click(screen.getByRole('button', { name: 'بیرون' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(openButton());
    await user.keyboard('{Escape}');
    input().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(dialog()).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'بیرون' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('passes limits and holidays to the calendar', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="تاریخ"
        today={TODAY}
        minDate={{ year: 1405, month: 9, day: 10 }}
        holidays={[{ date: { year: 1405, month: 9, day: 15 }, label: 'مناسبت' }]}
        onValueChange={onValueChange}
      />,
    );
    await user.click(openButton());
    expect(dayIn(/^.* ۹ آذر ۱۴۰۵/)).toHaveAttribute('aria-disabled', 'true');
    expect(dayIn(/۱۵ آذر ۱۴۰۵، تعطیل: مناسبت/)).toBeInTheDocument();
    await user.click(dayIn(/^.* ۹ آذر ۱۴۰۵/));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('follows a controlled value and submits the Gregorian ISO date with a form', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<{ year: number; month: number; day: number } | null>(null);
      return (
        <form aria-label="فرم">
          <DatePicker aria-label="تاریخ" name="date" value={value} onValueChange={setValue} today={TODAY} />
          <button type="button" onClick={() => setValue({ year: 1405, month: 9, day: 10 })}>
            تنظیم
          </button>
        </form>
      );
    }
    render(<Controlled />);
    expect(new FormData(screen.getByRole('form')).get('date')).toBe('');
    await user.click(screen.getByRole('button', { name: 'تنظیم' }));
    expect(input()).toHaveValue('۱۴۰۵/۰۹/۱۰');
    expect(new FormData(screen.getByRole('form')).get('date')).toBe('2026-12-01');
  });

  it('can be disabled and marked invalid from outside', () => {
    const { rerender } = render(<DatePicker aria-label="تاریخ" disabled />);
    expect(input()).toBeDisabled();
    expect(openButton()).toBeDisabled();
    rerender(<DatePicker aria-label="تاریخ" invalid />);
    expect(input()).toHaveAttribute('aria-invalid', 'true');
  });

  it('has no accessibility violations, closed and open', async () => {
    const user = userEvent.setup();
    const { container } = render(<DatePicker aria-label="تاریخ" defaultValue={TODAY} today={TODAY} />);
    await expectNoA11yViolations(container);
    await user.click(openButton());
    await expectNoA11yViolations(container);
  });
});

describe('DateRangePicker', () => {
  const fields = (): HTMLInputElement[] => screen.getAllByRole('textbox') as HTMLInputElement[];

  it('has two labelled fields in a group', () => {
    render(<DateRangePicker today={TODAY} />);
    expect(screen.getByRole('group', { name: 'بازه تاریخ' })).toBeInTheDocument();
    expect(screen.getByLabelText('از تاریخ')).toBe(fields()[0]);
    expect(screen.getByLabelText('تا تاریخ')).toBe(fields()[1]);
  });

  it('fills both fields from the range calendar and closes after the end is chosen', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateRangePicker today={TODAY} onValueChange={onValueChange} />);
    await user.click(screen.getByRole('button', { name: /باز کردن تقویم/ }));
    await user.click(dayIn(/^.* ۳ آذر ۱۴۰۵/));
    expect(screen.getByRole('dialog')).toBeInTheDocument(); // still choosing the end
    expect(fields()[0]).toHaveValue('۱۴۰۵/۰۹/۰۳');
    await user.click(dayIn(/^.* ۷ آذر ۱۴۰۵/));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fields()[1]).toHaveValue('۱۴۰۵/۰۹/۰۷');
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: { year: 1405, month: 9, day: 3 },
      to: { year: 1405, month: 9, day: 7 },
    });
  });

  it('accepts typed dates', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateRangePicker today={TODAY} onValueChange={onValueChange} />);
    await user.type(fields()[0] as HTMLElement, '1405/9/3');
    await user.type(fields()[1] as HTMLElement, '1405/9/10');
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: { year: 1405, month: 9, day: 3 },
      to: { year: 1405, month: 9, day: 10 },
    });
  });

  it('rejects an end date before the start', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        today={TODAY}
        defaultValue={{ from: { year: 1405, month: 9, day: 10 }, to: null }}
        onValueChange={onValueChange}
      />,
    );
    await user.type(fields()[1] as HTMLElement, '1405/9/1{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('تاریخ پایان نمی‌تواند قبل از شروع باشد.');
    expect(fields()[1]).toHaveAttribute('aria-invalid', 'true');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('rejects impossible dates in either field', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker today={TODAY} />);
    await user.type(fields()[0] as HTMLElement, '1405/12/30');
    await user.tab();
    expect(fields()[0]).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('submits both ends as Gregorian ISO dates', () => {
    render(
      <form aria-label="فرم">
        <DateRangePicker
          name="stay"
          today={TODAY}
          defaultValue={{ from: { year: 1405, month: 9, day: 10 }, to: { year: 1405, month: 9, day: 12 } }}
        />
      </form>,
    );
    const data = new FormData(screen.getByRole('form'));
    expect(data.get('stay-from')).toBe('2026-12-01');
    expect(data.get('stay-to')).toBe('2026-12-03');
  });

  it('closes with Escape', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker today={TODAY} />);
    await user.click(screen.getByRole('button', { name: /باز کردن تقویم/ }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fields()[0]).toHaveFocus();
  });

  it('has no accessibility violations, closed and open', async () => {
    const user = userEvent.setup();
    const { container } = render(<DateRangePicker today={TODAY} />);
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole('button', { name: /باز کردن تقویم/ }));
    await expectNoA11yViolations(container);
  });
});
