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
 * Source folder -> output category.
 *
 * `pick` is an ORDERED list of the number in each source filename
 * ("Restaurant 13.jpg" -> 13). Order is the curation order: the first entry
 * becomes the category hero used by cards and page heroes, so it must be the
 * strongest image, and the rest follow in gallery order.
 *
 * These are chosen by eye, not by filename. An earlier pass took "first N by
 * name" and that was a mistake: the client numbers photos in shooting order,
 * so for Bayside Restaurant it kept twelve arrival-and-greeting snapshots and
 * dropped all sixteen plated-food photographs, which are the entire reason a
 * restaurant page exists. Same story for the Family Suite, where the loft
 * interiors that prove the two-floor layout sort after the exteriors.
 *
 * `cap` is only the fallback for a category with no explicit picks.
 *
 * `pickFiles` is the third option, for a folder whose filenames carry no
 * trailing number for `pick` to address - see Seabean Cafe below. It lists
 * exact source filenames in curation order, each with the slug to write it
 * out under, so the committed intermediates stay readable.
 */
const CATEGORIES = [
  {
    from: 'Standard room',
    to: 'standard-room',
    pick: [5, 7, 8, 4, 1, 2, 3, 6],
  },
  {
    from: 'Double Room',
    to: 'double-room',
    pick: [7, 8, 6, 5, 1, 2, 3, 4],
  },
  {
    from: 'Family Suite',
    to: 'family-suite',
    // 2 = the A-frame cottages, the most distinctive thing about this room
    // type. 13/15/16 are the loft, sitting area and dining table upstairs.
    pick: [2, 13, 15, 16, 8, 19, 1, 14],
  },
  {
    from: 'Deluxe Double Room',
    to: 'deluxe-double-room',
    pick: [1, 10, 8, 3, 11, 2, 12, 15],
  },
  {
    from: 'Bayside Restaurant',
    to: 'restaurant',
    // Food first. 13/17/14/12/20/23/24/28 are plated dishes, 10 is the drinks
    // tray, 25-27 the evening dining room, 2 the entrance.
    pick: [13, 17, 14, 12, 20, 23, 24, 28, 19, 22, 10, 25, 26, 27, 2],
  },
  {
    from: 'The Saltwater Massage & Spa',
    to: 'spa',
    // 8 = the made-up massage bed, which reads as "spa" instantly.
    pick: [8, 7, 2, 3, 6, 5, 1, 4],
  },
  {
    from: 'Pool',
    to: 'pool',
    pick: [2, 5, 3, 4],
  },
  {
    from: 'Casa Amihan',
    to: 'casa-amihan',
    pick: [1, 2, 8, 3, 4, 6],
  },
  {
    from: 'Isla Bonita',
    to: 'isla-bonita',
    pick: [1, 2, 3, 5, 4, 6],
  },
  {
    from: 'La Perla',
    to: 'la-perla',
    // 7 = the candlelit table set for two, which is what this venue is for.
    pick: [7, 1, 6, 5, 2, 3, 4, 8],
  },
  {
    from: 'property',
    to: 'property',
    // 2 = the jetty over the turquoise shallows, the best single frame in the
    // whole set. 9 = the heart sculpture framing the sea. 10 = the garden and
    // gazebo, which stands in for El Jardin until that venue is shot.
    pick: [2, 9, 10, 11, 1, 3, 8, 7, 4, 5, 6],
  },
  {
    from: 'El Krimphoff Resort_s Information',
    to: 'information',
    // 1 = the resort signage.
    pick: [1, 2, 4, 5, 3, 6],
  },
  {
    /*
     * Supplied 4 Dec 2026, and the only folder that came off Facebook rather
     * than out of the photographer's set: the filenames are upload IDs with
     * no trailing number, so `pick` cannot address them and `cap` would order
     * them by a meaningless ID. Hence pickFiles, which also gives them names
     * a human can read in the gallery.
     *
     * Order is curation order. The driftwood shot leads because it is the
     * only one that places the cafe at the sea, which is the whole point of
     * a coffee house at a seaside resort; the rest run food, drinks, room.
     */
    from: 'Seabean Cafe',
    to: 'seabean',
    pickFiles: [
      {
        file: '470820293_122173668794061427_1939030092372802751_n.jpg',
        as: 'drinks-by-the-sea',
      },
      {
        file: '471342362_122173661660061427_7801360905017181911_n.jpg',
        as: 'pastries-and-cold-drinks',
      },
      {
        file: '649610722_122223703610061427_3628089520487512620_n.jpg',
        as: 'blended-drinks-tray',
      },
      {
        file: '471201172_122173661492061427_786669346040107138_n.jpg',
        as: 'coffee-in-the-window',
      },
    ],
  },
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

/** "Restaurant 13.jpg" -> 13. Returns null when there is no trailing number. */
const fileNumber = (name) => {
  const m = name.replace(/\.[^.]+$/, '').match(/(\d+)\s*$/);
  return m ? Number(m[1]) : null;
};

async function processCategory({ from, to, cap, pick, pickFiles }) {
  const srcDir = path.join(SRC, from);
  if (!existsSync(srcDir)) {
    console.warn(`  ! missing source folder: ${from}`);
    return null;
  }

  const outDir = path.join(OUT, to);
  await mkdir(outDir, { recursive: true });

  const available = (await readdir(srcDir)).filter(
    (f) => /\.(jpe?g|png)$/i.test(f) && !EXCLUDE.has(f),
  );

  let files;
  /** Output slug per source file, when pickFiles named one. */
  const slugFor = new Map();
  if (pickFiles?.length) {
    const have = new Set(available);
    files = [];
    for (const { file, as } of pickFiles) {
      if (!have.has(file)) {
        console.warn(`  ! ${to}: no source photo named ${file}`);
        continue;
      }
      files.push(file);
      slugFor.set(file, as);
    }
  } else if (pick?.length) {
    const byNumber = new Map();
    for (const f of available) {
      const n = fileNumber(f);
      if (n !== null && !byNumber.has(n)) byNumber.set(n, f);
    }
    files = [];
    for (const n of pick) {
      const f = byNumber.get(n);
      if (f) files.push(f);
      else console.warn(`  ! ${to}: no source photo numbered ${n}`);
    }
  } else {
    files = available.sort(naturalSort).slice(0, cap);
  }

  let bytesIn = 0;
  let bytesOut = 0;
  const written = [];

  for (const [i, file] of files.entries()) {
    const inPath = path.join(srcDir, file);
    // Numeric prefix preserves curation order in the generated gallery.
    const outName = `${String(i + 1).padStart(2, '0')}-${slugFor.get(file) ?? slugify(file)}.jpg`;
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
