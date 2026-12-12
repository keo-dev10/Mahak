# @keo/ui

Persian-first, RTL-first React components. Logical properties only (`ps-*`, `ms-*`, `start-*`), no `any`, accessible by default.

## Install

```bash
pnpm add @keo/ui react react-dom
```

## Styles

**Tailwind v4 project** – let your build see the components and import the tokens:

```css
@import 'tailwindcss';
@import '@keo/tokens/tailwind.css';
@source '../node_modules/@keo/ui/dist';
```

**No Tailwind** – import the prebuilt stylesheet once:

```ts
import '@keo/ui/styles.css';
```

Set `dir="rtl"` and `lang="fa"` on `<html>`. Dark mode: `data-theme="dark"` (or follow the system setting).

## Components

| Area | Components |
| --- | --- |
| Forms | `Button`, `Input`, `Label`, `NumberInput`, `Checkbox`, `RadioGroup` / `RadioGroupItem`, `Switch`, `Select`, `Combobox` |
| Dates | `Calendar` (Jalali, single or range), `DatePicker`, `DateRangePicker` |
| Overlays | `Modal`, `Drawer`, `Tooltip`, `ToastProvider` + `useToast` |
| Navigation | `Tabs`, `Pagination` |
| Display | `Badge`, `Avatar` / `AvatarGroup`, `Skeleton` |

```tsx
import { Button, Input, Label, Switch } from '@keo/ui';

<Label htmlFor="name" required>نام</Label>
<Input id="name" invalid />
<Switch label="اعلان پیامکی" />
<Button loading>ثبت سفارش</Button>
```

### Overlays, toasts, select

```tsx
<Modal trigger={<Button>حذف</Button>} title="حذف حساب" description="این کار قابل بازگشت نیست."
  footer={<><Button variant="danger">حذف</Button><ModalClose asChild><Button variant="ghost">انصراف</Button></ModalClose></>} />

<Drawer side="start" title="منو" trigger={<Button>باز کردن</Button>}>…</Drawer>   {/* start | end | bottom */}

<ToastProvider><App /></ToastProvider>
const { toast } = useToast();
toast({ title: 'ذخیره شد', tone: 'success', action: { label: 'بازگردانی', onClick: undo } });

<Combobox aria-label="شهر" options={[{ value: 'kerman', label: 'کرمان' }]} />   {/* typing «كرمان» (Arabic kaf) still matches */}
<Select aria-label="شهر" options={cities} />                                          {/* no search box, with type-ahead */}
<Pagination page={page} pageCount={20} onPageChange={setPage} />                      {/* Persian digits */}
```

### Numbers and Jalali dates

```tsx
// Persian, Arabic or Latin digits in, a real number out. Typing «1250000» shows «۱٬۲۵۰٬۰۰۰».
<NumberInput aria-label="مبلغ" unit="toman" showWords onValueChange={(n) => setPrice(n /* number | null */)} />
<NumberInput aria-label="وزن" decimals={2} min={0} max={500} />

<DatePicker aria-label="تاریخ تولد" name="birth" maxDate={todayJalali()} onValueChange={(d) => setBirth(d /* JalaliDate | null */)} />
<DateRangePicker name="stay" holidays={fixedIranHolidays} />
<Calendar mode="range" holidays={(d) => myHolidays.get(`${d.month}/${d.day}`)} />
```

- `DatePicker` takes typed text («۱۴۰۵/۹/۱۰», `1405-09-10`, Arabic digits, `14050910`), rejects dates that do not exist
  («۱۴۰۵/۱۲/۳۰» is not a day, Esfand 1405 has 29) and, with `name`, submits the Gregorian ISO date for your server.
- Holidays are injected: a list of dates, or a function that returns a label. `fixedIranHolidays` covers the
  holidays that fall on the same Jalali day every year; religious (lunar) holidays change yearly, so add them yourself.
- `Calendar` keyboard: arrows (in RTL ArrowLeft = next day), Up/Down = week, Home/End = week start/end,
  PageUp/PageDown = month, Shift+Page = year. The title opens month and year lists.

### Table, Command Palette, Form

```tsx
<DataTable
  label="سفارش‌ها"
  data={orders}
  getRowId={(o) => o.id}
  columns={[
    { id: 'name', header: 'مشتری', accessor: (o) => o.name, sortable: true },
    { id: 'total', header: 'مبلغ', accessor: (o) => o.total, sortable: true, numeric: true },
    { id: 'date', header: 'تاریخ', accessor: (o) => o.date, sortable: true },
  ]}
  selectable
  pageSize={10}
/>

<CommandPalette open={open} onOpenChange={setOpen} commands={commands} />
useCommandShortcut(() => setOpen(true)); // Ctrl/⌘ + K, also under the Persian keyboard layout

const schema = z.object({ phone: z.string().regex(/^09\d{9}$/, 'شماره موبایل معتبر نیست') });
const form = useForm({ schema, defaultValues: { phone: '' } });
<Form form={form} onSubmit={save}>
  <FormField form={form} name="phone" label="موبایل" required>
    {(field) => <Input {...field.inputProps} />}
  </FormField>
  <Button type="submit" loading={form.isSubmitting}>ثبت</Button>
</Form>
```

- `DataTable` sorts with Persian normalization (ي≈ی, ك≈ک) and numeric-aware comparison; empty values always go last.
  Sorting, selection and page can be controlled. Headers expose `aria-sort`.
- `CommandPalette` is a combobox + listbox in a Radix Dialog (needs `@radix-ui/react-dialog`); search ignores Arabic/Persian letter variants.
- `Form` accepts any schema with `safeParse` (Zod 3 and 4). Write the **Persian messages in the schema**.
  Field values (`T`, e.g. `number | null` while empty) and the schema output (`O`, `number`) are separate types:
  `useForm({ schema, defaultValues })` infers both and `onSubmit` receives `O`.
  Errors show after blur (`mode="onBlur"`, default), on change, or only on submit; a failed submit focuses the first invalid field.
  Only top-level fields get inline errors; errors at nested paths show on their top-level field, path-less `refine` errors appear in `form.formError`.

Wrap the app in `<MahakProvider dir="ltr">` only to switch a subtree to LTR; everything defaults to RTL.

## RTL notes

- Directional icons use `MIRROR_IN_RTL` (`rtl:-scale-x-100`).
- Never use `ml-*`, `pr-*`, `left-*`, `text-left`: ESLint fails the build.
- Drawers are anchored with `start`/`end`, not left/right, and slide in from the right side in RTL.
- Tabs follow the reading direction: in RTL, ArrowLeft moves to the next tab.
- Escape closes an open Select/Combobox list first; a second Escape closes the Modal or Drawer around it.
- The Combobox list is not portaled, so inside `overflow: hidden` it can be clipped.
- `Input` passes `dir` to its decoration wrapper, so `dir="ltr"` fields (email, URL) lay out correctly.

## Why native inputs for Checkbox / Radio / Switch?

They are real `<input>` elements styled with `appearance-none` and `peer` variants. Form submission, label clicks, arrow-key navigation in radio groups and browser autofill work with no JavaScript, and RTL arrow behavior comes from the browser. Radix is used where it adds real behavior: `Slot` (`asChild`) and `Tooltip`.

## Scripts

`pnpm test` · `pnpm build` · `pnpm typecheck`
