import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Tooltip } from './tooltip';

describe('Tooltip', () => {
  it('shows its content on hover', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="ذخیره در پیش‌نویس" delayDuration={0}>
        <button type="button">ذخیره</button>
      </Tooltip>,
    );
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await user.hover(screen.getByRole('button'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('ذخیره در پیش‌نویس');
  });

  it('opens on keyboard focus and closes with Escape', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="راهنما" delayDuration={0}>
        <button type="button">دکمه</button>
      </Tooltip>,
    );
    await user.tab();
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('describes the trigger for assistive technology', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="راهنما" delayDuration={0}>
        <button type="button">دکمه</button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button'));
    await screen.findByRole('tooltip');
    expect(screen.getByRole('button')).toHaveAccessibleDescription('راهنما');
  });

  it('renders only the child when there is no content', () => {
    render(
      <Tooltip content="">
        <button type="button">دکمه</button>
      </Tooltip>,
    );
    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('can be controlled', async () => {
    const onOpenChange = vi.fn();
    render(
      <Tooltip content="راهنما" open onOpenChange={onOpenChange}>
        <button type="button">دکمه</button>
      </Tooltip>,
    );
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Tooltip content="راهنما" delayDuration={0}>
        <button type="button">دکمه</button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button'));
    await screen.findByRole('tooltip');
    await expectNoA11yViolations(container);
  });
});
