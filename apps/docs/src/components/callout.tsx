import type { ReactNode } from 'react';

const TONES = {
  note: { label: 'نکته', box: 'border-info bg-info-subtle text-info-subtle-foreground' },
  warning: { label: 'توجه', box: 'border-warning bg-warning-subtle text-warning-subtle-foreground' },
  a11y: { label: 'دسترس‌پذیری', box: 'border-success bg-success-subtle text-success-subtle-foreground' },
} as const;

export function Callout({ tone = 'note', title, children }: { tone?: keyof typeof TONES; title?: string; children: ReactNode }) {
  const config = TONES[tone];
  return (
    <aside className={`my-5 rounded-[8px] border-s-4 p-4 text-sm leading-7 ${config.box}`} aria-label={title ?? config.label}>
      <p className="mb-1 font-semibold">{title ?? config.label}</p>
      <div className="[&>p]:m-0">{children}</div>
    </aside>
  );
}
