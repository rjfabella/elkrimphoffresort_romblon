// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * Production runs on the custom domain at the site root.
 * The pre-go-live preview runs on github.io under the repo path, so the GitHub
 * Actions workflow sets BASE_PATH to the repo name.
 *
 * Nothing sets a preview flag: Base.astro and robots.txt.ts both decide from
 * Astro.site's hostname, so anything served from github.io is noindexed and
 * disallowed automatically. Agreement §V.1 keeps the site on an unlisted
 * preview link until the balance and the domain are paid.
 */
const SITE = process.env.SITE_URL ?? 'https://elkrimphoffresort.com';
const BASE = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin'),
      changefreq: 'monthly',
      lastmod: new Date(),
      /**
       * Priority is a hint about importance WITHIN this site, not a ranking
       * lever - but it is the one thing a sitemap can say about which pages
       * are worth recrawling first. The home page, the rooms index and the
       * booking hub are what the resort is trying to be found for; the house
       * rules are a page guests read after they have already arrived at it.
       *
       * @param {{ url: string } & Record<string, unknown>} item
       */
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/\/$/, '') || '/';
        const priority =
          path === '/'
            ? 1
            : path === '/rooms' || path === '/book'
              ? 0.9
              : path.startsWith('/rooms/')
                ? 0.8
                : path === '/house-rules'
                  ? 0.4
                  : 0.7;
        return { ...item, priority };
      },
    }),
  ],
  image: {
    /**
     * Deliberately NOT setting `layout`/`responsiveStyles`.
     *
     * A global layout makes Astro inject `height:auto` (and friends) inline on
     * every <Image>, which beats the `h-full object-cover` used by the
     * absolutely-positioned hero fills and makes them overflow their section.
     * Every <Image> in this project passes explicit `widths` + `sizes`, so we
     * keep full control of sizing in CSS instead.
     */
  },
  vite: {
    plugins: [tailwindcss()],
    build: { cssMinify: 'lightningcss' },
  },
});
