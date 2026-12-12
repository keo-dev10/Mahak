'use client';

import { Button, Input, NumberInput } from '@keo/ui';

import { Playground, type ControlValues } from '@/components/playground';

const str = (values: ControlValues, name: string): string => String(values[name] ?? '');
const bool = (values: ControlValues, name: string): boolean => values[name] === true;

/** JSX attributes for the non-default values only, so the shown code stays short. */
function attrs(parts: Array<string | false>): string {
  const list = parts.filter((part): part is string => part !== false);
  return list.length === 0 ? '' : ` ${list.join(' ')}`;
}

export function ButtonPlayground() {
  return (
    <Playground
      controls={[
        { kind: 'select', name: 'variant', label: 'variant', options: ['primary', 'secondary', 'ghost', 'danger', 'link'], initial: 'primary' },
        { kind: 'select', name: 'size', label: 'size', options: ['sm', 'md', 'lg'], initial: 'md' },
        { kind: 'text', name: 'label', label: 'متن دکمه', initial: 'ثبت سفارش' },
        { kind: 'boolean', name: 'loading', label: 'loading', initial: false },
        { kind: 'boolean', name: 'disabled', label: 'disabled', initial: false },
        { kind: 'boolean', name: 'fullWidth', label: 'fullWidth', initial: false },
      ]}
      render={(v) => (
        <div className={bool(v, 'fullWidth') ? 'w-full' : ''}>
          <Button
            variant={str(v, 'variant') as 'primary'}
            size={str(v, 'size') as 'md'}
            loading={bool(v, 'loading')}
            disabled={bool(v, 'disabled')}
            fullWidth={bool(v, 'fullWidth')}
          >
            {str(v, 'label')}
          </Button>
        </div>
      )}
      code={(v) =>
        `<Button${attrs([
          str(v, 'variant') !== 'primary' && `variant="${str(v, 'variant')}"`,
          str(v, 'size') !== 'md' && `size="${str(v, 'size')}"`,
          bool(v, 'loading') && 'loading',
          bool(v, 'disabled') && 'disabled',
          bool(v, 'fullWidth') && 'fullWidth',
        ])}>\n  ${str(v, 'label')}\n</Button>`
      }
    />
  );
}

export function InputPlayground() {
  return (
    <Playground
      controls={[
        { kind: 'select', name: 'size', label: 'size', options: ['sm', 'md', 'lg'], initial: 'md' },
        { kind: 'text', name: 'placeholder', label: 'placeholder', initial: 'نام و نام خانوادگی' },
        { kind: 'boolean', name: 'invalid', label: 'invalid', initial: false },
        { kind: 'boolean', name: 'disabled', label: 'disabled', initial: false },
      ]}
      render={(v) => (
        <Input
          aria-label="نمونه"
          className="w-64"
          size={str(v, 'size') as 'md'}
          placeholder={str(v, 'placeholder')}
          invalid={bool(v, 'invalid')}
          disabled={bool(v, 'disabled')}
        />
      )}
      code={(v) =>
        `<Input${attrs([
          'aria-label="نمونه"',
          str(v, 'size') !== 'md' && `size="${str(v, 'size')}"`,
          `placeholder="${str(v, 'placeholder')}"`,
          bool(v, 'invalid') && 'invalid',
          bool(v, 'disabled') && 'disabled',
        ])} />`
      }
    />
  );
}

export function NumberInputPlayground() {
  return (
    <Playground
      controls={[
        { kind: 'select', name: 'unit', label: 'unit', options: ['none', 'toman', 'rial'], initial: 'toman' },
        { kind: 'select', name: 'digits', label: 'digits', options: ['persian', 'latin'], initial: 'persian' },
        { kind: 'boolean', name: 'showWords', label: 'showWords', initial: true },
        { kind: 'boolean', name: 'grouping', label: 'grouping', initial: true },
      ]}
      render={(v) => (
        <div className="w-72">
          <NumberInput
            aria-label="مبلغ"
            defaultValue={2500}
            unit={str(v, 'unit') === 'none' ? undefined : str(v, 'unit')}
            digits={str(v, 'digits') as 'persian'}
            showWords={bool(v, 'showWords')}
            grouping={bool(v, 'grouping')}
          />
        </div>
      )}
      code={(v) =>
        `<NumberInput${attrs([
          'aria-label="مبلغ"',
          str(v, 'unit') !== 'none' && `unit="${str(v, 'unit')}"`,
          str(v, 'digits') !== 'persian' && `digits="${str(v, 'digits')}"`,
          bool(v, 'showWords') && 'showWords',
          !bool(v, 'grouping') && 'grouping={false}',
        ])} />`
      }
    />
  );
}
