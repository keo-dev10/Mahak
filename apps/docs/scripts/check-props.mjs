// Fails when src/props documents a prop that no longer exists in the component source.
// It extracts the object-literal keys `name: '...'` from src/props/index.ts and checks each
// name (split on « / ») appears as a word in at least one of the component's source files.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const components = join(root, '..', '..', 'packages', 'ui', 'src', 'components');

/** Page key -> source files that define its props. */
const SOURCES = {
  button: ['button.tsx'],
  input: ['input.tsx'],
  'number-input': ['number-input.tsx'],
  'date-picker': ['date-picker.tsx'],
  'data-table': ['data-table.tsx'],
  form: ['form.tsx'],
  checkbox: ['checkbox.tsx', 'radio-group.tsx', 'switch.tsx'],
  select: ['combobox.tsx'],
  modal: ['modal.tsx', 'drawer.tsx', 'tooltip.tsx'],
  toast: ['toast.tsx'],
  pagination: ['pagination.tsx'],
  display: ['badge.tsx', 'avatar.tsx', 'skeleton.tsx', 'spinner.tsx'],
  calendar: ['calendar.tsx'],
  'command-palette': ['command-palette.tsx'],
};

const text = readFileSync(join(root, 'src', 'props', 'index.ts'), 'utf8');
const problems = [];
let checked = 0;

// Split into top-level page blocks: a line like `  button: [` or `  'number-input': [`.
const blocks = text.split(/^ {2}(?:'([\w-]+)'|(\w+)): \[$/m);
for (let i = 1; i < blocks.length; i += 3) {
  const key = blocks[i] ?? blocks[i + 1];
  const body = blocks[i + 2] ?? '';
  const files = SOURCES[key];
  if (files === undefined) {
    problems.push(`no source mapping for "${key}" in scripts/check-props.mjs`);
    continue;
  }
  const source = files.map((file) => readFileSync(join(components, file), 'utf8')).join('\n');
  for (const match of body.matchAll(/\{ name: '([^']+)'/g)) {
    for (const prop of match[1].split(' / ')) {
      checked += 1;
      if (!new RegExp(`\\b${prop}\\b`).test(source)) problems.push(`${key}: documented prop "${prop}" not found in ${files.join(', ')}`);
    }
  }
}

if (problems.length > 0) {
  console.error(`check-props: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.warn(`check-props: ${checked} documented props found in source`);
