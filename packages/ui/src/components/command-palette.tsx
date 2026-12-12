import { filterBySearch, toPersianDigits } from '@keo/utils';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useEffect, useId, useMemo, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';

import { cn } from '../cn';
import { useDirection, type Direction } from '../provider';
import { OVERLAY_CLASS } from './dialog-parts';

export interface Command {
  id: string;
  label: string;
  /** Section heading. Commands with the same group are listed together. */
  group?: string;
  /** Extra words that should find this command, such as English names or synonyms. */
  keywords?: string;
  /** Shown on the far side as a hint, such as `Ctrl K`. Display only. */
  shortcut?: string;
  icon?: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  commands: readonly Command[];
  placeholder?: string;
  emptyText?: string;
  /** Accessible name of the dialog (not shown). */
  title?: string;
  /** Close the palette after a command runs. Default `true`. */
  closeOnSelect?: boolean;
  trigger?: ReactElement;
  dir?: Direction;
}

interface Section {
  group: string | undefined;
  headingId: string;
  items: Array<{ command: Command; index: number }>;
}

/** Splits an already filtered list into sections, keeping the flat order that arrow keys follow. */
function buildSections(commands: readonly Command[], idPrefix: string): { sections: Section[]; flat: Command[] } {
  const order: Array<string | undefined> = [];
  for (const command of commands) if (!order.includes(command.group)) order.push(command.group);
  const flat: Command[] = [];
  const sections = order.map((group, sectionIndex): Section => {
    const items = commands
      .filter((command) => command.group === group)
      .map((command) => {
        flat.push(command);
        return { command, index: flat.length - 1 };
      });
    return { group, headingId: `${idPrefix}-group-${sectionIndex}`, items };
  });
  return { sections, flat };
}

interface PaletteContentProps {
  commands: readonly Command[];
  placeholder: string;
  emptyText: string;
  closeOnSelect: boolean;
  close: () => void;
}

function PaletteContent({ commands, placeholder, emptyText, closeOnSelect, close }: PaletteContentProps) {
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number): string => `${baseId}-option-${index}`;
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(
    () =>
      filterBySearch(commands, query, (command) => `${command.label} ${command.keywords ?? ''} ${command.group ?? ''}`),
    [commands, query],
  );
  const { sections, flat } = useMemo(() => buildSections(filtered, baseId), [filtered, baseId]);

  const firstEnabled = (from: number, step: 1 | -1): number => {
    for (let offset = 0; offset < flat.length; offset += 1) {
      const index = (((from + offset * step) % flat.length) + flat.length) % flat.length;
      if (flat[index]?.disabled !== true) return index;
    }
    return -1;
  };

  // New results: start on the first command that can run.
  useEffect(() => {
    setActiveIndex(firstEnabled(0, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `flat` changes exactly when the results do
  }, [flat]);

  useEffect(() => {
    document.getElementById(optionId(activeIndex))?.scrollIntoView?.({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const run = (command: Command | undefined): void => {
    if (command === undefined || command.disabled === true) return;
    if (closeOnSelect) close();
    command.onSelect();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.nativeEvent.isComposing) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(firstEnabled(activeIndex + 1, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(firstEnabled(activeIndex - 1, -1));
        break;
      case 'Home':
        if (flat.length > 0) {
          event.preventDefault();
          setActiveIndex(firstEnabled(0, 1));
        }
        break;
      case 'End':
        if (flat.length > 0) {
          event.preventDefault();
          setActiveIndex(firstEnabled(flat.length - 1, -1));
        }
        break;
      case 'Enter':
        event.preventDefault();
        run(flat[activeIndex]);
        break;
      default:
    }
  };

  const hasResults = flat.length > 0;

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-4">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-muted-foreground">
          <circle cx="9" cy="9" r="5.5" />
          <path d="M13.5 13.5L17 17" />
        </svg>
        <input
          type="text"
          role="combobox"
          aria-expanded={hasResults}
          aria-controls={hasResults ? listboxId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={hasResults && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-label={placeholder}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          className="h-14 w-full border-0 bg-transparent text-base text-foreground outline-none [font-family:inherit] placeholder:text-muted-foreground"
        />
      </div>

      <div className="max-h-80 overflow-y-auto p-2">
        {hasResults ? (
          <div id={listboxId} role="listbox" aria-label="دستورها">
            {sections.map((section) => {
              const items = section.items.map(({ command, index }) => (
                <div
                  key={command.id}
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === activeIndex}
                  aria-disabled={command.disabled || undefined}
                  onMouseMove={() => {
                    if (command.disabled !== true && index !== activeIndex) setActiveIndex(index);
                  }}
                  onClick={() => run(command)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-base',
                    index === activeIndex && 'bg-accent text-accent-foreground',
                    command.disabled === true && 'cursor-not-allowed opacity-50',
                  )}
                >
                  {command.icon !== undefined && (
                    <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground [&>svg]:size-4">
                      {command.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">{command.label}</span>
                  {command.shortcut !== undefined && (
                    <kbd dir="ltr" className="shrink-0 rounded-sm border border-border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground [font-family:inherit]">
                      {command.shortcut}
                    </kbd>
                  )}
                </div>
              ));
              return section.group === undefined ? (
                <div key="__ungrouped" role="group" aria-label="سایر">
                  {items}
                </div>
              ) : (
                <div key={section.group} role="group" aria-labelledby={section.headingId}>
                  <div id={section.headingId} className="px-3 pb-1 pt-2 text-xs font-semibold text-muted-foreground">
                    {section.group}
                  </div>
                  {items}
                </div>
              );
            })}
          </div>
        ) : (
          <p aria-hidden="true" className="m-0 px-3 py-8 text-center text-sm text-muted-foreground">
            {emptyText}
          </p>
        )}
      </div>
      <div aria-live="polite" className="sr-only">
        {hasResults ? `${toPersianDigits(flat.length)} دستور` : emptyText}
      </div>
    </>
  );
}

/**
 * Search-and-run palette. Search ignores Arabic/Persian letter variants and diacritics (it uses
 * `filterBySearch`), arrows move, Enter runs, Escape closes. Open it with `useCommandShortcut`.
 */
export function CommandPalette({
  open,
  defaultOpen,
  onOpenChange,
  commands,
  placeholder = 'جستجوی دستور…',
  emptyText = 'نتیجه‌ای یافت نشد',
  title = 'پالت دستورها',
  closeOnSelect = true,
  trigger,
  dir,
}: CommandPaletteProps) {
  const direction = useDirection(dir);
  const [innerOpen, setInnerOpen] = useState(defaultOpen ?? false);
  const isOpen = open ?? innerOpen;
  const setOpen = (next: boolean): void => {
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      {trigger !== undefined && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={OVERLAY_CLASS} />
        <DialogPrimitive.Content
          dir={direction}
          aria-describedby={undefined}
          className={cn(
            'fixed inset-x-0 top-[12vh] z-[var(--mahak-z-modal)] mx-auto flex w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden',
            'rounded-xl bg-surface-raised text-foreground shadow-xl outline-none',
            'animate-modal-in data-[state=closed]:animate-modal-out motion-reduce:animate-none',
          )}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <PaletteContent
            commands={commands}
            placeholder={placeholder}
            emptyText={emptyText}
            closeOnSelect={closeOnSelect}
            close={() => setOpen(false)}
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface CommandShortcutOptions {
  /** The letter key. Default `k`. */
  key?: string;
  /** Turn the listener off, for example while another dialog is open. */
  enabled?: boolean;
}

/**
 * Calls `onTrigger` for Ctrl+K (⌘K on Mac). It matches the physical key, so it also works while the
 * Persian keyboard layout is active, where the K key types «ل».
 */
export function useCommandShortcut(onTrigger: () => void, { key = 'k', enabled = true }: CommandShortcutOptions = {}): void {
  useEffect(() => {
    if (!enabled) return undefined;
    const code = `Key${key.toUpperCase()}`;
    const handler = (event: globalThis.KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.code === code) {
        event.preventDefault();
        onTrigger();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onTrigger, key, enabled]);
}
