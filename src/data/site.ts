/**
 * EL KRIMPHOFF RESORT - single source of truth for business data.
 *
 * Every fact here comes from the client material in REFERENCES/ or from the
 * signed Website Development Agreement (24 Nov 2026).
 *
 * Items still awaiting client confirmation are marked `pending: true` and are
 * rendered as a graceful placeholder rather than being faked. Search for
 * PENDING to find everything that needs swapping in.
 *
 * Phase 2 note: bookingSources below is shared with the admin calendar so the
 * colour coding is identical across both phases.
 */

export const site = {
  name: 'El Krimphoff Resort',
  shortName: 'El Krimphoff',
  /**
   * Spelling confirmed 24 Nov 2026: KRIMPHOFF, with a P.
   * Matches the signage, the logo, the signed agreement, Facebook, Instagram,
   * Google Maps and all OTA listings. Any "Krimhoff" reference is disregarded.
   */
  tagline: 'Your Paradise, Your Story, Your Escape.',
  description:
    'A seaside hotel and restaurant on Romblon Island with sea-view rooms, a bayside restaurant, saltwater spa, pool and four function venues. Fifteen minutes from Romblon Port.',

  url: 'https://elkrimphoffresort.com',

  location: {
    /**
     * Address confirmed by the client on 26 Nov 2026: Barangay LONOS.
     *
     * This supersedes the 24 Nov reading. The signed agreement S.I prints
     * "Sawang-Agnipa Road, Brgy. Sawang", but the client's own Business Details
     * sheet and the spa's printed price list both say "Sitio Babangtan,
     * Barangay Lonos" - and the client has ruled Lonos correct. The road name
     * belonged to the Sawang reading, so the two lines below are the client's
     * own: sitio, then barangay.
     *
     * This has to match the Google Business Profile character for character or
     * the local SEO work is wasted. See docs/CLIENT-PREREQUISITE-GAPS.md note 9.
     */
    street: 'Sitio Babangtan',
    barangay: 'Barangay Lonos',
    locality: 'Romblon',
    region: 'Romblon',
    regionLong: 'Mimaropa',
    postalCode: '5500',
    country: 'Philippines',
    countryCode: 'PH',
    get full() {
      return `${this.street}, ${this.barangay}, ${this.locality}, ${this.region}, ${this.country} ${this.postalCode}`;
    },
    get short() {
      return `${this.barangay}, ${this.locality}, ${this.region}`;
    },
    geo: { latitude: 12.5589681, longitude: 122.2513569 },
    mapsUrl:
      'https://www.google.com/maps/place/El+Krimphoff+Resort/@12.5589681,122.248782,17z/data=!3m1!4b1!4m9!3m8!1s0x33a48eb74fdcabdf:0x486175d8002adfc0!5m2!4m1!1i2!8m2!3d12.5589681!4d122.2513569',
    mapsEmbedQuery: 'El+Krimphoff+Resort,+Romblon',
    directions: [
      { from: 'Romblon Port', detail: '15 minutes by car or tricycle' },
      { from: 'Bon Bon Beach', detail: '5 minutes by car' },
    ],
  },

  contact: {
    /**
     * The resort's single contact mobile, confirmed 1 Dec 2026. It replaced
     * three different numbers - one here, one on the restaurant and one on the
     * spa - that came from the business details sheet. Every Call button, the
     * footer, the schema and both price sheets now resolve to this one number,
     * so there is one place to change it.
     */
    phone: '+63 923 803 8731',
    phoneHref: 'tel:+639238038731',
    /** PENDING: resort inquiry email not yet supplied (Agreement S.III.7). */
    email: null as string | null,
    /** PENDING: m.me handle to be confirmed by the client. */
    messenger: 'https://m.me/elkrimphoffresort',
    messengerPending: true,
    hours: 'Open 24 hours, daily',
  },

  social: {
    facebook: 'https://www.facebook.com/elkrimphoffresort',
    instagram: 'https://www.instagram.com/el_krimphoff_resort/',
    /** PENDING: Google Business Profile link (Agreement S.II.9, S.III.7). */
    googleBusiness: null as string | null,
    /** PENDING: YouTube link for the promo film, to be supplied by the client. */
    youtubeVideoId: null as string | null,
  },

  developer: {
    name: 'Rodel Joseph F. Fabella',
    credit: 'Website by RJ Fabella',
    url: null as string | null,
  },
} as const;

/* -------------------------------------------------------------------------- */
/*  BOOKING CHANNELS                                                          */
/* -------------------------------------------------------------------------- */

export type BookingSourceId =
  | 'direct'
  | 'agoda'
  | 'booking'
  | 'expedia'
  | 'hotels'
  | 'trip'
  | 'airbnb';

export interface BookingChannel {
  id: BookingSourceId;
  name: string;
  url: string | null;
  /** Shown on the booking hub; also the legend colour in the Phase 2 calendar. */
  color: string;
  blurb: string;
  /** True when the client has not yet supplied a listing URL. */
  pending?: boolean;
}

/**
 * The URLs the client supplied were deep links carrying session IDs and fixed
 * check-in dates (the Agoda one was pinned to 30 Jan 2027). They are reduced
 * here to clean canonical listing URLs so guests always land on live
 * availability. See docs/CLIENT-PREREQUISITE-GAPS.md note 5.
 */
export const bookingChannels: BookingChannel[] = [
  {
    id: 'direct',
    name: 'Message us directly',
    url: site.contact.messenger,
    color: '#C96A2B',
    blurb: 'No platform fees, and we reply on Messenger.',
  },
  {
    id: 'agoda',
    name: 'Agoda',
    url: 'https://www.agoda.com/el-krimphoff-resort-h37343520/hotel/romblon-ph.html',
    color: '#2E72B8',
    blurb: 'Popular across Asia. Frequent member discounts.',
  },
  {
    id: 'booking',
    name: 'Booking.com',
    url: 'https://www.booking.com/hotel/ph/el-krimphoff-resort-romblon2.html',
    color: '#11395C',
    blurb: 'Free cancellation on most rates.',
  },
  {
    id: 'expedia',
    name: 'Expedia',
    url: 'https://www.expedia.com.ph/Romblon-Island-Hotels-El-Krimphoff-Resort.h91320684.Hotel-Information',
    color: '#8A5E35',
    blurb: 'Bundle your flight and stay.',
  },
  {
    id: 'hotels',
    name: 'Hotels.com',
    url: null,
    color: '#9E4E18',
    blurb: 'Listing link to follow.',
    pending: true,
  },
  {
    id: 'trip',
    name: 'Trip.com',
    url: null,
    color: '#6AA6DC',
    blurb: 'Listing link to follow.',
    pending: true,
  },
  {
    id: 'airbnb',
    name: 'Airbnb',
    url: null,
    color: '#E0832F',
    blurb: 'Listing link to follow.',
    pending: true,
  },
];

/** Only the channels we can actually link to today. */
export const liveBookingChannels = bookingChannels.filter((c) => c.url && !c.pending);

/* -------------------------------------------------------------------------- */
/*  NAVIGATION                                                                */
/* -------------------------------------------------------------------------- */

export const nav = [
  { label: 'Rooms', href: '/rooms' },
  { label: 'Dining', href: '/dining' },
  { label: 'Amenities', href: '/amenities' },
  { label: 'Events', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
] as const;
