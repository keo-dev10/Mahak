'use client';

import { Button } from '@keo/ui';

export default function ButtonVariants() {
  return (
    <>
      <Button>ثبت سفارش</Button>
      <Button variant="secondary">انصراف</Button>
      <Button variant="ghost">بعداً</Button>
      <Button variant="danger">حذف</Button>
      <Button variant="link">مشاهده‌ی قوانین</Button>
    </>
  );
}
