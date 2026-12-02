import { defineConfig } from 'vite';
// assets are inlined so the single-file preview can show the portrait
export default defineConfig({ base: './', build: { assetsInlineLimit: 120000 } });
