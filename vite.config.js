import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` makes the build work on GitHub Pages (any repo name) and when opened from a sub-folder.
export default defineConfig({
  base: './',
  plugins: [react()],
});
