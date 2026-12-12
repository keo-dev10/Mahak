import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Badge } from './badge';
import { Skeleton } from './skeleton';

describe('Badge', () => {
  it('renders its text', () => {
    render(<Badge>پرداخت‌شده</Badge>);
    expect(screen.getByText('پرداخت‌شده')).toBeInTheDocument();
  });

  it.each([
    ['neutral', 'bg-muted'],
    ['brand', 'bg-accent'],
    ['success', 'bg-success-subtle'],
    ['warning', 'bg-warning-subtle'],
    ['danger', 'bg-danger-subtle'],
    ['info', 'bg-info-subtle'],
  ] as const)('applies the %s tone', (tone, className) => {
    render(<Badge tone={tone}>متن</Badge>);
    expect(screen.getByText('متن')).toHaveClass(className);
  });

  it('draws a decorative dot that screen readers skip', () => {
    const { container } = render(<Badge dot>لغو شد</Badge>);
    const dot = container.querySelector('[aria-hidden="true"]');
    expect(dot).toBeInTheDocument();
    expect(screen.getByText('لغو شد')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Badge>پیش‌نویس</Badge>
        <Badge tone="danger" dot>
          لغو شد
        </Badge>
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});

describe('Skeleton', () => {
  it('is hidden from assistive technology', () => {
    const { container } = render(<Skeleton className="h-4 w-40" />);
    const skeleton = container.firstElementChild;
    expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    expect(skeleton).toHaveClass('h-4', 'w-40', 'animate-pulse', 'motion-reduce:animate-none');
  });

  it('has no accessibility violations inside a busy region', async () => {
    const { container } = render(
      <div aria-busy="true">
        <Skeleton className="h-4" />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
