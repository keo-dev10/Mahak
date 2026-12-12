import { toPersianDigits } from '@keo/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { Children, forwardRef, isValidElement, useState, type HTMLAttributes, type ReactNode } from 'react';

import { cn } from '../cn';

const ZWNJ = '‌';

/**
 * Initials for a Persian or Latin name: the first letter of the first and last word, separated by a
 * ZWNJ so the letters do not join («سارا احمدی» → «س‌ا»). A single word gives one letter.
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  if (first === undefined) return '';
  const letter = (word: string): string => (Array.from(word)[0] ?? '').toUpperCase();
  const last = words[words.length - 1] ?? first;
  return words.length === 1 ? letter(first) : `${letter(first)}${ZWNJ}${letter(last)}`;
}

const TONES = [
  'bg-accent text-accent-foreground',
  'bg-info-subtle text-info-subtle-foreground',
  'bg-warning-subtle text-warning-subtle-foreground',
  'bg-success-subtle text-success-subtle-foreground',
  'bg-muted text-foreground',
] as const;

/** A stable color per name, so the same person always gets the same avatar. */
export function toneFor(name: string): string {
  const sum = Array.from(name).reduce((total, char) => total + (char.codePointAt(0) ?? 0), 0);
  return TONES[sum % TONES.length] ?? TONES[0];
}

export const avatarVariants = cva(
  'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-semibold',
  {
    variants: {
      size: {
        sm: 'size-8 text-xs',
        md: 'size-10 text-sm',
        lg: 'size-12 text-base',
        xl: 'size-16 text-xl',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
    VariantProps<typeof avatarVariants> {
  src?: string;
  /** Alt text for the image. Defaults to `name`. */
  alt?: string;
  /** Used for the initials fallback, the accessible name and the color. */
  name?: string;
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { className, size, src, alt, name = '', ...props },
  ref,
) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>();
  const showImage = src !== undefined && src !== '' && src !== failedSrc;
  const accessibleName = alt ?? name;

  return (
    <span
      ref={ref}
      {...(showImage ? {} : { role: 'img', 'aria-label': accessibleName || undefined })}
      className={cn(avatarVariants({ size }), !showImage && toneFor(name), className)}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt={accessibleName}
          className="size-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
});

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** How many avatars to show before collapsing the rest into «+N». Default 4. */
  max?: number;
  size?: AvatarProps['size'];
  children: ReactNode;
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { className, max = 4, size, children, ...props },
  ref,
) {
  const avatars = Children.toArray(children).filter(isValidElement);
  const visible = avatars.slice(0, Math.max(0, max));
  const hidden = avatars.length - visible.length;
  const overlap = 'ring-2 ring-background [&:not(:first-child)]:-ms-2';

  return (
    <div ref={ref} role="group" className={cn('flex items-center', className)} {...props}>
      {visible.map((avatar, index) => (
        <span key={avatar.key ?? index} className={cn('inline-flex rounded-full', overlap)}>
          {avatar}
        </span>
      ))}
      {hidden > 0 && (
        <span
          role="img"
          aria-label={`و ${toPersianDigits(hidden)} نفر دیگر`}
          className={cn(avatarVariants({ size }), 'bg-muted text-foreground', overlap, '-ms-2')}
        >
          <span aria-hidden="true">+{toPersianDigits(hidden)}</span>
        </span>
      )}
    </div>
  );
});
