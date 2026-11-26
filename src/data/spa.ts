/**
 * The Saltwater Massage & Spa price list.
 *
 * Transcribed 26 Nov 2026 from the two sheets in REFERENCES/PRICING/SPA/.
 * Prices exactly as printed, in PHP.
 *
 * Source note carried through verbatim: "Prices are subject to change without
 * notice. Please inquire about special promotions and discounts available."
 *
 * The address printed on these sheets - "Sitio Babangtan, Brgy. Lonos,
 * Romblon" - contradicted the agreement's Brgy. Sawang. The client settled it
 * on 26 Nov 2026 in favour of Lonos, so the sheets were right and the site now
 * matches them. See docs/CLIENT-PREREQUISITE-GAPS.md note 9.
 */

export interface SpaTreatment {
  name: string;
  description: string;
  /** One or more duration/price pairs. */
  options: { minutes: number; price: number }[];
}

export interface SpaPackage {
  /** Letter as printed on the client's sheet, so staff can cross-reference. */
  ref: string;
  name: string;
  price: number;
  minutes: number;
  /** Shown beside the price where the package is sold per couple. */
  priceNote?: string;
  includes: string[];
}

export const spaUpdated = '26 November 2026';

export const spaNote =
  'Prices are subject to change without notice. Please ask about current promotions and discounts.';

export const bodyMassages: SpaTreatment[] = [
  {
    name: 'Reflexology',
    description:
      'Pressure point massage on the feet that helps improve circulation, relieve stress and support overall wellness.',
    options: [{ minutes: 30, price: 300 }],
  },
  {
    name: 'Swedish Massage',
    description:
      'A gentle and relaxing massage using long smooth strokes to reduce stress, improve circulation and promote overall relaxation.',
    options: [
      { minutes: 60, price: 600 },
      { minutes: 90, price: 900 },
    ],
  },
  {
    name: 'Shiatsu Massage',
    description:
      'No oil. A deeply relaxing form of acupressure that combines rhythmic pressure with gentle stretching to relieve tension and restore energetic balance.',
    options: [
      { minutes: 60, price: 600 },
      { minutes: 90, price: 900 },
    ],
  },
  {
    name: 'Cupping Therapy',
    description:
      'Traditional cupping therapy that improves blood circulation, relieves muscle tension and promotes detoxification.',
    options: [{ minutes: 60, price: 900 }],
  },
  {
    name: 'Hot Stone Therapy',
    description:
      'Uses heated stones to relax muscles deeply, improve circulation and reduce stress.',
    options: [{ minutes: 90, price: 1100 }],
  },
];

export const spaTreatments: SpaTreatment[] = [
  {
    name: 'Foot Spa with Foot Massage',
    description:
      'A soothing foot treatment that includes cleansing, exfoliation and a relaxing foot massage.',
    options: [{ minutes: 60, price: 600 }],
  },
  {
    name: 'Japanese Head Spa',
    description:
      'A holistic, deeply relaxing scalp treatment that combines targeted acupressure massage, deep cleansing and hair therapy to promote optimal scalp health and overall relaxation.',
    options: [{ minutes: 60, price: 800 }],
  },
];

export const spaPackages: SpaPackage[] = [
  {
    ref: 'A',
    name: 'Relaxation Package',
    price: 850,
    minutes: 90,
    includes: ['30 mins Foot Spa', '60 mins Swedish Massage'],
  },
  {
    ref: 'B',
    name: 'Stress Relief Package',
    price: 850,
    minutes: 90,
    includes: ['30 mins Foot Spa', '60 mins Shiatsu Massage'],
  },
  {
    ref: 'C',
    name: 'Foot and Cupping Therapy',
    price: 1150,
    minutes: 90,
    includes: ['30 mins Foot Spa', '60 mins Cupping Therapy'],
  },
  {
    ref: 'D',
    name: 'Foot and Body Therapy',
    price: 1350,
    minutes: 120,
    includes: ['30 mins Foot Spa', '90 mins Hot Stone Therapy'],
  },
  {
    ref: 'E',
    name: 'Total Body Care Package',
    price: 1300,
    minutes: 110,
    includes: ['30 mins Foot Spa', '20 mins Head Massage', '60 mins Cupping Therapy'],
  },
  {
    ref: 'F',
    name: 'Executive Recovery',
    price: 1500,
    minutes: 120,
    includes: ['30 mins Cupping Therapy', '90 mins Hot Stone Therapy'],
  },
  {
    ref: 'G',
    name: 'The Saltwater Signature',
    price: 1350,
    minutes: 120,
    includes: ['60 mins Head Spa', '60 mins Body Massage'],
  },
  {
    ref: 'H',
    name: 'Couple Signature Package',
    price: 2600,
    minutes: 120,
    priceNote: 'for 2 guests',
    includes: ['60 mins Head Spa', '60 mins Body Massage'],
  },
  {
    ref: 'I',
    name: 'VIP Package',
    price: 1650,
    minutes: 150,
    includes: ['30 mins Foot Spa', '60 mins Head Spa', '60 mins Body Massage'],
  },
  {
    ref: 'J',
    name: 'Ultimate VIP Package',
    price: 2150,
    minutes: 180,
    includes: ['30 mins Foot Spa', '60 mins Head Spa', '90 mins Hot Stone Therapy'],
  },
];
