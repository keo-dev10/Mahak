import { filterBySearch, searchKey, toPersianDigits } from '@keo/utils';
import type { VariantProps } from 'class-variance-authority';
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';

import { cn } from '../cn';
import type { Direction } from '../provider';
import { inputVariants } from './input';

export interface ComboboxOption {
  value: string;
  label: string;
  /** Short secondary text under the label. */
  description?: string;
  disabled?: boolean;
  /** Extra words that should also match when searching (for example the Latin name of a city). */
  keywords?: string;
}

export interface ComboboxProps extends VariantProps<typeof inputVariants> {
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Type to filter the list. `false` turns it into a plain select (see `Select`). Default `true`. */
  searchable?: boolean;
  /** Shown when the search matches nothing. */
  emptyText?: string;
  /** Adds a hidden input so the value is submitted with a native form. */
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  dir?: Direction;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
}

const TYPEAHEAD_RESET_MS = 600;

/**
 * Single-choice combobox that follows the ARIA 1.2 pattern (the input keeps focus and points at the
 * active option with `aria-activedescendant`). Search uses `filterBySearch`, so «کرمان» is found by typing
 * «كرمان» (Arabic kaf), with or without diacritics, and exact matches rank before partial ones.
 *
 * The list is positioned under the field with plain CSS and is not portaled; inside a container with
 * `overflow: hidden` it can be clipped.
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    searchable = true,
    emptyText = 'نتیجه‌ای یافت نشد',
    name,
    id,
    disabled = false,
    required = false,
    invalid = false,
    size,
    dir,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  },
  ref,
) {
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number): string => `${baseId}-option-${index}`;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [innerValue, setInnerValue] = useState(defaultValue ?? '');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const typeahead = useRef({ text: '', timer: undefined as ReturnType<typeof setTimeout> | undefined });

  const current = value ?? innerValue;
  const selected = options.find((option) => option.value === current);

  const filter = (text: string): readonly ComboboxOption[] =>
    searchable ? filterBySearch(options, text, (option) => `${option.label} ${option.keywords ?? ''}`) : options;
  const filtered = useMemo(
    () => filter(query),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `filter` only depends on the values listed
    [options, query, searchable],
  );

  const firstEnabled = (list: readonly ComboboxOption[], from: number, step: 1 | -1): number => {
    for (let offset = 0; offset < list.length; offset += 1) {
      const index = (((from + offset * step) % list.length) + list.length) % list.length;
      if (list[index]?.disabled !== true) return index;
    }
    return -1;
  };

  const openList = (): void => {
    if (disabled) return;
    setOpen(true);
    setQuery('');
    const selectedIndex = options.findIndex((option) => option.value === current && option.disabled !== true);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled(options, 0, 1));
  };

  const closeList = (): void => {
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
  };

  const commit = (option: ComboboxOption | undefined): void => {
    if (option === undefined || option.disabled === true) return;
    if (value === undefined) setInnerValue(option.value);
    onValueChange?.(option.value);
    closeList();
  };

  const move = (step: 1 | -1): void => {
    if (filtered.length === 0) return;
    const from = activeIndex < 0 ? (step === 1 ? 0 : filtered.length - 1) : activeIndex + step;
    setActiveIndex(firstEnabled(filtered, from, step));
  };

  const jumpByTyping = (character: string): void => {
    const state = typeahead.current;
    clearTimeout(state.timer);
    state.text += character;
    state.timer = setTimeout(() => {
      state.text = '';
    }, TYPEAHEAD_RESET_MS);
    const wanted = searchKey(state.text);
    const index = options.findIndex(
      (option) => option.disabled !== true && searchKey(option.label).startsWith(wanted),
    );
    if (index < 0) return;
    if (!open) {
      setOpen(true);
      setQuery('');
    }
    setActiveIndex(index);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (disabled || event.nativeEvent.isComposing) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        if (open) move(step);
        else openList();
        break;
      }
      case 'Home':
      case 'End':
        if (open && !searchable) {
          event.preventDefault();
          const last = event.key === 'End';
          setActiveIndex(firstEnabled(filtered, last ? filtered.length - 1 : 0, last ? -1 : 1));
        }
        break;
      case 'Enter':
        if (open) {
          event.preventDefault();
          commit(filtered[activeIndex]);
        } else if (!searchable) {
          event.preventDefault();
          openList();
        }
        break;
      case ' ':
        if (!searchable) {
          event.preventDefault();
          if (open) commit(filtered[activeIndex]);
          else openList();
        }
        break;
      case 'Escape':
        if (open) {
          // Do not let Escape also close a Modal or Drawer around this field.
          event.preventDefault();
          event.stopPropagation();
          closeList();
        }
        break;
      case 'Tab':
        if (open) closeList();
        break;
      default:
        if (!searchable && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          jumpByTyping(event.key);
        }
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !wrapperRef.current?.contains(next)) closeList();
  };

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView?.({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- optionId is derived from baseId
  }, [open, activeIndex, baseId]);

  useEffect(() => () => clearTimeout(typeahead.current.timer), []);

  const showList = open && filtered.length > 0;
  const announcement = open && searchable ? (filtered.length > 0 ? `${toPersianDigits(filtered.length)} گزینه` : emptyText) : '';

  return (
    <div ref={wrapperRef} dir={dir} className="relative w-full" onBlur={handleBlur}>
      <input
        ref={ref}
        id={id}
        type="text"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={showList ? listboxId : undefined}
        aria-autocomplete={searchable ? 'list' : 'none'}
        aria-activedescendant={showList && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        readOnly={!searchable}
        disabled={disabled}
        placeholder={placeholder}
        value={open && searchable ? query : (selected?.label ?? '')}
        onChange={(event) => {
          const text = event.target.value;
          setQuery(text);
          setOpen(true);
          setActiveIndex(firstEnabled(filter(text), 0, 1));
        }}
        onClick={() => {
          if (!open) openList();
          else if (!searchable) closeList();
        }}
        onKeyDown={handleKeyDown}
        className={cn(inputVariants({ size }), 'pe-10', !searchable && 'cursor-pointer', className)}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-muted-foreground"
      >
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6l4 4 4-4" />
        </svg>
      </span>
      {name !== undefined && <input type="hidden" name={name} value={current} />}

      {open && (
        <div
          // Keep focus in the input when the list (or its scrollbar) is pressed.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-[var(--mahak-z-dropdown)] mt-1 animate-popover-in motion-reduce:animate-none max-h-60 overflow-y-auto rounded-md border border-border bg-surface-raised p-1 shadow-lg"
        >
          {showList ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              className="m-0 list-none p-0"
            >
              {filtered.map((option, index) => {
                const isSelected = option.value === current;
                return (
                  <li
                    key={option.value}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onClick={() => commit(option)}
                    onMouseMove={() => {
                      if (option.disabled !== true && index !== activeIndex) setActiveIndex(index);
                    }}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-2 rounded-sm px-3 py-2 text-base',
                      index === activeIndex && 'bg-accent text-accent-foreground',
                      option.disabled === true && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className={cn(isSelected && 'font-semibold')}>{option.label}</span>
                      {option.description !== undefined && (
                        <span className="text-sm text-muted-foreground">{option.description}</span>
                      )}
                    </span>
                    {isSelected && (
                      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-primary">
                        <path d="M3.5 8.5l3 3 6-6.5" />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div aria-hidden="true" className="px-3 py-2 text-sm text-muted-foreground">
              {emptyText}
            </div>
          )}
        </div>
      )}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  );
});

export type SelectProps = Omit<ComboboxProps, 'searchable' | 'emptyText'>;

/**
 * A select without a search box: the same widget as `Combobox`, with Arrow keys, Home/End, and
 * type-ahead («ته» jumps to «تهران»).
 */
export const Select = forwardRef<HTMLInputElement, SelectProps>(function Select(props, ref) {
  return <Combobox ref={ref} {...props} searchable={false} />;
});
