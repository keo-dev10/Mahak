'use client';

import { Label, Select } from '@keo/ui';
import { useId } from 'react';

const SORTS = [
  { value: 'new', label: 'جدیدترین' },
  { value: 'cheap', label: 'ارزان‌ترین' },
  { value: 'expensive', label: 'گران‌ترین' },
  { value: 'popular', label: 'پرفروش‌ترین' },
];

export default function SelectDemo() {
  const id = useId();
  return (
    <div className="flex w-72 flex-col gap-1.5">
      <Label htmlFor={id}>مرتب‌سازی</Label>
      <Select id={id} options={SORTS} defaultValue="new" />
    </div>
  );
}
