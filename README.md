<div align="center">

<img src="./apps/docs/src/app/icon.svg" alt="" width="64" height="64" />

# ماهک · Mahak

**Persian-first, RTL-first React components — Jalali calendar, Persian digits, amounts in words, and forms that speak your users' language.**

[فارسی](./README.fa.md) · [Docs](https://YOUR_DOMAIN) · [Components](https://YOUR_DOMAIN/docs/components/button)

[![CI](https://github.com/keo-dev10/Mahak/actions/workflows/ci.yml/badge.svg)](https://github.com/keo-dev10/Mahak/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@keo/ui?label=%40mahak%2Fui)](https://www.npmjs.com/package/@keo/ui)
[![minzipped size](https://img.shields.io/bundlephobia/minzip/@keo/ui?label=min%2Bgzip)](https://bundlephobia.com/package/@keo/ui)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](./tsconfig.base.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-1a6a62.svg)](./CONTRIBUTING.md)

<img src="./docs/assets/demo.gif" alt="Mahak order form: empty submit shows Persian errors, the amount field formats digits and writes the amount in words, the city select finds «کرمان» when typed with an Arabic kaf" width="420" />

</div>

## Why Mahak?

Most UI libraries treat RTL as a flipped stylesheet and Persian as "just another language". Mahak is built the other way around:

- **RTL from the root.** CSS logical properties only (`ms-*`, `pe-*`, `start-*`), arrow keys that follow reading direction, mirrored icons. An ESLint rule rejects physical `left`/`right` classes in this very repo.
- **Persian numbers that work.** `NumberInput` accepts Persian, Arabic or Latin digits (typed or pasted), groups thousands without moving the caret, supports Toman/Rial and writes the amount in words. Your state always holds a real `number`.
- **Jalali calendar.** `DatePicker` / `DateRangePicker` with leap years, injectable holidays and ISO output for your backend. No date library.
- **Search that understands Persian.** `ي`/`ی` and `ك`/`ک` match, diacritics are ignored. Used by `Select`, `Combobox`, `CommandPalette` and `DataTable` sorting.
- **Forms with Zod.** `useForm` + `FormField`: Persian messages live in your schema, errors are linked with `aria-describedby`, focus jumps to the first invalid field.
- **Accessible by construction.** ARIA patterns, keyboard support and an axe test per component.
- **Light / dark** themes from CSS variables, with colour pairs checked for WCAG contrast.

> **Honest scope:** Mahak is young and React-only, with about 25 components rather than 300. See [when not to use it](https://YOUR_DOMAIN/#why-title).

## Quick start

```bash
pnpm add @keo/ui react react-dom
```

```css
/* with Tailwind v4 */
@import 'tailwindcss';
@import '@keo/tokens/tailwind.css';
@source '../node_modules/@keo/ui/dist';
```

…or, without Tailwind, `import '@keo/ui/styles.css'` once.

```tsx
import { Button, Form, FormField, Input, MahakProvider, NumberInput, useForm } from '@keo/ui';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(3, 'نام باید حداقل ۳ حرف باشد'),
  amount: z.number({ required_error: 'مبلغ را وارد کنید' }).min(10_000, 'حداقل مبلغ ۱۰٬۰۰۰ تومان است'),
});

export function Order() {
  // `amount` is `number | null` while the field is empty; onSubmit receives a validated `number`.
  const form = useForm({ schema, defaultValues: { name: '', amount: null as number | null } });
  return (
    <MahakProvider>
      <Form form={form} onSubmit={(values) => console.log(values)}>
        <FormField form={form} name="name" label="نام" required>
          {(field) => <Input {...field.inputProps} />}
        </FormField>
        <FormField form={form} name="amount" label="مبلغ" required>
          {(field) => (
            <NumberInput id={field.id} unit="toman" showWords value={field.value} onValueChange={field.setValue} onBlur={field.onBlur} invalid={field.invalid} />
          )}
        </FormField>
        <Button type="submit">ثبت</Button>
      </Form>
    </MahakProvider>
  );
}
```

## What's inside

| Area | Components |
| --- | --- |
| Inputs | `Button`, `Input`, `NumberInput`, `Checkbox`, `RadioGroup`, `Switch`, `Select`, `Combobox`, `Label` |
| Dates | `Calendar`, `DatePicker`, `DateRangePicker` (Jalali) |
| Data | `DataTable` (sort, select, paginate), `Table`, `Badge`, `Avatar`, `Skeleton`, `Spinner` |
| Overlays | `Modal`, `Drawer`, `Tooltip`, `Toast`, `CommandPalette` |
| Navigation | `Tabs`, `Pagination` |
| Forms | `useForm`, `Form`, `FormField` (Zod-compatible) |

## Packages

| Package | Description |
| --- | --- |
| [`@keo/tokens`](./packages/tokens) | Colors, typography (Vazirmatn), spacing, radius, shadows, light/dark themes, Tailwind v4 theme |
| [`@keo/utils`](./packages/utils) | Jalali dates, Persian digits, Rial/Toman, amounts in words, text normalization — no React |
| [`@keo/ui`](./packages/ui) | The React components |
| [`apps/docs`](./apps/docs) | Documentation site: live examples, playgrounds, props tables (Next.js + MDX) |

```mermaid
flowchart LR
  tokens["@keo/tokens<br/>colors · type · spacing · themes"]
  utils["@keo/utils<br/>Jalali · digits · normalize"]
  ui["@keo/ui<br/>React components"]
  docs["apps/docs<br/>Next.js + MDX"]
  radix["Radix UI<br/>dialog · tabs · tooltip"]

  tokens --> ui
  utils --> ui
  radix --> ui
  ui --> docs
  tokens --> docs
```

### Design decisions

- **Native inputs first.** Checkbox, radio, switch and the number field render real `<input>`s, so native forms, `FormData` and browser validation keep working.
- **Radix only where it earns its place** (dialog, tabs, tooltip: focus trapping, portals, roving focus). Comboboxes, calendar and tables are our own, to get Persian search and RTL keyboard behaviour right.
- **Values stay typed.** Persian text is a display concern; `onValueChange` gives you numbers, ISO dates and ids.
- **Structural form schema.** `useForm` needs only `safeParse`, so Zod 3 and 4 both work and Mahak does not depend on Zod.
- **Tree-shakeable ESM + CJS** with a `"use client"` banner for the Next.js App Router. `pnpm size` checks that importing one component does not drag the rest in.

## Development

```bash
pnpm install
pnpm build        # tokens → utils → ui → docs
pnpm test         # unit, component and axe tests
pnpm lint && pnpm typecheck
pnpm size         # bundle size + tree-shaking check (after pnpm build)
pnpm --filter @keo/docs dev
```

Requires Node ≥ 20.11. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the rules (RTL-first classes, tests for every component, changesets for releases) and [docs/RELEASING.md](./docs/RELEASING.md) for publishing to npm.

## Ideas for later

- [ ] `Skeleton` presets for `DataTable` and cards
- [ ] Time picker and Jalali date-time picker
- [ ] Lunar (Hijri) holiday data package for Iran
- [ ] Chart primitives that format Persian numbers and Jalali axes
- [ ] Visual regression tests for RTL and dark mode

## License

[MIT](./LICENSE) © Mahak contributors
