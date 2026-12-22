import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';

import { Callout } from '@/components/callout';
import { CodeBlock } from '@/components/code-block';
import { Demo } from '@/components/demo';
import { KeyboardTable } from '@/components/keyboard-table';
import { PropsTable } from '@/components/props-table';
import { ButtonPlayground, InputPlayground, NumberInputPlayground } from '@/playgrounds';

function Anchor({ href = '', ...props }: ComponentPropsWithoutRef<'a'>) {
  if (href.startsWith('/')) return <Link href={href} className="text-primary underline-offset-4 hover:underline" {...props} />;
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      className="text-primary underline-offset-4 hover:underline"
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      {...props}
    />
  );
}

/**
 * Elements and components available in every .mdx file without imports.
 * Fenced code blocks (```tsx) become highlighted <CodeBlock>s.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h2: (props) => <h2 className="mb-3 mt-12 text-2xl font-bold" {...props} />,
    h3: (props) => <h3 className="mb-2 mt-8 text-xl font-semibold" {...props} />,
    p: (props) => <p className="my-4 leading-8" {...props} />,
    ul: (props) => <ul className="my-4 list-disc ps-6 leading-8 marker:text-muted-foreground" {...props} />,
    ol: (props) => <ol className="my-4 list-decimal ps-6 leading-8" {...props} />,
    li: (props) => <li className="my-1" {...props} />,
    a: Anchor,
    strong: (props) => <strong className="font-semibold" {...props} />,
    table: (props) => (
      <div className="my-5 overflow-x-auto rounded-[8px] border border-border" role="region" aria-label="جدول" tabIndex={0}>
        <table className="w-full border-collapse text-start text-sm" {...props} />
      </div>
    ),
    thead: (props) => <thead className="bg-muted" {...props} />,
    th: (props) => <th scope="col" className="px-3 py-2 text-start font-semibold" {...props} />,
    td: (props) => <td className="border-t border-border px-3 py-2 align-top leading-7" {...props} />,
    hr: () => <hr className="my-10 border-border" />,
    code: (props) => (
      <code dir="ltr" className="rounded bg-muted px-1.5 py-0.5 text-[0.9em] [unicode-bidi:isolate]" {...props} />
    ),
    pre: ({ children }) => {
      // MDX renders ```tsx as <pre><code className="language-tsx">…</code></pre>.
      const child = children as { props?: { children?: string; className?: string } } | undefined;
      const code = typeof child?.props?.children === 'string' ? child.props.children : '';
      const lang = /language-(\w+)/.exec(child?.props?.className ?? '')?.[1] ?? 'tsx';
      return <CodeBlock code={code} lang={lang} />;
    },
    Demo,
    PropsTable,
    KeyboardTable,
    Callout,
    ButtonPlayground,
    InputPlayground,
    NumberInputPlayground,
    ...components,
  };
}
