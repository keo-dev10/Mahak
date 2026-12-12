import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { compareCellValues, DataTable, sortRows, type DataTableColumn } from './data-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table';

interface Row {
  id: string;
  name: string;
  amount: number;
  date: Date | null;
}

const rows: Row[] = [
  { id: '1', name: 'يوسف احمدی', amount: 1250000, date: new Date(2026, 10, 22) }, // Arabic ي
  { id: '2', name: 'یاسمن کریمی', amount: 90000, date: null },
  { id: '3', name: 'سارا رضایی', amount: 450000, date: new Date(2026, 10, 25) },
  { id: '4', name: 'علی نوری', amount: 9500, date: new Date(2026, 9, 1) },
  { id: '5', name: 'مریم صادقی', amount: 2000000, date: new Date(2026, 10, 1) },
];

const columns: Array<DataTableColumn<Row>> = [
  { id: 'name', header: 'نام', accessor: (row) => row.name, sortable: true },
  { id: 'amount', header: 'مبلغ', accessor: (row) => row.amount, sortable: true, numeric: true },
  { id: 'date', header: 'تاریخ', accessor: (row) => row.date, sortable: true },
];

const column = (index: number): string[] =>
  within(screen.getAllByRole('rowgroup')[1] as HTMLElement)
    .getAllByRole('row')
    .map((row) => within(row).getAllByRole('cell')[index]?.textContent ?? '');

describe('compareCellValues and sortRows', () => {
  it('compares numbers, dates and booleans by value', () => {
    expect(compareCellValues(2, 10)).toBeLessThan(0);
    expect(compareCellValues(new Date(2026, 0, 1), new Date(2025, 0, 1))).toBeGreaterThan(0);
    expect(compareCellValues(false, true)).toBeLessThan(0);
  });

  it('puts empty values last', () => {
    expect(compareCellValues(null, 'الف')).toBeGreaterThan(0);
    expect(compareCellValues('الف', undefined)).toBeLessThan(0);
    expect(compareCellValues(null, undefined)).toBe(0);
  });

  it('treats Arabic and Persian letters as equal and orders digits inside text numerically', () => {
    expect(compareCellValues('كرمان', 'کرمان')).toBe(0);
    expect(compareCellValues('سطر ۲', 'سطر ۱۰')).toBeLessThan(0);
    expect(compareCellValues('آب', 'بابل')).toBeLessThan(0);
  });

  it('keeps empty values last in both directions and equal rows in their original order', () => {
    const data = [{ v: 2 }, { v: null }, { v: 1 }, { v: 2 }, { v: null }];
    const col: DataTableColumn<{ v: number | null }> = { id: 'v', header: 'v', accessor: (r) => r.v };
    expect(sortRows(data, col, 'asc').map((r) => r.v)).toEqual([1, 2, 2, null, null]);
    expect(sortRows(data, col, 'desc').map((r) => r.v)).toEqual([2, 2, 1, null, null]);
    expect(sortRows(data, undefined, 'asc')).toEqual(data);
  });

  it('does not change the input array', () => {
    const copy = [...rows];
    sortRows(rows, columns[1], 'asc');
    expect(rows).toEqual(copy);
  });
});

describe('Table primitives', () => {
  it('renders a semantic table inside a focusable, named scroll region', () => {
    render(
      <Table label="سفارش‌ها">
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>سارا</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole('region', { name: 'سفارش‌ها' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('columnheader', { name: 'نام' })).toHaveAttribute('scope', 'col');
    expect(screen.getByRole('cell', { name: 'سارا' })).toBeInTheDocument();
  });
});

describe('DataTable', () => {
  it('renders headers, rows and Persian-formatted numbers and dates', () => {
    render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} caption="سفارش‌ها" />);
    expect(screen.getByRole('table', { name: 'سفارش‌ها' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
    expect(column(1)[0]).toBe('۱٬۲۵۰٬۰۰۰');
    expect(column(2)[0]).toBe('۱۴۰۵/۰۹/۰۱');
    expect(column(2)[1]).toBe('—'); // empty value
  });

  it('aligns numeric columns to the end with tabular digits', () => {
    render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} />);
    const cell = within(screen.getAllByRole('row')[1] as HTMLElement).getAllByRole('cell')[1];
    expect(cell).toHaveClass('text-end', 'tabular-nums');
  });

  it('renders custom cells', () => {
    const custom: Array<DataTableColumn<Row>> = [{ id: 'name', header: 'نام', cell: (row) => <b>{row.name}!</b> }];
    render(<DataTable columns={custom} data={rows.slice(0, 1)} getRowId={(row) => row.id} />);
    expect(screen.getByText('يوسف احمدی!')).toBeInTheDocument();
  });

  it('cycles ascending → descending → unsorted and reports aria-sort', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} onSortChange={onSortChange} />);
    const header = screen.getByRole('columnheader', { name: 'مبلغ' });
    expect(header).toHaveAttribute('aria-sort', 'none');
    await user.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    expect(column(1)).toEqual(['۹٬۵۰۰', '۹۰٬۰۰۰', '۴۵۰٬۰۰۰', '۱٬۲۵۰٬۰۰۰', '۲٬۰۰۰٬۰۰۰']);
    await user.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'descending');
    expect(column(1)[0]).toBe('۲٬۰۰۰٬۰۰۰');
    await user.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'none');
    expect(column(1)[0]).toBe('۱٬۲۵۰٬۰۰۰'); // original order
    expect(onSortChange.mock.calls).toEqual([
      [{ columnId: 'amount', direction: 'asc' }],
      [{ columnId: 'amount', direction: 'desc' }],
      [null],
    ]);
  });

  it('sorts Persian names with Arabic and Persian letters together', async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} />);
    await user.click(within(screen.getByRole('columnheader', { name: 'نام' })).getByRole('button'));
    expect(column(0)).toEqual(['سارا رضایی', 'علی نوری', 'مریم صادقی', 'یاسمن کریمی', 'يوسف احمدی']);
  });

  it('keeps empty dates last when sorting either way', async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} />);
    const button = within(screen.getByRole('columnheader', { name: 'تاریخ' })).getByRole('button');
    await user.click(button);
    expect(column(2).at(-1)).toBe('—');
    await user.click(button);
    expect(column(2).at(-1)).toBe('—');
  });

  it('shows only sortable headers as buttons', () => {
    render(
      <DataTable
        columns={[{ id: 'name', header: 'نام', accessor: (row: Row) => row.name }]}
        data={rows}
        getRowId={(row) => row.id}
      />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'نام' })).not.toHaveAttribute('aria-sort');
  });

  it('supports a controlled sort', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [sort, setSort] = useState<{ columnId: string; direction: 'asc' | 'desc' } | null>({ columnId: 'amount', direction: 'desc' });
      return <DataTable columns={columns} data={rows} getRowId={(row) => row.id} sort={sort} onSortChange={setSort} />;
    }
    render(<Controlled />);
    expect(column(1)[0]).toBe('۲٬۰۰۰٬۰۰۰');
    await user.click(within(screen.getByRole('columnheader', { name: 'نام' })).getByRole('button'));
    expect(screen.getByRole('columnheader', { name: 'نام' })).toHaveAttribute('aria-sort', 'ascending');
  });

  describe('selection', () => {
    it('adds checkboxes with names and selects rows', async () => {
      const user = userEvent.setup();
      const onSelectedIdsChange = vi.fn();
      render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} selectable onSelectedIdsChange={onSelectedIdsChange} />);
      await user.click(screen.getByRole('checkbox', { name: 'انتخاب سطر ۲' }));
      expect(onSelectedIdsChange).toHaveBeenLastCalledWith(['2']);
      expect(screen.getByRole('checkbox', { name: 'انتخاب سطر ۲' })).toBeChecked();
      expect(screen.getAllByRole('row')[2]).toHaveAttribute('data-state', 'selected');
      await user.click(screen.getByRole('checkbox', { name: 'انتخاب سطر ۲' }));
      expect(onSelectedIdsChange).toHaveBeenLastCalledWith([]);
    });

    it('«select all» is indeterminate for a partial selection and toggles every row', async () => {
      const user = userEvent.setup();
      render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} selectable />);
      const all = screen.getByRole('checkbox', { name: 'انتخاب همه سطرها' });
      await user.click(screen.getByRole('checkbox', { name: 'انتخاب سطر ۱' }));
      expect(all).toBePartiallyChecked();
      await user.click(all);
      expect(all).toBeChecked();
      expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(6);
      await user.click(all);
      expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(0);
    });

    it('uses custom row labels and a controlled selection', () => {
      render(
        <DataTable
          columns={columns}
          data={rows}
          getRowId={(row) => row.id}
          selectable
          selectedIds={['3']}
          getRowLabel={(row) => `انتخاب ${row.name}`}
        />,
      );
      expect(screen.getByRole('checkbox', { name: 'انتخاب سارا رضایی' })).toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'انتخاب علی نوری' })).not.toBeChecked();
    });

    it('keeps selected ids that are on other pages', async () => {
      const user = userEvent.setup();
      const onSelectedIdsChange = vi.fn();
      render(
        <DataTable
          columns={columns}
          data={rows}
          getRowId={(row) => row.id}
          selectable
          pageSize={2}
          defaultSelectedIds={['5']}
          onSelectedIdsChange={onSelectedIdsChange}
        />,
      );
      await user.click(screen.getByRole('checkbox', { name: 'انتخاب همه سطرها' }));
      expect(onSelectedIdsChange).toHaveBeenLastCalledWith(['5', '1', '2']);
    });
  });

  describe('paging', () => {
    it('shows one page with a Persian range and pagination', async () => {
      const user = userEvent.setup();
      render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} pageSize={2} />);
      expect(column(0)).toHaveLength(2);
      expect(screen.getByText('۱ تا ۲ از ۵')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'صفحه ۳' }));
      expect(column(0)).toEqual(['مریم صادقی']);
      expect(screen.getByText('۵ تا ۵ از ۵')).toBeInTheDocument();
    });

    it('sorts all rows before paging', async () => {
      const user = userEvent.setup();
      render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} pageSize={2} />);
      await user.click(within(screen.getByRole('columnheader', { name: 'مبلغ' })).getByRole('button'));
      expect(column(1)).toEqual(['۹٬۵۰۰', '۹۰٬۰۰۰']);
    });

    it('clamps a page that is out of range and hides pagination for a single page', () => {
      const { rerender } = render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} pageSize={2} page={99} />);
      expect(column(0)).toEqual(['مریم صادقی']);
      rerender(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} pageSize={10} />);
      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });
  });

  it('shows an empty state', () => {
    render(<DataTable columns={columns} data={[]} getRowId={(row: Row) => row.id} emptyText="سفارشی نیست" />);
    expect(screen.getByRole('cell', { name: 'سفارشی نیست' })).toHaveAttribute('colspan', '3');
  });

  it('shows skeleton rows and marks the table busy while loading', () => {
    render(<DataTable columns={columns} data={rows} getRowId={(row) => row.id} loading pageSize={3} />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('row')).toHaveLength(4); // header + 3 skeleton rows
    expect(screen.queryByText('سارا رضایی')).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <DataTable columns={columns} data={rows} getRowId={(row) => row.id} caption="سفارش‌ها" selectable pageSize={3} />,
    );
    await expectNoA11yViolations(container);
  });
});
