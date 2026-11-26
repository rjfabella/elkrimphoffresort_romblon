import type { APIRoute } from 'astro';
import { spaSheet } from '../../lib/sheets';

/** Downloadable copy of the spa sheet the Amenities page inlines. */
export const GET: APIRoute = () =>
  new Response(spaSheet(), {
    // No Cache-Control: these build to static files and the host sets its
    // own headers, so the only thing a max-age here achieves is serving a
    // stale menu from the dev server after an edit.
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
