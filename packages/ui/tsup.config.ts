import { readFileSync, writeFileSync } from 'node:fs';

import { defineConfig } from 'tsup';

const DIRECTIVE = '"use client";';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  target: 'es2022',
  // Components use hooks and browser APIs; this lets them be imported from Next.js server files.
  banner: { js: DIRECTIVE },
  // `dependencies` and `peerDependencies` are external by default.
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
  // Tree-shaking can drop the banner, so make sure the directive is the first line of both outputs.
  async onSuccess() {
    for (const file of ['dist/index.js', 'dist/index.cjs']) {
      const code = readFileSync(file, 'utf8');
      if (!/^\s*(['"])use client\1/.test(code)) writeFileSync(file, `${DIRECTIVE}\n${code}`);
    }
  },
});