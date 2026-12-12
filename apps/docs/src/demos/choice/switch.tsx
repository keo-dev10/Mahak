'use client';

import { Switch } from '@keo/ui';

export default function SwitchDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Switch label="اعلان پیامکی" description="هنگام ارسال سفارش" defaultChecked />
      <Switch label="خبرنامه" />
      <Switch label="غیرفعال" disabled />
    </div>
  );
}
