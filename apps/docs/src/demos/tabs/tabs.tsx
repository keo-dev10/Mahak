'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@keo/ui';

export default function TabsDemo() {
  return (
    <Tabs defaultValue="details" className="w-full max-w-lg">
      <TabsList aria-label="جزئیات محصول">
        <TabsTrigger value="details">مشخصات</TabsTrigger>
        <TabsTrigger value="reviews">نظرها</TabsTrigger>
        <TabsTrigger value="shipping">ارسال</TabsTrigger>
      </TabsList>
      <TabsContent value="details">جنس: پنبه. شسته‌شدن در ۳۰ درجه.</TabsContent>
      <TabsContent value="reviews">هنوز نظری ثبت نشده است.</TabsContent>
      <TabsContent value="shipping">ارسال رایگان برای خرید بالای ۵۰۰٬۰۰۰ تومان.</TabsContent>
    </Tabs>
  );
}
