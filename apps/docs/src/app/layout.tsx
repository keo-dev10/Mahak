import { MahakProvider, ToastProvider } from '@keo/ui';
import type { Metadata, Viewport } from 'next';
import { Vazirmatn } from 'next/font/google';
import type { ReactNode } from 'react';

import './globals.css';
import { MotionProvider } from '@/components/motion';
import { THEME_SCRIPT } from '@/components/theme';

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

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0e1215' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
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
