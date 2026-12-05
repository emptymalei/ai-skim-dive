import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import slidebook from './slidebook/integration.mjs';

export default defineConfig({
  integrations: [svelte(), slidebook()],
  build: { format: 'preserve', assets: 'assets' },
  devToolbar: { enabled: false },
});
