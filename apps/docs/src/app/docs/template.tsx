import type { ReactNode } from 'react';

import { PageReveal } from '@/components/page-reveal';

/** A template (unlike a layout) is remounted on every navigation, which is what restarts the reveal animation. */
export default function DocsTemplate({ children }: { children: ReactNode }) {
  return <PageReveal>{children}</PageReveal>;
}
