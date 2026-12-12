'use client';

import { cn } from '@keo/ui';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * «در این صفحه». Headings get their ids from rehype-slug at build time; this reads them from the
 * rendered article, so MDX authors never maintain a list by hand.
 */
export function TableOfContents() {
  const pathname = usePathname();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLHeadingElement>('#doc-content h2[id], #doc-content h3[id]'));
    setHeadings(
      nodes.map((node) => ({ id: node.id, text: node.textContent ?? '', level: node.tagName === 'H2' ? 2 : 3 })),
    );
    setActive(undefined);
    if (nodes.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const first = visible[0];
        if (first !== undefined) setActive(first.target.id);
      },
      { rootMargin: '-72px 0px -70% 0px' },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);

  if (headings.length < 2) return null;
  return (
    <nav aria-label="در این صفحه" className="text-sm">
      <h2 className="mb-2 text-xs font-semibold text-muted-foreground">در این صفحه</h2>
      <ul className="flex flex-col gap-1 border-s border-border">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              {...(active === heading.id ? { 'aria-current': 'location' as const } : {})}
              className={cn(
                '-ms-px block border-s-2 py-0.5 transition-colors',
                heading.level === 3 ? 'ps-6' : 'ps-3',
                active === heading.id
                  ? 'border-primary font-semibold text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
