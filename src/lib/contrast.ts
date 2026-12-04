/**
 * Pick a readable foreground for an arbitrary background colour.
 *
 * The booking-channel chips paint their monogram on each platform's own brand
 * colour, and those span #11395C to #6AA6DC. One fixed foreground cannot serve
 * both ends: white on the Trip.com blue is 2.59:1 and white on the Airbnb
 * orange is 2.82:1, both well under the 4.5:1 that WCAG AA asks of text this
 * size, while ink on the Booking.com navy is 1.50:1 and worse. So the choice
 * is made per colour instead of guessed once.
 *
 * Kept deliberately small - sRGB relative luminance per WCAG 2.x, no colour
 * library. The inputs are a handful of opaque 6-digit hexes from our own data
 * file, not arbitrary user CSS.
 */

/** The two candidates. Both are brand tokens, not pure black and white. */
export const FG_LIGHT = '#FFFFFF';
export const FG_DARK = '#1A1714'; // --color-ink-900

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG relative luminance of an opaque `#rrggbb`. */
export function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two opaque `#rrggbb` colours, 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * The better of FG_LIGHT and FG_DARK on `background`.
 *
 * Returns whichever scores higher rather than switching at a fixed luminance
 * threshold: a threshold gets the mid-tones wrong, and the mid-tones are
 * exactly where these brand colours sit.
 */
export function readableOn(background: string): string {
  return contrastRatio(background, FG_LIGHT) >= contrastRatio(background, FG_DARK)
    ? FG_LIGHT
    : FG_DARK;
}
