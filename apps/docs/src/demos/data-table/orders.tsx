'use client';

import { Badge, DataTable, type DataTableColumn } from '@keo/ui';
import { useState } from 'react';

interface Order {
  id: string;
  customer: string;
  total: number;
  status: 'paid' | 'pending' | 'cancelled';
  date: Date;
}

const STATUS = {
  paid: { label: 'پرداخت‌شده', tone: 'success' },
  pending: { label: 'در انتظار', tone: 'warning' },
  cancelled: { label: 'لغو شده', tone: 'danger' },
} as const;

const orders: Order[] = [
  { id: 'o1', customer: 'سارا احمدی', total: 2_450_000, status: 'paid', date: new Date('2026-11-02') },
  { id: 'o2', customer: 'علی رضایی', total: 890_000, status: 'pending', date: new Date('2026-11-10') },
  { id: 'o3', customer: 'مریم کریمی', total: 12_300_000, status: 'paid', date: new Date('2026-10-21') },
  { id: 'o4', customer: 'نیما صادقی', total: 310_000, status: 'cancelled', date: new Date('2026-11-18') },
  { id: 'o5', customer: 'یاسمن نوری', total: 5_600_000, status: 'paid', date: new Date('2026-09-30') },
  { id: 'o6', customer: 'کیان موسوی', total: 1_150_000, status: 'pending', date: new Date('2026-11-25') },
  { id: 'o7', customer: 'يوسف کاظمی', total: 740_000, status: 'paid', date: new Date('2026-08-14') },
];

const columns: DataTableColumn<Order>[] = [
  { id: 'customer', header: 'مشتری', accessor: (order) => order.customer, sortable: true },
  { id: 'total', header: 'مبلغ (تومان)', accessor: (order) => order.total, sortable: true, numeric: true },
  { id: 'date', header: 'تاریخ', accessor: (order) => order.date, sortable: true },
  {
    id: 'status',
    header: 'وضعیت',
    sortValue: (order) => STATUS[order.status].label,
    sortable: true,
    cell: (order) => <Badge tone={STATUS[order.status].tone}>{STATUS[order.status].label}</Badge>,
  },
];

export default function OrdersTable() {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <div className="w-full">
      <DataTable
        label="سفارش‌ها"
        caption="سفارش‌های اخیر"
        data={orders}
        columns={columns}
        getRowId={(order) => order.id}
        selectable
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        pageSize={5}
        defaultSort={{ columnId: 'date', direction: 'desc' }}
      />
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {selected.length === 0 ? 'سطری انتخاب نشده' : `${selected.length} سطر انتخاب شده`}
      </p>
    </div>
  );
}
