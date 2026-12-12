'use client';

import { Combobox, Label } from '@keo/ui';
import { useId } from 'react';

const CITIES = [
  { value: 'tehran', label: 'تهران', keywords: 'Tehran' },
  { value: 'isfahan', label: 'اصفهان', keywords: 'Isfahan Esfahan' },
  { value: 'shiraz', label: 'شیراز', keywords: 'Shiraz' },
  { value: 'kerman', label: 'کرمان', keywords: 'Kerman' },
  { value: 'tabriz', label: 'تبریز', keywords: 'Tabriz' },
  { value: 'mashhad', label: 'مشهد', description: 'خراسان رضوی', keywords: 'Mashhad' },
];

export default function ComboboxDemo() {
  const id = useId();
  return (
    <div className="flex w-72 flex-col gap-1.5">
      <Label htmlFor={id}>شهر</Label>
      <Combobox id={id} name="city" options={CITIES} placeholder="جست‌وجو…" />
      <p className="text-sm text-muted-foreground">«كرمان» با کاف عربی یا «kerman» را تایپ کنید.</p>
    </div>
  );
}
