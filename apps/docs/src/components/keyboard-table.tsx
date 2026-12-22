export interface KeyboardRow {
  keys: string;
  action: string;
}

/** Keyboard interaction table for the «دسترس‌پذیری» section. `rows` is a plain array, written as a JSX expression in MDX. */
export function KeyboardTable({ rows }: { rows: KeyboardRow[] }) {
  return (
    <div className="my-5 overflow-x-auto rounded-[8px] border border-border">
      <table className="w-full border-collapse text-start text-sm">
        <caption className="sr-only">میان‌برهای صفحه‌کلید</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className="px-3 py-2 text-start font-semibold">کلید</th>
            <th scope="col" className="px-3 py-2 text-start font-semibold">عملکرد</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.keys} className="border-b border-border last:border-0">
              <td className="whitespace-nowrap px-3 py-2 align-top">
                <kbd dir="ltr" className="rounded border border-border-strong bg-surface-raised px-1.5 py-0.5 text-xs [unicode-bidi:isolate]">
                  {row.keys}
                </kbd>
              </td>
              <td className="px-3 py-2 leading-7">{row.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
