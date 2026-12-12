'use client';

import { Input, Label } from '@keo/ui';
import { useId } from 'react';

export default function InputInvalid() {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex w-72 flex-col gap-1.5">
      <Label htmlFor={id}>شماره موبایل</Label>
      <Input id={id} dir="ltr" inputMode="tel" defaultValue="0912" invalid aria-describedby={errorId} />
      <p id={errorId} role="alert" className="text-sm text-danger-subtle-foreground">
        شماره موبایل معتبر نیست
      </p>
    </div>
  );
}
