// Vite configuration: only the official React plugin, no other libraries.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // The lab shows real class names (Vehicle, Car...) read from cls.name.
        // Without this, minification would rename them to single letters.
        keepNames: true,
      },
    },
  },
});