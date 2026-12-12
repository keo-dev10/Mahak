export interface NavItem {
  /** Page title shown in the sidebar, the page heading and the search. */
  title: string;
  /** Path under /docs, e.g. `components/button`. Maps to `src/content/<slug>.mdx`. */
  slug: string;
  /** English name and extra words, so «button» or «دکمه» both find the page. */
  keywords: string[];
  /** One-line summary for the page `<meta>` and the search result. */
  description: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV: NavSection[] = [
  {
    title: 'شروع',
    items: [
      {
        title: 'معرفی',
        slug: 'getting-started/introduction',
        keywords: ['introduction', 'mahak', 'ماهک', 'شروع'],
        description: 'ماهک چیست و چه مشکلی را در فرم‌ها و رابط‌های فارسی حل می‌کند.',
      },
      {
        title: 'نصب',
        slug: 'getting-started/installation',
        keywords: ['install', 'setup', 'tailwind', 'راه‌اندازی', 'نصب'],
        description: 'نصب @keo/ui، افزودن استایل‌ها و راه‌اندازی در Next.js یا Vite.',
      },
      {
        title: 'راست‌به‌چپ و فارسی',
        slug: 'getting-started/rtl',
        keywords: ['rtl', 'direction', 'persian', 'jalali', 'logical', 'جهت'],
        description: 'رفتار RTL، ویژگی‌های منطقی CSS، ارقام فارسی و کلیدهای جهت‌دار.',
      },
    ],
  },
  {
    title: 'کامپوننت‌ها',
    items: [
      {
        title: 'دکمه',
        slug: 'components/button',
        keywords: ['button', 'دکمه', 'loading'],
        description: 'دکمه با واریانت‌ها، اندازه‌ها، حالت بارگذاری و asChild.',
      },
      {
        title: 'فیلد متن',
        slug: 'components/input',
        keywords: ['input', 'text field', 'فیلد', 'ورودی'],
        description: 'فیلد متن با اندازه، المان‌های ابتدا/انتهای فیلد و حالت نامعتبر.',
      },
      {
        title: 'فیلد عدد',
        slug: 'components/number-input',
        keywords: ['number', 'currency', 'toman', 'rial', 'عدد', 'مبلغ', 'تومان'],
        description: 'ورودی عدد با ارقام فارسی، جداکننده‌ی هزارگان، تومان/ریال و مبلغ به حروف.',
      },
      {
        title: 'انتخاب تاریخ',
        slug: 'components/date-picker',
        keywords: ['date', 'calendar', 'jalali', 'تاریخ', 'تقویم', 'شمسی'],
        description: 'DatePicker و DateRangePicker با تقویم جلالی و تعطیلات.',
      },
      {
        title: 'جدول داده',
        slug: 'components/data-table',
        keywords: ['table', 'data table', 'sort', 'جدول', 'مرتب‌سازی'],
        description: 'جدول با مرتب‌سازی فارسی، انتخاب سطر و صفحه‌بندی.',
      },
      {
        title: 'فرم',
        slug: 'components/form',
        keywords: ['form', 'zod', 'validation', 'فرم', 'اعتبارسنجی'],
        description: 'useForm و FormField با Zod، پیام‌های فارسی و فوکوس روی اولین خطا.',
      },
      {
        title: 'چک‌باکس، رادیو، سوییچ',
        slug: 'components/choice-controls',
        keywords: ['checkbox','radio','switch','toggle','چک‌باکس','رادیو','سوییچ'],
        description: 'کنترل‌های انتخاب روی input بومی با ارسال فرم، حالت میانی و دسترس‌پذیری.',
      },
      {
        title: 'انتخاب و جست‌وجو',
        slug: 'components/select',
        keywords: ['select','combobox','dropdown','autocomplete','کشویی','انتخاب','شهر'],
        description: 'Select و Combobox با جست‌وجوی فارسی‌فهم و الگوی ARIA 1.2.',
      },
      {
        title: 'پنجره، پنل، راهنما',
        slug: 'components/overlays',
        keywords: ['modal','dialog','drawer','tooltip','پنجره','مودال','پنل'],
        description: 'Modal، Drawer و Tooltip با فوکوس محبوس و جهت درست در RTL.',
      },
      {
        title: 'اعلان',
        slug: 'components/toast',
        keywords: ['toast','notification','snackbar','اعلان','پیام'],
        description: 'اعلان‌های گذرا با ToastProvider و useToast.',
      },
      {
        title: 'تب',
        slug: 'components/tabs',
        keywords: ['tabs','tab','تب'],
        description: 'تب‌ها با کلیدهای جهت‌دار درست در RTL.',
      },
      {
        title: 'صفحه‌بندی',
        slug: 'components/pagination',
        keywords: ['pagination','page','صفحه‌بندی','صفحه'],
        description: 'صفحه‌بندی با ارقام فارسی و فلش‌های آینه‌شده.',
      },
      {
        title: 'نشان، آواتار، بارگذاری',
        slug: 'components/display',
        keywords: ['badge','avatar','skeleton','spinner','loading','نشان','آواتار','اسکلت'],
        description: 'Badge، Avatar، Skeleton و Spinner.',
      },
      {
        title: 'تقویم',
        slug: 'components/calendar',
        keywords: ['calendar','jalali','تقویم','شمسی'],
        description: 'تقویم جلالی تکی یا بازه‌ای با تعطیلات.',
      },
      {
        title: 'پالت دستور',
        slug: 'components/command-palette',
        keywords: ['command palette','search','cmd k','پالت','دستور','جست‌وجو'],
        description: 'پالت دستور با میان‌بر Ctrl+K که با کیبورد فارسی هم کار می‌کند.',
      },
    ],
  },
];

export const ALL_PAGES: NavItem[] = NAV.flatMap((section) => section.items);

export function findPage(slug: string): NavItem | undefined {
  return ALL_PAGES.find((page) => page.slug === slug);
}

export function sectionOf(slug: string): NavSection | undefined {
  return NAV.find((section) => section.items.some((item) => item.slug === slug));
}

/** Previous and next page in reading order, for the footer links. */
export function neighbours(slug: string): { prev?: NavItem; next?: NavItem } {
  const index = ALL_PAGES.findIndex((page) => page.slug === slug);
  if (index === -1) return {};
  const prev = ALL_PAGES[index - 1];
  const next = ALL_PAGES[index + 1];
  return { ...(prev === undefined ? {} : { prev }), ...(next === undefined ? {} : { next }) };
}
