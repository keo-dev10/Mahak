import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Button } from './button';
import { CommandPalette, useCommandShortcut, type Command } from './command-palette';

const make = (onSelect: (id: string) => void): Command[] => [
  { id: 'new', label: 'سفارش جدید', group: 'ساخت', shortcut: 'N', keywords: 'order new', onSelect: () => onSelect('new') },
  { id: 'invoice', label: 'صدور فاکتور', group: 'ساخت', onSelect: () => onSelect('invoice') },
  { id: 'kerman', label: 'کرمان — گزارش شهر', group: 'گزارش‌ها', onSelect: () => onSelect('kerman') },
  { id: 'off', label: 'غیرفعال', group: 'گزارش‌ها', disabled: true, onSelect: () => onSelect('off') },
  { id: 'theme', label: 'تغییر تم', onSelect: () => onSelect('theme') },
];

const input = (): HTMLElement => screen.getByRole('combobox');
const options = (): string[] => screen.queryAllByRole('option').map((option) => option.textContent ?? '');
const activeOption = (): string => document.getElementById(input().getAttribute('aria-activedescendant') ?? '')?.textContent ?? '';

describe('CommandPalette', () => {
  it('opens as a named dialog with the search input focused', () => {
    render(<CommandPalette open commands={make(() => undefined)} />);
    expect(screen.getByRole('dialog', { name: 'پالت دستورها' })).toBeInTheDocument();
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute('aria-expanded', 'true');
  });

  it('is closed by default and opens from its trigger', async () => {
    const user = userEvent.setup();
    render(<CommandPalette commands={make(() => undefined)} trigger={<Button>پالت</Button>} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'پالت' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('lists commands in labelled groups and shows shortcut hints', () => {
    render(<CommandPalette open commands={make(() => undefined)} />);
    expect(options()).toEqual(['سفارش جدیدN', 'صدور فاکتور', 'کرمان — گزارش شهر', 'غیرفعال', 'تغییر تم']);
    expect(screen.getByRole('group', { name: 'ساخت' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'گزارش‌ها' })).toBeInTheDocument();
    expect(screen.getByText('N').tagName).toBe('KBD');
  });

  it('filters while typing, ignoring Arabic letter variants', async () => {
    const user = userEvent.setup();
    render(<CommandPalette open commands={make(() => undefined)} />);
    await user.type(input(), 'كرمان'); // Arabic kaf
    expect(options()).toEqual(['کرمان — گزارش شهر']);
  });

  it('matches keywords and group names', async () => {
    const user = userEvent.setup();
    render(<CommandPalette open commands={make(() => undefined)} />);
    await user.type(input(), 'order');
    expect(options()).toEqual(['سفارش جدیدN']);
    await user.clear(input());
    await user.type(input(), 'گزارش');
    expect(options()).toContain('کرمان — گزارش شهر');
  });

  it('shows an empty message and no listbox when nothing matches', async () => {
    const user = userEvent.setup();
    render(<CommandPalette open commands={make(() => undefined)} />);
    await user.type(input(), 'zzz');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('نتیجه‌ای یافت نشد', { selector: '[aria-live]' })).toBeInTheDocument();
  });

  it('starts on the first command and moves with arrows, skipping disabled ones and wrapping', async () => {
    const user = userEvent.setup();
    render(<CommandPalette open commands={make(() => undefined)} />);
    expect(activeOption()).toBe('سفارش جدیدN');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(activeOption()).toBe('تغییر تم'); // «غیرفعال» is skipped
    await user.keyboard('{ArrowDown}');
    expect(activeOption()).toBe('سفارش جدیدN');
    await user.keyboard('{ArrowUp}');
    expect(activeOption()).toBe('تغییر تم');
    await user.keyboard('{Home}');
    expect(activeOption()).toBe('سفارش جدیدN');
    await user.keyboard('{End}');
    expect(activeOption()).toBe('تغییر تم');
  });

  it('runs the active command with Enter and closes', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(<CommandPalette open commands={make(onSelect)} onOpenChange={onOpenChange} />);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith('invoice');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('runs a command on click and stays open with closeOnSelect={false}', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(<CommandPalette open closeOnSelect={false} commands={make(onSelect)} onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('option', { name: 'تغییر تم' }));
    expect(onSelect).toHaveBeenCalledWith('theme');
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('never runs a disabled command', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CommandPalette open commands={make(onSelect)} />);
    await user.click(screen.getByRole('option', { name: 'غیرفعال' }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: 'غیرفعال' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('highlights the command under the pointer', async () => {
    const user = userEvent.setup();
    render(<CommandPalette open commands={make(() => undefined)} />);
    await user.hover(screen.getByRole('option', { name: 'کرمان — گزارش شهر' }));
    expect(activeOption()).toBe('کرمان — گزارش شهر');
  });

  it('closes with Escape', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<CommandPalette open commands={make(() => undefined)} onOpenChange={onOpenChange} />);
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('forgets the search text each time it opens', async () => {
    const user = userEvent.setup();
    render(<CommandPalette commands={make(() => undefined)} trigger={<Button>پالت</Button>} />);
    await user.click(screen.getByRole('button', { name: 'پالت' }));
    await user.type(input(), 'تم');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'پالت' }));
    expect(input()).toHaveValue('');
  });

  it('has no accessibility violations', async () => {
    render(<CommandPalette open commands={make(() => undefined)} />);
    await expectNoA11yViolations(screen.getByRole('dialog'));
    expect(within(screen.getByRole('dialog')).getByRole('listbox', { name: 'دستورها' })).toBeInTheDocument();
  });
});

describe('useCommandShortcut', () => {
  function Host({ enabled = true }: { enabled?: boolean }) {
    const [open, setOpen] = useState(false);
    useCommandShortcut(() => setOpen((value) => !value), { enabled });
    return <output>{open ? 'باز' : 'بسته'}</output>;
  }
  const press = (init: KeyboardEventInit): void => {
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
    });
  };

  it('toggles with Ctrl+K and ⌘K', () => {
    render(<Host />);
    press({ key: 'k', code: 'KeyK', ctrlKey: true });
    expect(screen.getByRole('status')).toHaveTextContent('باز');
    press({ key: 'k', code: 'KeyK', metaKey: true });
    expect(screen.getByRole('status')).toHaveTextContent('بسته');
  });

  it('works with the Persian keyboard layout, where the K key types «ل»', () => {
    render(<Host />);
    press({ key: 'ل', code: 'KeyK', ctrlKey: true });
    expect(screen.getByRole('status')).toHaveTextContent('باز');
  });

  it('ignores K alone, other modifiers and other keys', () => {
    render(<Host />);
    press({ key: 'k', code: 'KeyK' });
    press({ key: 'k', code: 'KeyK', ctrlKey: true, shiftKey: true });
    press({ key: 'j', code: 'KeyJ', ctrlKey: true });
    expect(screen.getByRole('status')).toHaveTextContent('بسته');
  });

  it('prevents the browser default and can be disabled', () => {
    const { rerender } = render(<Host />);
    const event = new KeyboardEvent('keydown', { code: 'KeyK', ctrlKey: true, cancelable: true });
    act(() => {
      document.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    rerender(<Host enabled={false} />);
    press({ key: 'k', code: 'KeyK', ctrlKey: true });
    expect(screen.getByRole('status')).toHaveTextContent('باز'); // unchanged
  });
});
