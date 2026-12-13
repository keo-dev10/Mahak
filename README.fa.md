<div dir="rtl" align="center">

<img src="./apps/docs/src/app/icon.svg" alt="" width="64" height="64" />

# ماهک · Mahak

**کامپوننت‌های React که از ابتدا برای فارسی و راست‌به‌چپ ساخته شده‌اند: تقویم جلالی، ارقام فارسی، مبلغ به حروف و فرم‌هایی که خطا را به زبان کاربر می‌گویند.**

[English](./README.md) · [مستندات](https://YOUR_DOMAIN) · [کامپوننت‌ها](https://YOUR_DOMAIN/docs/components/button)

[![CI](https://github.com/Keo-dev10/Mahak/actions/workflows/ci.yml/badge.svg)](https://github.com/Keo-dev10/Mahak/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@keo/ui?label=%40mahak%2Fui)](https://www.npmjs.com/package/@keo/ui)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

<img src="./docs/assets/demo.gif" alt="فرم سفارش ماهک: ثبت خالی خطاهای فارسی می‌دهد، فیلد مبلغ هزارگان و مبلغ به حروف را نشان می‌دهد و «كرمان» با کاف عربی هم پیدا می‌شود" width="420" />

</div>

<div dir="rtl">

## چرا ماهک؟

بیشتر کتابخانه‌ها راست‌به‌چپ را «یک استایل آینه‌شده» و فارسی را «یک زبان دیگر» می‌دانند. ماهک برعکس ساخته شده است:

- **راست‌به‌چپ از ریشه.** فقط ویژگی‌های منطقی CSS (`ms-*`، `pe-*`، `start-*`)، کلیدهای جهت‌دار درست و آیکن‌های آینه‌شده. یک قانون ESLint کلاس‌های فیزیکی چپ/راست را در خود مخزن رد می‌کند.
- **ارقام فارسی که واقعاً کار می‌کنند.** `NumberInput` ارقام فارسی، عربی و لاتین را (تایپ یا paste) می‌پذیرد، هزارگان را بدون پرش مکان‌نما جدا می‌کند، تومان/ریال دارد و مبلغ را به حروف می‌نویسد. state شما همیشه یک `number` واقعی است.
- **تقویم جلالی.** `DatePicker` و `DateRangePicker` با سال کبیسه، تعطیلات قابل‌تزریق و خروجی ISO برای سرور؛ بدون کتابخانه‌ی تاریخ.
- **جست‌وجوی فارسی‌فهم.** «ی/ي» و «ک/ك» یکی‌اند و اعراب نادیده گرفته می‌شود. در `Select`، `Combobox`، `CommandPalette` و مرتب‌سازی `DataTable`.
- **فرم با Zod.** در `useForm` پیام‌های فارسی در اسکیمای شما می‌مانند، خطا با `aria-describedby` وصل می‌شود و فوکوس روی اولین فیلد نامعتبر می‌رود.
- **دسترس‌پذیر از پایه.** الگوهای ARIA، صفحه‌کلید و یک تست axe برای هر کامپوننت.
- **تم روشن و تیره** با متغیرهای CSS و جفت‌رنگ‌های سنجیده‌شده برای کنتراست WCAG.

> **صادقانه:** ماهک جوان است و فقط برای React؛ حدود ۲۵ کامپوننت دارد، نه ۳۰۰ تا. بخش «جایی که ماهک انتخاب مناسبی نیست» را در [صفحه‌ی اصلی مستندات](https://YOUR_DOMAIN/#why-title) ببینید.

## شروع سریع

```bash
pnpm add @keo/ui react react-dom
```

```css
/* با Tailwind v4 */
@import 'tailwindcss';
@import '@keo/tokens/tailwind.css';
@source '../node_modules/@keo/ui/dist';
```

بدون Tailwind هم فقط یک‌بار `import '@keo/ui/styles.css'` کافی است. مثال کامل فرم را در [README انگلیسی](./README.md#quick-start) یا [مستندات](https://YOUR_DOMAIN/docs/components/form) ببینید.

## بسته‌ها

| بسته | توضیح |
| --- | --- |
| [`@keo/tokens`](./packages/tokens) | رنگ، تایپوگرافی (وزیرمتن)، فاصله، تم روشن/تیره و تم Tailwind v4 |
| [`@keo/utils`](./packages/utils) | تاریخ جلالی، ارقام فارسی، ریال/تومان، مبلغ به حروف، نرمال‌سازی متن؛ بدون React |
| [`@keo/ui`](./packages/ui) | کامپوننت‌های React |
| [`apps/docs`](./apps/docs) | سایت مستندات: نمونه‌ی زنده، playground و جدول props (Next.js + MDX) |

## توسعه

```bash
pnpm install
pnpm build
pnpm test
pnpm lint && pnpm typecheck
pnpm size      # بررسی اندازه‌ی باندل و tree-shaking (بعد از pnpm build)
pnpm --filter @keo/docs dev
```

Node نسخه‌ی ۲۰٫۱۱ یا بالاتر لازم است. راهنمای مشارکت در [CONTRIBUTING.md](./CONTRIBUTING.md) و راهنمای انتشار روی npm در [docs/RELEASING.md](./docs/RELEASING.md) است.

## مجوز

[MIT](./LICENSE)

</div>
