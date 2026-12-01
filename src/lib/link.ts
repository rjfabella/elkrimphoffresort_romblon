/**
 * Base-aware internal links.
 *
 * Production serves from the root of the custom domain, so BASE_URL is "/".
 * Before go-live the site lives on the private GitHub Pages preview at
 * https://<user>.github.io/<repo>/ (Agreement S.V.1), where BASE_URL is
 * "/<repo>/". Astro rewrites asset URLs for the base automatically but it
 * cannot rewrite hand-written hrefs, so every internal link goes through here.
 *
 *   url('/')        -> '/'            or '/elkrimphoffresort_romblon/'
 *   url('/rooms')   -> '/rooms'       or '/elkrimphoffresort_romblon/rooms'
 */

const BASE = import.meta.env.BASE_URL || '/';
const TRIMMED = BASE.replace(/\/+$/, '');

export function url(pathname: string): string {
  if (!pathname.startsWith('/')) return pathname;
  if (pathname === '/') return BASE.endsWith('/') ? BASE : `${BASE}/`;
  return `${TRIMMED}${pathname}`;
}

/**
 * Strips the base off the current pathname so route-matching logic can keep
 * comparing against clean paths like '/rooms'.
 */
export function routePath(pathname: string): string {
  let p = pathname;
  if (TRIMMED && p.startsWith(TRIMMED)) p = p.slice(TRIMMED.length);
  p = p.replace(/\/$/, '');
  return p || '/';
}
