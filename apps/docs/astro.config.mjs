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
    // Stories import each component's own CSS; the page already has the full
    // stylesheet that ships, so a second copy would only upset the order
    plugins: [
      {
        name: 'one-stylesheet',
        enforce: 'pre',
        load: (id) => (/packages\/components\/src\/.*\.css$/.test(id) ? '' : undefined),
      },
    ],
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
