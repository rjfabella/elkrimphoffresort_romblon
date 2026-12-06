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
    /**
     * Embed URL for the click-to-load map, used by src/components/MapEmbed.astro.
     *
     * Exact coordinates, so the pin lands on the resort itself and not on
     * whatever Google's geocoder makes of the address. That matters here: the
     * address is the open item in docs/CLIENT-PREREQUISITE-GAPS.md note 9, so
     * a geocoded lookup is precisely the thing not to depend on.
     *
     * The trade-off, measured rather than assumed on 4 Dec 2026: this endpoint
     * labels a coordinate pin with the coordinates, not with a name. The
     * documented trick of appending "(Some Name)" to `q` does NOT survive -
     * /maps?q=...&output=embed redirects to /maps/embed and rewrites the query
     * to `!1s12.5589681,122.2513569`, dropping the parenthetical entirely. The
     * only form that keeps a NAME is a text query ("El Krimphoff Resort,
     * Romblon"), and that is a geocoder lookup again.
     *
     * Exactness wins: the panel around the map already prints the resort's
     * name and address in real text, so the pin does not have to carry it.
     *
     * Keyless /maps?output=embed, deliberately - no API key and no billing
     * account, neither of which the client has. Nothing loads until the
     * visitor asks for it; see MapEmbed.astro.
     */
    get mapsEmbedUrl() {
      const pin = `${this.geo.latitude},${this.geo.longitude}`;
      return `https://www.google.com/maps?q=${encodeURIComponent(pin)}&z=17&hl=en&output=embed`;
    },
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
    /**
     * Supplied 6 Dec 2026 as maps.app.goo.gl/BNbYmDrJf4goTnAa6, expanded here
     * to the full place URL: a short link is a redirect someone else controls,
     * and this one resolves to the same place id as location.mapsUrl, so the
     * listing is confirmed to be the same business.
     *
     * The client's words on it were "Not maintained." Taken at face value, the
     * hours, phone and address on the listing cannot be assumed to match this
     * site - see note 6 in docs/CLIENT-PREREQUISITE-GAPS.md.
     */
    googleBusiness:
      'https://www.google.com/maps/place/El+Krimphoff+Resort/@12.5589733,122.248782,17z/data=!3m1!4b1!4m9!3m8!1s0x33a48eb74fdcabdf:0x486175d8002adfc0!5m2!4m1!1i2!8m2!3d12.5589733!4d122.2513582' as
        | string
        | null,
    /**
     * The promo film, supplied 6 Dec 2026. Checked as public and embeddable.
     *
     * It currently sits on the CLIENT'S PERSONAL channel (@kristelmallen3755),
     * not a resort channel. They offered to re-upload it under an El Krimphoff
     * account, which would change this id - so expect to change this line once.
     */
    youtubeVideoId: 'UBBrgD8APhQ' as string | null,
  },

  developer: {
    name: 'Rodel Joseph F. Fabella',
    credit: 'Website by RJ Fabella',
    /** Portfolio. The footer credit links here; plain text if this is null. */
    url: 'https://rjfabella.github.io/rj-portfolio/' as string | null,
  },
} as const;

/* -------------------------------------------------------------------------- */
/*  GUEST TESTIMONIAL                                                         */
/* -------------------------------------------------------------------------- */

export interface Testimonial {
  /**
   * The resort's overall score on the source, out of 5. Null means "not
   * verified", and the home page then shows no rating at all rather than a
   * number nobody has checked.
   */
  rating: number | null;
  /** The review, verbatim. Null until a real one is supplied. */
  quote: string | null;
  /**
   * The star rating THIS REVIEWER gave, out of 5 - not the resort's overall
   * score. The two are different numbers and must not be conflated: one
   * guest's five bubbles say nothing about the average, which is what
   * `rating` above holds and which is still unverified.
   */
  quoteRating: number | null;
  /** The reviewer's display name exactly as the source shows it. */
  author: string | null;
  /** Where the reviewer is from, as the source shows it. */
  authorLocation: string | null;
  /** Stay or review date, as the source prints it. */
  date: string | null;
  /** Where it was published. */
  source: string;
  /** The listing the quote can be checked against. */
  url: string | null;
}

/**
 * The guest review quoted on the home page.
 *
 * Supplied 4 Dec 2026 as a screenshot of the live Tripadvisor listing, which
 * is where every field below comes from. Nothing here is written by us.
 *
 * `quote` is the review's HEADLINE, which is the reviewer's own words and the
 * only review text the screenshot contained - the body was not captured. If
 * the client sends the body, it replaces this string and the attribution
 * stays as it is.
 *
 * Note the date. April 2015 is over a decade old, and it is the only review
 * we hold. It is genuine, so it is honest to quote; whether an eleven-year-old
 * review is the strongest thing to lead with is the client's call, and it is
 * raised in docs/CLIENT-PREREQUISITE-GAPS.md.
 *
 * `url` is the live Tripadvisor listing for the resort (located 4 Dec 2026).
 * It closes half of gap 2b in docs/CLIENT-PREREQUISITE-GAPS.md.
 *
 * WHY `rating` IS NULL (4 Dec 2026)
 * The home page used to print "Tripadvisor 5.0" with five filled stars. That
 * figure was added on the Developer's instruction and was never checked
 * against the listing; a search on 4 Dec indicated the live score is nearer
 * 3.7 from three reviews. It could not be confirmed either way, because
 * Tripadvisor serves the listing behind a DataDome bot check.
 *
 * An unverified score is now a worse risk than it was, because the block
 * below LINKS to the listing - a guest is one click from the real number, so
 * a stale 5.0 would have the site contradicting itself in public. Removed
 * pending confirmation, on the owner's instruction.
 *
 * To restore: set `rating` to the figure read off the live listing. The home
 * page brings the stat cell back on its own.
 */
export const testimonial: Testimonial = {
  rating: null,
  quote: 'Perfect place to fully enjoy Romblon',
  quoteRating: 5,
  author: 'Wojtek R',
  authorLocation: 'Warsaw, Poland',
  date: 'April 2015',
  source: 'Tripadvisor',
  url: 'https://www.tripadvisor.com/Hotel_Review-g2154777-d7235087-Reviews-El_Krimphoff_Resort-Romblon_Romblon_Island_Visayas.html',
};

/* -------------------------------------------------------------------------- */
/*  AGGREGATE RATINGS                                                         */
/* -------------------------------------------------------------------------- */

export interface RatingSummary {
  /** The platform the score belongs to, as a guest would name it. */
  source: string;
  /** Mean score out of 5, exactly as the platform prints it. */
  score: number;
  /** How many reviews the mean is drawn from. */
  count: number;
  /**
   * When the figure was read off the platform. Aggregate scores move, so the
   * page prints this: a number with no date is a number nobody can check.
   */
  asOf: string;
  /** The public listing, so a guest can verify. Null while we do not have it. */
  url: string | null;
}

/**
 * The resort's Google rating.
 *
 * Supplied 4 Dec 2026 by the owner as a screenshot of the Google review
 * summary panel for the business: 4.4 out of 5 from 71 reviews. Unlike the
 * Tripadvisor score - which was asserted from memory and is therefore null
 * above - this one came from the platform's own panel, so it is printed.
 *
 * `url` points at the Maps place listing, which is where this figure can be
 * checked: the rating and the review count are on that panel. It used to be
 * null, waiting on the Google Business Profile link (gap 6), but those are
 * two different things - the Business Profile is the owner's console, while
 * the public page a visitor can verify against is the Maps listing we already
 * hold. An unlinked score is just a claim, and the Tripadvisor quote beside
 * it on the home page has always linked to its source.
 *
 * NOT FOR SCHEMA. Google's own structured-data guidelines forbid a site
 * marking up ratings collected by a third party, or about itself, as its own
 * `aggregateRating`. This figure is display-only and must not be added to
 * src/components/Schema.astro.
 */
export const googleRating: RatingSummary = {
  source: 'Google',
  score: 4.4,
  count: 71,
  asOf: 'December 2026',
  url: site.location.mapsUrl,
};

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
  /**
   * Two-letter chip shown on the channel's button.
   *
   * Deliberately a monogram and not the platform's own logo. Every one of
   * these marks is a registered trademark whose brand guidelines govern
   * colour, clear space and minimum size, and none of the official SVGs are
   * in the repo - so the alternative was six logos redrawn by eye, which is
   * both a guess and a licensing problem. A monogram in the platform's brand
   * colour, with the platform's name set beside it, is honest about what it
   * is. Swap in the official assets if the client obtains them.
   */
  monogram: string;
  /** True when the client has not yet supplied a listing URL. */
  pending?: boolean;
}

/**
 * The URLs the client supplied were deep links carrying session IDs and fixed
 * check-in dates (the Agoda one was pinned to 30 Jan 2027). They are reduced
 * here to clean canonical listing URLs so guests always land on live
 * availability. See docs/CLIENT-PREREQUISITE-GAPS.md note 5.
 *
 * UPDATED 4 Dec 2026: the last three listing URLs arrived, so Hotels.com,
 * Trip.com and Airbnb are live and nothing on the booking hub renders as a
 * placeholder any more. Agreement S.III gap 4 is closed.
 */
export const bookingChannels: BookingChannel[] = [
  {
    id: 'direct',
    name: 'Message us directly',
    url: site.contact.messenger,
    color: '#C96A2B',
    blurb: 'No platform fees, and we reply on Messenger.',
    monogram: 'EK',
  },
  {
    id: 'agoda',
    name: 'Agoda',
    url: 'https://www.agoda.com/el-krimphoff-resort-h37343520/hotel/romblon-ph.html',
    color: '#2E72B8',
    blurb: 'Popular across Asia. Frequent member discounts.',
    monogram: 'AG',
  },
  {
    id: 'booking',
    name: 'Booking.com',
    url: 'https://www.booking.com/hotel/ph/el-krimphoff-resort-romblon2.html',
    color: '#11395C',
    blurb: 'Free cancellation on most rates.',
    monogram: 'BO',
  },
  {
    id: 'expedia',
    name: 'Expedia',
    url: 'https://www.expedia.com.ph/Romblon-Island-Hotels-El-Krimphoff-Resort.h91320684.Hotel-Information',
    color: '#8A5E35',
    blurb: 'Bundle your flight and stay.',
    monogram: 'EX',
  },
  {
    id: 'hotels',
    name: 'Hotels.com',
    url: 'https://ph.hotels.com/ho2923261888/el-krimphoff-resort-romblon-island-philippines/',
    color: '#9E4E18',
    blurb: 'Collect stamps towards a reward night.',
    monogram: 'HO',
  },
  {
    id: 'trip',
    name: 'Trip.com',
    url: 'https://www.trip.com/hotels/romblon-hotel-detail-23205606/el-krimphoff-resort/',
    color: '#6AA6DC',
    blurb: 'Handy if you are booking flights on Trip too.',
    monogram: 'TR',
  },
  {
    id: 'airbnb',
    /*
     * Listing 19831930. Supplied by the client as an airbnb.co.in link -
     * Airbnb's INDIA domain, which would have sent a guest in Manila or
     * Munich to a storefront priced in rupees before it redirected them.
     * Switched to the neutral www.airbnb.com on the owner's instruction,
     * 4 Dec 2026; the listing id is unchanged, so it is the same room.
     */
    name: 'Airbnb',
    url: 'https://www.airbnb.com/rooms/19831930',
    color: '#E0832F',
    blurb: 'Book the whole place through your Airbnb account.',
    monogram: 'AI',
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
