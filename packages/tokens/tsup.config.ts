import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  target: 'es2022',
  // Emits dist/tokens.css and dist/tailwind.css from the compiled tokens.
  onSuccess: 'node scripts/build-css.mjs',
});
