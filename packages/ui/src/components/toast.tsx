import { cva } from 'class-variance-authority';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** Milliseconds before it closes itself. Default 5000. Use `0` to keep it until dismissed. */
  duration?: number;
  /** One optional action, such as «بازگردانی». The toast closes after it runs. */
  action?: { label: string; onClick: () => void };
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  /** Closes one toast, or all of them when no id is given. */
  dismiss: (id?: string) => void;
}

interface ToastEntry extends ToastOptions {
  id: string;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Returns `{ toast, dismiss }`. Must be used inside `ToastProvider`. */
export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside a ToastProvider');
  return context;
}

const DEFAULT_DURATION = 5000;

const toastVariants = cva(
  'pointer-events-auto flex items-start gap-3 rounded-lg border border-border border-s-4 bg-surface-raised p-4 text-foreground shadow-lg animate-toast-in motion-reduce:animate-none',
  {
    variants: {
      tone: {
        neutral: 'border-s-border-strong',
        success: 'border-s-success',
        warning: 'border-s-warning',
        danger: 'border-s-danger',
        info: 'border-s-info',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

interface ToastItemProps {
  entry: ToastEntry;
  dismissLabel: string;
  onDismiss: (id: string) => void;
}

function ToastItem({ entry, dismissLabel, onDismiss }: ToastItemProps) {
  const { id, title, description, tone = 'neutral', action } = entry;
  const duration = entry.duration ?? DEFAULT_DURATION;
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);

  // The countdown stops while the pointer or keyboard focus is on the toast, so it is never read in a hurry.
  useEffect(() => {
    if (duration <= 0 || paused) return undefined;
    const startedAt = Date.now();
    const timer = setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
    };
  }, [duration, paused, id, onDismiss]);

  return (
    <li
      role={tone === 'danger' ? 'alert' : 'status'}
      className={toastVariants({ tone })}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="m-0 text-base font-semibold">{title}</p>
        {description !== undefined && <p className="m-0 text-sm text-muted-foreground">{description}</p>}
        {action !== undefined && (
          <button
            type="button"
            onClick={() => {
              action.onClick();
              onDismiss(id);
            }}
            className={cn(
              'mt-1 self-start rounded-sm border-0 bg-transparent p-0 text-sm font-semibold text-primary [font-family:inherit] hover:underline',
              FOCUS_RING,
            )}
          >
            {action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        aria-label={dismissLabel}
        onClick={() => onDismiss(id)}
        className={cn(
          'inline-flex size-6 shrink-0 items-center justify-center rounded-sm border-0 bg-transparent text-muted-foreground hover:text-foreground',
          TRANSITION,
          FOCUS_RING,
        )}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
        </svg>
      </button>
    </li>
  );
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Most toasts shown at once; the oldest is dropped first. Default 5. */
  max?: number;
  /** Accessible name of the notifications region. */
  regionLabel?: string;
  /** Accessible name of each ✕ button. */
  dismissLabel?: string;
}

/** Renders the notifications region (bottom, at the end edge) and provides `useToast`. */
export function ToastProvider({
  children,
  max = 5,
  regionLabel = 'اعلان‌ها',
  dismissLabel = 'بستن اعلان',
}: ToastProviderProps) {
  const [entries, setEntries] = useState<readonly ToastEntry[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id?: string) => {
    setEntries((current) => (id === undefined ? [] : current.filter((entry) => entry.id !== id)));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      counter.current += 1;
      const id = `mahak-toast-${counter.current}`;
      setEntries((current) => [...current, { ...options, id }].slice(-Math.max(1, max)));
      return id;
    },
    [max],
  );

  const api = useMemo<ToastApi>(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section
        aria-label={regionLabel}
        className="pointer-events-none fixed bottom-4 end-4 z-[var(--mahak-z-toast)] w-[calc(100%-2rem)] max-w-sm"
      >
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {entries.map((entry) => (
            <ToastItem key={entry.id} entry={entry} dismissLabel={dismissLabel} onDismiss={dismiss} />
          ))}
        </ol>
      </section>
    </ToastContext.Provider>
  );
}
