/**
 * Turns the menu and spa data into price-sheet definitions.
 *
 * One source for both uses: the .svg endpoints under src/pages/menu/ serve
 * these for download, and the Dining and Amenities pages inline the same
 * output so the prices are real text in the page.
 */

import { buildPriceSheet, type SheetSection } from './price-sheet';
import { menu, menuUpdated } from '../data/menu';
import { bodyMassages, spaTreatments, spaPackages, spaNote, spaUpdated } from '../data/spa';
import { site } from '../data/site';
import { facilities } from '../data/facilities';

/**
 * Two variants from the same data:
 *   'wide'   - multi-column, 1240px. What you print or hand someone.
 *   'narrow' - single column, 520px. What the page displays, because it
 *              scales down to a 320px phone and still sets readable text.
 *              A 1240px sheet shrunk to a phone renders 16px type at 4px.
 */
export type SheetVariant = 'wide' | 'narrow';

/** "1305" -> "₱1,305" */
const php = (n: number) => `₱${n.toLocaleString('en-PH')}`;

const bayside = facilities.find((f) => f.slug === 'bayside-restaurant')!;
const spa = facilities.find((f) => f.slug === 'saltwater-spa')!;

/* -------------------------------------------------------------------------- */

export function restaurantSheet(variant: SheetVariant = 'wide', logoHref?: string): string {
  const sections: SheetSection[] = menu.map((s) => ({
    title: s.title,
    note: s.note,
    rows: s.sets
      ? s.sets.map((set) => ({
          name: set.name,
          price: php(set.price),
          includes: set.includes,
        }))
      : s.items.map((item) => ({
          name: item.name,
          price: item.price === null ? undefined : php(item.price),
          note: item.note,
        })),
  }));

  return buildPriceSheet({
    title: 'Bayside Restaurant',
    subtitle: 'The Flavor of Nature',
    sections,
    columns: variant === 'narrow' ? 1 : 3,
    width: variant === 'narrow' ? 520 : undefined,
    logoHref,
    smallPrint: `All prices in Philippine pesos and subject to change. Updated ${menuUpdated}.`,
    footer:
      variant === 'narrow'
        ? [bayside.phone!, 'Open 7:00 AM to 8:00 PM daily']
        : [
            `${bayside.phone}  ·  El Krimphoff Resort, ${site.location.barangay}, ${site.location.locality}`,
            'facebook.com/baysiderestaurantph  ·  Open 7:00 AM to 8:00 PM daily',
          ],
  });
}

/* -------------------------------------------------------------------------- */

const treatmentRows = (list: typeof bodyMassages) =>
  list.map((t) => {
    const durations = t.options.map((o) => `${o.minutes} mins`).join(' or ');
    return {
      name: t.name,
      price: t.options.map((o) => php(o.price)).join(' / '),
      note: `${durations}. ${t.description}`,
    };
  });

export function spaSheet(variant: SheetVariant = 'wide', logoHref?: string): string {
  const sections: SheetSection[] = [
    { title: 'Body Massages', rows: treatmentRows(bodyMassages) },
    { title: 'Treatments', rows: treatmentRows(spaTreatments) },
    {
      title: 'Promo Packages',
      rows: spaPackages.map((p) => ({
        name: `${p.ref}.  ${p.name}`,
        price: p.priceNote ? `${php(p.price)} ${p.priceNote}` : php(p.price),
        note: `${p.minutes} minutes`,
        includes: p.includes,
      })),
    },
  ];

  return buildPriceSheet({
    title: 'The Saltwater Massage & Spa',
    subtitle: 'Price List',
    sections,
    columns: variant === 'narrow' ? 1 : 2,
    width: variant === 'narrow' ? 520 : undefined,
    logoHref,
    smallPrint: `${spaNote} All prices in Philippine pesos. Updated ${spaUpdated}.`,
    footer:
      variant === 'narrow'
        ? [spa.phone!, 'Open 12:00 PM to 9:00 PM daily']
        : [
            `${spa.phone}  ·  El Krimphoff Resort, ${site.location.barangay}, ${site.location.locality}`,
            'Open 12:00 PM to 9:00 PM daily',
          ],
  });
}
