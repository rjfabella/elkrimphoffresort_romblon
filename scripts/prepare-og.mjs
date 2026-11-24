/**
 * prepare-og.mjs
 *
 * Builds the 1200x630 social share images referenced by the OpenGraph and
 * Twitter card tags (Agreement S.II.9, "social share previews").
 *
 * One per section rather than a single generic card: Facebook and Messenger
 * are how this resort is actually shared, and a plate of food when someone
 * sends the Dining page, or the right room when someone sends a room page,
 * does far more than the same logo card every time.
 *
 * Composites: resort photo -> darkening gradient -> logo lockup.
 * No text is drawn with sharp: SVG text rendering depends on system fonts and
 * would differ between this machine and CI. The logo carries the wordmark.
 *
 * Run: npm run media:og
 */

import { mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const PHOTOS = path.join(ROOT, 'src', 'assets', 'photos');
const LOGO = path.join(ROOT, 'src', 'assets', 'brand', 'logo.png');
const OUT = path.join(ROOT, 'public');

const W = 1200;
const H = 630;

/**
 * output name -> [category, index into the curated order].
 * Indices mirror the lead photos the pages themselves use, so a shared link
 * previews the same image the visitor then lands on.
 */
const TARGETS = {
  'og-default': ['property', 0], // the jetty over the turquoise shallows
  'og-rooms': ['deluxe-double-room', 0],
  'og-dining': ['restaurant', 0], // a plated dish
  'og-amenities': ['spa', 0],
  'og-events': ['la-perla', 0], // the candlelit table for two
  'og-gallery': ['la-perla', 1], // the flagged bridge
  'og-contact': ['information', 0], // the resort signage
  'og-book': ['family-suite', 0],
  'og-room-standard-room': ['standard-room', 0],
  'og-room-double-room': ['double-room', 0],
  'og-room-family-suite': ['family-suite', 0],
  'og-room-deluxe-double-room': ['deluxe-double-room', 0],
};

/**
 * The scrim only has to make the corner the logo sits in legible. An earlier
 * version darkened the whole frame and dropped the logo dead centre, which on
 * the Dining card meant a plate of food with a badge planted on top of it.
 * The photo is what earns the click; the logo only needs to say whose it is.
 */
const gradient = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="1" x2="0.35" y2="0">
      <stop offset="0%"   stop-color="#0A2740" stop-opacity="0.80"/>
      <stop offset="42%"  stop-color="#0A2740" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#0A2740" stop-opacity="0.05"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>
</svg>`);

/** Logo size and inset, bottom-left. */
const LOGO_W = 300;
const INSET = 56;

/** Curated photos sort by their numeric prefix, so index = curation order. */
async function photoAt(category, index) {
  const dir = path.join(PHOTOS, category);
  if (!existsSync(dir)) return null;
  const files = (await readdir(dir))
    .filter((f) => /\.jpe?g$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return files[index] ? path.join(dir, files[index]) : (files[0] ?? null);
}

async function main() {
  if (!existsSync(PHOTOS)) {
    console.error(`\nCurated photos not found at:\n  ${PHOTOS}`);
    console.error('Run `npm run media:photos` first.\n');
    process.exit(1);
  }

  await mkdir(OUT, { recursive: true });

  const logo = await sharp(LOGO).resize({ width: LOGO_W }).toBuffer();
  const meta = await sharp(logo).metadata();
  const logoH = meta.height ?? 0;

  /*
   * A soft shadow under the logo. The scrim alone is not enough: these photos
   * range from a dark evening pavilion to a white dinner plate in full light,
   * and on the bright ones the thin "EL" strokes disappeared. Taking the
   * logo's own alpha as a mask over black and blurring it gives a silhouette
   * that lifts the mark off any background.
   */
  const logoShadow = await sharp({
    create: { width: meta.width ?? LOGO_W, height: logoH, channels: 3, background: '#000000' },
  })
    .joinChannel(await sharp(logo).extractChannel('alpha').raw().toBuffer(), {
      raw: { width: meta.width ?? LOGO_W, height: logoH, channels: 1 },
    })
    .blur(9)
    .png()
    .toBuffer();
  let made = 0;

  for (const [name, [category, index]] of Object.entries(TARGETS)) {
    const photo = await photoAt(category, index);
    if (!photo) {
      console.warn(`  ! ${name}: no photo for ${category}[${index}]`);
      continue;
    }

    await sharp(photo)
      .resize(W, H, { fit: 'cover', position: 'attention' })
      .composite([
        { input: gradient, top: 0, left: 0 },
        { input: logoShadow, top: H - logoH - INSET + 3, left: INSET + 1 },
        { input: logoShadow, top: H - logoH - INSET + 3, left: INSET + 1 },
        { input: logo, top: H - logoH - INSET, left: INSET },
      ])
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(path.join(OUT, `${name}.jpg`));

    console.log(`  public/${name}.jpg`.padEnd(42) + `${category}[${index}]`);
    made++;
  }

  console.log(`\n  ${made} share images, ${W}x${H}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
