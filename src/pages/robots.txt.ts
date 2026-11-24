import type { APIRoute } from 'astro';

/**
 * robots.txt is generated rather than static so the pre-go-live preview on
 * github.io cannot be indexed (Agreement S.V.1 keeps the site on a private
 * preview link until the balance and domain are paid). If the preview were
 * indexed it would compete with the real domain afterwards.
 */
export const GET: APIRoute = ({ site }) => {
  const isPreview = site?.hostname.endsWith('github.io') ?? false;

  const body = isPreview
    ? ['User-agent: *', 'Disallow: /', ''].join('\n')
    : [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${new URL('sitemap-index.xml', site).href}`,
        '',
      ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
