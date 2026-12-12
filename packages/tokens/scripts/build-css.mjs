import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildTailwindCss, buildTokensCss } from '../dist/index.js';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
mkdirSync(dist, { recursive: true });

writeFileSync(resolve(dist, 'tokens.css'), buildTokensCss());
writeFileSync(resolve(dist, 'tailwind.css'), buildTailwindCss());

console.log('tokens: wrote dist/tokens.css and dist/tailwind.css');
