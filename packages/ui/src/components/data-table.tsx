import {
  formatJalali,
  formatNumber,
  normalizePersian,
  toJalali,
  toPersianDigits,
} from '@keo/utils';
import { useMemo, useState, type ReactNode } from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';
import { Checkbox } from './checkbox';
import { Pagination } from './pagination';
import { Skeleton } from './skeleton';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from './table';

export type CellValue = string | number | boolean | Date | null | undefined;

export interface SortState {
  columnId: string;
  direction: 'asc' | 'desc';
}

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  /** The cell's value. Used for sorting, and for display when there is no `cell` renderer. */
  accessor?: (row: T) => CellValue;
  /** Custom cell content (badges, buttons…). Sorting still uses `accessor` or `sortValue`. */
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  /** Sort by something other than the displayed value. */
  sortValue?: (row: T) => CellValue;
  align?: 'start' | 'center' | 'end';
  /** Numbers: aligned to the end with tabular digits. */
  numeric?: boolean;
  className?: string;
}

export interface DataTableProps<T> {
  columns: ReadonlyArray<DataTableColumn<T>>;
  data: readonly T[];
  getRowId: (row: T) => string;
  caption?: ReactNode;
  /** Keep the caption for screen readers only. */
  captionHidden?: boolean;
  label?: string;

  sort?: SortState | null;
  defaultSort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;

  /** Adds a checkbox column. */
  selectable?: boolean;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  /** Accessible name of a row's checkbox. Default: «انتخاب سطر ۳». */
  getRowLabel?: (row: T, index: number) => string;

  /** Rows per page. Without it every row is shown. */
  pageSize?: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;

  loading?: boolean;
  emptyText?: ReactNode;
  className?: string;
}

const collator = new Intl.Collator('fa', { numeric: true, sensitivity: 'base' });

const isEmpty = (value: CellValue): boolean => value === null || value === undefined || value === '';

/**
 * Compares two cell values for sorting. Empty values always go last. Text is compared after Persian
 * normalization, so «ي» and «ی» sort together, and digits inside text compare as numbers («۲» before «۱۰»).
 */
export function compareCellValues(a: CellValue, b: CellValue): number {
  if (isEmpty(a)) return isEmpty(b) ? 0 : 1;
  if (isEmpty(b)) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(normalizePersian(String(a)), normalizePersian(String(b)));
}

/** Sorts a copy of `rows`. Equal rows keep their original order. */
export function sortRows<T>(rows: readonly T[], column: DataTableColumn<T> | undefined, direction: 'asc' | 'desc'): T[] {
  const getValue = column?.sortValue ?? column?.accessor;
  if (getValue === undefined) return [...rows];
  const sign = direction === 'asc' ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index, value: getValue(row) }))
    .sort((left, right) => {
      // Empty values stay last in both directions.
      if (isEmpty(left.value) || isEmpty(right.value)) {
        return compareCellValues(left.value, right.value) || left.index - right.index;
      }
      return sign * compareCellValues(left.value, right.value) || left.index - right.index;
    })
    .map((entry) => entry.row);
}

function formatCell(value: CellValue): string {
  if (isEmpty(value)) return '—';
  if (typeof value === 'number') return formatNumber(value);
  if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
  if (value instanceof Date) return formatJalali(toJalali(value), 'yyyy/MM/dd', { persianDigits: true });
  return String(value);
}

const alignClass = { start: 'text-start', center: 'text-center', end: 'text-end' } as const;

function SortIcon({ direction }: { direction: 'asc' | 'desc' | null }) {
  return (
    <svg viewBox="0 0 12 16" width="12" height="16" fill="currentColor" aria-hidden="true" className="shrink-0">
      <path d="M6 2L10 7H2z" opacity={direction === 'asc' ? 1 : 0.3} />
      <path d="M6 14L2 9h8z" opacity={direction === 'desc' ? 1 : 0.3} />
    </svg>
  );
}

/**
 * A table with sorting, row selection, paging and loading and empty states.
 * Sorting is Persian-aware. Sortable headers are buttons, and `aria-sort` tells screen readers the order.
 */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  caption,
  captionHidden = false,
  label,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selectable = false,
  selectedIds: selectedProp,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  getRowLabel = (_row, index) => `انتخاب سطر ${toPersianDigits(index + 1)}`,
  pageSize,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  loading = false,
  emptyText = 'داده‌ای برای نمایش وجود ندارد.',
  className,
}: DataTableProps<T>) {
  const [innerSort, setInnerSort] = useState<SortState | null>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : innerSort;
  const [innerSelected, setInnerSelected] = useState<readonly string[]>(defaultSelectedIds);
  const selected = selectedProp ?? innerSelected;
  const [innerPage, setInnerPage] = useState(defaultPage);

  const sortedRows = useMemo(() => {
    if (sort === null) return [...data];
    return sortRows(
      data,
      columns.find((column) => column.id === sort.columnId),
      sort.direction,
    );
  }, [data, columns, sort]);

  const pageCount = pageSize === undefined ? 1 : Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const requestedPage = pageProp ?? innerPage;
  const page = Math.min(Math.max(1, requestedPage), pageCount);
  const start = pageSize === undefined ? 0 : (page - 1) * pageSize;
  const visibleRows = pageSize === undefined ? sortedRows : sortedRows.slice(start, start + pageSize);

  const changeSort = (next: SortState | null): void => {
    if (sortProp === undefined) setInnerSort(next);
    onSortChange?.(next);
  };
  const toggleSort = (columnId: string): void => {
    if (sort?.columnId !== columnId) changeSort({ columnId, direction: 'asc' });
    else if (sort.direction === 'asc') changeSort({ columnId, direction: 'desc' });
    else changeSort(null);
  };

  const changeSelected = (ids: string[]): void => {
    if (selectedProp === undefined) setInnerSelected(ids);
    onSelectedIdsChange?.(ids);
  };
  const visibleIds = visibleRows.map(getRowId);
  const selectedVisible = visibleIds.filter((id) => selected.includes(id));
  const allSelected = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
  const someSelected = selectedVisible.length > 0 && !allSelected;

  const toggleAll = (): void => {
    if (allSelected) changeSelected(selected.filter((id) => !visibleIds.includes(id)));
    else changeSelected([...selected, ...visibleIds.filter((id) => !selected.includes(id))]);
  };
  const toggleRow = (id: string): void => {
    changeSelected(selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]);
  };

  const columnCount = columns.length + (selectable ? 1 : 0);
  const skeletonRows = Math.min(pageSize ?? 5, 8);

  const showRange = pageSize !== undefined && sortedRows.length > 0;
  const rangeText = showRange
    ? `${toPersianDigits(start + 1)} تا ${toPersianDigits(start + visibleRows.length)} از ${toPersianDigits(sortedRows.length)}`
    : '';

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <Table aria-busy={loading || undefined} {...(label === undefined ? {} : { label })}>
        {caption !== undefined && <TableCaption className={captionHidden ? 'sr-only' : undefined}>{caption}</TableCaption>}
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {selectable && (
              <TableHead className="w-12">
                <Checkbox
                  aria-label="انتخاب همه سطرها"
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={visibleIds.length === 0}
                  onChange={toggleAll}
                />
              </TableHead>
            )}
            {columns.map((column) => {
              const isSorted = sort?.columnId === column.id;
              const direction = isSorted ? sort.direction : null;
              const align = column.align ?? (column.numeric === true ? 'end' : 'start');
              return (
                <TableHead
                  key={column.id}
                  className={alignClass[align]}
                  {...(column.sortable === true
                    ? { 'aria-sort': direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none' }
                    : {})}
                >
                  {column.sortable === true ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-sm border-0 bg-transparent p-0 text-sm font-semibold [font-family:inherit]',
                        'text-muted-foreground hover:text-foreground',
                        isSorted && 'text-foreground',
                        TRANSITION,
                        FOCUS_RING,
                      )}
                    >
                      {column.header}
                      <SortIcon direction={direction} />
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: skeletonRows }, (_, row) => (
              <TableRow key={row} className="hover:bg-transparent">
                {Array.from({ length: columnCount }, (_, cell) => (
                  <TableCell key={cell}>
                    <Skeleton className="h-4 w-full max-w-40" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : visibleRows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columnCount} className="py-10 text-center text-muted-foreground">
                {emptyText}
              </TableCell>
            </TableRow>
          ) : (
            visibleRows.map((row, index) => {
              const id = getRowId(row);
              const isSelected = selected.includes(id);
              return (
                <TableRow key={id} data-state={isSelected ? 'selected' : undefined}>
                  {selectable && (
                    <TableCell className="w-12">
                      <Checkbox aria-label={getRowLabel(row, start + index)} checked={isSelected} onChange={() => toggleRow(id)} />
                    </TableCell>
                  )}
                  {columns.map((column) => {
                    const align = column.align ?? (column.numeric === true ? 'end' : 'start');
                    return (
                      <TableCell
                        key={column.id}
                        className={cn(alignClass[align], column.numeric === true && 'tabular-nums', column.className)}
                      >
                        {column.cell !== undefined ? column.cell(row) : formatCell(column.accessor?.(row))}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {pageSize !== undefined && !loading && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-sm text-muted-foreground" aria-live="polite">
            {rangeText}
          </p>
          {pageCount > 1 && (
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={(next) => {
                if (pageProp === undefined) setInnerPage(next);
                onPageChange?.(next);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
