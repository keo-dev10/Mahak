import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { MahakProvider } from '../provider';
import { Button } from './button';
import { Combobox } from './combobox';
import { Drawer, DrawerClose } from './drawer';
import { Modal, ModalClose } from './modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

describe('Modal', () => {
  const renderModal = (props: { onOpenChange?: (open: boolean) => void } = {}) =>
    render(
      <Modal
        trigger={<Button>حذف حساب</Button>}
        title="حذف حساب"
        description="این کار قابل بازگشت نیست."
        footer={
          <>
            <Button variant="danger">حذف</Button>
            <ModalClose asChild>
              <Button variant="ghost">انصراف</Button>
            </ModalClose>
          </>
        }
        {...props}
      >
        <p>مطمئن هستید؟</p>
      </Modal>,
    );

  it('opens from its trigger as a named, described dialog', async () => {
    const user = userEvent.setup();
    renderModal();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'حذف حساب' }));
    const dialog = await screen.findByRole('dialog', { name: 'حذف حساب' });
    expect(dialog).toHaveAccessibleDescription('این کار قابل بازگشت نیست.');
    expect(dialog).toHaveAttribute('dir', 'rtl');
  });

  it('closes with Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    renderModal();
    const trigger = screen.getByRole('button', { name: 'حذف حساب' });
    await user.click(trigger);
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('closes from the ✕ button and from a ModalClose action', async () => {
    const user = userEvent.setup();
    renderModal();
    await user.click(screen.getByRole('button', { name: 'حذف حساب' }));
    await user.click(await screen.findByRole('button', { name: 'بستن' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'حذف حساب' }));
    await user.click(await screen.findByRole('button', { name: 'انصراف' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('keeps focus inside while open', async () => {
    const user = userEvent.setup();
    renderModal();
    await user.click(screen.getByRole('button', { name: 'حذف حساب' }));
    const dialog = await screen.findByRole('dialog');
    for (let i = 0; i < 6; i += 1) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it('reports open changes and works controlled', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Modal open title="کنترل‌شده" onOpenChange={onOpenChange} />);
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument(); // parent owns the state
  });

  it('can hide the close button and use a custom label', async () => {
    const { rerender } = render(<Modal open title="x" closeLabel="Close" />);
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    rerender(<Modal open title="x" hideCloseButton />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('does not close when Escape is pressed inside a nested Combobox list', async () => {
    const user = userEvent.setup();
    render(
      <Modal open title="فرم">
        <Combobox aria-label="شهر" options={[{ value: 'a', label: 'الف' }]} />
      </Modal>,
    );
    await user.click(screen.getByRole('combobox'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    render(<Modal open title="عنوان" description="توضیح" footer={<Button>تأیید</Button>}>متن</Modal>);
    await expectNoA11yViolations(await screen.findByRole('dialog'));
  });
});

describe('Drawer', () => {
  it.each([
    ['start', 'start-0'],
    ['end', 'end-0'],
    ['bottom', 'bottom-0'],
  ] as const)('anchors the %s side with logical classes', async (side, className) => {
    render(<Drawer open side={side} title="منو" />);
    expect(await screen.findByRole('dialog', { name: 'منو' })).toHaveClass(className);
  });

  it('slides from opposite offsets in RTL and LTR', async () => {
    render(<Drawer open side="start" title="منو" />);
    expect(await screen.findByRole('dialog')).toHaveClass(
      '[--mahak-drawer-from:-100%_0]',
      'rtl:[--mahak-drawer-from:100%_0]',
    );
  });

  it('opens from a trigger and closes with DrawerClose', async () => {
    const user = userEvent.setup();
    render(
      <Drawer trigger={<Button>فیلترها</Button>} title="فیلترها" footer={<DrawerClose asChild><Button>اعمال</Button></DrawerClose>}>
        محتوا
      </Drawer>,
    );
    await user.click(screen.getByRole('button', { name: 'فیلترها' }));
    await user.click(await screen.findByRole('button', { name: 'اعمال' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('has no accessibility violations', async () => {
    render(<Drawer open title="منو" description="ناوبری">لینک‌ها</Drawer>);
    await expectNoA11yViolations(await screen.findByRole('dialog'));
  });
});

describe('Tabs', () => {
  const ui = (dir?: 'ltr' | 'rtl') => (
    <Tabs defaultValue="a" {...(dir === undefined ? {} : { dir })}>
      <TabsList aria-label="بخش‌ها">
        <TabsTrigger value="a">اطلاعات</TabsTrigger>
        <TabsTrigger value="b">پرداخت</TabsTrigger>
        <TabsTrigger value="c">تاریخچه</TabsTrigger>
      </TabsList>
      <TabsContent value="a">محتوای اطلاعات</TabsContent>
      <TabsContent value="b">محتوای پرداخت</TabsContent>
      <TabsContent value="c">محتوای تاریخچه</TabsContent>
    </Tabs>
  );

  it('shows the selected panel and switches on click', async () => {
    const user = userEvent.setup();
    render(ui());
    expect(screen.getByRole('tab', { name: 'اطلاعات' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('محتوای اطلاعات');
    await user.click(screen.getByRole('tab', { name: 'پرداخت' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('محتوای پرداخت');
  });

  it('uses RTL arrow keys by default: ArrowLeft goes to the next tab', async () => {
    const user = userEvent.setup();
    render(ui());
    screen.getByRole('tab', { name: 'اطلاعات' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'پرداخت' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'اطلاعات' })).toHaveFocus();
  });

  it('follows LTR through dir or MahakProvider', async () => {
    const user = userEvent.setup();
    const { unmount } = render(ui('ltr'));
    screen.getByRole('tab', { name: 'اطلاعات' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'پرداخت' })).toHaveFocus();
    unmount();

    render(<MahakProvider dir="ltr">{ui()}</MahakProvider>);
    screen.getByRole('tab', { name: 'اطلاعات' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'پرداخت' })).toHaveFocus();
  });

  it('works controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('a');
      return (
        <Tabs value={value} onValueChange={setValue}>
          <TabsList aria-label="بخش‌ها">
            <TabsTrigger value="a">الف</TabsTrigger>
            <TabsTrigger value="b">ب</TabsTrigger>
          </TabsList>
          <TabsContent value="a">یک</TabsContent>
          <TabsContent value="b">دو</TabsContent>
        </Tabs>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('tab', { name: 'ب' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('دو');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(ui());
    await expectNoA11yViolations(container);
  });
});
