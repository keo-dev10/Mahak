import type { MetadataRoute } from 'next';

import { ALL_PAGES } from '@/lib/nav';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://YOUR_DOMAIN';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    ...ALL_PAGES.map((page) => ({
      url: `${SITE_URL}/docs/${page.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
