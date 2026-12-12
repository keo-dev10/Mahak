'use client';

import { Button, Drawer } from '@keo/ui';

export default function DrawerDemo() {
  return (
    <>
      <Drawer side="start" title="فهرست" trigger={<Button variant="secondary">از ابتدا (راست)</Button>}>
        <p>پنل از ابتدای خط باز می‌شود: در RTL از سمت راست.</p>
      </Drawer>
      <Drawer side="end" title="سبد خرید" trigger={<Button variant="secondary">از انتها (چپ)</Button>}>
        <p>سبد خرید شما خالی است.</p>
      </Drawer>
      <Drawer side="bottom" title="فیلترها" trigger={<Button variant="secondary">از پایین</Button>}>
        <p>فیلترها اینجا می‌آیند.</p>
      </Drawer>
    </>
  );
}
