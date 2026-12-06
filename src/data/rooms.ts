/**
 * Room types.
 *
 * Source: "El Krimphoff Resort - BUSINESS DETAILS.docx".
 *
 * PENDING (Agreement S.II.3 / S.III.5 require these and they were not supplied):
 *   - bed configuration per room type
 *   - inclusions per room type
 *   - whether the rate is per night and whether breakfast is included
 *   - extra-person charge and peak/holiday rates
 * `bedConfig` and `inclusions` are therefore null/empty and the UI shows an
 * honest "details on request" state instead of invented facts.
 *
 * Phase 2: `slug` and `units` are the stable keys the booking calendar will
 * join on. Do not change a slug once the site is live.
 */

export interface Room {
  slug: string;
  name: string;
  /** Maximum occupancy, from the business details sheet. */
  maxGuests: number;
  /** Floor area in square metres. */
  size: number;
  /** Nightly rate in PHP. */
  rate: number;
  /** Short line used on cards. */
  summary: string;
  /** Full paragraph used on the detail page. */
  description: string;
  /** Where in the property it sits. */
  placement: string;
  views: string[];
  /** Supplied by the client 6 Dec 2026. */
  bedConfig: string | null;
  /** Supplied by the client 6 Dec 2026. */
  inclusions: string[];
  /**
   * What an extra guest costs, where the room can take one. Null means the
   * room cannot: the client's words were "no extra person, since no space
   * available", which is a different statement from "we have not said yet"
   * and the page should not blur the two.
   */
  extraPerson: { price: number; note: string } | null;
  /** Folder key under src/assets/photos/. */
  photoCategory: string;
  /** Number of physical units of this type - needed by the Phase 2 calendar. */
  units: number | null;
  /** Internal note surfaced in docs, never rendered to guests. */
  note?: string;
}

/**
 * Terms that are the same for every room, so they are stated once rather than
 * repeated four times and allowed to drift apart. Supplied 6 Dec 2026.
 */
export const ratePeriod = 'per night';

export const breakfast = {
  included: false,
  price: 250,
  cuisines: ['Filipino', 'English'],
  note: 'Paid at the property on arrival, or at the restaurant.',
} as const;

export const rooms: Room[] = [
  {
    slug: 'standard-room',
    name: 'Standard Room',
    maxGuests: 2,
    size: 20,
    rate: 1800,
    summary: 'Cozy and well-appointed for couples, with garden and sea views.',
    description:
      'Cozy and well-appointed for couples, our Standard Room offers comfort and style with all the essential amenities, ideal for a restful stay. Situated inside the resort with a garden and sea view.',
    placement: 'Inside the resort',
    views: ['Garden view', 'Sea view'],
    bedConfig: '1 queen bed',
    inclusions: [
      'Air conditioning',
      'Hot shower',
      'Free WiFi',
      'Towels',
      'Toiletries',
      'Balcony',
    ],
    extraPerson: null,
    photoCategory: 'standard-room',
    units: null,
  },
  {
    slug: 'double-room',
    name: 'Double Room',
    maxGuests: 4,
    size: 25,
    rate: 2200,
    summary: 'Modern amenities for up to four, in the annex building.',
    description:
      'Situated in the annex of the El Krimphoff Resort building, the Double Room has modern amenities and a capacity of four people.',
    placement: 'Annex building',
    views: [],
    bedConfig: '2 queen beds',
    inclusions: [
      'Air conditioning',
      'Hot shower',
      'Free WiFi',
      'Smart TV',
      'Towels',
      'Toiletries',
      'Balcony',
    ],
    extraPerson: {
      price: 500,
      note: 'Per person per night, subject to an extra bed being available.',
    },
    photoCategory: 'double-room',
    units: null,
  },
  {
    slug: 'family-suite',
    name: 'Family Suite',
    maxGuests: 6,
    size: 20,
    rate: 2200,
    summary: 'Loft-style over two floors, sleeping up to six.',
    description:
      'Spacious and loft style, the Family Suite sleeps up to six guests and looks out over the garden and the sea. The ground floor is the living room and the bedroom is upstairs.',
    placement: 'Inside the resort',
    views: ['Garden view', 'Sea view'],
    bedConfig: '2 queen beds and 2 single beds',
    inclusions: [
      'Air conditioning',
      'Hot shower',
      'Free WiFi',
      'Towels',
      'Toiletries',
      'Balcony',
    ],
    extraPerson: null,
    photoCategory: 'family-suite',
    units: null,
    note: 'QUERY RAISED WITH CLIENT: listed at 20 sqm for 6 pax at PHP 2,200 - smaller than the 25 sqm Double Room at the same rate. Size and/or rate may be a transcription error in the business details sheet.',
  },
  {
    slug: 'deluxe-double-room',
    name: 'Deluxe Double Room',
    maxGuests: 4,
    size: 30,
    rate: 2500,
    summary: 'Our largest room, private and modern with sweeping views.',
    description:
      'Experience luxury at its finest in our Deluxe Double Room. With refined decor and sweeping views, it is designed for an unforgettable stay. Private and modern, situated inside the resort.',
    placement: 'Inside the resort',
    views: ['Sea view'],
    bedConfig: '2 queen beds',
    inclusions: [
      'Air conditioning',
      'Hot shower',
      'Free WiFi',
      'Smart TV',
      'Towels',
      'Toiletries',
      'Fridge',
      'Balcony',
    ],
    extraPerson: {
      price: 500,
      note: 'Per person per night, subject to an extra bed being available.',
    },
    photoCategory: 'deluxe-double-room',
    units: null,
  },
];

export const roomBySlug = (slug: string) => rooms.find((r) => r.slug === slug);

/** Lowest nightly rate, used in the hero and in the Hotel schema priceRange. */
export const rateFrom = Math.min(...rooms.map((r) => r.rate));
export const rateTo = Math.max(...rooms.map((r) => r.rate));
