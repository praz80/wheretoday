import { defineConfig } from 'vite';
import { devvit } from '@devvit/start/vite';

// Vanilla-JS client (no React/Tailwind): the devvit() plugin alone builds
// the web entrypoints from devvit.json plus the server bundle.
export default defineConfig({
  plugins: [devvit()],
});
