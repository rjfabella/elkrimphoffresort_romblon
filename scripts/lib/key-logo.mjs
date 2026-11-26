/**
 * key-logo.mjs
 *
 * Removes the white background from the client's brand mark and returns a
 * transparent PNG buffer. Shared by prepare-logo.mjs and prepare-og.mjs.
 *
 * WHY THIS IS NOT A ONE-LINE BRIGHTNESS KEY
 * -----------------------------------------
 * The artwork uses white INSIDE the design: the sky showing through the top of
 * the circle, the two palm silhouettes cut out of the orange island, and the
 * thin shoreline stripe between the sand and the water. Dropping every pixel
 * above a brightness cutoff punches holes straight through all three.
 *
 * A plain flood fill inward from the border is not enough either. The badge is
 * not a closed shape - the palm crosses the circle at the top and the sand
 * sweeps out at the bottom left - so outside white leaks through those gaps
 * and drains the interior anyway. Rendered at size that version falls apart:
 * the mountains float free and the circle loses its body.
 *
 * So the fill is run against an ERODED copy of the white mask. Eroding by
 * `seal` pixels closes any gap narrower than 2*seal, the fill can no longer
 * squeeze through, and the cleared region is then grown back out over white
 * pixels to undo the erosion so no white collar is left around the artwork.
 *
 * Compared 0, 8 and 18 px on the supplied file: 0 is the broken version above,
 * 18 begins bleeding white into the notches between the palm fronds, 8 is
 * exactly the drawn artwork.
 */

import sharp from 'sharp';

/** A pixel this bright on every channel counts as background. */
export const BG_CUTOFF = 232;
/** Rim pixels brighter than this get partial alpha, reaching 0 at BG_CUTOFF. */
export const RIM_FLOOR = 190;
/** Erosion radius used to seal gaps in the badge outline. */
export const SEAL = 8;

/**
 * Separable min-filter. A white pixel survives only if every pixel within R on
 * its row, and then its column, is also white. Separable because the naive
 * square window is O(R^2) per pixel - at 1.5M pixels and R=8 that is 400M
 * comparisons for a result two passes get in 25M.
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
 * @returns {Promise<{buffer: Buffer, width: number, height: number, clearedPct: string}>}
 *          the keyed PNG, untrimmed.
 */
export async function keyOutBackground(file, opts = {}) {
  const cutoff = opts.cutoff ?? BG_CUTOFF;
  const rimFloor = opts.rimFloor ?? RIM_FLOOR;
  const seal = opts.seal ?? SEAL;

  const img = sharp(file).ensureAlpha();
  const { width, height } = await img.metadata();
  const { data } = await img.raw().toBuffer({ resolveWithObject: true });

  const bright = new Uint8Array(width * height);
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
    bright[p] = Math.min(data[i], data[i + 1], data[i + 2]) >= cutoff ? 1 : 0;
  }

  // The fill may only travel through white that is `seal` px clear of the
  // artwork, which is what stops it leaking into the badge.
  const passable = erode(bright, width, height, seal);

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

  // Iterative, not recursive: 1.5M pixels would blow the call stack.
  while (stack.length) {
    const p = stack.pop();
    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) seed(p - 1);
    if (x < width - 1) seed(p + 1);
    if (y > 0) seed(p - width);
    if (y < height - 1) seed(p + width);
  }

  // Undo the erosion: grow the cleared region back out over white pixels so
  // the artwork is not left wearing a white collar `seal` px thick.
  let frontier = [];
  for (let p = 0; p < width * height; p++) if (background[p]) frontier.push(p);
  for (let step = 0; step < seal; step++) {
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

  // Soften the rim. Computed before clearing so the neighbour test reads the
  // original mask, not one being mutated underneath it.
  const alpha = new Uint8Array(width * height).fill(255);
  for (let p = 0; p < width * height; p++) {
    if (background[p]) {
      alpha[p] = 0;
      continue;
    }
    const x = p % width;
    const y = (p - x) / width;
    const touches =
      (x > 0 && background[p - 1]) ||
      (x < width - 1 && background[p + 1]) ||
      (y > 0 && background[p - width]) ||
      (y < height - 1 && background[p + width]);
    if (!touches) continue;

    const i = p * 4;
    const luma = Math.min(data[i], data[i + 1], data[i + 2]);
    if (luma <= rimFloor) continue;
    alpha[p] = Math.round(((cutoff - luma) / (cutoff - rimFloor)) * 255);
  }

  let cleared = 0;
  for (let p = 0; p < width * height; p++) {
    data[p * 4 + 3] = alpha[p];
    if (!alpha[p]) cleared++;
  }

  return {
    buffer: await sharp(data, { raw: { width, height, channels: 4 } })
      .png()
      .toBuffer(),
    width,
    height,
    clearedPct: ((cleared / (width * height)) * 100).toFixed(1),
  };
}
