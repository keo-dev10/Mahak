'use client';

import { Button, CommandPalette, useCommandShortcut, type Command } from '@keo/ui';
import { useState } from 'react';

export default function PaletteDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string>();

  useCommandShortcut(() => setOpen(true));

  const commands: Command[] = [
    { id: 'new-order', label: 'سفارش جدید', group: 'ایجاد', keywords: 'order new', onSelect: () => setLast('سفارش جدید') },
    { id: 'new-customer', label: 'مشتری جدید', group: 'ایجاد', keywords: 'customer', onSelect: () => setLast('مشتری جدید') },
    { id: 'orders', label: 'فهرست سفارش‌ها', group: 'رفتن به', keywords: 'orders list', onSelect: () => setLast('فهرست سفارش‌ها') },
    { id: 'settings', label: 'تنظیمات', group: 'رفتن به', keywords: 'settings', shortcut: 'G S', onSelect: () => setLast('تنظیمات') },
    { id: 'export', label: 'خروجی اکسل', group: 'ابزار', disabled: true, onSelect: () => setLast('خروجی') },
  ];

  return (
    <div className="flex flex-col gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        باز کردن پالت (Ctrl K)
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} title="دستورها" />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {last === undefined ? 'هنوز دستوری اجرا نشده' : `اجرا شد: ${last}`}
      </p>
    </div>
  );
}
