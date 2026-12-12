import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Checkbox } from './checkbox';
import { RadioGroup, RadioGroupItem } from './radio-group';
import { Switch } from './switch';

describe('Checkbox', () => {
  it('toggles on click', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="قوانین" />);
    const checkbox = screen.getByRole('checkbox', { name: 'قوانین' });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it('toggles from its label and with Space', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="قوانین را می‌پذیرم" />);
    const checkbox = screen.getByRole('checkbox', { name: 'قوانین را می‌پذیرم' });
    await user.click(screen.getByText('قوانین را می‌پذیرم'));
    expect(checkbox).toBeChecked();
    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
  });

  it('works as a controlled input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <Checkbox
          aria-label="x"
          checked={checked}
          onChange={(event) => {
            onChange(event.target.checked);
            setChecked(event.target.checked);
          }}
        />
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('sets the indeterminate property and keeps it in sync', () => {
    const { rerender } = render(<Checkbox aria-label="x" indeterminate />);
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
    rerender(<Checkbox aria-label="x" indeterminate={false} />);
    expect(screen.getByRole('checkbox')).not.toBePartiallyChecked();
  });

  it('links its description with aria-describedby', () => {
    render(<Checkbox label="خبرنامه" description="هفته‌ای یک ایمیل" />);
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('هفته‌ای یک ایمیل');
  });

  it('merges a consumer aria-describedby with the description id', () => {
    render(
      <>
        <p id="extra">توضیح بیرونی</p>
        <Checkbox label="خبرنامه" description="هفته‌ای یک ایمیل" aria-describedby="extra" />
      </>,
    );
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('توضیح بیرونی هفته‌ای یک ایمیل');
  });

  it('marks invalid and disabled states', () => {
    render(<Checkbox aria-label="x" invalid disabled />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toBeDisabled();
  });

  it('takes part in native form data', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="فرم">
        <Checkbox name="terms" value="yes" aria-label="قوانین" />
      </form>,
    );
    await user.click(screen.getByRole('checkbox'));
    expect(new FormData(screen.getByRole('form')).get('terms')).toBe('yes');
  });

  it('forwards its ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox aria-label="x" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.type).toBe('checkbox');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Checkbox aria-label="ساده" />
        <Checkbox label="با برچسب" description="و توضیح" />
        <Checkbox aria-label="میانی" indeterminate />
        <Checkbox aria-label="غیرفعال" disabled defaultChecked />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});

describe('RadioGroup', () => {
  function Shipping({ onValueChange }: { onValueChange?: (value: string) => void }) {
    return (
      <RadioGroup aria-label="روش ارسال" defaultValue="standard" name="ship" onValueChange={onValueChange}>
        <RadioGroupItem value="standard" label="عادی" description="۳ تا ۵ روز" />
        <RadioGroupItem value="express" label="پیشتاز" />
        <RadioGroupItem value="pickup" label="حضوری" disabled />
      </RadioGroup>
    );
  }

  it('renders a labelled radiogroup with the default selection', () => {
    render(<Shipping />);
    expect(screen.getByRole('radiogroup', { name: 'روش ارسال' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'عادی' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'پیشتاز' })).not.toBeChecked();
  });

  it('selects on click and reports the value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Shipping onValueChange={onValueChange} />);
    await user.click(screen.getByRole('radio', { name: 'پیشتاز' }));
    expect(screen.getByRole('radio', { name: 'پیشتاز' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'عادی' })).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('express');
  });

  it('selects by clicking the label text', async () => {
    const user = userEvent.setup();
    render(<Shipping />);
    await user.click(screen.getByText('پیشتاز'));
    expect(screen.getByRole('radio', { name: 'پیشتاز' })).toBeChecked();
  });

  it('moves the selection with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<Shipping />);
    screen.getByRole('radio', { name: 'عادی' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'پیشتاز' })).toBeChecked();
  });

  it('does not select a disabled item', async () => {
    const user = userEvent.setup();
    render(<Shipping />);
    await user.click(screen.getByText('حضوری'));
    expect(screen.getByRole('radio', { name: 'حضوری' })).not.toBeChecked();
  });

  it('works as a controlled group', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('s');
      return (
        <>
          <RadioGroup aria-label="اندازه" value={value} onValueChange={setValue}>
            <RadioGroupItem value="s" label="S" />
            <RadioGroupItem value="m" label="M" />
          </RadioGroup>
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('radio', { name: 'M' }));
    expect(screen.getByRole('status')).toHaveTextContent('m');
  });

  it('shares one name so the form submits the selected value', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="فرم">
        <Shipping />
      </form>,
    );
    await user.click(screen.getByRole('radio', { name: 'پیشتاز' }));
    expect(new FormData(screen.getByRole('form')).get('ship')).toBe('express');
  });

  it('disables every item when the group is disabled', () => {
    render(
      <RadioGroup aria-label="x" disabled>
        <RadioGroupItem value="a" label="A" />
      </RadioGroup>,
    );
    expect(screen.getByRole('radio')).toBeDisabled();
  });

  it('exposes required and invalid state on the group', () => {
    render(
      <RadioGroup aria-label="x" required invalid>
        <RadioGroupItem value="a" label="A" />
      </RadioGroup>,
    );
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(group).toHaveAttribute('aria-invalid', 'true');
  });

  it('lays out horizontally on request', () => {
    render(
      <RadioGroup aria-label="x" orientation="horizontal">
        <RadioGroupItem value="a" label="A" />
      </RadioGroup>,
    );
    expect(screen.getByRole('radiogroup')).toHaveClass('flex-row');
  });

  it('throws a clear error when an item is used outside a group', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<RadioGroupItem value="a" label="A" />)).toThrow(/inside a RadioGroup/);
    spy.mockRestore();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Shipping />);
    await expectNoA11yViolations(container);
  });
});

describe('Switch', () => {
  it('has the switch role and toggles on click and Space', async () => {
    const user = userEvent.setup();
    render(<Switch aria-label="اعلان" />);
    const toggle = screen.getByRole('switch', { name: 'اعلان' });
    expect(toggle).not.toBeChecked();
    await user.click(toggle);
    expect(toggle).toBeChecked();
    await user.keyboard(' ');
    expect(toggle).not.toBeChecked();
  });

  it('toggles from its label', async () => {
    const user = userEvent.setup();
    render(<Switch label="اعلان پیامکی" description="هنگام ارسال" />);
    await user.click(screen.getByText('اعلان پیامکی'));
    expect(screen.getByRole('switch')).toBeChecked();
    expect(screen.getByRole('switch')).toHaveAccessibleDescription('هنگام ارسال');
  });

  it('supports controlled use', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="x" checked={false} onChange={onChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('can be disabled and marked invalid', () => {
    render(<Switch aria-label="x" disabled invalid />);
    const toggle = screen.getByRole('switch');
    expect(toggle).toBeDisabled();
    expect(toggle).toHaveAttribute('aria-invalid', 'true');
  });

  it('positions the thumb with logical properties', () => {
    const { container } = render(<Switch aria-label="x" />);
    const thumb = container.querySelector('[aria-hidden="true"]');
    expect(thumb).toHaveClass('start-0.5', 'peer-checked:start-[1.375rem]');
  });

  it('submits with a form when named', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="فرم">
        <Switch name="notify" aria-label="اعلان" />
      </form>,
    );
    await user.click(screen.getByRole('switch'));
    expect(new FormData(screen.getByRole('form')).get('notify')).toBe('on');
  });

  it('forwards its ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Switch aria-label="x" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Switch aria-label="ساده" />
        <Switch label="با برچسب" description="و توضیح" defaultChecked />
        <Switch aria-label="غیرفعال" disabled />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
