import { render, renderHook, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { z } from 'zod';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Button } from './button';
import { Checkbox } from './checkbox';
import { Combobox } from './combobox';
import { Form, FormField, useForm } from './form';
import { Input } from './input';
import { NumberInput } from './number-input';
import { RadioGroup, RadioGroupItem } from './radio-group';

const schema = z.object({
  name: z.string().min(3, 'نام باید حداقل ۳ حرف باشد'),
  phone: z.string().regex(/^09\d{9}$/, 'شماره موبایل معتبر نیست'),
  amount: z
    .number({ invalid_type_error: 'مبلغ را وارد کنید', required_error: 'مبلغ را وارد کنید' })
    .min(10000, 'حداقل مبلغ ۱۰٬۰۰۰ تومان است'),
  city: z.string().min(1, 'شهر را انتخاب کنید'),
  terms: z.literal(true, { errorMap: () => ({ message: 'پذیرش قوانین الزامی است' }) }),
});
type Values = { name: string; phone: string; amount: number | null; city: string; terms: boolean };

const defaults: Values = { name: '', phone: '', amount: null, city: '', terms: false };
type Output = z.infer<typeof schema>;

function SignupForm({
  onSubmit = () => undefined,
  mode,
}: {
  onSubmit?: (values: Output) => void | Promise<void>;
  mode?: 'onSubmit' | 'onBlur' | 'onChange';
}) {
  const form = useForm<Values, Output>({ schema, defaultValues: defaults, ...(mode === undefined ? {} : { mode }) });
  return (
    <Form form={form} onSubmit={onSubmit} aria-label="ثبت‌نام">
      <FormField form={form} name="name" label="نام" required description="نام و نام خانوادگی">
        {(field) => <Input {...field.inputProps} />}
      </FormField>
      <FormField form={form} name="phone" label="موبایل" required>
        {(field) => <Input {...field.inputProps} dir="ltr" inputMode="tel" />}
      </FormField>
      <FormField form={form} name="amount" label="مبلغ" required>
        {(field) => (
          <NumberInput
            id={field.id}
            name={field.name}
            unit="toman"
            value={field.value}
            onValueChange={field.setValue}
            onBlur={field.onBlur}
            invalid={field.invalid}
            aria-describedby={field['aria-describedby']}
          />
        )}
      </FormField>
      <FormField form={form} name="city" label="شهر" required>
        {(field) => (
          <Combobox
            id={field.id}
            value={field.value}
            invalid={field.invalid}
            aria-describedby={field['aria-describedby']}
            onValueChange={(value) => {
              field.setValue(value);
              field.onBlur();
            }}
            options={[
              { value: 'tehran', label: 'تهران' },
              { value: 'kerman', label: 'کرمان' },
            ]}
          />
        )}
      </FormField>
      <FormField form={form} name="terms" label="قوانین" group>
        {(field) => (
          <Checkbox
            label="قوانین را می‌پذیرم"
            checked={field.value}
            invalid={field.invalid}
            aria-describedby={field['aria-describedby']}
            onChange={(event) => field.setValue(event.target.checked)}
            onBlur={field.onBlur}
          />
        )}
      </FormField>
      <Button type="submit" loading={form.isSubmitting}>
        ثبت
      </Button>
    </Form>
  );
}

const alerts = (): string[] => screen.queryAllByRole('alert').map((alert) => alert.textContent ?? '');

async function fillValid(user: ReturnType<typeof userEvent.setup>): Promise<void> {
  await user.type(screen.getByRole('textbox', { name: /نام/ }), 'سارا احمدی');
  await user.type(screen.getByLabelText(/موبایل/), '09123456789');
  await user.type(screen.getByLabelText(/مبلغ/), '250000');
  await user.click(screen.getByRole('combobox', { name: /شهر/ }));
  await user.click(screen.getByRole('option', { name: 'کرمان' }));
  await user.click(screen.getByRole('checkbox', { name: 'قوانین را می‌پذیرم' }));
}

describe('Form + useForm with a Zod schema', () => {
  it('shows no errors before anything happens', () => {
    render(<SignupForm />);
    expect(alerts()).toEqual([]);
  });

  it('shows every schema error after an invalid submit, in Persian, and does not call onSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupForm onSubmit={onSubmit} />);
    await user.click(screen.getByRole('button', { name: 'ثبت' }));
    expect(alerts()).toEqual([
      'نام باید حداقل ۳ حرف باشد',
      'شماره موبایل معتبر نیست',
      'مبلغ را وارد کنید',
      'شهر را انتخاب کنید',
      'پذیرش قوانین الزامی است',
    ]);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('moves focus to the first invalid field after a failed submit', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);
    await user.click(screen.getByRole('button', { name: 'ثبت' }));
    expect(screen.getByRole('textbox', { name: /نام/ })).toHaveFocus();
  });

  it('marks invalid controls and links their messages with aria-describedby', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);
    await user.click(screen.getByRole('button', { name: 'ثبت' }));
    const name = screen.getByRole('textbox', { name: /نام/ });
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('نام و نام خانوادگی نام باید حداقل ۳ حرف باشد');
  });

  it('labels fields, marks required ones, and uses a fieldset for groups', () => {
    render(<SignupForm />);
    expect(screen.getByLabelText(/نام/)).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /قوانین/ })).toBeInTheDocument();
    expect(screen.getAllByText('(الزامی)').length).toBeGreaterThanOrEqual(4);
  });

  describe('when errors appear', () => {
    it('onBlur (default): a field shows its error after it is left, others stay quiet', async () => {
      const user = userEvent.setup();
      render(<SignupForm />);
      await user.type(screen.getByRole('textbox', { name: /نام/ }), 'ab');
      expect(alerts()).toEqual([]);
      await user.tab();
      expect(alerts()).toEqual(['نام باید حداقل ۳ حرف باشد']);
    });

    it('revalidates live once a field has an error', async () => {
      const user = userEvent.setup();
      render(<SignupForm />);
      await user.type(screen.getByRole('textbox', { name: /نام/ }), 'ab');
      await user.tab();
      await user.type(screen.getByRole('textbox', { name: /نام/ }), 'c');
      expect(alerts()).toEqual([]);
    });

    it('onChange: shows an error from the first edit', async () => {
      const user = userEvent.setup();
      render(<SignupForm mode="onChange" />);
      await user.type(screen.getByRole('textbox', { name: /نام/ }), 'a');
      expect(alerts()).toEqual(['نام باید حداقل ۳ حرف باشد']);
    });

    it('onSubmit: nothing shows, even after leaving a field, until the first submit', async () => {
      const user = userEvent.setup();
      render(<SignupForm mode="onSubmit" />);
      await user.type(screen.getByRole('textbox', { name: /نام/ }), 'a');
      await user.tab();
      expect(alerts()).toEqual([]);
      await user.click(screen.getByRole('button', { name: 'ثبت' }));
      expect(alerts()).toHaveLength(5);
    });
  });

  it('keeps real types: the number field submits a number and a checkbox a boolean', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignupForm onSubmit={onSubmit} />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'ثبت' }));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'سارا احمدی',
      phone: '09123456789',
      amount: 250000,
      city: 'kerman',
      terms: true,
    });
    expect(alerts()).toEqual([]);
  });

  it('shows the amount error for a number that is too small', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);
    await user.type(screen.getByLabelText(/مبلغ/), '5000');
    await user.tab();
    expect(alerts()).toEqual(['حداقل مبلغ ۱۰٬۰۰۰ تومان است']);
  });

  it('shows a busy state while an async submit runs and ignores a second submit', async () => {
    const user = userEvent.setup();
    let finish: () => void = () => undefined;
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<SignupForm onSubmit={onSubmit} />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'ثبت' }));
    expect(screen.getByRole('form', { name: 'ثبت‌نام' })).toHaveAttribute('aria-busy', 'true');
    await user.click(screen.getByRole('button', { name: /ثبت|در حال بارگذاری/ }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    await waitFor(() => expect(screen.getByRole('form')).not.toHaveAttribute('aria-busy'));
  });

  it('has no accessibility violations (clean and with errors)', async () => {
    const user = userEvent.setup();
    const { container } = render(<SignupForm />);
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole('button', { name: 'ثبت' }));
    await expectNoA11yViolations(container);
  });
});

describe('FormField with a RadioGroup', () => {
  it('works as a group and reports a missing choice', async () => {
    const user = userEvent.setup();
    const radioSchema = z.object({ plan: z.string().min(1, 'یک طرح انتخاب کنید') });
    function Plans() {
      const form = useForm<{ plan: string }>({ schema: radioSchema, defaultValues: { plan: '' } });
      return (
        <Form form={form} onSubmit={() => undefined} aria-label="طرح">
          <FormField form={form} name="plan" label="طرح" group>
            {(field) => (
              <RadioGroup aria-label="طرح" invalid={field.invalid} value={field.value} onValueChange={field.setValue}>
                <RadioGroupItem value="free" label="رایگان" />
                <RadioGroupItem value="pro" label="حرفه‌ای" />
              </RadioGroup>
            )}
          </FormField>
          <Button type="submit">ادامه</Button>
        </Form>
      );
    }
    render(<Plans />);
    await user.click(screen.getByRole('button', { name: 'ادامه' }));
    expect(alerts()).toEqual(['یک طرح انتخاب کنید']);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    await user.click(screen.getByRole('radio', { name: 'حرفه‌ای' }));
    expect(alerts()).toEqual([]);
  });
});

describe('useForm', () => {
  const simple = z.object({ title: z.string().min(2, 'کوتاه است') });
  const setup = () => renderHook(() => useForm<{ title: string }>({ schema: simple, defaultValues: { title: '' } }));

  it('tracks values, dirtiness and validity', () => {
    const { result } = setup();
    expect(result.current.values).toEqual({ title: '' });
    expect(result.current.isDirty).toBe(false);
    expect(result.current.isValid).toBe(false);
    act(() => result.current.setValue('title', 'سلام'));
    expect(result.current.isDirty).toBe(true);
    expect(result.current.isValid).toBe(true);
  });

  it('exposes errors only when they should show', () => {
    const { result } = setup();
    expect(result.current.errors).toEqual({});
    act(() => result.current.touch('title'));
    expect(result.current.errors).toEqual({ title: 'کوتاه است' });
  });

  it('resets values, touched state and submit count', async () => {
    const { result } = setup();
    act(() => result.current.setValue('title', 'x'));
    await act(async () => result.current.handleSubmit(() => undefined)());
    expect(result.current.submitCount).toBe(1);
    act(() => result.current.reset());
    expect(result.current.values).toEqual({ title: '' });
    expect(result.current.submitCount).toBe(0);
    expect(result.current.errors).toEqual({});
  });

  it('reports invalid submits through onInvalid and valid ones through onValid', async () => {
    const { result } = setup();
    const onValid = vi.fn();
    const onInvalid = vi.fn();
    await act(async () => result.current.handleSubmit(onValid, onInvalid)());
    expect(onInvalid).toHaveBeenCalledWith({ title: 'کوتاه است' });
    expect(onValid).not.toHaveBeenCalled();
    act(() => result.current.setValue('title', 'سلام'));
    await act(async () => result.current.handleSubmit(onValid, onInvalid)());
    expect(onValid).toHaveBeenCalledWith({ title: 'سلام' });
  });

  it('exposes a whole-form error (refine without a path) after a submit', async () => {
    const refined = z
      .object({ a: z.string(), b: z.string() })
      .refine((value) => value.a === value.b, { message: 'دو مقدار باید یکسان باشند' });
    const { result } = renderHook(() => useForm<{ a: string; b: string }>({ schema: refined, defaultValues: { a: 'x', b: 'y' } }));
    expect(result.current.formError).toBeUndefined();
    await act(async () => result.current.handleSubmit(() => undefined)());
    expect(result.current.formError).toBe('دو مقدار باید یکسان باشند');
    expect(result.current.errors).toEqual({});
  });

  it('shows an error at a nested path on its top-level field', () => {
    const nested = z.object({ address: z.object({ city: z.string().min(1, 'شهر لازم است') }) });
    const { result } = renderHook(() =>
      useForm<{ address: { city: string } }>({ schema: nested, defaultValues: { address: { city: '' } }, mode: 'onChange' }),
    );
    act(() => result.current.setValue('address', { city: '' }));
    expect(result.current.errors).toEqual({ address: 'شهر لازم است' });
  });
});
