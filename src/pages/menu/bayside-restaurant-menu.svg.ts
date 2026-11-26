import type { APIRoute } from 'astro';
import { restaurantSheet } from '../../lib/sheets';

/** Downloadable copy of the menu sheet the Dining page inlines. */
export const GET: APIRoute = () =>
  new Response(restaurantSheet(), {
    // No Cache-Control: these build to static files and the host sets its
    // own headers, so the only thing a max-age here achieves is serving a
    // stale menu from the dev server after an edit.
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
