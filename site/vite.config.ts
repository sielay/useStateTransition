import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// The demo imports the hook from the source, so the site always shows the
// code in this commit.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: '/useStateTransition/',
  plugins: [react()],
  resolve: {
    alias: {
      usestatetransition: fileURLToPath(new URL('../src/index.ts', import.meta.url))
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
