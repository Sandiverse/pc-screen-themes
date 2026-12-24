import { defineConfig } from 'astro/config';

// Static gallery. `site` (used for canonical, hreflang and social image URLs): SITE_URL if set, else the
// production domain Vercel exposes during its builds, else the local dev server.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export default defineConfig({
  site: process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:4321'),
  trailingSlash: 'always',
});
