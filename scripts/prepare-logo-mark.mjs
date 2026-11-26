/**
 * prepare-logo-mark.mjs
 *
 * Builds the textless brand mark used in the site header, from the client's
 * Logo_NoText.png (1442x1091, delivered 26 Nov 2026). This is a much better
 * source than the old logo.jpeg: 2.3x the resolution and no baked-in wordmark,
 * which matters because the header already sets "El Krimphoff / Resort -
 * Romblon" in type beside it. Two wordmarks side by side read as a mistake.
 *
 * WHY NOT THE SIMPLE WHITE KEY IN prepare-logo.mjs
 * ------------------------------------------------
 * That script drops every pixel at or above a brightness cutoff. It is fine for
 * the old logo, but this artwork uses white INSIDE the design:
 *
 *   - the sky showing through the top of the circle
 *   - the two palm silhouettes cut out of the orange island
 *   - the thin shoreline stripe between the sand and the water
 *
 * A global cutoff punches holes straight through all three.
 *
 * A plain flood fill from the border is not enough either. The badge is not a
 * closed shape: the palm crosses the circle at the top and the sand sweeps out
 * at the bottom left, so outside white leaks through those gaps and drains the
 * whole interior anyway. Rendered on the header that version falls apart - the
 * mountains float free and the circle loses its body.
 *
 * So the fill is run against an ERODED copy of the white mask. Eroding by SEAL
 * pixels closes any gap narrower than 2*SEAL, the fill can no longer squeeze
 * through, and the cleared region is then grown back out over white pixels to
 * undo the erosion so no white collar is left around the artwork. Compared 0,
 * 8 and 18 px: 0 is the broken version above, 18 starts bleeding white into
 * the notches between the palm fronds, 8 is exactly the drawn artwork.
 *
 * Edges are then softened: a pixel kept by the fill but sitting next to removed
 * background, and still bright, is part of the artwork's antialiased rim, so it
 * gets partial alpha. Without this the mark carries a hard white fringe that is
 * obvious against the navy header.
 *
 * Run: npm run media:logo-mark
 */

import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = path.join(
  ROOT,
  'REFERENCES',
  'EL KRIMPHOFF RESORT - PHOTOS',
  'Logo_NoText.png',
);
const ASSETS = path.join(ROOT, 'src', 'assets', 'brand');

/** A pixel this bright on every channel counts as background for the fill. */
const BG_CUTOFF = 232;
/** Rim pixels brighter than this get partial alpha, scaled to 255 at BG_CUTOFF. */
const RIM_FLOOR = 190;
/** Erosion radius used to seal gaps in the badge outline. See the header. */
const SEAL = 8;
/** Output width. The header shows it ~44px tall, so this is ample for 3x. */
const OUT_WIDTH = 900;

/**
 * Separable min-filter. A white pixel survives only if every pixel within R on
 * the same row, and then the same column, is also white. Separable because the
 * naive square window is O(R^2) per pixel, which at 1.5M pixels is a billion
 * operations for no reason.
 */
function erode(src, width, height, R) {
  if (R <= 0) return src;
  const tmp = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let ok = 1;
      for (let dx = -R; dx <= R; dx++) {
        const nx = x + dx;
        if (nx < 0 || nx >= width) continue;
        if (!src[y * width + nx]) {
          ok = 0;
          break;
        }
      }
      tmp[y * width + x] = ok;
    }
  }
  const out = new Uint8Array(width * height);
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let ok = 1;
      for (let dy = -R; dy <= R; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        if (!tmp[ny * width + x]) {
          ok = 0;
          break;
        }
      }
      out[y * width + x] = ok;
    }
  }
  return out;
}

/**
 * Removes only background-connected white, via an iterative flood fill from
 * every border pixel across a gap-sealed mask. Iterative, not recursive: 1.5M
 * pixels would blow the call stack.
 */
async function keyOutConnectedBackground(file) {
  const img = sharp(file).ensureAlpha();
  const { width, height } = await img.metadata();
  const { data } = await img.raw().toBuffer({ resolveWithObject: true });

  const bright = new Uint8Array(width * height);
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
    bright[p] =
      Math.min(data[i], data[i + 1], data[i + 2]) >= BG_CUTOFF ? 1 : 0;
  }

  // The fill may only travel through white that is SEAL pixels clear of the
  // artwork, which is what stops it leaking into the badge.
  const passable = erode(bright, width, height, SEAL);

  const background = new Uint8Array(width * height);
  const stack = [];
  const seed = (p) => {
    if (!background[p] && passable[p]) {
      background[p] = 1;
      stack.push(p);
    }
  };

  for (let x = 0; x < width; x++) {
    seed(x);
    seed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    seed(y * width);
    seed(y * width + width - 1);
  }

  while (stack.length) {
    const p = stack.pop();
    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) seed(p - 1);
    if (x < width - 1) seed(p + 1);
    if (y > 0) seed(p - width);
    if (y < height - 1) seed(p + width);
  }

  // Undo the erosion: grow the cleared region back out over white pixels, SEAL
  // steps, so the artwork is not left wearing a white collar SEAL px thick.
  let frontier = [];
  for (let p = 0; p < width * height; p++) if (background[p]) frontier.push(p);
  for (let step = 0; step < SEAL; step++) {
    const next = [];
    for (const p of frontier) {
      const x = p % width;
      const y = (p - x) / width;
      const grow = (n) => {
        if (!background[n] && bright[n]) {
          background[n] = 1;
          next.push(n);
        }
      };
      if (x > 0) grow(p - 1);
      if (x < width - 1) grow(p + 1);
      if (y > 0) grow(p - width);
      if (y < height - 1) grow(p + width);
    }
    frontier = next;
  }

  // Soften the rim before clearing, so the test reads original neighbours.
  const alpha = new Uint8Array(width * height).fill(255);
  for (let p = 0; p < width * height; p++) {
    if (background[p]) {
      alpha[p] = 0;
      continue;
    }
    const x = p % width;
    const y = (p - x) / width;
    const touchesBackground =
      (x > 0 && background[p - 1]) ||
      (x < width - 1 && background[p + 1]) ||
      (y > 0 && background[p - width]) ||
      (y < height - 1 && background[p + width]);
    if (!touchesBackground) continue;

    const i = p * 4;
    const luma = Math.min(data[i], data[i + 1], data[i + 2]);
    if (luma <= RIM_FLOOR) continue;
    alpha[p] = Math.round(((BG_CUTOFF - luma) / (BG_CUTOFF - RIM_FLOOR)) * 255);
  }

  for (let p = 0; p < width * height; p++) data[p * 4 + 3] = alpha[p];

  const cleared = background.reduce((n, v) => n + v, 0);
  return {
    buffer: await sharp(data, { raw: { width, height, channels: 4 } })
      .png()
      .toBuffer(),
    stats: {
      width,
      height,
      clearedPct: ((cleared / (width * height)) * 100).toFixed(1),
    },
  };
}

async function main() {
  if (!existsSync(SRC)) {
    console.error(`\nNot found:\n  ${SRC}\n`);
    console.error('REFERENCES/ is gitignored - this only runs where the');
    console.error('client material is present. Skipping.\n');
    process.exit(1);
  }

  await mkdir(ASSETS, { recursive: true });

  const { buffer, stats } = await keyOutConnectedBackground(SRC);
  console.log(
    `  source ${stats.width}x${stats.height}, background cleared: ${stats.clearedPct}%`,
  );

  const trimmed = await sharp(buffer).trim({ threshold: 1 }).toBuffer();
  const tm = await sharp(trimmed).metadata();
  console.log(`  trimmed to ${tm.width}x${tm.height}`);

  const out = path.join(ASSETS, 'logo-mark.png');
  await sharp(trimmed)
    .resize({ width: OUT_WIDTH, kernel: 'lanczos3', withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(out);

  const final = await sharp(out).metadata();
  console.log(`  src/assets/brand/logo-mark.png  ${final.width}x${final.height}`);
  console.log(
    `  aspect ${(final.width / final.height).toFixed(3)} - use for the header's width/height props\n`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
