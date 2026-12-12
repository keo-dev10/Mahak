#!/usr/bin/env node
/**
 * One-shot personalisation: replaces the GitHub-username placeholder and, optionally,
 * the npm scope across the repository.
 *
 *   pnpm rename --github my-user
 *   pnpm rename --github my-user --scope @my-org
 *   pnpm rename --github my-user --domain mahak.example.com
 *   pnpm rename --github my-user --dry
 *
 * Run it BEFORE the first `pnpm install` (otherwise delete pnpm-lock.yaml and reinstall).
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const SELF = fileURLToPath(import.meta.url);
const ROOT = resolve(SELF, '..', '..');

const PLACEHOLDER_USER = ['YOUR', 'GITHUB', 'USERNAME'].join('_');
const PLACEHOLDER_DOMAIN = ['YOUR', 'DOMAIN'].join('_');
const DEFAULT_SCOPE = ['@', 'mahak'].join('');

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.next', '.turbo', '.vercel', 'coverage']);
const TEXT_EXTENSIONS = new Set([
  '.json', '.md', '.mdx', '.ts', '.tsx', '.js', '.mjs', '.cjs', '.css', '.yml', '.yaml',
]);

const { values } = parseArgs({
  options: {
    github: { type: 'string' },
    scope: { type: 'string' },
    domain: { type: 'string' },
    dry: { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

if (values.help || (!values.github && !values.scope && !values.domain)) {
  console.log('Usage: pnpm rename [--github <username>] [--scope <@npm-scope>] [--domain <host>] [--dry]');
  process.exit(values.help ? 0 : 1);
}

if (values.github && !/^[a-zA-Z\d](?:[a-zA-Z\d-]{0,38})$/.test(values.github)) {
  console.error(`Invalid GitHub username: "${values.github}"`);
  process.exit(1);
}
if (values.scope && !/^@[a-z\d][a-z\d._-]*$/.test(values.scope)) {
  console.error(`Invalid npm scope: "${values.scope}" (expected something like @my-org)`);
  process.exit(1);
}

if (values.domain && !/^(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i.test(values.domain)) {
  console.error(`Invalid domain: "${values.domain}" (expected something like mahak.example.com, without https://)`);
  process.exit(1);
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (TEXT_EXTENSIONS.has(extname(entry))) yield full;
  }
}

const replacements = [];
if (values.domain) replacements.push([PLACEHOLDER_DOMAIN, values.domain]);
if (values.github) replacements.push([PLACEHOLDER_USER, values.github]);
if (values.scope && values.scope !== DEFAULT_SCOPE) {
  replacements.push([`${DEFAULT_SCOPE}/`, `${values.scope}/`]);
}

let changed = 0;
for (const file of walk(ROOT)) {
  if (file === SELF) continue;
  const original = readFileSync(file, 'utf8');
  const updated = replacements.reduce((text, [from, to]) => text.split(from).join(to), original);
  if (updated === original) continue;
  changed += 1;
  console.log(`${values.dry ? '[dry] ' : ''}updated ${relative(ROOT, file)}`);
  if (!values.dry) writeFileSync(file, updated);
}

console.log(`\n${changed} file(s) ${values.dry ? 'would be ' : ''}updated.`);
