import { defineConfig } from 'astro/config';
import { site, base } from './config/site.mjs';

// configure-pages supplies the actual origin and base path, including custom domains.
export default defineConfig({
  output: 'static',
  site,
  base: base || '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
