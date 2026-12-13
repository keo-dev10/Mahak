import type { ReactNode } from 'react';

import { DocsHeader } from '@/components/docs-header';
import { SidebarNav } from '@/components/sidebar';
import { TableOfContents } from '@/components/toc';

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DocsHeader />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_13rem]">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto py-8 lg:block">
          <SidebarNav />
        </aside>
        <main id="main" className="min-w-0 overflow-x-clip break-words py-8">
          {children}
        </main>
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto py-8 xl:block">
          <TableOfContents />
        </aside>
      </div>
    </>
  );
}
