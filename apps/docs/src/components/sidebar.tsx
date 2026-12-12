'use client';

import { cn } from '@keo/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { NAV } from '@/lib/nav';

/** The page list. `onNavigate` lets the mobile drawer close itself after a link is followed. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="مستندات" className="flex flex-col gap-6">
      {NAV.map((section) => (
        <div key={section.title}>
          <h2 className="mb-2 px-3 text-xs font-semibold text-muted-foreground">{section.title}</h2>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const href = `/docs/${item.slug}`;
              const current = pathname === href;
              return (
                <li key={item.slug}>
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
