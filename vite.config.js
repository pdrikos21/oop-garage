// Vite configuration: only the official React plugin, no other libraries.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // GitHub Pages serves the site from https://pdrikos21.github.io/oop-garage/,
  // so the production build must load its assets from that sub-folder.
  // The dev server keeps "/" so "npm run dev" works exactly as before.
  base: command === 'build' || isPreview ? '/oop-garage/' : '/',
  build: {
    rolldownOptions: {
      output: {
        // The lab shows real class names (Vehicle, Car...) read from cls.name.
        // Without this, minification would rename them to single letters.
        keepNames: true,
      },
    },
  },
}));