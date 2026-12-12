import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';

import { ALL_PAGES, findPage, neighbours, sectionOf } from '@/lib/nav';

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string[] }> {
  return ALL_PAGES.map((page) => ({ slug: page.slug.split('/') }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = findPage((await params).slug.join('/'));
  if (page === undefined) return {};
  return { title: page.title, description: page.description };
}

export default async function DocPage({ params }: PageProps) {
  const slug = (await params).slug.join('/');
  const page = findPage(slug);
  if (page === undefined) notFound();

  // The slug is validated against the nav list above, so only known files are ever imported.
  const { default: Content } = (await import(`@/content/${slug}.mdx`)) as { default: ComponentType };
  const { prev, next } = neighbours(slug);

  return (
    <article id="doc-content" className="max-w-3xl">
      <p className="mb-1 text-sm text-muted-foreground">{sectionOf(slug)?.title}</p>
      <h1 className="mb-3 text-4xl font-bold leading-tight">{page.title}</h1>
      <p className="mb-8 text-lg text-muted-foreground">{page.description}</p>
      <Content />
      <nav aria-label="صفحه‌ی قبل و بعد" className="mt-16 flex justify-between gap-4 border-t border-border pt-6">
        {prev === undefined ? (
          <span />
        ) : (
          <Link href={`/docs/${prev.slug}`} rel="prev" className="text-primary hover:underline">
            <span className="block text-xs text-muted-foreground">قبلی</span>
            {prev.title}
          </Link>
        )}
        {next !== undefined && (
          <Link href={`/docs/${next.slug}`} rel="next" className="text-end text-primary hover:underline">
            <span className="block text-xs text-muted-foreground">بعدی</span>
            {next.title}
          </Link>
        )}
      </nav>
    </article>
  );
}
