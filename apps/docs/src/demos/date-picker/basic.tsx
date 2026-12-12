'use client';

import { DatePicker, Label } from '@keo/ui';
import { formatJalali, type JalaliDate } from '@keo/utils';
import { useId, useState } from 'react';

export default function DatePickerBasic() {
  const id = useId();
  const [date, setDate] = useState<JalaliDate | null>(null);

  return (
    <div className="flex w-72 flex-col gap-1.5">
      <Label htmlFor={id}>تاریخ تولد</Label>
      <DatePicker id={id} name="birth" value={date} onValueChange={setDate} />
      <p className="text-sm text-muted-foreground">
        {date === null ? 'تاریخی انتخاب نشده' : formatJalali(date, 'yyyy/MM/dd', { persianDigits: true })}
      </p>
    </div>
  );
}
