import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { getPaginationRange, Pagination } from './pagination';

describe('getPaginationRange', () => {
  it.each([
    [1, 5, [1, 2, 3, 4, 5]],
    [1, 10, [1, 2, 3, 4, 5, 'ellipsis-end', 10]],
    [5, 10, [1, 'ellipsis-start', 4, 5, 6, 'ellipsis-end', 10]],
    [10, 10, [1, 'ellipsis-start', 6, 7, 8, 9, 10]],
    [3, 10, [1, 2, 3, 4, 5, 'ellipsis-end', 10]],
    [8, 10, [1, 'ellipsis-start', 6, 7, 8, 9, 10]],
  ])('page %i of %i', (page, count, expected) => {
    expect(getPaginationRange(page, count)).toEqual(expected);
  });

  it('keeps a constant length while paging through many pages', () => {
    const lengths = new Set(Array.from({ length: 20 }, (_, i) => getPaginationRange(i + 1, 20).length));
    expect(lengths).toEqual(new Set([7]));
  });

  it('honours siblingCount and clamps bad input', () => {
    expect(getPaginationRange(10, 20, 2)).toEqual([1, 'ellipsis-start', 8, 9, 10, 11, 12, 'ellipsis-end', 20]);
    expect(getPaginationRange(99, 3)).toEqual([1, 2, 3]);
    expect(getPaginationRange(1, 0)).toEqual([]);
  });
});

describe('Pagination', () => {
  it('is a labelled nav with Persian digits and aria-current on the active page', () => {
    render(<Pagination page={2} pageCount={5} onPageChange={() => undefined} />);
    expect(screen.getByRole('navigation', { name: 'صفحه‌بندی' })).toBeInTheDocument();
    const active = screen.getByRole('button', { name: 'صفحه ۲' });
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(active).toHaveTextContent('۲');
    expect(screen.getByRole('button', { name: 'صفحه ۳' })).not.toHaveAttribute('aria-current');
  });

  it('reports the clicked page, previous and next', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />);
    await user.click(screen.getByRole('button', { name: 'صفحه ۵' }));
    await user.click(screen.getByRole('button', { name: 'صفحه قبل' }));
    await user.click(screen.getByRole('button', { name: 'صفحه بعد' }));
    expect(onPageChange.mock.calls).toEqual([[5], [2], [4]]);
  });

  it('disables previous on the first page and next on the last', () => {
    const { rerender } = render(<Pagination page={1} pageCount={3} onPageChange={() => undefined} />);
    expect(screen.getByRole('button', { name: 'صفحه قبل' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'صفحه بعد' })).toBeEnabled();
    rerender(<Pagination page={3} pageCount={3} onPageChange={() => undefined} />);
    expect(screen.getByRole('button', { name: 'صفحه بعد' })).toBeDisabled();
  });

  it('mirrors the arrows in RTL', () => {
    const { container } = render(<Pagination page={2} pageCount={3} onPageChange={() => undefined} />);
    for (const svg of container.querySelectorAll('svg')) expect(svg).toHaveClass('rtl:-scale-x-100');
  });

  it('hides ellipses from assistive technology', () => {
    render(<Pagination page={1} pageCount={20} onPageChange={() => undefined} />);
    expect(screen.getByText('…')).toHaveAttribute('aria-hidden', 'true');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Pagination page={5} pageCount={20} onPageChange={() => undefined} />);
    await expectNoA11yViolations(container);
  });
});
