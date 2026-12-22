import { CopyButton } from './copy-button';
import { highlight } from '@/lib/highlight';

interface CodeBlockProps {
  code: string;
  lang?: string;
  /** Small caption above the code, such as a file name. */
  title?: string;
}

/** Highlighted, always-LTR code with a copy button. A server component: no highlighter ships to the browser. */
export async function CodeBlock({ code, lang = 'tsx', title }: CodeBlockProps) {
  const html = await highlight(code.replace(/\n$/, ''), lang);
  return (
    <figure className="my-5 overflow-hidden rounded-[8px] border border-border bg-surface-raised">
      <figcaption className="flex items-center justify-between border-b border-border ps-4 pe-1 py-1 text-xs text-muted-foreground">
        <span dir="ltr">{title ?? lang}</span>
        <CopyButton text={code} />
      </figcaption>
      <div
        className="code-ltr overflow-x-auto p-4 text-sm leading-7 [&_pre]:!bg-transparent [&_pre]:m-0"
        tabIndex={0}
        role="region"
        aria-label="کد"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}
