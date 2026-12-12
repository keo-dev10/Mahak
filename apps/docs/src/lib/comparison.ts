export interface ComparisonRow {
  topic: string;
  mahak: string;
  generic: string;
}

/**
 * Mahak against a typical general-purpose React UI library. The right column describes the usual default;
 * many libraries close some of these gaps with plugins or extra code, and the page says so.
 */
export const COMPARISON: ComparisonRow[] = [
  { topic: 'جهت راست‌به‌چپ', mahak: 'پیش‌فرض است؛ همه‌ی کلاس‌ها منطقی‌اند', generic: 'معمولاً گزینه یا پیکربندی جدا (و گاهی چند فایل تنظیمات)' },
  { topic: 'ارقام فارسی در فیلد عدد', mahak: 'تایپ و paste با هر سه شکل رقم؛ خروجی عدد واقعی', generic: 'معمولاً ارقام لاتین؛ تبدیل را خودتان می‌نویسید' },
  { topic: 'تقویم جلالی', mahak: 'داخل کتابخانه، با تعطیلات و اعتبارسنجی روز اسفند', generic: 'معمولاً میلادی؛ جلالی با بسته‌ی جدا یا کد اضافه' },
  { topic: 'مبلغ به حروف', mahak: 'یک prop روی NumberInput', generic: 'معمولاً ندارد' },
  { topic: 'جست‌وجوی «ی/ي» و «ک/ك»', mahak: 'در همه‌ی کامپوننت‌های جست‌وجو و مرتب‌سازی', generic: 'معمولاً مقایسه‌ی حرفی ساده' },
  { topic: 'پیام‌ها و برچسب‌های دسترس‌پذیری', mahak: 'فارسی پیش‌فرض (مثلاً «انتخاب سطر ۳»)', generic: 'انگلیسی یا باید ترجمه شود' },
  { topic: 'فرم با اعتبارسنجی', mahak: 'useForm با Zod، فوکوس روی اولین خطا', generic: 'معمولاً کتابخانه‌ی فرم جدا و اتصال دستی' },
  { topic: 'دسترس‌پذیری', mahak: 'الگوهای ARIA، تست خودکار axe برای هر کامپوننت', generic: 'متفاوت؛ بسیاری از کتابخانه‌های بالغ هم عالی‌اند' },
];

/** Where Mahak is the weaker choice. Saying so is part of the comparison. */
export const LIMITS: string[] = [
  'تعداد کامپوننت‌ها کمتر است؛ کتابخانه‌های بزرگ دهه‌ها کامپوننت دارند (نمودار، درخت، آپلود…).',
  'پروژه‌ای جدید است؛ جامعه، افزونه و سابقه‌ی استفاده‌ی تولیدی کمتری دارد.',
  'فقط React؛ نسخه‌ی Vue یا Svelte ندارد.',
  'تم‌سازی بر پایه‌ی توکن‌های CSS و Tailwind است؛ سیستم تم‌سازی runtime مثل CSS-in-JS ندارد.',
];
