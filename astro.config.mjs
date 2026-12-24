import { defineConfig } from 'astro/config';

// Static gallery. Set `site` to the final URL once it's deployed (used for canonical links).
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  trailingSlash: 'always',
});
