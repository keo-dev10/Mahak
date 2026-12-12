import { Button } from '@keo/ui';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-6xl font-bold text-primary" aria-hidden="true">۴۰۴</p>
      <h1 className="text-2xl font-bold">صفحه‌ای پیدا نشد</h1>
      <p className="text-muted-foreground">آدرس را بررسی کنید یا از مستندات شروع کنید.</p>
      <Button asChild>
        <Link href="/docs/getting-started/introduction">رفتن به مستندات</Link>
      </Button>
    </main>
  );
}
