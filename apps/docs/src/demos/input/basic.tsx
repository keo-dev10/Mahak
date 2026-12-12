'use client';

import { Input, Label } from '@keo/ui';
import { useId } from 'react';

export default function InputBasic() {
  const id = useId();
  return (
    <div className="flex w-72 flex-col gap-1.5">
      <Label htmlFor={id}>نام و نام خانوادگی</Label>
      <Input id={id} placeholder="مثلاً سارا احمدی" autoComplete="name" />
    </div>
  );
}
