import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Prefer the TypeScript sources so the legacy .js files merged into src/
    // never shadow the rebuilt app (e.g. src/App.tsx over src/App.js).
    extensions: ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
  },
  build: {
    outDir: 'dist',
  },
});
