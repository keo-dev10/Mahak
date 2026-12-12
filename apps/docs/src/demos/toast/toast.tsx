'use client';

import { Button, useToast } from '@keo/ui';

export default function ToastDemo() {
  const { toast } = useToast();
  return (
    <>
      <Button variant="secondary" onClick={() => toast({ title: 'ذخیره شد', tone: 'success' })}>
        موفق
      </Button>
      <Button variant="secondary" onClick={() => toast({ title: 'اتصال قطع شد', description: 'دوباره تلاش کنید.', tone: 'danger' })}>
        خطا
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: 'مورد حذف شد',
            tone: 'info',
            action: { label: 'بازگردانی', onClick: () => toast({ title: 'بازگردانده شد', tone: 'success' }) },
          })
        }
      >
        با اقدام
      </Button>
    </>
  );
}
