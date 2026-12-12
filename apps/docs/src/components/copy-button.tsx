'use client';

import { Button } from '@keo/ui';
import { useEffect, useRef, useState } from 'react';

/** Copies `text` and confirms it for screen readers (live region) and sighted users (label change). */
export function CopyButton({ text, label = 'کپی کد' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
  };

  return (
    <>
      <Button variant="ghost" size="sm" onClick={copy}>
        {state === 'copied' ? 'کپی شد' : state === 'failed' ? 'کپی نشد' : label}
      </Button>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'کد کپی شد' : state === 'failed' ? 'کپی انجام نشد' : ''}
      </span>
    </>
  );
}
