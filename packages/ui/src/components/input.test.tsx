import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Input } from './input';
import { Label } from './label';

describe('Input', () => {
  it('renders a text input and accepts Persian text', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="نام" />);
    const input = screen.getByRole('textbox', { name: 'نام' });
    expect(input).toHaveAttribute('type', 'text');
    await user.type(input, 'سارا احمدی');
    expect(input).toHaveValue('سارا احمدی');
  });

  it('calls onChange while typing', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input aria-label="نام" onChange={onChange} />);
    await user.type(screen.getByRole('textbox'), 'ab');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('marks the field invalid', () => {
    render(<Input aria-label="ایمیل" invalid />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('is not invalid by default', () => {
    render(<Input aria-label="ایمیل" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('keeps a consumer-provided aria-invalid when `invalid` is not set', () => {
    render(<Input aria-label="ایمیل" aria-invalid="grammar" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'grammar');
  });

  it('applies size classes', () => {
    render(<Input aria-label="نام" size="lg" />);
    expect(screen.getByRole('textbox')).toHaveClass('h-12');
  });

  it('cannot be edited when disabled', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="نام" disabled />);
    const input = screen.getByRole('textbox');
    await user.type(input, 'x');
    expect(input).toBeDisabled();
    expect(input).toHaveValue('');
  });

  it('reserves room for start and end decorations with logical padding', () => {
    render(
      <Input
        aria-label="جستجو"
        startElement={<span data-testid="start" />}
        endElement={<span data-testid="end" />}
      />,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('ps-10', 'pe-10');
    expect(screen.getByTestId('start')).toBeInTheDocument();
    expect(screen.getByTestId('end')).toBeInTheDocument();
  });

  it('gives the decoration wrapper the same direction as the input', () => {
    const { container } = render(<Input aria-label="ایمیل" dir="ltr" startElement={<span />} />);
    expect(container.firstElementChild).toHaveAttribute('dir', 'ltr');
  });

  it('renders no wrapper without decorations', () => {
    const { container } = render(<Input aria-label="نام" />);
    expect(container.firstElementChild?.tagName).toBe('INPUT');
  });

  it('forwards its ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label="نام" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Label htmlFor="name" required>
          نام
        </Label>
        <Input id="name" required />
        <Label htmlFor="q">جستجو</Label>
        <Input id="q" startElement={<span aria-hidden="true">🔍</span>} />
        <Label htmlFor="mail">ایمیل</Label>
        <Input id="mail" invalid aria-describedby="mail-error" />
        <p id="mail-error">نشانی نامعتبر است.</p>
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});

describe('Label', () => {
  it('labels a control through htmlFor', () => {
    render(
      <>
        <Label htmlFor="n">نام</Label>
        <Input id="n" />
      </>,
    );
    expect(screen.getByLabelText('نام')).toBeInTheDocument();
  });

  it('adds a visual asterisk and a screen-reader hint when required', () => {
    render(<Label required>نام</Label>);
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('(الزامی)')).toHaveClass('sr-only');
  });

  it('shows no required mark by default', () => {
    render(<Label>نام</Label>);
    expect(screen.queryByText('*')).not.toBeInTheDocument();
  });
});
