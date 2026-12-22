import { PROPS } from '@/props';
import type { PropDef } from '@/props/types';

function Row({ prop }: { prop: PropDef }) {
  return (
    <tr className="border-b border-border last:border-0">
      <th scope="row" className="whitespace-nowrap px-3 py-2.5 text-start align-top font-normal">
        <code dir="ltr" className="rounded bg-muted px-1.5 py-0.5 text-sm">
          {prop.name}
          {prop.required === true && <span className="text-danger" aria-label="الزامی"> *</span>}
        </code>
      </th>
      <td className="px-3 py-2.5 align-top">
        <code dir="ltr" className="inline-block text-sm text-accent-foreground [unicode-bidi:isolate]">
          {prop.type}
        </code>
      </td>
      <td className="whitespace-nowrap px-3 py-2.5 align-top">
        {prop.default === undefined ? (
          <span className="text-muted-foreground" aria-label="بدون مقدار پیش‌فرض">
            —
          </span>
        ) : (
          <code dir="ltr" className="text-sm [unicode-bidi:isolate]">
            {prop.default}
          </code>
        )}
      </td>
      <td className="px-3 py-2.5 align-top text-sm leading-7 text-muted-foreground">{prop.description}</td>
    </tr>
  );
}

/** API table for a component, from the typed data in `src/props` (checked against the source by `pnpm check:props`). */
export function PropsTable({ name }: { name: string }) {
  const groups = PROPS[name];
  if (groups === undefined) throw new Error(`No props data for "${name}". Add it to src/props/index.ts.`);
  return (
    <div className="my-6 flex flex-col gap-6">
      {groups.map((group, index) => (
        <section key={group.title ?? index} aria-label={group.title ?? 'ویژگی‌ها'}>
          {group.title !== undefined && <h3 className="mb-2 text-base font-semibold">{group.title}</h3>}
          <div
            className="overflow-x-auto rounded-[8px] border border-border"
            role="region"
            aria-label={`جدول ویژگی‌ها${group.title === undefined ? '' : ` — ${group.title}`}`}
            tabIndex={0}
          >
            <table className="w-full min-w-[40rem] border-collapse text-start">
              <thead className="bg-muted text-sm">
                <tr>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">ویژگی</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">نوع</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">پیش‌فرض</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">توضیح</th>
                </tr>
              </thead>
              <tbody>
                {group.props.map((prop) => (
                  <Row key={prop.name} prop={prop} />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
