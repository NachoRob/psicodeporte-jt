import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  integrations: [react()],
  output: 'static',
  build: {
    // Inline all CSS into the HTML to remove render-blocking stylesheet requests.
    inlineStylesheets: 'always',
  },
});
