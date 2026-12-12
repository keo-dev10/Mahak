'use client';

import { Label, NumberInput } from '@keo/ui';
import { useId, useState } from 'react';

export default function NumberInputPrice() {
  const id = useId();
  const [price, setPrice] = useState<number | null>(1250000);

  return (
    <div className="flex w-80 flex-col gap-1.5">
      <Label htmlFor={id}>قیمت</Label>
      <NumberInput id={id} unit="toman" showWords min={0} value={price} onValueChange={setPrice} />
      <p className="text-sm text-muted-foreground">
        مقدار در state: <code>{String(price)}</code> ({typeof price})
      </p>
    </div>
  );
}
