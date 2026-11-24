/**
 * prepare-og.mjs
 *
 * Builds the 1200x630 social share image referenced by the OpenGraph and
 * Twitter card tags (Agreement S.II.9, "social share previews").
 *
 * Composites: resort photo -> darkening gradient -> logo lockup.
 * No text is drawn with sharp: SVG text rendering depends on system fonts and
 * would differ between this machine and CI. The logo already carries the
 * wordmark, so it carries the brand on its own.
 *
 * Run: npm run media:og
 */

import { mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const PHOTO_DIR = path.join(ROOT, 'src', 'assets', 'photos', 'property');
const LOGO = path.join(ROOT, 'src', 'assets', 'brand', 'logo.png');

/**
 * Resolve the base photo by position rather than by name - the curated
 * filenames derive from the client's originals, which include typos
 * ("Proerpty 11.jpeg"), so a hard-coded name is brittle.
 */
async function resolvePhoto() {
  if (!existsSync(PHOTO_DIR)) return null;
  const files = (await readdir(PHOTO_DIR))
    .filter((f) => /\.jpe?g$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return files.length ? path.join(PHOTO_DIR, files[1] ?? files[0]) : null;
}
const OUT = path.join(ROOT, 'public', 'og-default.jpg');

const W = 1200;
const H = 630;

const gradient = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#0A2740" stop-opacity="0.35"/>
      <stop offset="55%"  stop-color="#0A2740" stop-opacity="0.60"/>
      <stop offset="100%" stop-color="#0A2740" stop-opacity="0.88"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>
</svg>`);

async function main() {
  const PHOTO = await resolvePhoto();
  if (!PHOTO) {
    console.error(`\nNo curated property photos found in:\n  ${PHOTO_DIR}`);
    console.error('Run `npm run media:photos` first.\n');
    process.exit(1);
  }

  await mkdir(path.dirname(OUT), { recursive: true });

  const logo = await sharp(LOGO)
    .resize({ width: 460, withoutEnlargement: false })
    .toBuffer();

  await sharp(PHOTO)
    .resize(W, H, { fit: 'cover', position: 'attention' })
    .composite([
      { input: gradient, top: 0, left: 0 },
      { input: logo, gravity: 'center' },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(OUT);

  console.log(`  public/og-default.jpg  (${W}x${H})\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
