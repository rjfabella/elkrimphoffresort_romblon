import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { url } from '../lib/link';

/**
 * The web app manifest is generated rather than kept in public/.
 *
 * A static manifest carries literal root-absolute paths ("/favicon-192x192.png",
 * start_url "/"), and Astro does not rewrite the contents of files in public/.
 * On the pre-go-live preview at https://<user>.github.io/<repo>/ every one of
 * those paths resolves to the wrong place: the icons 404 and "add to home
 * screen" installs a shortcut to the owner's github.io root instead of the
 * resort. Routing it through url() makes it correct on both the subpath
 * preview and the custom domain.
 */
export const GET: APIRoute = () => {
  const manifest = {
    name: site.name,
    short_name: site.shortName,
    description: 'Seaside hotel and restaurant on Romblon Island, Philippines.',
    start_url: url('/'),
    scope: url('/'),
    display: 'standalone',
    background_color: '#FDFBF7',
    theme_color: '#1B4F7E',
    icons: [
      { src: url('/favicon-192x192.png'), sizes: '192x192', type: 'image/png' },
      { src: url('/favicon-512x512.png'), sizes: '512x512', type: 'image/png' },
      {
        src: url('/favicon-512x512.png'),
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
