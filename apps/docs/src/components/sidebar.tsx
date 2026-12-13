'use client';

import { cn } from '@keo/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { CSSProperties } from 'react';

import { NAV } from '@/lib/nav';

const at = (index: number) => ({ '--i': index }) as CSSProperties;

/** The page list. `onNavigate` lets the mobile drawer close itself after a link is followed. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="مستندات" className="nav-reveal flex flex-col gap-6 overflow-x-clip">
      {NAV.map((section, sectionIndex) => (
        <div key={section.title} style={at(NAV.slice(0, sectionIndex).reduce((n, s) => n + s.items.length + 1, 0))}>
          {/* Group title: a primary-colored marker and bolder type, so it reads as a heading and not as a link. */}
          <h2 className="mb-2 flex items-center gap-2 px-3 text-sm font-extrabold text-foreground">
            <span aria-hidden="true" className="h-4 w-1 rounded-full bg-primary" />
            {section.title}
          </h2>
          <ul className="ms-4 flex flex-col gap-0.5 border-s border-border pe-1 ps-2">
            {section.items.map((item, itemIndex) => {
              const href = `/docs/${item.slug}`;
              const current = pathname === href;
              return (
                <li key={item.slug} style={at(NAV.slice(0, sectionIndex).reduce((n, s) => n + s.items.length + 1, 0) + itemIndex + 1)}>
                  <Link
                    href={href}
                    {...(current ? { 'aria-current': 'page' as const } : {})}
                    {...(onNavigate === undefined ? {} : { onClick: onNavigate })}
                    className={cn(
                      'block rounded-md px-3 py-1.5 text-sm transition-colors',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                      current
                        ? 'bg-accent font-semibold text-accent-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
