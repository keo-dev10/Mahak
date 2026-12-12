'use client';

import { Pagination } from '@keo/ui';
import { useState } from 'react';

export default function PaginationDemo() {
  const [page, setPage] = useState(5);
  return <Pagination page={page} pageCount={20} onPageChange={setPage} aria-label="صفحه‌بندی نتایج" />;
}
