import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://nachorob.github.io',
  base: '/psicodeporte-jt',
  integrations: [react()],
  output: 'static',
  build: {
    // Inline all CSS into the HTML to remove render-blocking stylesheet requests.
    inlineStylesheets: 'always',
  },
});
