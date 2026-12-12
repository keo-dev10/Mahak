import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type FormHTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';

import { cn } from '../cn';
import { Label } from './label';

/** The shape of the form's values. Any object type works, `interface` or `type`. */
export type FieldValues = object;

export interface SchemaIssue {
  path: readonly PropertyKey[];
  message: string;
}

export type SchemaResult<T> =
  | { success: true; data: T }
  | { success: false; error: { issues: readonly SchemaIssue[] } };

/** The part of a Zod schema the form needs. Any Zod 3 or 4 object schema fits, and so does anything with `safeParse`. */
export interface FormSchema<T> {
  safeParse: (data: unknown) => SchemaResult<T>;
}

/** When errors start to show: after submit only, after a field is left (default), or from the first edit. */
export type ValidationMode = 'onSubmit' | 'onBlur' | 'onChange';

type FieldName<T> = keyof T & string;

/**
 * `T` is what the fields hold while the user edits (a `NumberInput` is `number | null`); `O` is what the schema
 * produces after validation (`number`) and what `onSubmit` receives. They are the same type unless you differ.
 */
export interface UseFormOptions<T extends FieldValues, O = T> {
  schema: FormSchema<O>;
  defaultValues: T;
  mode?: ValidationMode;
}

export interface FormApi<T extends FieldValues, O = T> {
  values: T;
  /** Errors that should be visible now, by field name. */
  errors: Partial<Record<FieldName<T>, string>>;
  /** An error that belongs to the whole form (a schema `refine` without a path). Visible after a submit. */
  formError: string | undefined;
  /** True when the current values satisfy the schema, whether or not errors are shown yet. */
  isValid: boolean;
  isDirty: boolean;
  isSubmitting: boolean;
  submitCount: number;
  setValue: <K extends FieldName<T>>(name: K, value: T[K]) => void;
  /** Marks the field as visited (shows its error in `onBlur` mode). */
  touch: (name: FieldName<T>) => void;
  reset: (values?: T) => void;
  handleSubmit: (
    onValid: (values: O) => void | Promise<void>,
    onInvalid?: (errors: Partial<Record<FieldName<T>, string>>) => void,
  ) => (event?: FormEvent<HTMLFormElement>) => Promise<void>;
  /** Attach to the `<form>` (the `Form` component does it) so the first invalid field gets focus after a failed submit. */
  formRef: RefObject<HTMLFormElement | null>;
  mode: ValidationMode;
}

const FORM_LEVEL = '';

function collectErrors(result: SchemaResult<unknown>): Map<string, string> {
  const errors = new Map<string, string>();
  if (result.success) return errors;
  for (const issue of result.error.issues) {
    const first = issue.path[0];
    const key = first === undefined ? FORM_LEVEL : String(first);
    if (!errors.has(key)) errors.set(key, issue.message);
  }
  return errors;
}

/**
 * Form state validated by a Zod schema. Values keep their real types (numbers stay numbers), and the
 * error text comes from the schema, so write your Persian messages there.
 *
 * Only top-level fields are tracked; for nested objects, an error at `address.city` is shown on `address`.
 */
export function useForm<T extends FieldValues, O = T>({
  schema,
  defaultValues,
  mode = 'onBlur',
}: UseFormOptions<T, O>): FormApi<T, O> {
  const [values, setValues] = useState<T>(defaultValues);
  const [touched, setTouched] = useState<ReadonlySet<string>>(() => new Set());
  const [submitCount, setSubmitCount] = useState(0);
  const [isSubmitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const submitting = useRef(false);
  const focusAfterRender = useRef(false);
  const initial = useRef(defaultValues);

  const result = useMemo(() => schema.safeParse(values), [schema, values]);
  const allErrors = useMemo(() => collectErrors(result), [result]);

  const visible = (name: string): boolean => submitCount > 0 || (mode !== 'onSubmit' && touched.has(name));

  const errors: Partial<Record<FieldName<T>, string>> = {};
  for (const [name, message] of allErrors) {
    if (name !== FORM_LEVEL && visible(name)) errors[name as FieldName<T>] = message;
  }

  const setValue = useCallback(
    <K extends FieldName<T>>(name: K, value: T[K]): void => {
      setValues((previous) => ({ ...previous, [name]: value }) as T);
      if (mode === 'onChange') setTouched((previous) => new Set(previous).add(name));
    },
    [mode],
  );

  const touch = useCallback((name: FieldName<T>): void => {
    setTouched((previous) => (previous.has(name) ? previous : new Set(previous).add(name)));
  }, []);

  const reset = useCallback((next?: T): void => {
    setValues(next ?? initial.current);
    if (next !== undefined) initial.current = next;
    setTouched(new Set());
    setSubmitCount(0);
  }, []);

  const handleSubmit: FormApi<T, O>['handleSubmit'] = (onValid, onInvalid) => async (event) => {
    event?.preventDefault();
    if (submitting.current) return;
    setSubmitCount((count) => count + 1);
    const current = schema.safeParse(values);
    if (!current.success) {
      focusAfterRender.current = true;
      const submitted: Partial<Record<FieldName<T>, string>> = {};
      for (const [name, message] of collectErrors(current)) {
        if (name !== FORM_LEVEL) submitted[name as FieldName<T>] = message;
      }
      onInvalid?.(submitted);
      return;
    }
    submitting.current = true;
    setSubmitting(true);
    try {
      await onValid(current.data);
    } finally {
      submitting.current = false;
      setSubmitting(false);
    }
  };

  // After a failed submit, move focus to the first invalid field once its error is on screen.
  useEffect(() => {
    if (!focusAfterRender.current) return;
    focusAfterRender.current = false;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [submitCount]);

  const isDirty = useMemo(
    () => Object.keys({ ...initial.current, ...values }).some((key) => !Object.is((initial.current as Record<string, unknown>)[key], (values as Record<string, unknown>)[key])),
    [values],
  );

  return {
    values,
    errors,
    formError: submitCount > 0 ? allErrors.get(FORM_LEVEL) : undefined,
    isValid: result.success,
    isDirty,
    isSubmitting,
    submitCount,
    setValue,
    touch,
    reset,
    handleSubmit,
    formRef,
    mode,
  };
}

// ---------------------------------------------------------------------------------------------------
// Form and FormField
// ---------------------------------------------------------------------------------------------------

export interface FormProps<T extends FieldValues, O = T>
    extends Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onInvalid' | 'form' | 'noValidate'> {
  form: FormApi<T, O>;
  /** Called with the validated values: the schema's output type. */
  onSubmit: (values: O) => void | Promise<void>;
  onInvalid?: (errors: Partial<Record<FieldName<T>, string>>) => void;
}

/** A `<form>` wired to `useForm`. Browser validation is off (`noValidate`) because the schema decides. */
export function Form<T extends FieldValues, O = T>({ form, onSubmit, onInvalid, className, ...props }: FormProps<T, O>) {
  return (
    <form
      {...props}
      ref={form.formRef}
      noValidate
      aria-busy={form.isSubmitting || undefined}
      onSubmit={(event) => void form.handleSubmit(onSubmit, onInvalid)(event)}
      className={cn('flex flex-col gap-4', className)}
    />
  );
}

export interface TextInputProps {
  id: string;
  name: string;
  /** The value as text; empty when the field does not hold a string. */
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur: () => void;
  invalid: boolean;
  required: boolean | undefined;
  'aria-describedby': string | undefined;
}

export interface FieldApi<V> {
  id: string;
  name: string;
  value: V;
  setValue: (value: V) => void;
  onBlur: () => void;
  invalid: boolean;
  error: string | undefined;
  required: boolean | undefined;
  'aria-describedby': string | undefined;
  /** Ready to spread on `Input` (text fields only): `<Input {...field.inputProps} />`. */
  inputProps: TextInputProps;
}

export interface FormFieldProps<T extends FieldValues, K extends FieldName<T>, O = T> {
  form: FormApi<T, O>;
  name: K;
  label: ReactNode;
  description?: ReactNode;
  /** Adds the required mark to the label. Validation itself comes from the schema. */
  required?: boolean;
  /** For controls without one input to label (a `RadioGroup`): renders a fieldset with a legend. */
  group?: boolean;
  className?: string;
  children: (field: FieldApi<T[K]>) => ReactNode;
}

/**
 * Label, control, hint and error message for one field. The control comes from the render function, so
 * it works with `Input`, `NumberInput`, `Combobox`, `DatePicker`, `Checkbox` and `RadioGroup`.
 *
 * @example
 * <FormField form={form} name="phone" label="موبایل" required>
 *   {(field) => <Input {...field.inputProps} dir="ltr" inputMode="tel" />}
 * </FormField>
 */
export function FormField<T extends FieldValues, K extends FieldName<T>, O = T>({
  form,
  name,
  label,
  description,
  required,
  group = false,
  className,
  children,
}: FormFieldProps<T, K, O>) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const error = form.errors[name];
  const describedBy = [description !== undefined ? descriptionId : undefined, error !== undefined ? errorId : undefined]
    .filter(Boolean)
    .join(' ');
  const value = form.values[name];

  const field: FieldApi<T[K]> = {
    id,
    name,
    value,
    setValue: (next) => form.setValue(name, next),
    onBlur: () => form.touch(name),
    invalid: error !== undefined,
    error,
    required,
    'aria-describedby': describedBy === '' ? undefined : describedBy,
    inputProps: {
      id,
      name,
      value: typeof value === 'string' ? value : '',
      onChange: (event) => form.setValue(name, event.target.value as T[K]),
      onBlur: () => form.touch(name),
      invalid: error !== undefined,
      required,
      'aria-describedby': describedBy === '' ? undefined : describedBy,
    },
  };

  const hint = description !== undefined && (
    <p id={descriptionId} className="m-0 text-sm text-muted-foreground">
      {description}
    </p>
  );
  const message = error !== undefined && (
    <p id={errorId} role="alert" className="m-0 text-sm text-danger">
      {error}
    </p>
  );

  if (group) {
    return (
      <fieldset
        aria-describedby={field['aria-describedby']}
        className={cn('m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0', className)}
      >
        <legend className="mb-1.5 p-0 text-sm font-semibold text-foreground">
          {label}
          {required === true && (
            <>
              <span aria-hidden="true" className="ms-1 text-danger-subtle-foreground">
                *
              </span>
              <span className="sr-only">(الزامی)</span>
            </>
          )}
        </legend>
        {children(field)}
        {hint}
        {message}
      </fieldset>
    );
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id} required={required === true}>
        {label}
      </Label>
      {children(field)}
      {hint}
      {message}
    </div>
  );
}
