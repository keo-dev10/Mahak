import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Combobox, Select, type ComboboxOption } from './combobox';

const cities: ComboboxOption[] = [
  { value: 'tehran', label: 'تهران', keywords: 'Tehran' },
  { value: 'kerman', label: 'کرمان' },
  { value: 'kermanshah', label: 'کرمانشاه' },
  { value: 'yazd', label: 'یزد' },
  { value: 'shiraz', label: 'شیراز', disabled: true },
  { value: 'tabriz', label: 'تبریز' },
];

const optionNames = (): string[] => screen.queryAllByRole('option').map((option) => option.textContent ?? '');

describe('Combobox', () => {
  it('has the combobox role, is collapsed and shows the placeholder', () => {
    render(<Combobox options={cities} aria-label="شهر" placeholder="انتخاب کنید" />);
    const input = screen.getByRole('combobox', { name: 'شهر' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveAttribute('placeholder', 'انتخاب کنید');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('opens on click and lists every option', async () => {
    const user = userEvent.setup();
    render(<Combobox options={cities} aria-label="شهر" />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox', { name: 'شهر' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(6);
  });

  it('selects with the mouse and shows the label', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Combobox options={cities} aria-label="شهر" onValueChange={onValueChange} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'یزد' }));
    expect(onValueChange).toHaveBeenCalledWith('yazd');
    expect(screen.getByRole('combobox')).toHaveValue('یزد');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('filters while typing and normalizes Arabic letters', async () => {
    const user = userEvent.setup();
    render(<Combobox options={cities} aria-label="شهر" />);
    await user.click(screen.getByRole('combobox'));
    await user.keyboard('كرمان'); // Arabic kaf
    expect(optionNames()).toEqual(['کرمان', 'کرمانشاه']);
  });

  it('matches extra keywords', async () => {
    const user = userEvent.setup();
    render(<Combobox options={cities} aria-label="شهر" />);
    await user.click(screen.getByRole('combobox'));
    await user.keyboard('tehr');
    expect(optionNames()).toEqual(['تهران']);
  });

  it('shows the empty text and no listbox when nothing matches', async () => {
    const user = userEvent.setup();
    render(<Combobox options={cities} aria-label="شهر" />);
    await user.click(screen.getByRole('combobox'));
    await user.keyboard('zzz');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByText('نتیجه‌ای یافت نشد', { selector: '[aria-live]' })).toBeInTheDocument();
  });

  it('moves with the arrow keys, skips disabled options, and commits with Enter', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Combobox options={cities} aria-label="شهر" onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox');
    input.focus();
    await user.keyboard('{ArrowDown}'); // opens on the first option
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'تهران' }).id);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}'); // کرمان کرمانشاه یزد (skip شیراز) تبریز
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'تبریز' }).id);
    await user.keyboard('{ArrowDown}'); // wraps to the first
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'تهران' }).id);
    await user.keyboard('{ArrowUp}{Enter}'); // wraps back to the last
    expect(onValueChange).toHaveBeenCalledWith('tabriz');
  });

  it('closes with Escape without selecting, and does not leak Escape upward', async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    render(
      <div onKeyDown={onKeyDown}>
        <Combobox options={cities} aria-label="شهر" />
      </div>,
    );
    await user.click(screen.getByRole('combobox'));
    onKeyDown.mockClear();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('closes when focus leaves', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Combobox options={cities} aria-label="شهر" />
        <button type="button">بعدی</button>
      </>,
    );
    await user.click(screen.getByRole('combobox'));
    await user.tab();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not select disabled options', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Combobox options={cities} aria-label="شهر" onValueChange={onValueChange} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'شیراز' }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: 'شیراز' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('marks the selected option and starts on it when reopened', async () => {
    const user = userEvent.setup();
    render(<Combobox options={cities} aria-label="شهر" defaultValue="yazd" />);
    await user.click(screen.getByRole('combobox'));
    const yazd = screen.getByRole('option', { name: 'یزد' });
    expect(yazd).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', yazd.id);
  });

  it('works as a controlled component', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('kerman');
      return (
        <>
          <Combobox options={cities} aria-label="شهر" value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('combobox')).toHaveValue('کرمان');
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'تبریز' }));
    expect(screen.getByRole('status')).toHaveTextContent('tabriz');
    expect(screen.getByRole('combobox')).toHaveValue('تبریز');
  });

  it('submits its value with a form', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="فرم">
        <Combobox options={cities} aria-label="شهر" name="city" />
      </form>,
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'تهران' }));
    expect(new FormData(screen.getByRole('form')).get('city')).toBe('tehran');
  });

  it('announces the number of results in Persian digits', async () => {
    const user = userEvent.setup();
    render(<Combobox options={cities} aria-label="شهر" />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByText('۶ گزینه')).toBeInTheDocument();
  });

  it('exposes invalid, required and disabled state', () => {
    const { rerender } = render(<Combobox options={cities} aria-label="شهر" invalid required />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-required', 'true');
    rerender(<Combobox options={cities} aria-label="شهر" disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('has no accessibility violations (closed and open)', async () => {
    const user = userEvent.setup();
    const { container } = render(<Combobox options={cities} aria-label="شهر" />);
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole('combobox'));
    await expectNoA11yViolations(container);
  });
});

describe('Select', () => {
  it('is read-only (no typing) and toggles on click', async () => {
    const user = userEvent.setup();
    render(<Select options={cities} aria-label="شهر" />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveAttribute('aria-autocomplete', 'none');
    await user.click(input);
    expect(screen.getAllByRole('option')).toHaveLength(6);
    await user.click(input);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('opens with Enter or Space and selects with Space', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Select options={cities} aria-label="شهر" onValueChange={onValueChange} />);
    screen.getByRole('combobox').focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{ArrowDown} ');
    expect(onValueChange).toHaveBeenCalledWith('kerman');
  });

  it('jumps to an option by typing its first letters (type-ahead)', async () => {
    const user = userEvent.setup();
    render(<Select options={cities} aria-label="شهر" />);
    screen.getByRole('combobox').focus();
    await user.keyboard('ی');
    const yazd = screen.getByRole('option', { name: 'یزد' });
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', yazd.id);
  });

  it('supports Home and End', async () => {
    const user = userEvent.setup();
    render(<Select options={cities} aria-label="شهر" />);
    screen.getByRole('combobox').focus();
    await user.keyboard('{ArrowDown}{End}');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'تبریز' }).id);
    await user.keyboard('{Home}');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'تهران' }).id);
  });

  it('keeps the label of a selected option in the field', async () => {
    const user = userEvent.setup();
    render(<Select options={cities} aria-label="شهر" defaultValue="tabriz" />);
    expect(screen.getByRole('combobox')).toHaveValue('تبریز');
    await user.click(screen.getByRole('combobox'));
    expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(6);
  });
});
