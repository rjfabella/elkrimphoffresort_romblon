/**
 * Price-sheet SVG generator.
 *
 * Produces a self-contained, printable price list in the site's own palette
 * and type, used two ways from one source:
 *   - inlined into the page, so the prices are real DOM text that guests can
 *     select, screen readers can read and search engines can index
 *   - served as a standalone .svg file for download
 *
 * Deliberately text, not paths. Converting to outlines would make the sheet
 * pixel-perfect everywhere but would also make it unsearchable and
 * unselectable, which for a menu is the whole point. The font stacks fall
 * back to the system serif and sans, so a downloaded copy opened on a machine
 * without Fraunces or Lexend still sets cleanly.
 *
 * Layout is computed, not measured: SVG has no text metrics at build time, so
 * widths come from a per-character estimate and the row design avoids needing
 * them - name on the left, price on the right, hairline rule underneath. No
 * dot leaders, which would need exact measurement and are not minimal anyway.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

/* -------------------------------------------------------------------------- */
/*  THEME - mirrors src/styles/global.css                                      */
/* -------------------------------------------------------------------------- */

const T = {
  sand: '#FDFBF7',
  sandLine: '#EDE4D6',
  ocean: '#0A2740',
  oceanMid: '#11395C',
  sunset: '#B35A20',
  ink: '#1A1714',
  inkSoft: '#6B635A',
  serif: "'Fraunces', Fraunces, Georgia, 'Times New Roman', serif",
  sans: "'Lexend', Lexend, 'Segoe UI', system-ui, -apple-system, sans-serif",
};

const DEFAULT_W = 1240;
const GUTTER = 56;

/* -------------------------------------------------------------------------- */
/*  TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export interface SheetRow {
  name: string;
  /** Right-hand column. Already formatted, e.g. "₱1,305" or "60 min · ₱600". */
  price?: string;
  /** Small line under the name. */
  note?: string;
  /** Bulleted lines under the name, for set meals and packages. */
  includes?: string[];
}

export interface SheetSection {
  title: string;
  note?: string;
  rows: SheetRow[];
}

export interface SheetOptions {
  title: string;
  subtitle: string;
  sections: SheetSection[];
  /** Lines printed in the footer band. */
  footer: string[];
  /** Small print above the footer band. */
  smallPrint?: string;
  columns?: number;
  /** Sheet width in px. The narrow single-column variant uses ~520. */
  width?: number;
  /**
   * URL to the logo. When given, the sheet references it instead of embedding
   * it, which keeps ~18 KB of base64 out of every page that inlines a sheet.
   * Omit for the downloadable copies, which must stand alone.
   */
  logoHref?: string;
}

/* -------------------------------------------------------------------------- */
/*  HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Rough advance width per character, as a fraction of font size. */
const CHAR = 0.5;

/** Greedy wrap using the estimate above. Good enough for notes and bullets. */
function wrap(text: string, fontSize: number, maxWidth: number): string[] {
  const perLine = Math.max(8, Math.floor(maxWidth / (fontSize * CHAR)));
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > perLine && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Space below a row's content before its separator rule, and below the rule
 * before the next row's baseline. A rule drawn any closer than ROW_LEAD sits
 * inside the next name's ascender and reads as an underline for the wrong
 * item.
 *
 * Plain one-line rows get the tight pair. A full menu is ~105 items, and at
 * the roomy spacing a single-column sheet ran past 6,000px.
 */
const GAP_TIGHT = 8;
const LEAD_TIGHT = 20;
const GAP_ROOMY = 14;
const LEAD_ROOMY = 26;
const spacing = (row: SheetRow) =>
  row.note || row.includes
    ? { gap: GAP_ROOMY, lead: LEAD_ROOMY }
    : { gap: GAP_TIGHT, lead: LEAD_TIGHT };

/** Height a row will occupy, so sections can be balanced across columns. */
function rowHeight(row: SheetRow, colWidth: number): number {
  const priceRoom = row.price ? row.price.length * 15 * CHAR + 24 : 0;
  const nameLines = wrap(row.name, 17, colWidth - priceRoom);
  // Must mirror the advances in the render loop below, or the column
  // balancing drifts and one column runs long.
  let h = nameLines.length * 22;
  if (row.note) h += wrap(row.note, 13, colWidth - 12).length * 17 + 4;
  if (row.includes) h += row.includes.length * 18 + 5;
  const { gap, lead } = spacing(row);
  return h + gap + lead;
}

function sectionHeight(section: SheetSection, colWidth: number): number {
  let h = 46; // title + rule
  if (section.note) h += 22;
  for (const row of section.rows) h += rowHeight(row, colWidth);
  return h + 26; // trailing space
}

/** Base64 logo, read once at build time. */
let logoCache: string | null = null;
function logoDataUri(): string {
  if (logoCache) return logoCache;
  const file = path.resolve(process.cwd(), 'src/assets/brand/logo-sheet.png');
  logoCache = `data:image/png;base64,${readFileSync(file).toString('base64')}`;
  return logoCache;
}

/* -------------------------------------------------------------------------- */
/*  RENDER                                                                     */
/* -------------------------------------------------------------------------- */

export function buildPriceSheet(opts: SheetOptions): string {
  const cols = opts.columns ?? 2;
  const W = opts.width ?? DEFAULT_W;
  // Narrow sheets cannot afford a 72px gutter on each side.
  const MARGIN = W < 700 ? 36 : 72;
  const gutter = cols > 1 ? GUTTER : 0;
  const colWidth = (W - MARGIN * 2 - gutter * (cols - 1)) / cols;

  // Greedy balance: each section goes to the column that is currently shortest.
  const columns: SheetSection[][] = Array.from({ length: cols }, () => []);
  const heights = new Array(cols).fill(0);
  for (const section of opts.sections) {
    const target = heights.indexOf(Math.min(...heights));
    columns[target].push(section);
    heights[target] += sectionHeight(section, colWidth);
  }

  const narrow = W < 700;
  const HEADER_H = narrow ? 228 : 276;
  const logoW = narrow ? 124 : 158;
  const titleSize = narrow ? 28 : 40;
  const titleY = narrow ? 164 : 196;
  const subY = narrow ? 188 : 223;
  const FOOTER_H = 108;
  const bodyH = Math.max(...heights);
  const H = Math.round(HEADER_H + bodyH + 54 + (opts.smallPrint ? 56 : 0) + FOOTER_H);

  const out: string[] = [];

  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title)} - ${esc(opts.subtitle)}">`,
    `<title>${esc(opts.title)}</title>`,
    `<desc>${esc(opts.subtitle)}</desc>`,
    `<rect width="${W}" height="${H}" fill="${T.sand}"/>`,
  );

  // --- Header band -------------------------------------------------------
  out.push(`<rect width="${W}" height="${HEADER_H - 36}" fill="${T.ocean}"/>`);
  const logoSrc = opts.logoHref ?? logoDataUri();
  out.push(
    `<image x="${(W - logoW) / 2}" y="${narrow ? 26 : 30}" width="${logoW}" href="${logoSrc}" xlink:href="${logoSrc}"/>`,
  );
  out.push(
    `<text x="${W / 2}" y="${titleY}" text-anchor="middle" font-family="${T.serif}" font-size="${titleSize}" font-weight="600" fill="#FFFFFF">${esc(opts.title)}</text>`,
    `<text x="${W / 2}" y="${subY}" text-anchor="middle" font-family="${T.sans}" font-size="${narrow ? 11 : 13}" letter-spacing="2.6" fill="#DCCDB8">${esc(opts.subtitle.toUpperCase())}</text>`,
  );

  // --- Columns -----------------------------------------------------------
  columns.forEach((sections, ci) => {
    const x = MARGIN + ci * (colWidth + gutter);
    let y = HEADER_H;

    for (const section of sections) {
      out.push(
        `<text x="${x}" y="${y}" font-family="${T.sans}" font-size="12" font-weight="600" letter-spacing="2.4" fill="${T.sunset}">${esc(section.title.toUpperCase())}</text>`,
      );
      y += 14;
      out.push(
        `<line x1="${x}" y1="${y}" x2="${x + colWidth}" y2="${y}" stroke="${T.sunset}" stroke-width="1.5" opacity="0.5"/>`,
      );
      y += 28;

      if (section.note) {
        out.push(
          `<text x="${x}" y="${y}" font-family="${T.sans}" font-size="13" fill="${T.inkSoft}">${esc(section.note)}</text>`,
        );
        y += 22;
      }

      for (const row of section.rows) {
        const priceRoom = row.price ? row.price.length * 15 * CHAR + 24 : 0;
        const nameLines = wrap(row.name, 17, colWidth - priceRoom);

        nameLines.forEach((line, i) => {
          out.push(
            `<text x="${x}" y="${y + i * 22}" font-family="${T.sans}" font-size="16" fill="${T.ink}">${esc(line)}</text>`,
          );
        });

        if (row.price) {
          out.push(
            `<text x="${x + colWidth}" y="${y}" text-anchor="end" font-family="${T.serif}" font-size="17" font-weight="600" fill="${T.oceanMid}">${esc(row.price)}</text>`,
          );
        }

        y += nameLines.length * 22;

        if (row.note) {
          for (const line of wrap(row.note, 13, colWidth - 12)) {
            y += 17;
            out.push(
              `<text x="${x}" y="${y}" font-family="${T.sans}" font-size="12.5" fill="${T.inkSoft}">${esc(line)}</text>`,
            );
          }
          y += 4;
        }

        if (row.includes) {
          for (const line of row.includes) {
            y += 18;
            out.push(
              `<text x="${x + 2}" y="${y}" font-family="${T.sans}" font-size="12.5" fill="${T.inkSoft}">${esc('· ' + line)}</text>`,
            );
          }
          y += 5;
        }

        const { gap, lead } = spacing(row);
        y += gap;
        out.push(
          `<line x1="${x}" y1="${y}" x2="${x + colWidth}" y2="${y}" stroke="${T.sandLine}" stroke-width="1"/>`,
        );
        y += lead;
      }

      y += 26;
    }
  });

  // --- Small print + footer ---------------------------------------------
  let fy = HEADER_H + bodyH + 20;
  if (opts.smallPrint) {
    for (const line of wrap(opts.smallPrint, 13, W - MARGIN * 2)) {
      out.push(
        `<text x="${W / 2}" y="${fy}" text-anchor="middle" font-family="${T.sans}" font-size="13" fill="${T.inkSoft}">${esc(line)}</text>`,
      );
      fy += 20;
    }
  }

  const footerY = H - FOOTER_H;
  out.push(`<rect y="${footerY}" width="${W}" height="${FOOTER_H}" fill="${T.ocean}"/>`);
  opts.footer.forEach((line, i) => {
    out.push(
      `<text x="${W / 2}" y="${footerY + 40 + i * 24}" text-anchor="middle" font-family="${T.sans}" font-size="14" fill="${i === 0 ? '#FFFFFF' : '#DCCDB8'}">${esc(line)}</text>`,
    );
  });

  out.push('</svg>');
  return out.join('\n');
}
