import { defineConfig, envField, passthroughImageService } from 'astro/config';
import vercel from '@astrojs/vercel';

// Every page is prerendered; only src/pages/api/ runs on the server (votes and download counts), through the
// Vercel adapter. `site` (used for canonical, hreflang and social image URLs): SITE_URL if set, else the
// production domain Vercel exposes during its builds, else the local dev server.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
// Designs that were two pages, full screen and for CAM's numbers, until 2026-12-27
const joined = ['en', 'es'].flatMap((lang) => ['jarvis', 'reactor', 'turbina', 'tunel'].map((d) => [`/${lang}/kraken/${d}-temp/`, `/${lang}/kraken/${d}/`]));

export default defineConfig({
  site: process.env.SITE_URL || (domain ? `https://${domain}` : 'http://localhost:4321'),
  trailingSlash: 'always',
  // the first cat, a single drawing, gave way to the cats in breeds the same day (2027-01-01)
  redirects: Object.fromEntries([...joined, ...['en', 'es'].map((lang) => [`/${lang}/kraken/gato/`, `/${lang}/kraken/gatos/#negro.full`])]),
  adapter: vercel(),
  image: { service: passthroughImageService() },   // no image processing here: keeps sharp (20 MB) out of the function
  env: {
    // Supabase (.env locally, project settings on Vercel). Without them the site works and simply hides the votes
    schema: {
      SUPABASE_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      SUPABASE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
