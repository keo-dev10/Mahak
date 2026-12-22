import Link from 'next/link';
import type { CSSProperties } from 'react';

import { Logo } from './logo';

export const REPO_URL = 'https://github.com/keo-dev10/Mahak';

/** Header of the marketing pages. The docs have their own (with search and the page list). */
export function SiteHeader() {
  return (
    <header className="border-b border-border bg-black">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Logo className="size-6" />
          <span className="mask-line">
            <span>ماهک</span>
          </span>
        </Link>
        <nav aria-label="اصلی" className="ms-auto flex items-center gap-1 text-sm">
          <Link href="/docs/getting-started/introduction" className="rounded-md px-3 py-1.5 hover:bg-muted">
            <span className="mask-line">
              <span style={{ '--mask-delay': '80ms' } as CSSProperties}>مستندات</span>
            </span>
          </Link>
          <Link href="/docs/components/button" className="hidden rounded-md px-3 py-1.5 hover:bg-muted sm:block">
            <span className="mask-line">
              <span style={{ '--mask-delay': '160ms' } as CSSProperties}>کامپوننت‌ها</span>
            </span>
          </Link>
          <a href={REPO_URL} className="hidden rounded-md px-3 py-1.5 hover:bg-muted sm:block" rel="noreferrer noopener" target="_blank">
            <span className="mask-line">
              <span style={{ '--mask-delay': '240ms' } as CSSProperties}>GitHub</span>
            </span>
          </a>
        </nav>
      </div>
    </header>
  );
}
