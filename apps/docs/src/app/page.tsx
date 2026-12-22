import { Badge, Button } from '@keo/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';

import { CodeBlock } from '@/components/code-block';
import { Demo } from '@/components/demo';
import { HoverLift, Reveal, Stagger, StaggerItem } from '@/components/motion';
import { REPO_URL, SiteHeader } from '@/components/site-header';
import { COMPARISON, LIMITS } from '@/lib/comparison';

export const metadata: Metadata = {
  title: { absolute: 'ماهک — کتابخانه‌ی UI فارسی و راست‌به‌چپ برای React' },
  alternates: { canonical: '/' },
};

const INSTALL = `pnpm add @keo/ui react react-dom

// فقط یک‌بار:
import '@keo/ui/styles.css';`;

const FEATURES = [
  { title: 'راست‌به‌چپ از ریشه', text: 'ویژگی‌های منطقی CSS، فلش‌ها و کلیدهای جهت‌دار درست. یک قانون ESLint کلاس‌های چپ/راست را در خود کتابخانه رد می‌کند.' },
  { title: 'ارقام و مبلغ فارسی', text: 'تایپ با هر رقمی، هزارگان بدون پرش مکان‌نما، تومان/ریال و مبلغ به حروف؛ خروجی همیشه عدد واقعی.' },
  { title: 'تقویم جلالی', text: 'DatePicker و DateRangePicker با تعطیلات، رد کردن روز ناموجود و ارسال تاریخ ISO به سرور.' },
  { title: 'جست‌وجوی فارسی‌فهم', text: '«ی/ي» و «ک/ك» یکی‌اند. در Select، پالت دستور و مرتب‌سازی جدول.' },
  { title: 'دسترس‌پذیری', text: 'الگوهای ARIA، فوکوس درست، پیام‌های فارسی و تست axe برای هر کامپوننت.' },
  { title: 'TypeScript سخت‌گیر', text: 'بدون any، با خروجی ESM و CJS، تایپ‌ها و درخت‌لرزانی (tree-shaking).' },
] as const;

const DEMO_POINTS = [
  'فرم را خالی ثبت کنید: همه‌ی خطاها فارسی‌اند و فوکوس روی اولین فیلد می‌رود.',
  'در «مبلغ» ۲۵۰۰۰۰ تایپ کنید: هزارگان و مبلغ به حروف زنده نمایش داده می‌شود.',
  'شهر: «كرمان» را با کاف عربی تایپ کنید.',
  'Tab بزنید: همه‌چیز با صفحه‌کلید در دسترس است.',
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        {/* Hero: plain server HTML. The headline is revealed with a CSS mask; the rest fades up (see globals.css). */}
        <section className="border-b border-border bg-[linear-gradient(180deg,#3d0c4a_0%,#200728_55%,#000_100%)]">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
            <div className="flex flex-col items-start gap-6">
              <Badge tone="brand" dot>
                متن‌باز · MIT
              </Badge>
              {/* Each line rises from under its own mask (CSS only, so the text is in the server HTML and nothing waits for JavaScript). */}
              <h1 className="text-4xl font-bold leading-[1.4] sm:text-5xl">
                <span className="mask-line">
                  <span style={{ '--mask-delay': '120ms' } as CSSProperties}>کامپوننت‌های React که</span>
                </span>
                <span className="mask-line">
                  <span style={{ '--mask-delay': '260ms' } as CSSProperties}>
                    <span className="text-primary">فارسی</span> را جدی می‌گیرند
                  </span>
                </span>
              </h1>
              <p className="mask-line max-w-xl text-lg leading-8 text-muted-foreground">
                <span style={{ '--mask-delay': '520ms' } as CSSProperties}>
                  ماهک از ابتدا برای راست‌به‌چپ ساخته شده: ارقام فارسی، تقویم جلالی، مبلغ به حروف و فرم‌هایی که خطا را به زبان کاربر
                  می‌گویند. بدون هک و بدون تنظیمات اضافه.
                </span>
              </p>
              <div className="hero-fade flex flex-wrap gap-3" style={{ '--mask-delay': '660ms' } as CSSProperties}>
                <Button asChild size="lg">
                  <Link href="/docs/getting-started/introduction">شروع کنید</Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <a href={REPO_URL} rel="noreferrer noopener" target="_blank">
                    GitHub
                  </a>
                </Button>
              </div>
            </div>
            <div dir="ltr" className="hero-fade min-w-0" style={{ '--mask-delay': '800ms' } as CSSProperties}>
              <CodeBlock code={INSTALL} lang="bash" title="install" />
            </div>
          </div>
        </section>

        <section aria-labelledby="demo-title" className="mx-auto max-w-6xl px-4 py-16">
          <Reveal>
            <h2 id="demo-title" className="text-3xl font-bold">
              خودتان امتحان کنید
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              این فرم سفارش با خود ماهک و یک اسکیمای Zod ساخته شده است. همین‌جا کار می‌کند؛ کدش را هم زیرش ببینید.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <Reveal>
              <Demo name="form/order" block />
            </Reveal>
            <Reveal delay={0.1}>
              <aside aria-label="چه چیزهایی را امتحان کنید" className="rounded-lg border border-border bg-surface-raised p-5">
                <h3 className="mb-3 font-semibold">چه چیزهایی را امتحان کنید</h3>
                <ul className="flex list-disc flex-col gap-3 ps-5 text-sm leading-7 text-muted-foreground marker:text-primary">
                  {DEMO_POINTS.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </aside>
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="features-title" className="border-y border-border bg-black">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 id="features-title" className="text-3xl font-bold">
              آنچه ماهک را متفاوت می‌کند
            </h2>
            <Stagger className="mt-8 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <StaggerItem key={feature.title}>
                  <HoverLift className="h-full rounded-lg border border-border bg-background p-5">
                    <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                    <p className="text-sm leading-7 text-muted-foreground">{feature.text}</p>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        <section aria-labelledby="why-title" className="mx-auto max-w-6xl px-4 py-16">
          <Reveal>
            <h2 id="why-title" className="text-3xl font-bold">
              چرا ماهک؟
            </h2>
            <p className="mt-2 max-w-3xl text-muted-foreground">
              مقایسه با یک کتابخانه‌ی عمومی React در حالت پیش‌فرض. بسیاری از کتابخانه‌ها بعضی از این شکاف‌ها را با افزونه یا کد
              اضافه پر می‌کنند؛ پیش از تصمیم برای کتابخانه‌ی مورد نظرتان بررسی کنید.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="mt-8 overflow-x-auto rounded-lg border border-border" role="region" aria-label="جدول مقایسه" tabIndex={0}>
              <table className="w-full min-w-[40rem] border-collapse text-start text-sm">
                <caption className="sr-only">مقایسه‌ی ماهک با یک کتابخانه‌ی عمومی در حالت پیش‌فرض</caption>
                <thead className="bg-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">ویژگی</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold text-primary">ماهک</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">کتابخانه‌ی عمومی (پیش‌فرض)</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row) => (
                    <tr key={row.topic} className="border-t border-border">
                      <th scope="row" className="whitespace-nowrap px-4 py-3 text-start align-top font-medium">{row.topic}</th>
                      <td className="px-4 py-3 align-top leading-7">{row.mahak}</td>
                      <td className="px-4 py-3 align-top leading-7 text-muted-foreground">{row.generic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="mt-8 rounded-lg border border-border bg-surface-raised p-5">
              <h3 className="mb-3 font-semibold">جایی که ماهک انتخاب مناسبی نیست</h3>
              <ul className="flex list-disc flex-col gap-2 ps-5 text-sm leading-7 text-muted-foreground marker:text-warning">
                {LIMITS.map((limit) => (
                  <li key={limit}>{limit}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        <section className="border-t border-border bg-black">
          <Reveal className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-16 text-center">
            <h2 className="text-3xl font-bold">آماده‌اید؟</h2>
            <p className="max-w-xl text-muted-foreground">نصب در یک دقیقه، با Next.js، Vite یا هر پروژه‌ی React ۱۸ و ۱۹.</p>
            <Button asChild size="lg">
              <Link href="/docs/getting-started/installation">راهنمای نصب</Link>
            </Button>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground">
          <p>ماهک · مجوز MIT</p>
          <nav aria-label="پیوندهای پایین صفحه" className="flex gap-4">
            <Link href="/docs/getting-started/introduction" className="hover:text-foreground">مستندات</Link>
            <a href={REPO_URL} rel="noreferrer noopener" target="_blank" className="hover:text-foreground">GitHub</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
