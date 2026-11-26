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
 * Composites: resort photo -> darkening gradient -> brand lockup.
 *
 * THE LOCKUP IS BUILT HERE, NOT TAKEN FROM A FILE
 * -----------------------------------------------
 * It used to composite the client's logo.jpeg, which has "EL KRIMPHOFF" set
 * across the badge. That file is 618x468, the type overlaps the artwork, and
 * upscaled to 300 px on a share card it was visibly soft.
 *
 * Now the mark and the wordmark are separate: the high-resolution textless
 * mark from prepare-logo.mjs, with the name typeset beside it in the same
 * arrangement as the site header. Share cards are the one surface where
 * nothing else carries the resort's name - a card can be saved and reposted
 * with no title attached - so unlike the header and footer it does need a
 * wordmark of its own.
 *
 * The earlier version of this file refused to draw text with sharp, on the
 * grounds that font resolution varies between machines. That is true, but
 * these JPEGs are generated here and committed, never rebuilt in CI, so the
 * rendering happens exactly once on a machine whose fonts are known. Fraunces
 * and Lexend are webfonts and are not installed system-wide, so the lockup
 * asks for Georgia and Segoe UI - close in feel to the site's faces, present
 * on this machine, and only ever seen on their own rather than beside the
 * real thing. If the client wants the exact brand faces, the lockup needs
 * rendering through a browser instead.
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
const MARK = path.join(ROOT, 'src', 'assets', 'brand', 'logo-mark.png');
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

/** Lockup geometry and inset, bottom-left. */
const MARK_H = 104;
const GAP = 22;
const INSET = 56;

/**
 * Mark plus wordmark as a single RGBA layer, so the shadow below can be taken
 * from the alpha of the whole lockup rather than the mark alone - the thin
 * strokes of the type need lifting off a bright photo just as much.
 */
async function buildLockup() {
  const meta = await sharp(MARK).metadata();
  const markW = Math.round(MARK_H * ((meta.width ?? 1) / (meta.height ?? 1)));
  const mark = await sharp(MARK)
    .resize({ height: MARK_H, kernel: 'lanczos3' })
    .png()
    .toBuffer();

  const textX = markW + GAP;
  // Deliberately far wider than the text needs. Text that overflows an SVG's
  // viewport is CLIPPED, not expanded, and guessing the advance width of a
  // font this code cannot measure cost a card reading "El Krimphof". The
  // trim() below removes whatever transparent tail is left over.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${textX + 900}" height="${MARK_H}">
  <image href="data:image/png;base64,${mark.toString('base64')}" x="0" y="0" width="${markW}" height="${MARK_H}"/>
  <text x="${textX}" y="${Math.round(MARK_H * 0.58)}"
        font-family="Georgia, 'Times New Roman', serif" font-size="52" font-weight="700"
        fill="#FFFFFF">El Krimphoff</text>
  <text x="${textX + 3}" y="${Math.round(MARK_H * 0.88)}"
        font-family="'Segoe UI', Arial, sans-serif" font-size="19" letter-spacing="5.4"
        fill="#E8DCC8">RESORT &#183; ROMBLON</text>
</svg>`;

  // Trim the transparent tail left by guessing the text width, so the lockup
  // sits at a predictable distance from the card's left edge.
  return sharp(Buffer.from(svg)).png().trim({ threshold: 1 }).toBuffer();
}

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

  const logo = await buildLockup();
  const meta = await sharp(logo).metadata();
  const logoW = meta.width ?? 0;
  const logoH = meta.height ?? 0;

  /*
   * A soft shadow under the lockup. The scrim alone is not enough: these
   * photos range from a dark evening pavilion to a white dinner plate in full
   * light, and on the bright ones the thin strokes disappeared. Taking the
   * lockup's own alpha as a mask over black and blurring it gives a
   * silhouette that lifts it off any background.
   */
  const logoShadow = await sharp({
    create: { width: logoW, height: logoH, channels: 3, background: '#000000' },
  })
    .joinChannel(await sharp(logo).extractChannel('alpha').raw().toBuffer(), {
      raw: { width: logoW, height: logoH, channels: 1 },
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
