'use client';

import { Button, CommandPalette, Drawer, useCommandShortcut, type Command } from '@keo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { SidebarNav } from './sidebar';
import { ThemeToggle } from './theme';
import { ALL_PAGES, sectionOf } from '@/lib/nav';

/** Header with the logo, search (Ctrl/⌘ + K), theme toggle and, on small screens, the page list in a drawer. */
export function DocsHeader() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useCommandShortcut(() => setSearchOpen(true));

  const commands = useMemo<Command[]>(
    () =>
      ALL_PAGES.map((page) => ({
        id: page.slug,
        label: page.title,
        group: sectionOf(page.slug)?.title ?? 'صفحه‌ها',
        keywords: `${page.keywords.join(' ')} ${page.description}`,
        onSelect: () => router.push(`/docs/${page.slug}`),
      })),
    [router],
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:gap-3">
        <Drawer
          side="start"
          open={menuOpen}
          onOpenChange={setMenuOpen}
          title="مستندات"
          trigger={
            <Button variant="ghost" size="sm" className="lg:hidden" aria-label="باز کردن فهرست">
              فهرست
            </Button>
          }
        >
          <SidebarNav onNavigate={() => setMenuOpen(false)} />
        </Drawer>

        <Link href="/" className="text-lg font-bold">
          ماهک
        </Link>

        <div className="ms-auto flex min-w-0 items-center gap-1 sm:gap-2">
          <Button variant="secondary" size="sm" onClick={() => setSearchOpen(true)} aria-keyshortcuts="Control+K Meta+K">
            جست‌وجو
            <kbd className="hidden rounded border border-border px-1.5 text-xs text-muted-foreground sm:inline" dir="ltr">
              Ctrl K
            </kbd>
          </Button>
          <ThemeToggle />
        </div>
      </div>

      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        commands={commands}
        title="جست‌وجو در مستندات"
        placeholder="جست‌وجو: دکمه، تاریخ، form…"
        emptyText="صفحه‌ای پیدا نشد"
      />
    </header>
  );
}
