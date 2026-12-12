'use client';

import { Button, Tooltip } from '@keo/ui';

export default function TooltipDemo() {
  return (
    <>
      <Tooltip content="ذخیره در پیش‌نویس">
        <Button variant="secondary">ذخیره</Button>
      </Tooltip>
      <Tooltip content="با Tab هم باز می‌شود" side="bottom">
        <Button variant="ghost">راهنما</Button>
      </Tooltip>
    </>
  );
}
