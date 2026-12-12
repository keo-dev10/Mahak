'use client';

import { Button } from '@keo/ui';
import { useEffect, useState } from 'react';

export type ThemeChoice = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'mahak-docs-theme';

/**
 * Runs before first paint (inlined in <head>) so a dark-mode visitor never sees a white flash.
 * It always sets an explicit `data-theme`, so CSS only has to look at that attribute.
 */
export const THEME_SCRIPT = `(function(){try{var c=localStorage.getItem('${STORAGE_KEY}');var d=c==='dark'||((c===null||c==='system')&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}})()`;

function readChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

function apply(choice: ThemeChoice): void {
  const dark = choice === 'dark' || (choice === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

const NEXT: Record<ThemeChoice, ThemeChoice> = { system: 'light', light: 'dark', dark: 'system' };
const LABEL: Record<ThemeChoice, string> = { system: 'خودکار', light: 'روشن', dark: 'تیره' };

/** Cycles system → light → dark. Follows the OS while on «خودکار». */
export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>('system');

  useEffect(() => {
    setChoice(readChoice());
  }, []);

  useEffect(() => {
    if (choice !== 'system') return;
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => apply('system');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [choice]);

  const change = () => {
    const next = NEXT[choice];
    setChoice(next);
    try {
      if (next === 'system') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage can be blocked; the theme still applies for this visit */
    }
    apply(next);
  };

  return (
    <Button variant="ghost" size="sm" onClick={change} aria-label={`تم: ${LABEL[choice]}. برای تغییر کلیک کنید`}>
      <span className="hidden sm:inline">تم: </span>
      {LABEL[choice]}
    </Button>
  );
}
