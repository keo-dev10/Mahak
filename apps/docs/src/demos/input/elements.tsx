'use client';

import { Input } from '@keo/ui';

const Search = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true">
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" />
  </svg>
);

export default function InputElements() {
  return (
    <div className="flex w-72 flex-col gap-3">
      <Input aria-label="جست‌وجو" placeholder="جست‌وجو…" startElement={<Search />} />
      <Input aria-label="وزن" dir="ltr" defaultValue="72" endElement={<span className="text-xs text-muted-foreground">kg</span>} />
    </div>
  );
}
