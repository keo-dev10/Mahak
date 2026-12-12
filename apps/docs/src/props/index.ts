import type { PropsGroup } from './types';

/**
 * API data for the props tables. `pnpm check:props` fails the build if a prop listed here no longer
 * exists in the component's source, so the docs cannot silently describe a removed prop.
 * Props inherited from a native element (`onClick`, `disabled`…) are summarised in one sentence on the page.
 */
export const PROPS: Record<string, PropsGroup[]> = {
  button: [
    {
      props: [
        { name: 'variant', type: "'primary' | 'secondary' | 'ghost' | 'danger' | 'link'", default: "'primary'", description: 'ظاهر دکمه. برای اقدام اصلی صفحه فقط از یک primary استفاده کنید.' },
        { name: 'size', type: "'sm' | 'md' | 'lg' | 'icon'", default: "'md'", description: 'اندازه. icon یک دکمه‌ی مربع برای آیکن تنها است و حتماً aria-label می‌خواهد.' },
        { name: 'fullWidth', type: 'boolean', default: 'false', description: 'عرض کامل والد.' },
        { name: 'loading', type: 'boolean', default: 'false', description: 'نمایش اسپینر و نادیده گرفتن کلیک، بدون از دست رفتن فوکوس صفحه‌کلید (برخلاف disabled).' },
        { name: 'loadingLabel', type: 'string', default: "'در حال بارگذاری'", description: 'متنی که صفحه‌خوان در حالت loading می‌خواند.' },
        { name: 'startIcon', type: 'ReactNode', description: 'قبل از متن: در RTL سمت راست. با asChild نادیده گرفته می‌شود.' },
        { name: 'endIcon', type: 'ReactNode', description: 'بعد از متن. با asChild نادیده گرفته می‌شود.' },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'به‌جای <button>، فرزند (مثلاً یک لینک) را با ظاهر و رفتار دکمه رندر می‌کند.' },
      ],
    },
  ],
  input: [
    {
      props: [
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'اندازه‌ی فیلد.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'aria-invalid و ظاهر خطا را تنظیم می‌کند. پیام خطا را هم نمایش دهید.' },
        { name: 'startElement', type: 'ReactNode', description: 'تزئین در ابتدای فیلد (راست در RTL)، مثل یک آیکن. تعاملی نیست.' },
        { name: 'endElement', type: 'ReactNode', description: 'تزئین در انتهای فیلد (چپ در RTL).' },
        { name: 'wrapperClassName', type: 'string', description: 'کلاس برای عنصر پوشاننده، وقتی startElement یا endElement دارید.' },
      ],
    },
  ],
  'number-input': [
    {
      props: [
        { name: 'value', type: 'number | null', description: 'مقدار عددی (نه متن). null یعنی خالی.' },
        { name: 'defaultValue', type: 'number | null', description: 'مقدار اولیه در حالت کنترل‌نشده.' },
        { name: 'onValueChange', type: '(value: number | null) => void', description: 'با هر ویرایش، یک عدد واقعی یا null را می‌دهد.' },
        { name: 'min', type: 'number', description: 'کف مقدار؛ هنگام خروج از فیلد و با کلیدهای جهت اعمال می‌شود، نه هنگام تایپ.' },
        { name: 'max', type: 'number', description: 'سقف مقدار، با همان قاعده‌ی min.' },
        { name: 'step', type: 'number', default: '1', description: 'گام ArrowUp / ArrowDown.' },
        { name: 'decimals', type: 'number', default: '0', description: 'بیشترین تعداد رقم اعشار.' },
        { name: 'digits', type: "'persian' | 'latin'", default: "'persian'", description: 'شکل نمایش ارقام. تایپ با هر دو شکل (و عربی) پذیرفته می‌شود.' },
        { name: 'grouping', type: 'boolean', default: 'true', description: 'جداکننده‌ی هزارگان (۱٬۲۳۴٬۵۶۷).' },
        { name: 'allowNegative', type: 'boolean', description: 'اجازه‌ی منفی. پیش‌فرض: فقط وقتی min منفی باشد.' },
        { name: 'unit', type: "'rial' | 'toman' | string", description: 'برچسب انتهای فیلد. rial و toman «ریال» و «تومان» را نشان می‌دهند؛ مقدار همچنان عدد خام است.' },
        { name: 'showWords', type: 'boolean', default: 'false', description: 'مبلغ را به حروف زیر فیلد می‌نویسد («دو هزار و پانصد تومان»). فقط اعداد صحیح.' },
        { name: 'name', type: 'string', description: 'یک input مخفی با عدد خام (مثل 1250000) برای ارسال همراه فرم‌های بومی می‌سازد.' },
      ],
    },
  ],
  'date-picker': [
    {
      title: 'DatePicker',
      props: [
        { name: 'value', type: 'JalaliDate | null', description: 'تاریخ انتخاب‌شده در حالت کنترل‌شده.' },
        { name: 'defaultValue', type: 'JalaliDate | null', description: 'تاریخ اولیه در حالت کنترل‌نشده.' },
        { name: 'onValueChange', type: '(value: JalaliDate | null) => void', description: 'با یک تاریخ معتبر، یا null وقتی فیلد پاک شود. متن نامعتبر آن را صدا نمی‌زند.' },
        { name: 'name', type: 'string', description: 'یک input مخفی با تاریخ میلادی ISO (مثل 2026-12-01) برای سرور اضافه می‌کند.' },
        { name: 'placeholder', type: 'string', default: "'سال/ماه/روز'", description: 'متن راهنمای فیلد.' },
      ],
    },
    {
      title: 'DateRangePicker',
      props: [
        { name: 'value', type: 'JalaliRange', description: 'بازه‌ی کنترل‌شده: { from, to } که هر سر می‌تواند null باشد.' },
        { name: 'defaultValue', type: 'JalaliRange', description: 'بازه‌ی اولیه در حالت کنترل‌نشده.' },
        { name: 'onValueChange', type: '(value: JalaliRange) => void', description: 'با تغییر هر یک از دو سر بازه.' },
        { name: 'fromLabel', type: 'ReactNode', description: 'برچسب فیلد «از».' },
        { name: 'toLabel', type: 'ReactNode', description: 'برچسب فیلد «تا».' },
        { name: 'name', type: 'string', description: 'دو input مخفی به نام‌های name-from و name-to با تاریخ میلادی ISO.' },
      ],
    },
    {
      title: 'مشترک بین DatePicker و DateRangePicker',
      props: [
        { name: 'minDate', type: 'JalaliDate', description: 'زودترین تاریخ قابل انتخاب.' },
        { name: 'maxDate', type: 'JalaliDate', description: 'دیرترین تاریخ قابل انتخاب.' },
        { name: 'disabledDate', type: '(date: JalaliDate) => boolean', description: 'روزهای غیرقابل انتخاب، مثلاً روزهای پر.' },
        { name: 'holidays', type: 'HolidayProvider', description: 'فهرست تاریخ‌ها یا تابعی که برچسب تعطیلی را برمی‌گرداند. fixedIranHolidays تعطیلات ثابت را پوشش می‌دهد.' },
        { name: 'weekendDays', type: 'readonly number[]', description: 'روزهای آخر هفته (شنبه = ۰). پیش‌فرض: جمعه.' },
        { name: 'today', type: 'JalaliDate', description: 'جایگزین «امروز»، برای تست و SSR یکدست.' },
        { name: 'messages', type: 'DatePickerMessages', description: 'متن‌های راهنما و خطا را عوض کنید.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'اندازه‌ی فیلد.' },
        { name: 'invalid', type: 'boolean', description: 'ظاهر و aria-invalid خطا.' },
        { name: 'required', type: 'boolean', description: 'ورودی اجباری.' },
        { name: 'disabled', type: 'boolean', description: 'غیرفعال کردن فیلد.' },
        { name: 'dir', type: "'rtl' | 'ltr'", description: 'جهت پنجره‌ی تقویم؛ پیش‌فرض از MahakProvider.' },
      ],
    },
  ],
  'data-table': [
    {
      title: 'DataTable',
      props: [
        { name: 'data', type: 'readonly T[]', required: true, description: 'سطرها.' },
        { name: 'columns', type: 'DataTableColumn<T>[]', required: true, description: 'تعریف ستون‌ها (جدول پایین).' },
        { name: 'getRowId', type: '(row: T) => string', required: true, description: 'شناسه‌ی پایدار هر سطر؛ انتخاب و مرتب‌سازی به آن وابسته‌اند.' },
        { name: 'caption', type: 'ReactNode', description: 'عنوان جدول.' },
        { name: 'captionHidden', type: 'boolean', description: 'عنوان فقط برای صفحه‌خوان.' },
        { name: 'label', type: 'string', description: 'نام دسترس‌پذیر ناحیه‌ی اسکرول‌شونده‌ی جدول.' },
        { name: 'sort / defaultSort / onSortChange', type: 'SortState | null', description: 'مرتب‌سازی کنترل‌شده یا کنترل‌نشده. هر کلیک: صعودی ← نزولی ← بدون ترتیب.' },
        { name: 'selectable', type: 'boolean', default: 'false', description: 'ستون چک‌باکس با «انتخاب همه».' },
        { name: 'selectedIds / defaultSelectedIds / onSelectedIdsChange', type: 'string[]', description: 'انتخاب کنترل‌شده یا کنترل‌نشده. انتخاب بین صفحه‌ها حفظ می‌شود.' },
        { name: 'getRowLabel', type: '(row: T, index: number) => string', description: 'نام دسترس‌پذیر چک‌باکس هر سطر. پیش‌فرض: «انتخاب سطر ۳».' },
        { name: 'pageSize', type: 'number', description: 'تعداد سطر در هر صفحه. بدون آن همه‌ی سطرها نمایش داده می‌شوند.' },
        { name: 'page / defaultPage / onPageChange', type: 'number', description: 'صفحه‌ی فعلی (از ۱)، کنترل‌شده یا کنترل‌نشده.' },
        { name: 'loading', type: 'boolean', default: 'false', description: 'سطرهای اسکلتی و aria-busy.' },
        { name: 'emptyText', type: 'ReactNode', description: 'متن حالت بدون داده.' },
      ],
    },
    {
      title: 'DataTableColumn',
      props: [
        { name: 'id', type: 'string', required: true, description: 'شناسه‌ی یکتای ستون.' },
        { name: 'header', type: 'ReactNode', required: true, description: 'عنوان ستون.' },
        { name: 'accessor', type: '(row: T) => CellValue', description: 'مقدار سلول؛ برای مرتب‌سازی و نمایش پیش‌فرض (اعداد با ارقام فارسی، Date با تاریخ جلالی، boolean با بله/خیر).' },
        { name: 'cell', type: '(row: T) => ReactNode', description: 'نمایش سفارشی (نشان، دکمه…). مرتب‌سازی همچنان از accessor یا sortValue می‌آید.' },
        { name: 'sortable', type: 'boolean', description: 'سربرگ را دکمه‌ی مرتب‌سازی با aria-sort می‌کند.' },
        { name: 'sortValue', type: '(row: T) => CellValue', description: 'مرتب‌سازی بر اساس چیزی غیر از مقدار نمایش‌داده‌شده.' },
        { name: 'numeric', type: 'boolean', description: 'تراز انتها و ارقام هم‌عرض.' },
        { name: 'align', type: "'start' | 'center' | 'end'", description: 'تراز محتوا.' },
      ],
    },
  ],
  form: [
    {
      title: 'useForm',
      props: [
        { name: 'schema', type: 'FormSchema<T>', required: true, description: 'هر شیئی با safeParse؛ اسکیمای Zod 3 و 4 مستقیم کار می‌کند. پیام‌های فارسی را اینجا بنویسید.' },
        { name: 'defaultValues', type: 'T', required: true, description: 'مقادیر اولیه. نوع‌ها واقعی می‌مانند: مبلغ عدد است نه متن.' },
        { name: 'mode', type: "'onSubmit' | 'onBlur' | 'onChange'", default: "'onBlur'", description: 'زمان شروع نمایش خطا: فقط بعد از ثبت، بعد از ترک فیلد، یا از اولین ویرایش.' },
      ],
    },
    {
      title: 'Form',
      props: [
        { name: 'form', type: 'FormApi<T>', required: true, description: 'خروجی useForm.' },
        { name: 'onSubmit', type: '(values: T) => void | Promise<void>', required: true, description: 'فقط با مقادیر معتبر صدا زده می‌شود. در حالت ناهمگام، فرم aria-busy می‌شود و ثبت دوباره نادیده گرفته می‌شود.' },
        { name: 'onInvalid', type: '(errors) => void', description: 'بعد از ثبت ناموفق (فوکوس خودکار روی اولین فیلد نامعتبر انجام شده است).' },
      ],
    },
    {
      title: 'FormField',
      props: [
        { name: 'form', type: 'FormApi<T>', required: true, description: 'خروجی useForm.' },
        { name: 'name', type: 'keyof T', required: true, description: 'نام فیلد سطح اول.' },
        { name: 'label', type: 'ReactNode', required: true, description: 'برچسب فیلد.' },
        { name: 'description', type: 'ReactNode', description: 'راهنمای زیر فیلد؛ با aria-describedby به کنترل وصل می‌شود.' },
        { name: 'required', type: 'boolean', description: 'ستاره‌ی اجباری روی برچسب (صفحه‌خوان «الزامی» می‌خواند). اعتبارسنجی از اسکیما می‌آید.' },
        { name: 'group', type: 'boolean', default: 'false', description: 'برای کنترل‌های بدون یک input واحد (RadioGroup): fieldset با legend.' },
        { name: 'children', type: '(field: FieldApi<V>) => ReactNode', required: true, description: 'تابعی که کنترل را رندر می‌کند: id, value, setValue, onBlur, invalid, error, inputProps.' },
      ],
    },
  ],
  checkbox: [
    {
      title: 'Checkbox',
      props: [
        { name: 'label', type: 'ReactNode', description: 'برچسب کنار کنترل؛ کلیک روی آن هم تغییر می‌دهد.' },
        { name: 'description', type: 'ReactNode', description: 'توضیح زیر برچسب، با aria-describedby وصل می‌شود.' },
        { name: 'indeterminate', type: 'boolean', default: 'false', description: 'حالت میانی (برای «انتخاب همه»)؛ روی خود input تنظیم می‌شود، نه فقط ظاهر.' },
        { name: 'invalid', type: 'boolean', default: 'false', description: 'aria-invalid و ظاهر خطا.' },
      ],
    },
    {
      title: 'RadioGroup',
      props: [
        { name: 'value', type: 'string', description: 'گزینه‌ی انتخاب‌شده (کنترل‌شده).' },
        { name: 'defaultValue', type: 'string', description: 'گزینه‌ی اولیه (کنترل‌نشده).' },
        { name: 'onValueChange', type: '(value: string) => void', description: 'با هر انتخاب.' },
        { name: 'name', type: 'string', description: 'نام مشترک برای ارسال با فرم بومی.' },
        { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'چیدمان گزینه‌ها.' },
        { name: 'required', type: 'boolean', description: 'aria-required روی گروه.' },
        { name: 'invalid', type: 'boolean', description: 'aria-invalid روی گروه.' },
        { name: 'disabled', type: 'boolean', description: 'غیرفعال کردن همه‌ی گزینه‌ها.' },
      ],
    },
    {
      title: 'RadioGroupItem',
      props: [
        { name: 'value', type: 'string', required: true, description: 'مقدار این گزینه.' },
        { name: 'label', type: 'ReactNode', description: 'برچسب گزینه.' },
        { name: 'description', type: 'ReactNode', description: 'توضیح زیر برچسب.' },
        { name: 'disabled', type: 'boolean', description: 'غیرفعال کردن این گزینه.' },
      ],
    },
    {
      title: 'Switch',
      props: [
        { name: 'label', type: 'ReactNode', description: 'برچسب کلیدپذیر.' },
        { name: 'description', type: 'ReactNode', description: 'توضیح زیر برچسب.' },
        { name: 'invalid', type: 'boolean', description: 'aria-invalid و ظاهر خطا.' },
      ],
    },
  ],
  select: [
    {
      props: [
        { name: 'options', type: 'ComboboxOption[]', required: true, description: 'گزینه‌ها: { value, label, description?, disabled?, keywords? }.' },
        { name: 'value', type: 'string', description: 'مقدار کنترل‌شده.' },
        { name: 'defaultValue', type: 'string', description: 'مقدار اولیه.' },
        { name: 'onValueChange', type: '(value: string) => void', description: 'با هر انتخاب.' },
        { name: 'placeholder', type: 'string', description: 'متن راهنما.' },
        { name: 'searchable', type: 'boolean', default: 'true', description: 'false آن را به انتخاب ساده بدون جست‌وجو تبدیل می‌کند (همان Select).' },
        { name: 'emptyText', type: 'string', description: 'متن وقتی جست‌وجو نتیجه‌ای ندارد.' },
        { name: 'name', type: 'string', description: 'input مخفی برای ارسال مقدار با فرم بومی.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'اندازه‌ی فیلد.' },
        { name: 'invalid', type: 'boolean', description: 'ظاهر و aria-invalid خطا.' },
        { name: 'required', type: 'boolean', description: 'ورودی اجباری.' },
        { name: 'disabled', type: 'boolean', description: 'غیرفعال کردن.' },
        { name: 'dir', type: "'rtl' | 'ltr'", description: 'جهت؛ پیش‌فرض از MahakProvider.' },
      ],
    },
  ],
  modal: [
    {
      title: 'Modal',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'نام دسترس‌پذیر پنجره؛ الزامی است.' },
        { name: 'description', type: 'ReactNode', description: 'توضیح کوتاه زیر عنوان (به aria-describedby وصل می‌شود).' },
        { name: 'trigger', type: 'ReactElement', description: 'عنصری که پنجره را باز می‌کند (یک Button). در حالت کنترل‌شده حذفش کنید.' },
        { name: 'open', type: 'boolean', description: 'باز بودن (کنترل‌شده).' },
        { name: 'defaultOpen', type: 'boolean', description: 'باز بودن اولیه.' },
        { name: 'onOpenChange', type: '(open: boolean) => void', description: 'با باز و بسته شدن.' },
        { name: 'footer', type: 'ReactNode', description: 'دکمه‌های اقدام. اولین فرزند در ابتدای خط (راست در RTL) می‌نشیند.' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'حداکثر عرض.' },
        { name: 'closeLabel', type: 'string', default: "'بستن'", description: 'نام دسترس‌پذیر دکمه‌ی ✕.' },
        { name: 'hideCloseButton', type: 'boolean', default: 'false', description: 'حذف دکمه‌ی ✕ (Escape و پس‌زمینه همچنان می‌بندند).' },
      ],
    },
    {
      title: 'Drawer',
      props: [
        { name: 'side', type: "'start' | 'end' | 'bottom'", default: "'end'", description: 'لبه‌ای که پنل از آن می‌آید. start در RTL سمت راست است.' },
        { name: 'title', type: 'ReactNode', required: true, description: 'نام دسترس‌پذیر پنل.' },
        { name: 'trigger', type: 'ReactElement', description: 'عنصری که پنل را باز می‌کند.' },
        { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'کنترل‌شده یا کنترل‌نشده، مثل Modal.' },
        { name: 'footer', type: 'ReactNode', description: 'دکمه‌های اقدام.' },
      ],
    },
    {
      title: 'Tooltip',
      props: [
        { name: 'content', type: 'ReactNode', required: true, description: 'متن راهنما. اگر خالی باشد فقط فرزند رندر می‌شود.' },
        { name: 'children', type: 'ReactElement', required: true, description: 'عنصر فوکوس‌پذیر که راهنما به آن وصل می‌شود.' },
        { name: 'side', type: "'top' | 'bottom'", default: "'top'", description: 'سمت نمایش.' },
        { name: 'align', type: "'start' | 'center' | 'end'", default: "'center'", description: 'تراز نسبت به عنصر.' },
        { name: 'delayDuration', type: 'number', default: '200', description: 'تأخیر باز شدن، به میلی‌ثانیه.' },
        { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'کنترل‌شده یا کنترل‌نشده.' },
      ],
    },
  ],
  toast: [
    {
      title: 'ToastProvider',
      props: [
        { name: 'max', type: 'number', default: '5', description: 'بیشترین تعداد هم‌زمان؛ قدیمی‌ترین حذف می‌شود.' },
        { name: 'regionLabel', type: 'string', description: 'نام دسترس‌پذیر ناحیه‌ی اعلان‌ها.' },
        { name: 'dismissLabel', type: 'string', description: 'نام دسترس‌پذیر دکمه‌ی ✕ هر اعلان.' },
      ],
    },
    {
      title: 'toast(options)',
      props: [
        { name: 'title', type: 'ReactNode', required: true, description: 'عنوان اعلان.' },
        { name: 'description', type: 'ReactNode', description: 'توضیح تکمیلی.' },
        { name: 'tone', type: "'neutral' | 'success' | 'warning' | 'danger' | 'info'", default: "'neutral'", description: 'لحن. danger با role=alert فوراً اعلام می‌شود و بقیه با role=status.' },
        { name: 'duration', type: 'number', default: '5000', description: 'میلی‌ثانیه تا بسته شدن خودکار. 0 یعنی تا بستن دستی.' },
        { name: 'action', type: '{ label: string; onClick: () => void }', description: 'یک اقدام اختیاری مثل «بازگردانی»؛ اعلان بعد از اجرا بسته می‌شود.' },
      ],
    },
  ],
  pagination: [
    {
      props: [
        { name: 'page', type: 'number', required: true, description: 'صفحه‌ی فعلی، از ۱.' },
        { name: 'pageCount', type: 'number', required: true, description: 'تعداد کل صفحه‌ها.' },
        { name: 'onPageChange', type: '(page: number) => void', required: true, description: 'با انتخاب صفحه.' },
        { name: 'siblingCount', type: 'number', default: '1', description: 'تعداد صفحه‌ی کنار صفحه‌ی فعلی در هر طرف.' },
        { name: 'previousLabel', type: 'string', description: 'نام دسترس‌پذیر دکمه‌ی قبلی.' },
        { name: 'nextLabel', type: 'string', description: 'نام دسترس‌پذیر دکمه‌ی بعدی.' },
        { name: 'pageLabel', type: '(page: number) => string', description: 'نام دسترس‌پذیر دکمه‌ی هر صفحه. پیش‌فرض «صفحه ۳».' },
      ],
    },
  ],
  display: [
    {
      title: 'Badge',
      props: [
        { name: 'tone', type: "'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'", default: "'neutral'", description: 'رنگ معنایی.' },
        { name: 'dot', type: 'boolean', default: 'false', description: 'نقطه‌ی تزئینی قبل از متن. معنا باید همیشه در متن باشد.' },
      ],
    },
    {
      title: 'Avatar و AvatarGroup',
      props: [
        { name: 'name', type: 'string', description: 'نام شخص؛ نام دسترس‌پذیر و حروف اول (مثل «س‌ا») از آن ساخته می‌شود.' },
        { name: 'src', type: 'string', description: 'آدرس تصویر. اگر بارگذاری نشود به حروف اول برمی‌گردد.' },
        { name: 'alt', type: 'string', description: 'جایگزین name برای تصویر.' },
        { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: 'اندازه.' },
        { name: 'max', type: 'number', default: '4', description: 'AvatarGroup: بیشترین تعداد قابل‌نمایش؛ بقیه «+N» می‌شوند.' },
      ],
    },
    {
      title: 'Skeleton و Spinner',
      props: [
        { name: 'className', type: 'string', description: 'اندازه و شکل Skeleton یا Spinner را با کلاس بدهید. هر دو تزئینی‌اند.' },
      ],
    },
  ],
  calendar: [
    {
      props: [
        { name: 'mode', type: "'single' | 'range'", default: "'single'", description: 'انتخاب یک روز یا یک بازه.' },
        { name: 'value', type: 'JalaliDate | null | JalaliRange', description: 'مقدار کنترل‌شده؛ نوع آن به mode بستگی دارد.' },
        { name: 'defaultValue', type: 'JalaliDate | null | JalaliRange', description: 'مقدار اولیه.' },
        { name: 'onValueChange', type: '(value) => void', description: 'با انتخاب روز (یا هر سر بازه).' },
        { name: 'month', type: 'MonthView', description: 'ماه نمایش‌داده‌شده { year, month } (کنترل‌شده).' },
        { name: 'defaultMonth', type: 'MonthView', description: 'ماه اولیه.' },
        { name: 'onMonthChange', type: '(month: MonthView) => void', description: 'با جابه‌جایی ماه.' },
        { name: 'minDate', type: 'JalaliDate', description: 'زودترین روز قابل انتخاب.' },
        { name: 'maxDate', type: 'JalaliDate', description: 'دیرترین روز قابل انتخاب.' },
        { name: 'disabledDate', type: '(date: JalaliDate) => boolean', description: 'روزهای غیرقابل انتخاب.' },
        { name: 'holidays', type: 'HolidayProvider', description: 'فهرست تعطیلات یا تابع برچسب.' },
        { name: 'weekendDays', type: 'readonly number[]', description: 'روزهای آخر هفته (شنبه = ۰). پیش‌فرض: جمعه.' },
        { name: 'today', type: 'JalaliDate', description: 'جایگزین «امروز»، برای تست و دمو.' },
        { name: 'showTodayButton', type: 'boolean', default: 'true', description: 'دکمه‌ی «امروز».' },
        { name: 'autoFocus', type: 'boolean', description: 'فوکوس به شبکه هنگام نمایش (برای پنجره‌های شناور).' },
      ],
    },
  ],
  'command-palette': [
    {
      title: 'CommandPalette',
      props: [
        { name: 'commands', type: 'Command[]', required: true, description: 'فهرست دستورها.' },
        { name: 'open', type: 'boolean', description: 'باز بودن (کنترل‌شده).' },
        { name: 'defaultOpen', type: 'boolean', description: 'باز بودن اولیه.' },
        { name: 'onOpenChange', type: '(open: boolean) => void', description: 'با باز و بسته شدن.' },
        { name: 'placeholder', type: 'string', description: 'متن راهنمای فیلد جست‌وجو.' },
        { name: 'emptyText', type: 'string', description: 'متن وقتی چیزی پیدا نشود.' },
        { name: 'title', type: 'string', description: 'نام دسترس‌پذیر پنجره (نمایش داده نمی‌شود).' },
        { name: 'closeOnSelect', type: 'boolean', default: 'true', description: 'بستن پالت بعد از اجرای دستور.' },
        { name: 'trigger', type: 'ReactElement', description: 'عنصری که پالت را باز می‌کند.' },
      ],
    },
    {
      title: 'Command',
      props: [
        { name: 'id', type: 'string', required: true, description: 'شناسه‌ی یکتا.' },
        { name: 'label', type: 'string', required: true, description: 'متن دستور.' },
        { name: 'onSelect', type: '() => void', required: true, description: 'اجرا با Enter یا کلیک.' },
        { name: 'group', type: 'string', description: 'عنوان بخش؛ دستورهای هم‌گروه کنار هم می‌آیند.' },
        { name: 'keywords', type: 'string', description: 'کلمه‌های اضافه برای جست‌وجو، مثل نام انگلیسی.' },
        { name: 'shortcut', type: 'string', description: 'راهنمای میان‌بر در انتهای ردیف (فقط نمایشی).' },
        { name: 'icon', type: 'ReactNode', description: 'آیکن ابتدای ردیف.' },
        { name: 'disabled', type: 'boolean', description: 'دستور غیرفعال؛ با کلیدهای جهت رد می‌شود.' },
      ],
    },
    {
      title: 'useCommandShortcut',
      props: [
        { name: 'onTrigger', type: '() => void', required: true, description: 'تابعی که با میان‌بر صدا زده می‌شود.' },
        { name: 'key', type: 'string', default: "'k'", description: 'حرف میان‌بر (با Ctrl یا ⌘). با کد فیزیکی کلید تطبیق می‌دهد، پس با کیبورد فارسی هم کار می‌کند.' },
        { name: 'enabled', type: 'boolean', default: 'true', description: 'خاموش کردن موقت میان‌بر.' },
      ],
    },
  ],
};
