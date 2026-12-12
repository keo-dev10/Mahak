'use client';

import { Button, Checkbox, Combobox, Form, FormField, Input, NumberInput, useForm, useToast } from '@keo/ui';
import { z } from 'zod';

const schema = z.object({
  name: z.string().trim().min(3, 'نام باید حداقل ۳ حرف باشد'),
  phone: z.string().regex(/^09\d{9}$/, 'شماره موبایل را به شکل ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید'),
  amount: z
    .number({ invalid_type_error: 'مبلغ را وارد کنید', required_error: 'مبلغ را وارد کنید' })
    .min(10_000, 'حداقل مبلغ ۱۰٬۰۰۰ تومان است'),
  city: z.string().min(1, 'شهر را انتخاب کنید'),
  terms: z.literal(true, { errorMap: () => ({ message: 'پذیرش قوانین الزامی است' }) }),
});

const CITIES = [
  { value: 'tehran', label: 'تهران' },
  { value: 'isfahan', label: 'اصفهان' },
  { value: 'shiraz', label: 'شیراز' },
  { value: 'kerman', label: 'کرمان' },
  { value: 'tabriz', label: 'تبریز' },
];

export default function OrderForm() {
  const { toast } = useToast();
  // While the user types, `amount` is `number | null`; the schema guarantees a `number` on submit.
  const form = useForm({
    schema,
    defaultValues: { name: '', phone: '', amount: null as number | null, city: '', terms: false },
  });

  const submit = async (values: z.infer<typeof schema>) => {
    await new Promise((resolve) => setTimeout(resolve, 900)); // pretend to call a server
    toast({ title: 'سفارش ثبت شد', description: `${values.name} — ${values.amount.toLocaleString('fa-IR')} تومان`, tone: 'success' });
    form.reset();
  };

  return (
    <Form form={form} onSubmit={submit} aria-label="ثبت سفارش" className="w-full max-w-md">
      <FormField form={form} name="name" label="نام و نام خانوادگی" required>
        {(field) => <Input {...field.inputProps} autoComplete="name" />}
      </FormField>

      <FormField form={form} name="phone" label="شماره موبایل" required description="مثلاً ۰۹۱۲۳۴۵۶۷۸۹">
        {(field) => <Input {...field.inputProps} dir="ltr" inputMode="tel" autoComplete="tel" />}
      </FormField>

      <FormField form={form} name="amount" label="مبلغ" required>
        {(field) => (
          <NumberInput
            id={field.id}
            name={field.name}
            unit="toman"
            showWords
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
            options={CITIES}
            value={field.value}
            invalid={field.invalid}
            aria-describedby={field['aria-describedby']}
            onValueChange={(value) => {
              field.setValue(value);
              field.onBlur();
            }}
          />
        )}
      </FormField>

      <FormField form={form} name="terms" label="قوانین" group>
        {(field) => (
          <Checkbox
            label="قوانین را خوانده‌ام و می‌پذیرم"
            checked={field.value}
            invalid={field.invalid}
            aria-describedby={field['aria-describedby']}
            onChange={(event) => field.setValue(event.target.checked)}
            onBlur={field.onBlur}
          />
        )}
      </FormField>

      <Button type="submit" loading={form.isSubmitting} loadingLabel="در حال ثبت">
        ثبت سفارش
      </Button>
    </Form>
  );
}
