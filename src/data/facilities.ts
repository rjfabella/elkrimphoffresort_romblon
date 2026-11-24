/**
 * Amenities and facilities.
 * Source: "El Krimphoff Resort - BUSINESS DETAILS.docx".
 */

export interface Facility {
  slug: string;
  name: string;
  /** Opening hours in 24h military form as supplied, plus a readable version. */
  hours: string;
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
    hoursISO: 'Mo-Su 07:00-20:00',
    tagline: 'The Flavor of Nature',
    description:
      'Our bayside restaurant serves Filipino, Italian and American cooking through the day, with the water a few steps away. Open to resort guests and walk-in diners alike.',
    cuisine: ['Filipino', 'Italian', 'American'],
    phone: '+63 998 433 8937',
    phoneHref: 'tel:+639984338937',
    links: [
      { label: 'Facebook', url: 'https://www.facebook.com/baysiderestaurantph' },
      { label: 'Instagram', url: 'https://www.instagram.com/bayside_restaurant/' },
    ],
    photoCategory: 'restaurant',
    kind: 'dining',
    note: 'PENDING: menu highlights and prices not supplied (Agreement S.II.4 / S.III.6). No food photography in the supplied set either.',
  },
  {
    slug: 'seabean-coffee-house',
    name: 'Seabean Coffee House',
    hours: '8:00 AM - 8:00 PM, daily',
    hoursISO: 'Mo-Su 08:00-20:00',
    description:
      'Coffee, cold drinks and a quiet corner to sit with them, from morning through to the evening.',
    photoCategory: null,
    kind: 'dining',
    note: 'PENDING: no photos and no contact details supplied. Renders as a text-only entry until the client sends 4-6 photos.',
  },
  {
    slug: 'saltwater-spa',
    name: 'The Saltwater Massage & Spa',
    hours: '12:00 PM - 9:00 PM, daily',
    hoursISO: 'Mo-Su 12:00-21:00',
    description:
      'Unwind with a massage by the sea. Walk-ins welcome through the afternoon and evening.',
    phone: '+63 945 820 7943',
    phoneHref: 'tel:+639458207943',
    links: [
      { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61586610991925' },
    ],
    photoCategory: 'spa',
    kind: 'wellness',
    note: 'PENDING: treatment list and prices not supplied.',
  },
  {
    slug: 'pool',
    name: 'Swimming Pool',
    hours: '7:00 AM - 10:00 PM, daily',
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
    hours: 'Open 24 hours',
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
