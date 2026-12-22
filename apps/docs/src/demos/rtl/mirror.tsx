'use client';

import { Badge, Button, Input, MahakProvider, Tabs, TabsContent, TabsList, TabsTrigger } from '@keo/ui';

/** The same components under both directions: only `dir` changes, no component code does. */
function Sample({ title }: { title: string }) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-[8px] border border-border p-4">
      <p className="text-sm font-semibold">{title}</p>
      <Input aria-label={title} defaultValue="Hello / سلام" startElement={<span aria-hidden="true">@</span>} />
      <Tabs defaultValue="a">
        <TabsList aria-label={title}>
          <TabsTrigger value="a">اول</TabsTrigger>
          <TabsTrigger value="b">دوم</TabsTrigger>
          <TabsTrigger value="c">سوم</TabsTrigger>
        </TabsList>
        <TabsContent value="a">با ArrowLeft/ArrowRight بین تب‌ها بروید.</TabsContent>
        <TabsContent value="b">محتوای دوم</TabsContent>
        <TabsContent value="c">محتوای سوم</TabsContent>
      </Tabs>
      <div className="flex items-center gap-2">
        <Button size="sm">تأیید</Button>
        <Badge tone="brand">جدید</Badge>
      </div>
    </div>
  );
}

export default function RtlMirror() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div dir="rtl">
        <MahakProvider dir="rtl">
          <Sample title="راست‌به‌چپ" />
        </MahakProvider>
      </div>
      <div dir="ltr">
        <MahakProvider dir="ltr">
          <Sample title="Left-to-right" />
        </MahakProvider>
      </div>
    </div>
  );
}
