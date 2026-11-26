/**
 * prepare-logo.mjs
 *
 * The single brand-asset pipeline. Everything is built from the client's
 * Logo_NoText.png (1442x1091, supplied 26 Nov 2026): the mark without the
 * wordmark.
 *
 * WHY THE TEXTLESS FILE AND NOT logo.jpeg
 * ---------------------------------------
 * The original logo.jpeg is 618x468 and sets "EL KRIMPHOFF" in orange serif
 * ACROSS the badge, overlapping the wave and the island, with the word running
 * past the circle on both sides. It is not a lockup so much as type dropped on
 * top of artwork, and at favicon sizes it is a grey smear - a wordmark
 * rendered at 16 px cannot be legible, by definition.
 *
 * Every surface that used it also sets the resort's name in type right next to
 * it (header, footer) or prints it in the sheet footer (price sheets), so the
 * mark alone is both cleaner and more correct. The share cards are the one
 * place nothing else carries the name, and prepare-og.mjs handles that by
 * typesetting the wordmark beside the mark instead.
 *
 * Outputs:
 *   src/assets/brand/logo-mark.png   header and footer (900 px)
 *   src/assets/brand/logo-sheet.png  price sheets, embedded as base64 (260 px)
 *   public/brand/logo-sheet.png      price sheets, referenced by URL (260 px)
 *   public/favicon-{16,32,48,192,512}x*.png
 *   public/apple-touch-icon.png
 *   public/favicon.ico               a real multi-size ICO, see writeIco()
 *
 * Background removal lives in scripts/lib/key-logo.mjs - read the header there
 * before changing any of it.
 *
 * Run: npm run media:logo
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { keyOutBackground } from './lib/key-logo.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = path.join(
  ROOT,
  'REFERENCES',
  'EL KRIMPHOFF RESORT - PHOTOS',
  'Logo_NoText.png',
);
const PUBLIC = path.join(ROOT, 'public');
const ASSETS = path.join(ROOT, 'src', 'assets', 'brand');

/** Header shows it ~48 px tall, so 900 covers 3x and then some. */
const MARK_W = 900;
/** Price sheets draw it ~130 px wide; 260 covers 2x and keeps the base64 small. */
const SHEET_W = 260;

/**
 * sharp cannot encode ICO - given a .ico path it writes a PNG and says
 * nothing, which is how the old favicon.ico came to be a PNG wearing the
 * wrong extension. Browsers sniff the bytes so it worked, but anything that
 * trusts the extension (Windows shortcuts, some feed readers, older
 * crawlers) sees a corrupt icon.
 *
 * A real ICO is a tiny container: a 6-byte header, one 16-byte directory
 * entry per image, then the images. PNG-encoded entries have been valid since
 * Windows Vista and keep the alpha channel, so each size goes in as a PNG.
 */
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  let offset = 6 + images.length * 16;
  for (const { size, data } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // 0 means 256
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2); // palette size, 0 for truecolour
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += data.length;
  }

  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function main() {
  if (!existsSync(SRC)) {
    console.error(`\nBrand mark not found at:\n  ${SRC}\n`);
    console.error('REFERENCES/ is gitignored - this only runs where the');
    console.error('client material is present. Skipping.\n');
    process.exit(1);
  }

  await mkdir(PUBLIC, { recursive: true });
  await mkdir(path.join(PUBLIC, 'brand'), { recursive: true });
  await mkdir(ASSETS, { recursive: true });

  const keyed = await keyOutBackground(SRC);
  console.log(
    `\n  source ${keyed.width}x${keyed.height}, background cleared ${keyed.clearedPct}%`,
  );

  const trimmed = await sharp(keyed.buffer).trim({ threshold: 1 }).toBuffer();
  const tm = await sharp(trimmed).metadata();
  console.log(`  trimmed to ${tm.width}x${tm.height}\n`);

  // --- the mark itself -----------------------------------------------------
  await sharp(trimmed)
    .resize({ width: MARK_W, kernel: 'lanczos3', withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(ASSETS, 'logo-mark.png'));
  console.log('  src/assets/brand/logo-mark.png');

  // --- price sheets --------------------------------------------------------
  // Two copies of the same image: the downloadable sheet embeds it as base64
  // so the file stands alone, the inlined sheet references the public copy by
  // URL so each page view does not carry ~18 KB of base64.
  for (const target of [
    path.join(ASSETS, 'logo-sheet.png'),
    path.join(PUBLIC, 'brand', 'logo-sheet.png'),
  ]) {
    await sharp(trimmed)
      .resize({ width: SHEET_W, kernel: 'lanczos3' })
      .png({ compressionLevel: 9 })
      .toFile(target);
    console.log(`  ${path.relative(ROOT, target).replace(/\\/g, '/')}`);
  }

  // --- icons ---------------------------------------------------------------
  // Padded to a square with breathing room, because every platform that shows
  // a favicon or touch icon crops or rounds it to some degree.
  const square = await sharp(trimmed)
    .resize({
      width: 448,
      height: 448,
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .extend({
      top: 32,
      bottom: 32,
      left: 32,
      right: 32,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  for (const size of [16, 32, 48, 192, 512]) {
    await sharp(square)
      .resize(size, size, { kernel: 'lanczos3' })
      .png({ compressionLevel: 9 })
      .toFile(path.join(PUBLIC, `favicon-${size}x${size}.png`));
    console.log(`  public/favicon-${size}x${size}.png`);
  }

  // iOS composites the touch icon onto an opaque tile and renders any
  // transparency as black, so this one is flattened onto the site's sand.
  await sharp(square)
    .resize(180, 180, { kernel: 'lanczos3' })
    .flatten({ background: '#FDFBF7' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(PUBLIC, 'apple-touch-icon.png'));
  console.log('  public/apple-touch-icon.png');

  const icoSizes = [16, 32, 48];
  const icoImages = [];
  for (const size of icoSizes) {
    icoImages.push({
      size,
      data: await sharp(square)
        .resize(size, size, { kernel: 'lanczos3' })
        .png({ compressionLevel: 9 })
        .toBuffer(),
    });
  }
  await writeFile(path.join(PUBLIC, 'favicon.ico'), buildIco(icoImages));
  console.log(`  public/favicon.ico            (real ICO, ${icoSizes.join('/')} px)\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
