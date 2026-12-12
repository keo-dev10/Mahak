import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Button } from './button';

describe('Button', () => {
  it('renders its label as a button that does not submit forms by default', () => {
    render(<Button>ثبت سفارش</Button>);
    const button = screen.getByRole('button', { name: 'ثبت سفارش' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('applies variant and size classes', () => {
    render(
      <Button variant="danger" size="lg" fullWidth>
        حذف
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-danger', 'h-12', 'w-full');
  });

  it('lets className override conflicting utilities', () => {
    render(<Button className="px-8">ادامه</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('px-8');
    expect(button).not.toHaveClass('px-4');
  });

  it('calls onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>کلیک</Button>);
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        غیرفعال
      </Button>,
    );
    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  describe('loading', () => {
    it('marks the button busy, announces the label and ignores clicks', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button loading onClick={onClick}>
          ثبت
        </Button>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(button).toHaveTextContent('در حال بارگذاری');
      await user.click(button);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('stays focusable, unlike a disabled button', async () => {
      const user = userEvent.setup();
      render(<Button loading>ثبت</Button>);
      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
    });

    it('does not submit the form while loading', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Button type="submit" loading>
            ثبت
          </Button>
        </form>,
      );
      await user.click(screen.getByRole('button'));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('accepts a custom loading label', () => {
      render(
        <Button loading loadingLabel="لطفاً صبر کنید">
          ثبت
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveTextContent('لطفاً صبر کنید');
    });
  });

  it('renders start and end icons around the label', () => {
    render(
      <Button startIcon={<i data-testid="start" />} endIcon={<i data-testid="end" />}>
        متن
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.firstElementChild).toBe(screen.getByTestId('start'));
    expect(button.lastElementChild).toBe(screen.getByTestId('end'));
  });

  it('hides the end icon while loading', () => {
    render(
      <Button loading endIcon={<i data-testid="end" />}>
        متن
      </Button>,
    );
    expect(screen.queryByTestId('end')).not.toBeInTheDocument();
  });

  it('with asChild, styles the child element instead of rendering a button', () => {
    render(
      <Button asChild>
        <a href="/orders">سفارش‌ها</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'سفارش‌ها' });
    expect(link).toHaveClass('bg-primary');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('forwards its ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>ref</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Button>اصلی</Button>
        <Button variant="secondary">ثانویه</Button>
        <Button variant="ghost">شبحی</Button>
        <Button variant="link">پیوند</Button>
        <Button loading>در حال ثبت</Button>
        <Button disabled>غیرفعال</Button>
        <Button size="icon" aria-label="بعدی">
          ›
        </Button>
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
