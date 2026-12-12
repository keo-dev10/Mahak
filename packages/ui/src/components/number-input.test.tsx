import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { NumberInput } from './number-input';

const field = (): HTMLInputElement => screen.getByRole('textbox') as HTMLInputElement;

describe('NumberInput', () => {
  it('groups thousands in Persian digits while typing and reports a number', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="مبلغ" onValueChange={onValueChange} />);
    await user.type(field(), '1234567');
    expect(field()).toHaveValue('۱٬۲۳۴٬۵۶۷');
    expect(onValueChange).toHaveBeenLastCalledWith(1234567);
    expect(typeof onValueChange.mock.lastCall?.[0]).toBe('number');
  });

  it('accepts Persian and Arabic digits', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="مبلغ" onValueChange={onValueChange} />);
    await user.type(field(), '۱۲۳٤٥');
    expect(field()).toHaveValue('۱۲٬۳۴۵');
    expect(onValueChange).toHaveBeenLastCalledWith(12345);
  });

  it('accepts pasted text with mixed digits and separators', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="مبلغ" onValueChange={onValueChange} />);
    await user.click(field());
    await user.paste('١٬٢٣٤ ریال');
    expect(field()).toHaveValue('۱٬۲۳۴');
    expect(onValueChange).toHaveBeenLastCalledWith(1234);
  });

  it('can show Latin digits and skip grouping', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<NumberInput aria-label="مبلغ" digits="latin" />);
    await user.type(field(), '۱۲۳۴۵');
    expect(field()).toHaveValue('12,345');
    rerender(<NumberInput aria-label="مبلغ" digits="latin" grouping={false} />);
    expect(field()).toHaveValue('12345');
  });

  it('reports null when emptied', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="مبلغ" defaultValue={5} onValueChange={onValueChange} />);
    expect(field()).toHaveValue('۵');
    await user.clear(field());
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps the caret in place when a digit is inserted in the middle', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="مبلغ" defaultValue={1234567} />);
    field().focus();
    field().setSelectionRange(2, 2); // after «۱٬»
    await user.keyboard('9');
    expect(field()).toHaveValue('۱۹٬۲۳۴٬۵۶۷');
    expect(field().selectionStart).toBe(2);
  });

  it('supports decimals and keeps a trailing separator while typing', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="وزن" decimals={2} onValueChange={onValueChange} />);
    await user.type(field(), '5.');
    expect(field()).toHaveValue('۵٫');
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    await user.type(field(), '678');
    expect(field()).toHaveValue('۵٫۶۷');
    await user.tab();
    expect(field()).toHaveValue('۵٫۶۷');
  });

  it('drops the trailing separator on blur', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="وزن" decimals={2} />);
    await user.type(field(), '5.');
    await user.tab();
    expect(field()).toHaveValue('۵');
  });

  it('ignores the decimal separator for whole numbers', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="تعداد" />);
    await user.type(field(), '1.5');
    expect(field()).toHaveValue('۱۵');
  });

  it('allows a minus sign only when min is negative or allowNegative is set', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<NumberInput aria-label="n" />);
    await user.type(field(), '-5');
    expect(field()).toHaveValue('۵');
    rerender(<NumberInput aria-label="n" allowNegative />);
    await user.clear(field());
    await user.type(field(), '-5');
    expect(field()).toHaveValue('-۵');
  });

  it('clamps to min and max when the field loses focus, not while typing', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="سن" min={18} max={99} onValueChange={onValueChange} />);
    await user.type(field(), '5');
    expect(field()).toHaveValue('۵'); // typing «5» on the way to «50» must stay possible
    await user.tab();
    expect(field()).toHaveValue('۱۸');
    expect(onValueChange).toHaveBeenLastCalledWith(18);
    await user.clear(field());
    await user.type(field(), '500');
    await user.tab();
    expect(field()).toHaveValue('۹۹');
  });

  it('steps with ArrowUp and ArrowDown and respects min and max', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="تعداد" defaultValue={9} min={0} max={10} onValueChange={onValueChange} />);
    field().focus();
    await user.keyboard('{ArrowUp}');
    expect(field()).toHaveValue('۱۰');
    await user.keyboard('{ArrowUp}');
    expect(field()).toHaveValue('۱۰');
    await user.keyboard('{ArrowDown}');
    expect(onValueChange).toHaveBeenLastCalledWith(9);
  });

  it('avoids floating point noise when stepping decimals', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="x" decimals={1} step={0.1} defaultValue={0.2} />);
    field().focus();
    await user.keyboard('{ArrowUp}');
    expect(field()).toHaveValue('۰٫۳');
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<number | null>(1000);
      return (
        <>
          <NumberInput aria-label="مبلغ" value={value} onValueChange={setValue} />
          <button type="button" onClick={() => setValue(2500000)}>
            تنظیم
          </button>
        </>
      );
    }
    render(<Controlled />);
    expect(field()).toHaveValue('۱٬۰۰۰');
    await user.click(screen.getByRole('button', { name: 'تنظیم' }));
    expect(field()).toHaveValue('۲٬۵۰۰٬۰۰۰');
    await user.clear(field());
    await user.type(field(), '75');
    expect(field()).toHaveValue('۷۵');
  });

  it.each([
    ['toman', 'تومان'],
    ['rial', 'ریال'],
    ['kg', 'kg'],
  ])('shows the %s unit label', (unit, label) => {
    render(<NumberInput aria-label="مبلغ" unit={unit} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('spells the amount in words under the field and links it with aria-describedby', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="مبلغ" unit="toman" showWords />);
    await user.type(field(), '2500');
    expect(screen.getByText('دو هزار و پانصد تومان')).toBeInTheDocument();
    expect(field()).toHaveAccessibleDescription('دو هزار و پانصد تومان');
  });

  it('shows no words for an empty field', () => {
    render(<NumberInput aria-label="مبلغ" showWords />);
    expect(field()).not.toHaveAttribute('aria-describedby');
  });

  it('submits a plain Latin number with a form when named', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="فرم">
        <NumberInput aria-label="مبلغ" name="amount" decimals={1} />
      </form>,
    );
    await user.type(field(), '۱۲۳۴٫۵');
    expect(new FormData(screen.getByRole('form')).get('amount')).toBe('1234.5');
  });

  it('uses a numeric keyboard and exposes disabled, readOnly and invalid', () => {
    const { rerender } = render(<NumberInput aria-label="x" />);
    expect(field()).toHaveAttribute('inputmode', 'numeric');
    rerender(<NumberInput aria-label="x" decimals={2} invalid disabled />);
    expect(field()).toHaveAttribute('inputmode', 'decimal');
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toBeDisabled();
  });

  it('does not step when read-only', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="x" defaultValue={5} readOnly />);
    field().focus();
    await user.keyboard('{ArrowUp}');
    expect(field()).toHaveValue('۵');
  });

  it('forwards its ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<NumberInput aria-label="x" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<NumberInput aria-label="مبلغ" unit="toman" showWords defaultValue={1500} />);
    await expectNoA11yViolations(container);
  });
});
