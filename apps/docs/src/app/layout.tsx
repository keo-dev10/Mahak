import { MahakProvider, ToastProvider } from '@keo/ui';
import type { Metadata, Viewport } from 'next';
import { Vazirmatn } from 'next/font/google';
import type { ReactNode } from 'react';

import './globals.css';
import { MotionProvider } from '@/components/motion';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://YOUR_DOMAIN';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'ماهک — کتابخانه‌ی UI فارسی', template: '%s | ماهک' },
  description: 'کتابخانه‌ی متن‌باز کامپوننت‌های React با طراحی راست‌به‌چپ، تقویم جلالی و دسترس‌پذیری.',
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    siteName: 'ماهک',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'ماهک — کتابخانه‌ی UI فارسی' }],
  },
  twitter: { card: 'summary_large_image' },
};

// The site is dark only: the browser UI (address bar, scrollbars, form controls) follows it too.
export const viewport: Viewport = {
  themeColor: '#07040d',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" className={vazirmatn.variable}>
      <head>
        <noscript>
          <style>{'[style*="opacity: 0"]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          پرش به محتوا
        </a>
        <MahakProvider>
          <ToastProvider>
            <MotionProvider>{children}</MotionProvider>
          </ToastProvider>
        </MahakProvider>
      </body>
    </html>
  );
}
