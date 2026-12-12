'use client';

import { Calendar, fixedIranHolidays } from '@keo/ui';
import { formatJalali, type JalaliDate } from '@keo/utils';
import { useState } from 'react';

export default function CalendarSingle() {
  const [date, setDate] = useState<JalaliDate | null>(null);
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-3">
      <Calendar aria-label="تقویم" holidays={fixedIranHolidays} value={date} onValueChange={setDate} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {date === null ? 'روزی انتخاب نشده' : formatJalali(date, 'EEEE d MMMM yyyy', { persianDigits: true })}
      </p>
    </div>
  );
}
