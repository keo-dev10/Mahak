'use client';

import { Checkbox, Input, Label, RadioGroup, RadioGroupItem } from '@keo/ui';
import { useId, useState, type ReactNode } from 'react';

import { CopyButton } from './copy-button';

export type ControlDef =
  | { kind: 'select'; name: string; label: string; options: readonly string[]; initial: string }
  | { kind: 'boolean'; name: string; label: string; initial: boolean }
  | { kind: 'text'; name: string; label: string; initial: string };

export type ControlValues = Record<string, string | boolean>;

interface PlaygroundProps {
  controls: readonly ControlDef[];
  /** The live component for the current values. */
  render: (values: ControlValues) => ReactNode;
  /** The matching JSX, shown and copyable. */
  code: (values: ControlValues) => string;
}

/**
 * Change a prop, see the component and the code update. Controls are real Mahak components, so the
 * playground is also a small accessibility example: every control has a label and works with the keyboard.
 */
export function Playground({ controls, render, code }: PlaygroundProps) {
  const [values, setValues] = useState<ControlValues>(() => Object.fromEntries(controls.map((c) => [c.name, c.initial])));
  const groupId = useId();
  const set = (name: string, value: string | boolean) => setValues((current) => ({ ...current, [name]: value }));
  const source = code(values);

  return (
    <div className="my-6 overflow-hidden rounded-[8px] border border-border">
      <div className="flex min-h-32 items-center justify-center bg-background p-6">{render(values)}</div>
      <fieldset className="grid gap-4 border-t border-border bg-surface-raised p-4 sm:grid-cols-2">
        {/* A <legend> is drawn on top of the fieldset border by browsers, so it stays for screen readers
            and the visible title is a normal element inside the padding. */}
        <legend className="sr-only">تنظیمات</legend>
        <p aria-hidden="true" className="m-0 text-sm font-semibold text-muted-foreground sm:col-span-2">
          تنظیمات
        </p>
        {controls.map((control) => {
          const id = `${groupId}-${control.name}`;
          if (control.kind === 'boolean') {
            return (
              <Checkbox
                key={control.name}
                label={control.label}
                checked={values[control.name] === true}
                onChange={(event) => set(control.name, event.target.checked)}
              />
            );
          }
          if (control.kind === 'text') {
            return (
              <div key={control.name} className="flex flex-col gap-1.5">
                <Label htmlFor={id}>{control.label}</Label>
                <Input id={id} size="sm" value={String(values[control.name] ?? '')} onChange={(event) => set(control.name, event.target.value)} />
              </div>
            );
          }
          return (
            <RadioGroup
              key={control.name}
              aria-label={control.label}
              orientation="horizontal"
              value={String(values[control.name] ?? control.initial)}
              onValueChange={(value) => set(control.name, value)}
              className="flex-wrap"
            >
              <span className="w-full text-sm font-medium" aria-hidden="true">
                {control.label}
              </span>
              {control.options.map((option) => (
                <RadioGroupItem key={option} value={option} label={option} />
              ))}
            </RadioGroup>
          );
        })}
      </fieldset>
      <div className="border-t border-border">
        <div className="flex items-center justify-between ps-4 pe-1 py-1 text-xs text-muted-foreground">
          <span dir="ltr">tsx</span>
          <CopyButton text={source} />
        </div>
        <pre dir="ltr" className="code-ltr m-0 overflow-x-auto px-4 pb-4 text-sm leading-7" tabIndex={0} aria-label="کد زنده">
          <code>{source}</code>
        </pre>
      </div>
    </div>
  );
}
