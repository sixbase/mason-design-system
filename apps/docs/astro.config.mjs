import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sixbase.github.io',
  // The workbench owns the root of the Pages site; the docs sit beside it
  base: '/mason-design-system/docs',
  integrations: [react()],
  output: 'static',
  server: { host: true, port: 4322 },
  vite: {
    // Vite 8 minifies CSS with Lightning CSS, which writes the scroll fade's
    // automatic animation-duration as 0s and so hides every fully visible slide
    build: { cssMinify: false },
    // Watch workspace package dist files for proper HMR in monorepo setup
    server: {
      watch: {
        // Ensure Vite watches dist directories in workspace packages
        ignored: ['!**/node_modules/@ds/**'],
      },
    },
    // Prevent Vite from pre-bundling workspace CSS — allows direct resolution
    optimizeDeps: {
      exclude: ['@ds/tokens', '@ds/components', '@ds/primitives'],
    },
  },
});
