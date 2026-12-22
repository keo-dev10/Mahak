'use client';

import { LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * One provider for the whole site: animation features load lazily (a few KB instead of the full library)
 * and `reducedMotion="user"` turns transform animations off for people who asked the OS for less motion.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}

const EASE = [0.2, 0, 0, 1] as const;

/**
 * Fades and lifts its content in once it scrolls into view. The content is server-rendered (search engines see it);
 * until JavaScript runs it is transparent, which the layout's `<noscript>` rule undoes for visitors without JS.
 * Use it below the fold only, never on the LCP element.
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } };

/** A list whose children appear one after another. Pair with `StaggerItem`. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.ul
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    >
      {children}
    </m.ul>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.li className={className} variants={item}>
      {children}
    </m.li>
  );
}

/** A card that lifts slightly on hover. Pure transform, so it costs no layout. */
export function HoverLift({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} whileHover={{ scale: 1.03 }} transition={{ duration: 0.25, ease: EASE }}>
      {children}
    </m.div>
  );
}
