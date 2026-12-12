'use client';

import { Button } from '@keo/ui';

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

export default function ButtonIcons() {
  return (
    <>
      <Button endIcon={<Arrow />}>مرحله‌ی بعد</Button>
      <Button size="icon" variant="secondary" aria-label="مرحله‌ی بعد">
        <Arrow />
      </Button>
    </>
  );
}
