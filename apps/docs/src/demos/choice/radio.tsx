'use client';

import { RadioGroup, RadioGroupItem } from '@keo/ui';

export default function RadioDemo() {
  return (
    <RadioGroup aria-label="روش ارسال" defaultValue="standard" name="shipping">
      <RadioGroupItem value="standard" label="عادی" description="۳ تا ۵ روز کاری" />
      <RadioGroupItem value="express" label="پیشتاز" description="فردا درب منزل" />
      <RadioGroupItem value="pickup" label="دریافت حضوری" disabled />
    </RadioGroup>
  );
}
