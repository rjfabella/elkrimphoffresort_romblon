/**
 * Amenities and facilities.
 * Source: "El Krimphoff Resort - BUSINESS DETAILS.docx".
 *
 * The restaurant and the spa each had their own mobile number on that sheet.
 * On 1 Dec 2026 the client folded both into site.contact.phone - one number
 * for the whole resort. On 7 Dec 2026 the restaurant was given its own line
 * back, so Bayside carries BAYSIDE_PHONE below while the spa still carries
 * site.contact.phone. That is one literal per number in service: nothing is
 * written down twice, so nothing can drift.
 */
import { site } from './site';

/**
 * Bayside Restaurant's own mobile, supplied by the client 7 Dec 2026.
 *
 * It is the restaurant's line rather than the resort's, so it is printed and
 * dialled only where the page is talking about Bayside: the panels on /dining
 * and their Call buttons, the generated menu sheet, and the Restaurant block
 * in the structured data. Every other Call button on the site still reaches
 * the front desk on site.contact.phone.
 *
 * The two forms have to stay in step - `phone` is what a guest reads, and
 * `phoneHref` is what their handset actually dials.
 */
const BAYSIDE_PHONE = '+63 923 804 1147';
const BAYSIDE_PHONE_HREF = 'tel:+639238041147';

export interface Facility {
  slug: string;
  name: string;
  /** Used where the full name wraps badly, e.g. the two-up cards on mobile. */
  shortName?: string;
  /** Opening hours in 24h military form as supplied, plus a readable version. */
  hours: string;
  /** Compact form for narrow cards, where `hours` wraps to two lines. */
  hoursShort: string;
  hoursISO: string | null;
  tagline?: string;
  description: string;
  cuisine?: string[];
  phone?: string;
  phoneHref?: string;
  links?: { label: string; url: string }[];
  photoCategory: string | null;
  /** Shown on the amenities grid; dining items also appear on /dining. */
  kind: 'dining' | 'wellness' | 'leisure' | 'service';
  note?: string;
}

export const facilities: Facility[] = [
  {
    slug: 'bayside-restaurant',
    name: 'Bayside Restaurant',
    hours: '7:00 AM - 8:00 PM, daily',
    hoursShort: '7am - 8pm',
    hoursISO: 'Mo-Su 07:00-20:00',
    tagline: 'The Flavor of Nature',
    description:
      'Our bayside restaurant serves Filipino, Italian and American cooking through the day, with the water a few steps away. Open to resort guests and walk-in diners alike.',
    cuisine: ['Filipino', 'Italian', 'American'],
    phone: BAYSIDE_PHONE,
    phoneHref: BAYSIDE_PHONE_HREF,
    links: [
      { label: 'Facebook', url: 'https://www.facebook.com/baysiderestaurantph' },
      { label: 'Instagram', url: 'https://www.instagram.com/bayside_restaurant/' },
    ],
    photoCategory: 'restaurant',
    kind: 'dining',
    note: 'RESOLVED 26 Nov 2026: full menu and prices supplied and transcribed into src/data/menu.ts; /dining renders them as a generated price sheet. Agreement S.II.4 / S.III.6 are met.',
  },
  {
    slug: 'seabean-coffee-house',
    name: 'Seabean Coffee House',
    shortName: 'Seabean Coffee',
    hours: '8:00 AM - 8:00 PM, daily',
    hoursShort: '8am - 8pm',
    hoursISO: 'Mo-Su 08:00-20:00',
    description:
      'Coffee, cold drinks and a quiet corner to sit with them, from morning through to the evening.',
    links: [
      { label: 'Message Seabean', url: 'https://www.facebook.com/SeabeanCoffeeHouse' },
    ],
    photoCategory: 'seabean',
    kind: 'dining',
    note: 'RESOLVED 4 Dec 2026: four photos supplied (REFERENCES/.../Seabean Cafe) and curated into src/assets/photos/seabean, and the Facebook page supplied as the contact route. No phone of its own - the resort number reaches the front desk, not the counter, so the page links to Messenger instead of printing a number that would not be answered there.',
  },
  {
    slug: 'saltwater-spa',
    name: 'The Saltwater Massage & Spa',
    shortName: 'Saltwater Spa',
    hours: '12:00 PM - 9:00 PM, closed Thursdays',
    hoursShort: '12pm - 9pm, closed Thu',
    hoursISO: 'Mo-We,Fr-Su 12:00-21:00',
    description:
      'Unwind with a massage by the sea. Walk-ins welcome through the afternoon and evening, every day except Thursday.',
    phone: site.contact.phone,
    phoneHref: site.contact.phoneHref,
    links: [
      { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61586610991925' },
    ],
    photoCategory: 'spa',
    kind: 'wellness',
    note: 'RESOLVED 26 Nov 2026: treatment list, durations, prices and ten packages supplied and transcribed into src/data/spa.ts; /amenities renders them as a generated price sheet. UPDATED 1 Dec 2026: closed Thursdays - the only facility that is not open daily.',
  },
  {
    slug: 'pool',
    name: 'Swimming Pool',
    hours: '7:00 AM - 10:00 PM, daily',
    hoursShort: '7am - 10pm',
    hoursISO: 'Mo-Su 07:00-22:00',
    description:
      'Open from early morning until late, with loungers and the sea just beyond.',
    photoCategory: 'pool',
    kind: 'leisure',
    note: 'PENDING: only 4 photos supplied (Pool 2-5); Pool 1 appears to be missing.',
  },
  {
    slug: 'information',
    name: 'Information Desk',
    shortName: 'Front Desk',
    hours: 'Open 24 hours',
    hoursShort: '24 hours',
    hoursISO: 'Mo-Su 00:00-24:00',
    description:
      'Our front desk is staffed around the clock for check-in, directions, tours and anything else you need during your stay.',
    photoCategory: 'information',
    kind: 'service',
  },
];

export const diningFacilities = facilities.filter((f) => f.kind === 'dining');
export const amenityFacilities = facilities.filter((f) => f.kind !== 'dining');
export const facilityBySlug = (slug: string) => facilities.find((f) => f.slug === slug);
