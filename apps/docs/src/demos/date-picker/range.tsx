'use client';

import { DateRangePicker, fixedIranHolidays } from '@keo/ui';

export default function DateRangeDemo() {
  return (
    <div className="w-96 max-w-full">
      <DateRangePicker aria-label="بازه‌ی اقامت" name="stay" holidays={fixedIranHolidays} />
    </div>
  );
}
