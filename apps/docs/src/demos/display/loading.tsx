'use client';

import { Skeleton, Spinner } from '@keo/ui';
import { useEffect, useState } from 'react';

export default function LoadingDemo() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex w-72 flex-col gap-3" aria-busy={!ready}>
      {ready ? (
        <>
          <p className="font-semibold">سفارش ۱۲۴۵</p>
          <p className="text-muted-foreground">ارسال شد، فردا تحویل می‌شود.</p>
        </>
      ) : (
        <>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-full" />
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner /> در حال بارگذاری…
          </span>
        </>
      )}
    </div>
  );
}
