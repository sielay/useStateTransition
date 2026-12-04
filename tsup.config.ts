import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  target: 'es2019',
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['react']
});
