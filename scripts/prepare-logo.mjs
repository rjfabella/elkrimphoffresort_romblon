/**
 * prepare-logo.mjs
 *
 * The supplied logo is a 618x468 JPEG on a solid white background - not the
 * vector or transparent PNG the agreement asks for (S.III.1). Until the client
 * sends artwork, this script does what it honestly can:
 *
 *   - keys out the near-white background to produce a transparent PNG
 *   - trims the surrounding dead space
 *   - emits favicons and the Apple touch icon
 *
 * The result is usable at small sizes (favicon, footer mark) but will look soft
 * anywhere large. The header uses a typographic lockup instead. Replace this
 * the moment proper artwork arrives.
 *
 * Run: npm run media:logo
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
  'El Krimphoff Resort_s Information',
  'logo.jpeg',
);
const PUBLIC = path.join(ROOT, 'public');
const ASSETS = path.join(ROOT, 'src', 'assets', 'brand');

/** Pixels at or above this on all channels are treated as background. */
const WHITE_CUTOFF = 238;

async function keyOutWhite(file) {
  const img = sharp(file).ensureAlpha();
  const { width, height } = await img.metadata();
  const { data } = await img.raw().toBuffer({ resolveWithObject: true });

  // Straight alpha key. The logo artwork is flat vector-style colour on white,
  // so a hard cutoff is clean enough; a soft ramp avoids jagged edges.
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const luma = Math.min(r, g, b);
    if (luma >= WHITE_CUTOFF) {
      data[i + 3] = 0;
    } else if (luma > WHITE_CUTOFF - 24) {
      data[i + 3] = Math.round(((WHITE_CUTOFF - luma) / 24) * 255);
    }
  }

  return sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
}

async function main() {
  if (!existsSync(SRC)) {
    console.error(`\nLogo not found at:\n  ${SRC}\n`);
    console.error('REFERENCES/ is gitignored - this only runs where the');
    console.error('client material is present. Skipping.\n');
    process.exit(1);
  }

  await mkdir(PUBLIC, { recursive: true });
  await mkdir(ASSETS, { recursive: true });

  const keyed = await keyOutWhite(SRC);
  const trimmed = await sharp(keyed).trim({ threshold: 1 }).png().toBuffer();

  // Full transparent mark, upscaled modestly with a good kernel.
  await sharp(trimmed)
    .resize({ width: 1236, kernel: 'lanczos3', withoutEnlargement: false })
    .png({ compressionLevel: 9 })
    .toFile(path.join(ASSETS, 'logo.png'));

  // Small copy for embedding as base64 inside the generated price sheets.
  // The full logo.png is ~1 MB, which would dwarf the SVG it sits in.
  await sharp(trimmed)
    .resize({ width: 260, kernel: 'lanczos3' })
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(path.join(ASSETS, 'logo-sheet.png'));
  console.log('  src/assets/brand/logo-sheet.png');

  // Same file under public/, so the inlined price sheets can reference it by
  // URL instead of carrying ~18 KB of base64 on every page view. The
  // downloadable sheets still embed it, so they stand alone.
  await mkdir(path.join(PUBLIC, 'brand'), { recursive: true });
  await sharp(trimmed)
    .resize({ width: 260, kernel: 'lanczos3' })
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(path.join(PUBLIC, 'brand', 'logo-sheet.png'));
  console.log('  public/brand/logo-sheet.png');

  // Square, padded icon for favicons and social avatars.
  const square = await sharp(trimmed)
    .resize({ width: 448, height: 448, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 32, bottom: 32, left: 32, right: 32, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  for (const size of [16, 32, 48, 180, 192, 512]) {
    const name =
      size === 180 ? 'apple-touch-icon.png' : `favicon-${size}x${size}.png`;
    await sharp(square)
      .resize(size, size)
      // Apple touch icons must not be transparent - iOS renders them black.
      .flatten(size === 180 ? { background: '#FDFBF7' } : false)
      .png({ compressionLevel: 9 })
      .toFile(path.join(PUBLIC, name));
    console.log(`  public/${name}`);
  }

  await sharp(square).resize(32, 32).toFile(path.join(PUBLIC, 'favicon.ico'));
  console.log('  public/favicon.ico');
  console.log('  src/assets/brand/logo.png\n');
  console.log('NOTE: derived from a 618x468 JPEG. Replace once the client');
  console.log('supplies vector artwork (Agreement S.III.1).\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
