import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { expectNoA11yViolations } from '../test/axe';
import { Avatar, AvatarGroup, getInitials, toneFor } from './avatar';

describe('getInitials', () => {
  it.each([
    ['سارا احمدی', 'س‌ا'],
    ['علی رضایی', 'ع‌ر'],
    ['  علی   رضا   کریمی ', 'ع‌ک'], // first and last word
    ['نیما', 'ن'],
    ['john smith', 'J‌S'],
    ['', ''],
    ['   ', ''],
  ])('%j → %j', (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });
});

describe('toneFor', () => {
  it('is stable for a name and always returns a tone class', () => {
    expect(toneFor('سارا احمدی')).toBe(toneFor('سارا احمدی'));
    expect(toneFor('')).toMatch(/^bg-/);
  });
});

describe('Avatar', () => {
  it('shows initials with an accessible name when there is no image', () => {
    render(<Avatar name="سارا احمدی" />);
    const avatar = screen.getByRole('img', { name: 'سارا احمدی' });
    expect(avatar).toHaveTextContent('س‌ا');
  });

  it('shows the image when src is given', () => {
    render(<Avatar name="سارا احمدی" src="/sara.jpg" />);
    const image = screen.getByRole('img', { name: 'سارا احمدی' });
    expect(image.tagName).toBe('IMG');
    expect(image).toHaveAttribute('src', '/sara.jpg');
  });

  it('prefers alt over name for the image', () => {
    render(<Avatar name="سارا" src="/s.jpg" alt="عکس سارا" />);
    expect(screen.getByRole('img', { name: 'عکس سارا' })).toBeInTheDocument();
  });

  it('falls back to initials when the image fails to load', () => {
    render(<Avatar name="سارا احمدی" src="/broken.jpg" />);
    fireEvent.error(screen.getByRole('img', { name: 'سارا احمدی' }));
    const fallback = screen.getByRole('img', { name: 'سارا احمدی' });
    expect(fallback.tagName).toBe('SPAN');
    expect(fallback).toHaveTextContent('س‌ا');
  });

  it('tries a new src after a previous one failed', () => {
    const { rerender } = render(<Avatar name="سارا" src="/broken.jpg" />);
    fireEvent.error(screen.getByRole('img'));
    rerender(<Avatar name="سارا" src="/good.jpg" />);
    expect(screen.getByRole('img').tagName).toBe('IMG');
  });

  it('applies size classes', () => {
    render(<Avatar name="سارا" size="xl" />);
    expect(screen.getByRole('img')).toHaveClass('size-16');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Avatar name="سارا احمدی" />
        <Avatar name="علی" src="/ali.jpg" />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});

describe('AvatarGroup', () => {
  const names = ['سارا احمدی', 'علی رضایی', 'مریم کریمی', 'نیما صادقی', 'پریسا نوری'];
  const avatars = names.map((name) => <Avatar key={name} name={name} />);

  it('shows up to `max` avatars and a Persian «+N» for the rest', () => {
    render(<AvatarGroup max={3}>{avatars}</AvatarGroup>);
    expect(screen.getAllByRole('img')).toHaveLength(4); // 3 avatars + the counter
    expect(screen.getByRole('img', { name: 'و ۲ نفر دیگر' })).toHaveTextContent('+۲');
  });

  it('shows no counter when everyone fits', () => {
    render(<AvatarGroup max={5}>{avatars}</AvatarGroup>);
    expect(screen.getAllByRole('img')).toHaveLength(5);
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('defaults to four visible avatars', () => {
    render(<AvatarGroup>{avatars}</AvatarGroup>);
    expect(screen.getByRole('img', { name: 'و ۱ نفر دیگر' })).toBeInTheDocument();
  });

  it('overlaps avatars with a logical negative margin', () => {
    const { container } = render(<AvatarGroup>{avatars}</AvatarGroup>);
    expect(container.querySelector('[class*="-ms-2"]')).toBeInTheDocument();
  });

  it('is a labelled group and has no accessibility violations', async () => {
    const { container } = render(<AvatarGroup aria-label="اعضای تیم">{avatars}</AvatarGroup>);
    expect(screen.getByRole('group', { name: 'اعضای تیم' })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
