'use client';

import { Badge } from '@keo/ui';

export default function BadgesDemo() {
  return (
    <>
      <Badge>پیش‌فرض</Badge>
      <Badge tone="brand">جدید</Badge>
      <Badge tone="success" dot>پرداخت‌شده</Badge>
      <Badge tone="warning" dot>در انتظار</Badge>
      <Badge tone="danger" dot>لغو شده</Badge>
      <Badge tone="info">اطلاعات</Badge>
    </>
  );
}
