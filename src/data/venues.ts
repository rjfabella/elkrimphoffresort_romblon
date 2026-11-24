/**
 * Function halls and event venues.
 * Source: "El Krimphoff Resort - BUSINESS DETAILS.docx".
 *
 * Every venue fee is for a four-hour block and covers the venue only -
 * catering is quoted separately by Bayside Restaurant. That caveat is in the
 * client material and must stay visible on the page.
 */

export interface Venue {
  slug: string;
  name: string;
  capacity: number;
  /** Venue fee in PHP for a 4-hour block. */
  fee: number;
  hours: number;
  description: string;
  bestFor: string[];
  location: string;
  airconditioned: boolean;
  enclosed: boolean;
  photoCategory: string | null;
  note?: string;
}

export const venues: Venue[] = [
  {
    slug: 'el-jardin',
    name: 'El Jardin',
    capacity: 150,
    fee: 5000,
    hours: 4,
    description:
      'The beautiful garden venue at El Krimphoff Resort. Surrounded by lush greenery and a refreshing tropical ambiance, it is the perfect setting for weddings, birthdays, intimate gatherings and unforgettable celebrations.',
    bestFor: ['Weddings', 'Birthdays', 'Celebrations'],
    location: 'Resort garden',
    airconditioned: false,
    enclosed: false,
    photoCategory: null,
    note: 'PENDING: no dedicated photo folder was supplied for El Jardin. Falls back to property/garden photography. Request 6-8 photos from the client.',
  },
  {
    slug: 'isla-bonita',
    name: 'Isla Bonita',
    capacity: 100,
    fee: 5000,
    hours: 4,
    description:
      'Located on the fourth floor of the annex building, Isla Bonita is enclosed and air-conditioned. Perfect for seminars, conferences and larger events.',
    bestFor: ['Seminars', 'Conferences', 'Large events'],
    location: 'Fourth floor, annex building',
    airconditioned: true,
    enclosed: true,
    photoCategory: 'isla-bonita',
  },
  {
    slug: 'casa-amihan',
    name: 'Casa Amihan',
    capacity: 60,
    fee: 5000,
    hours: 4,
    description:
      'On the second floor of Bayside Restaurant, Casa Amihan is enclosed and air-conditioned. Perfect for seminars, conferences and events.',
    bestFor: ['Seminars', 'Conferences', 'Private dining'],
    location: 'Second floor, Bayside Restaurant',
    airconditioned: true,
    enclosed: true,
    photoCategory: 'casa-amihan',
  },
  {
    slug: 'la-perla',
    name: 'La Perla',
    capacity: 10,
    fee: 500,
    hours: 4,
    description:
      'Set in the gazebo at the end of the famous El Krimphoff bridge. Perfect for anniversaries, proposals and intimate occasions.',
    bestFor: ['Anniversaries', 'Proposals', 'Intimate dinners'],
    location: 'Gazebo at the end of the bridge',
    airconditioned: false,
    enclosed: false,
    photoCategory: 'la-perla',
  },
];

export const catering = {
  provider: 'Bayside Restaurant',
  pricePerHead: 580,
  note: 'Venue fees cover the venue only. Catering is quoted separately by Bayside Restaurant.',
};

export const venueBySlug = (slug: string) => venues.find((v) => v.slug === slug);
