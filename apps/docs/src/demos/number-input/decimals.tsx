'use client';

import { NumberInput } from '@keo/ui';

export default function NumberInputDecimals() {
  return (
    <div className="flex w-64 flex-col gap-3">
      <NumberInput aria-label="وزن (کیلوگرم)" decimals={2} min={0} max={500} unit="کیلوگرم" defaultValue={72.5} />
      <NumberInput aria-label="سال" grouping={false} digits="latin" min={1300} max={1500} defaultValue={1405} />
    </div>
  );
}
