/**
 * prepare-photos.mjs
 *
 * The client supplied 155 photos at ~30 megapixels (6708x4472), 1.7 GB in total.
 * Those originals live in REFERENCES/ and are gitignored - they must never be
 * committed.
 *
 * This script curates and pre-downscales them into src/assets/photos/, which IS
 * committed. Astro then generates the responsive AVIF/WebP variants at build
 * time from these intermediates.
 *
 * Two-stage on purpose:
 *   1. Here: 30 MP -> 2200 px long edge, q80 mozjpeg. ~300 KB each, ~30 MB total.
 *      Keeps the repo small and makes CI builds fast.
 *   2. Astro `<Image>`: 2200 px -> 400/800/1200/1600/2200 AVIF + WebP per use.
 *
 * Run: npm run media:photos
 */

import { readdir, mkdir, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = path.join(ROOT, 'REFERENCES', 'EL KRIMPHOFF RESORT - PHOTOS');
const OUT = path.join(ROOT, 'src', 'assets', 'photos');

/** Long-edge cap for the committed intermediates. */
const MAX_EDGE = 2200;
const QUALITY = 80;

/**
 * Source folder -> output category, with a cap on how many photos to carry
 * through. Caps keep the repo lean; the strongest images sort first by name.
 */
const CATEGORIES = [
  { from: 'Standard room',                     to: 'standard-room',      cap: 8 },
  { from: 'Double Room',                       to: 'double-room',        cap: 8 },
  { from: 'Family Suite',                      to: 'family-suite',       cap: 8 },
  { from: 'Deluxe Double Room',                to: 'deluxe-double-room', cap: 8 },
  { from: 'Bayside Restaurant',                to: 'restaurant',         cap: 12 },
  { from: 'The Saltwater Massage & Spa',       to: 'spa',                cap: 8 },
  { from: 'Pool',                              to: 'pool',               cap: 6 },
  { from: 'Casa Amihan',                       to: 'casa-amihan',        cap: 6 },
  { from: 'Isla Bonita',                       to: 'isla-bonita',        cap: 6 },
  { from: 'La Perla',                          to: 'la-perla',           cap: 8 },
  { from: 'property',                          to: 'property',           cap: 11 },
  { from: 'El Krimphoff Resort_s Information', to: 'information',        cap: 6 },
];

/** logo.jpeg is handled by prepare-logo, not as gallery content. */
const EXCLUDE = new Set(['logo.jpeg']);

/** "Property 10.jpg" must sort after "Property 9.jpg", not before it. */
const naturalSort = (a, b) =>
  a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

async function processCategory({ from, to, cap }) {
  const srcDir = path.join(SRC, from);
  if (!existsSync(srcDir)) {
    console.warn(`  ! missing source folder: ${from}`);
    return null;
  }

  const outDir = path.join(OUT, to);
  await mkdir(outDir, { recursive: true });

  const files = (await readdir(srcDir))
    .filter((f) => /\.(jpe?g|png)$/i.test(f) && !EXCLUDE.has(f))
    .sort(naturalSort)
    .slice(0, cap);

  let bytesIn = 0;
  let bytesOut = 0;
  const written = [];

  for (const [i, file] of files.entries()) {
    const inPath = path.join(srcDir, file);
    // Numeric prefix preserves curation order in the generated gallery.
    const outName = `${String(i + 1).padStart(2, '0')}-${slugify(file)}.jpg`;
    const outPath = path.join(outDir, outName);

    bytesIn += (await stat(inPath)).size;

    await sharp(inPath)
      // Honour the EXIF orientation flag, then drop all metadata: these are
      // guest-facing images and the originals carry GPS and camera serials.
      .rotate()
      .resize({
        width: MAX_EDGE,
        height: MAX_EDGE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality: QUALITY, mozjpeg: true, progressive: true })
      .toFile(outPath);

    bytesOut += (await stat(outPath)).size;
    written.push(outName);
  }

  const mb = (n) => (n / 1e6).toFixed(1);
  console.log(
    `  ${to.padEnd(20)} ${String(files.length).padStart(2)} photos  ` +
      `${mb(bytesIn).padStart(6)} MB -> ${mb(bytesOut).padStart(5)} MB`,
  );

  return { category: to, count: files.length, bytesIn, bytesOut, files: written };
}

async function main() {
  if (!existsSync(SRC)) {
    console.error(`\nSource photos not found at:\n  ${SRC}\n`);
    console.error('REFERENCES/ is gitignored, so this script only runs on a');
    console.error('machine that has the client material. Skipping.\n');
    process.exit(1);
  }

  console.log(`\nCurating photos -> ${MAX_EDGE}px long edge, q${QUALITY}\n`);

  const results = [];
  for (const cat of CATEGORIES) {
    const r = await processCategory(cat);
    if (r) results.push(r);
  }

  const totalIn = results.reduce((s, r) => s + r.bytesIn, 0);
  const totalOut = results.reduce((s, r) => s + r.bytesOut, 0);
  const totalCount = results.reduce((s, r) => s + r.count, 0);

  console.log(
    `\n  ${'TOTAL'.padEnd(20)} ${String(totalCount).padStart(2)} photos  ` +
      `${(totalIn / 1e6).toFixed(1)} MB -> ${(totalOut / 1e6).toFixed(1)} MB ` +
      `(${(100 - (totalOut / totalIn) * 100).toFixed(1)}% smaller)\n`,
  );

  await writeFile(
    path.join(OUT, 'manifest.json'),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        maxEdge: MAX_EDGE,
        quality: QUALITY,
        categories: Object.fromEntries(results.map((r) => [r.category, r.files])),
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
