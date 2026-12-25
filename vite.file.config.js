// Second build: one classic (non-module) script, standalone/game.js, so index.html works when double-clicked (file://).
// Chrome refuses module files and fetch() on file:// pages; a classic script with embedded data still works.
import { defineConfig } from 'vite';
export default defineConfig({
  publicDir: false,
  build: {
    target: 'es2022', outDir: 'standalone', emptyOutDir: true, chunkSizeWarningLimit: 4000,
    lib: { entry: 'src/main.js', formats: ['iife'], name: 'HotelBellmont', fileName: () => 'game.js' },
  },
});
