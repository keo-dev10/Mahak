import type { ReactNode } from 'react';

/**
 * Wraps the page content (used by app/docs/template.tsx, which React remounts on every navigation).
 * Each block of the page slides in from the right edge, from behind the navigation, one after another.
 * The animation is plain CSS (globals.css, `.page-reveal`), so this stays a server component.
 */
export function PageReveal({ children }: { children: ReactNode }) {
  return <div className="page-reveal">{children}</div>;
}
