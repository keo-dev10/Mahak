import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { ToastProvider, useToast, type ToastOptions } from './toast';

let api: ReturnType<typeof useToast>;
function Capture() {
  api = useToast();
  return null;
}
function setup(max?: number) {
  return render(
    <ToastProvider {...(max === undefined ? {} : { max })}>
      <Capture />
    </ToastProvider>,
  );
}
function show(options: ToastOptions): string {
  let id = '';
  act(() => {
    id = api.toast(options);
  });
  return id;
}

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders into a labelled region with a polite status', () => {
    setup();
    show({ title: 'ذخیره شد', description: 'تغییرات اعمال شد' });
    expect(screen.getByRole('region', { name: 'اعلان‌ها' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('ذخیره شد');
    expect(screen.getByRole('status')).toHaveTextContent('تغییرات اعمال شد');
  });

  it('announces danger toasts assertively', () => {
    setup();
    show({ title: 'خطا در پرداخت', tone: 'danger' });
    expect(screen.getByRole('alert')).toHaveTextContent('خطا در پرداخت');
  });

  it('closes itself after the duration', () => {
    setup();
    show({ title: 'سلام', duration: 3000 });
    act(() => vi.advanceTimersByTime(2999));
    expect(screen.getByText('سلام')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2));
    expect(screen.queryByText('سلام')).not.toBeInTheDocument();
  });

  it('stays open with duration 0', () => {
    setup();
    show({ title: 'ماندگار', duration: 0 });
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText('ماندگار')).toBeInTheDocument();
  });

  it('pauses while hovered and resumes with the remaining time', () => {
    setup();
    show({ title: 'مکث', duration: 4000 });
    const item = screen.getByRole('status');
    act(() => vi.advanceTimersByTime(3000));
    fireEvent.mouseEnter(item);
    // Far longer than the duration: it must still be open.
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText('مکث')).toBeInTheDocument();
    fireEvent.mouseLeave(item);
    act(() => vi.advanceTimersByTime(999));
    expect(screen.getByText('مکث')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2));
    expect(screen.queryByText('مکث')).not.toBeInTheDocument();
  });

  it('dismisses with the ✕ button, by id, and all at once', async () => {
    vi.useRealTimers();
    const user = userEvent.setup();
    setup();
    show({ title: 'یک', duration: 0 });
    const id = show({ title: 'دو', duration: 0 });
    show({ title: 'سه', duration: 0 });
    await user.click(screen.getAllByRole('button', { name: 'بستن اعلان' })[0] as HTMLElement);
    expect(screen.queryByText('یک')).not.toBeInTheDocument();
    act(() => api.dismiss(id));
    expect(screen.queryByText('دو')).not.toBeInTheDocument();
    act(() => api.dismiss());
    expect(screen.queryByText('سه')).not.toBeInTheDocument();
  });

  it('runs the action and closes', async () => {
    vi.useRealTimers();
    const user = userEvent.setup();
    const onClick = vi.fn();
    setup();
    show({ title: 'حذف شد', duration: 0, action: { label: 'بازگردانی', onClick } });
    await user.click(screen.getByRole('button', { name: 'بازگردانی' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('حذف شد')).not.toBeInTheDocument();
  });

  it('keeps at most `max` toasts, dropping the oldest', () => {
    setup(2);
    show({ title: 'الف', duration: 0 });
    show({ title: 'ب', duration: 0 });
    show({ title: 'پ', duration: 0 });
    expect(screen.queryByText('الف')).not.toBeInTheDocument();
    expect(screen.getByText('ب')).toBeInTheDocument();
    expect(screen.getByText('پ')).toBeInTheDocument();
  });

  it('throws outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Capture />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it('has no accessibility violations', async () => {
    vi.useRealTimers();
    const { container } = setup();
    show({ title: 'ذخیره شد', description: 'ok', duration: 0, action: { label: 'بازگردانی', onClick: () => undefined } });
    show({ title: 'خطا', tone: 'danger', duration: 0 });
    await expectNoA11yViolations(container);
  });
});
