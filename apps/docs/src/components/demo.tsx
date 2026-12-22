import { CodeBlock } from './code-block';
import { demos } from '@/demos/registry.generated';

interface DemoProps {
  /** `<component>/<name>`, the path of the file in `src/demos` without the extension. */
  name: string;
  /** Let the preview use the full width (tables) instead of wrapping items in a row. */
  block?: boolean;
}

/**
 * A live example with its own source. The preview is the real component; the code under it is the
 * real file that renders it, so the two can never drift apart.
 */
export async function Demo({ name, block = false }: DemoProps) {
  const entry = demos[name];
  if (entry === undefined) throw new Error(`Unknown demo "${name}". Check src/demos and run \`pnpm gen\`.`);
  const { Component, source } = entry;
  return (
    <div className="my-6">
      <div
        className={
          block
            ? 'rounded-t-[8px] border border-border bg-background p-4 sm:p-6'
            : 'flex flex-wrap items-start gap-3 [&>*]:max-w-full rounded-t-[8px] border border-border bg-background p-4 sm:p-6'
        }
      >
        <Component />
      </div>
      <details className="group rounded-b-[8px] border border-t-0 border-border">
        <summary className="cursor-pointer select-none px-4 py-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
          نمایش کد
        </summary>
        <div className="border-t border-border px-2">
          <CodeBlock code={source} title={`${name}.tsx`} />
        </div>
      </details>
    </div>
  );
}
