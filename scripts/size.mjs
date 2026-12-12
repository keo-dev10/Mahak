#!/usr/bin/env node
/**
 * Bundle-size and tree-shaking check for the published packages.
 *
 *   pnpm build && pnpm size            # report + checks
 *   pnpm size --update                 # write scripts/size-baseline.json (commit it)
 *   pnpm size --json                   # machine-readable output
 *
 * For each probe it bundles a tiny app that imports ONE thing from the package's built output
 * (like a consumer's bundler would), minifies it and reports min+gzip bytes. React and Radix are
 * external: they are peer/shared dependencies, not Mahak's own weight.
 *
 * Two checks fail the run:
 *   1. tree-shaking: a probe must not contain markers of unrelated components
 *      (importing `Button` must not drag in the calendar, the table, …);
 *   2. growth: a probe may not grow more than 10 % (and 300 bytes) over the committed baseline.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(ROOT, 'scripts', 'size-baseline.json');

// Entry points. The overrides exist so the check itself can be tested against source.
const UI = process.env.MAHAK_UI_ENTRY ?? join(ROOT, 'packages/ui/dist/index.js');
const UTILS = process.env.MAHAK_UTILS_ENTRY ?? join(ROOT, 'packages/utils/dist/index.js');

for (const entry of [UI, UTILS]) {
  if (!existsSync(entry)) {
    console.error(`Missing ${entry}. Run \`pnpm build\` first.`);
    process.exit(1);
  }
}

// Persian string literals that only one component contains. If one shows up in an unrelated probe,
// that component was pulled in and tree-shaking is broken.
const MARKERS = {
  calendar: 'امروز',
  datePicker: 'تاریخ نامعتبر است',
  dataTable: 'انتخاب همه سطرها',
  commandPalette: 'دستورها',
  toast: 'بستن اعلان',
  jalaliMonths: 'اردیبهشت',
};

const everythingBut = (...keep) => Object.entries(MARKERS).filter(([key]) => !keep.includes(key)).map(([, text]) => text);

const PROBES = [
  { name: 'cn (utility)', pkg: '@keo/ui', code: `import { cn } from '@keo/ui'; console.log(cn('a', 'b'));`, forbidden: everythingBut() },
  { name: 'Button', pkg: '@keo/ui', code: `import { Button } from '@keo/ui'; console.log(Button);`, forbidden: everythingBut() },
  { name: 'Input', pkg: '@keo/ui', code: `import { Input } from '@keo/ui'; console.log(Input);`, forbidden: everythingBut() },
  { name: 'NumberInput', pkg: '@keo/ui', code: `import { NumberInput } from '@keo/ui'; console.log(NumberInput);`, forbidden: everythingBut() },
  { name: 'Calendar', pkg: '@keo/ui', code: `import { Calendar } from '@keo/ui'; console.log(Calendar);`, forbidden: everythingBut('calendar', 'jalaliMonths') },
  { name: 'DatePicker', pkg: '@keo/ui', code: `import { DatePicker } from '@keo/ui'; console.log(DatePicker);`, forbidden: everythingBut('calendar', 'datePicker', 'jalaliMonths') },
  // DataTable formats Date cells as Jalali, so month names are a legitimate dependency here.
  { name: 'DataTable', pkg: '@keo/ui', code: `import { DataTable } from '@keo/ui'; console.log(DataTable);`, forbidden: everythingBut('dataTable', 'jalaliMonths') },
  { name: 'CommandPalette', pkg: '@keo/ui', code: `import { CommandPalette } from '@keo/ui'; console.log(CommandPalette);`, forbidden: everythingBut('commandPalette') },
  { name: 'ToastProvider', pkg: '@keo/ui', code: `import { ToastProvider } from '@keo/ui'; console.log(ToastProvider);`, forbidden: everythingBut('toast') },
  { name: 'useForm + Form + FormField', pkg: '@keo/ui', code: `import { useForm, Form, FormField } from '@keo/ui'; console.log(useForm, Form, FormField);`, forbidden: everythingBut() },
  { name: '@keo/utils: toPersianDigits', pkg: '@keo/utils', code: `import { toPersianDigits } from '@keo/utils'; console.log(toPersianDigits('1'));`, forbidden: [MARKERS.jalaliMonths] },
  { name: '@keo/utils: formatNumber', pkg: '@keo/utils', code: `import { formatNumber } from '@keo/utils'; console.log(formatNumber(1));`, forbidden: [MARKERS.jalaliMonths] },
];

async function measure(probe) {
  const result = await build({
    stdin: { contents: probe.code, resolveDir: ROOT, loader: 'js' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    minify: true,
    charset: 'utf8', // keep Persian literals readable so the markers below can be found
    treeShaking: true,
    legalComments: 'none',
    // Honour NODE_PATH like the esbuild CLI does (useful in unusual install layouts).
    nodePaths: (process.env.NODE_PATH ?? '').split(':').filter(Boolean),
    external: ['react', 'react-dom', 'react/jsx-runtime', '@radix-ui/*'],
    alias: { '@keo/ui': UI, '@keo/utils': UTILS },
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'silent',
  });
  const text = result.outputFiles[0].text;
  const found = probe.forbidden.filter((marker) => text.includes(marker));
  return { name: probe.name, min: Buffer.byteLength(text), gzip: gzipSync(text, { level: 9 }).length, leaked: found };
}

const rows = [];
for (const probe of PROBES) rows.push(await measure(probe));

const args = new Set(process.argv.slice(2));
if (args.has('--update')) {
  writeFileSync(BASELINE, JSON.stringify(Object.fromEntries(rows.map((r) => [r.name, r.gzip])), null, 2) + '\n');
  console.log(`Wrote ${BASELINE}`);
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : null;
const problems = [];
const lines = rows.map((row) => {
  const base = baseline?.[row.name];
  let note = '';
  if (row.leaked.length > 0) {
    problems.push(`${row.name}: tree-shaking leak, contains markers of unrelated components (${row.leaked.join(', ')})`);
    note = '  ✗ leaks unrelated code';
  }
  if (base !== undefined && row.gzip > base * 1.1 && row.gzip - base > 300) {
    problems.push(`${row.name}: grew from ${base} to ${row.gzip} bytes gzip (limit +10 % and 300 B)`);
    note += `  ✗ was ${base}`;
  }
  return { ...row, line: `${row.name.padEnd(34)} ${String(row.min).padStart(8)} B min  ${String(row.gzip).padStart(7)} B gzip${note}` };
});

if (args.has('--json')) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  console.log('Probe (one import, minified, react/radix external)'.padEnd(34) + '      size     gzip');
  for (const row of lines) console.log(row.line);
  if (baseline === null) console.log('\nNo baseline yet: run `pnpm size --update` and commit scripts/size-baseline.json to enforce growth limits.');
}

if (problems.length > 0) {
  console.error(`\nsize: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
