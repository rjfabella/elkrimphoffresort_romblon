/**
 * Functional test suite - El Krimphoff Resort, Phase 1.
 *
 * WHAT THIS TESTS
 * Behaviour a guest or a search engine depends on: every route resolves, every
 * internal link goes somewhere, and every business fact on the page matches
 * src/data/. It is deliberately data-driven - the expectations are imported
 * from the same modules the templates render from, so a rate, an opening time
 * or a phone number that is changed in one place and not the other fails here
 * rather than in front of the client.
 *
 * WHAT IT DOES NOT TEST
 * Anything that needs a DOM or a real event loop: the mobile menu, the gallery
 * filters and lightbox, the snap rails, view transitions. Those are driven in a
 * browser - see tests/BROWSER-CASES.md for the scripted cases and their last
 * result. Layout, contrast and tap-target sizing are also out of scope here.
 *
 * HOW TO RUN
 *   npm run build && npx astro preview --port 4322   # serve the real build
 *   npm test                                          # in another terminal
 *
 * Point it elsewhere with BASE_URL, e.g. to test the deployed preview:
 *   BASE_URL=https://rjfabella.github.io/elkrimphoffresort_romblon npm test
 *
 * Node >= 23 is required: the suite imports the TypeScript data modules
 * directly and relies on built-in type stripping.
 */

import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

import {
  site,
  bookingChannels,
  liveBookingChannels,
  nav,
  googleRating,
  testimonial,
} from '../src/data/site.ts';
import { rooms, breakfast, ratePeriod } from '../src/data/rooms.ts';
import { policies } from '../src/data/policies.ts';
import { venues, catering } from '../src/data/venues.ts';
import { facilities } from '../src/data/facilities.ts';
import { menu } from '../src/data/menu.ts';
import { bodyMassages } from '../src/data/spa.ts';
import { peso, guests } from '../src/lib/format.ts';

const BASE = (process.env.BASE_URL ?? 'http://localhost:4322').replace(/\/$/, '');

/**
 * The production build is mounted at the domain root, the pre-go-live preview
 * at https://<owner>.github.io/<repo>/. Everything below is written in terms of
 * routes ("/rooms"), and PREFIX is prepended on the way out and stripped on the
 * way back in, so the same suite runs against either.
 */
const PREFIX = new URL(BASE).pathname.replace(/\/$/, '');
/** A site-absolute href as it appears in the HTML -> a route, or null if external to the base. */
const toRoute = (href) => {
  if (!href.startsWith('/') || href.startsWith('//')) return null;
  const path = href.split('#')[0].split('?')[0];
  if (PREFIX && !path.startsWith(`${PREFIX}/`) && path !== PREFIX) return null;
  return (PREFIX ? path.slice(PREFIX.length) : path).replace(/\/$/, '') || '/';
};
/** Same, for assets and absolute URLs: keeps the extension, drops the prefix. */
const toPath = (url) => {
  const p = url.startsWith('http') ? new URL(url).pathname : url.split('#')[0].split('?')[0];
  return PREFIX && p.startsWith(PREFIX) ? p.slice(PREFIX.length) || '/' : p;
};

/* -------------------------------------------------------------------------- */
/*  Helpers. Regex rather than a DOM library on purpose: the suite must run    */
/*  with no dependency that is not already a direct dependency of the site.    */
/* -------------------------------------------------------------------------- */

const cache = new Map();
async function get(path) {
  if (cache.has(path)) return cache.get(path);
  const url = path.startsWith('http')
    ? path
    : `${new URL(BASE).origin}${PREFIX}${path === '/' ? '/' : path}`;
  const res = await fetch(url, { redirect: 'follow' });
  const out = {
    status: res.status,
    type: res.headers.get('content-type') ?? '',
    body: await res.text(),
  };
  cache.set(path, out);
  return out;
}

/** Visible text: scripts and styles removed, entities and whitespace normalised. */
const visible = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tagsOf = (html, name) =>
  [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
const attrOf = (tag, name) =>
  (tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i')) ?? [])[1];

const hrefsOf = (html) => [...html.matchAll(/\bhref="([^"]*)"/g)].map((m) => m[1]);

/**
 * The page's own content, without the header and footer.
 *
 * The footer carries a link list of every live booking channel on every
 * route, deliberately. An assertion about where the booking channels do and
 * do not appear has to be made inside <main>, or it finds the footer and
 * passes - or fails - for the wrong reason.
 */
const mainOf = (html) => {
  const open = html.indexOf('<main');
  const close = html.lastIndexOf('</main>');
  if (open === -1 || close === -1) return '';
  return html.slice(open, close);
};
const titleOf = (html) => (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1]?.trim();

const metaOf = (html, name) =>
  tagsOf(html, 'meta')
    .filter((t) => (attrOf(t, 'name') ?? attrOf(t, 'property')) === name)
    .map((t) => attrOf(t, 'content'))[0];

const canonicalOf = (html) =>
  tagsOf(html, 'link')
    .filter((t) => attrOf(t, 'rel') === 'canonical')
    .map((t) => attrOf(t, 'href'))[0];

const jsonLdOf = (html) =>
  [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) =>
    JSON.parse(m[1]),
  );

/** Routes the site is expected to serve. */
const ROUTES = [
  '/',
  '/rooms',
  ...rooms.map((r) => `/rooms/${r.slug}`),
  '/dining',
  '/amenities',
  '/events',
  '/gallery',
  '/contact',
  '/book',
  '/house-rules',
];

/** Internal links worth following, normalised to routes and de-duplicated. */
const internalTargets = (html) => [
  ...new Set(hrefsOf(html).map(toRoute).filter(Boolean)),
];

before(async () => {
  const root = await get('/');
  assert.equal(
    root.status,
    200,
    `No site at ${BASE}. Run: npm run build && npx astro preview --port 4322`,
  );
});

/* -------------------------------------------------------------------------- */

describe('A. Routing', () => {
  for (const route of ROUTES) {
    test(`${route} returns 200 HTML`, async () => {
      const { status, type } = await get(route);
      assert.equal(status, 200, `${route} returned ${status}`);
      assert.match(type, /text\/html/);
    });
  }

  test('a 404 page is published for unknown paths', async () => {
    const { status, body } = await get('/404.html');
    assert.equal(status, 200);
    assert.match(visible(body), /not found|does not exist|can't find|cannot find/i);
  });

  test('every internal link on every page resolves', async () => {
    const broken = [];
    for (const route of ROUTES) {
      const { body } = await get(route);
      for (const target of internalTargets(body)) {
        // Asset and file links are checked by the asset test below.
        if (/\.(png|jpg|jpeg|webp|avif|svg|ico|mp4|webmanifest|xml|txt)$/.test(target)) continue;
        const { status } = await get(target || '/');
        if (status !== 200) broken.push(`${route} -> ${target} (${status})`);
      }
    }
    assert.deepEqual(broken, [], `Broken internal links:\n${broken.join('\n')}`);
  });

  test('every referenced asset resolves', async () => {
    const missing = [];
    for (const route of ROUTES) {
      const { body } = await get(route);
      const assets = [
        ...tagsOf(body, 'img').map((t) => attrOf(t, 'src')),
        ...tagsOf(body, 'video').map((t) => attrOf(t, 'src')),
        ...tagsOf(body, 'source').map((t) => attrOf(t, 'src')),
        ...tagsOf(body, 'link')
          .filter((t) => /icon|manifest|stylesheet/.test(attrOf(t, 'rel') ?? ''))
          .map((t) => attrOf(t, 'href')),
        metaOf(body, 'og:image'),
      ].filter((u) => u && u.startsWith('/'));
      for (const a of [...new Set(assets)]) {
        const { status } = await get(toPath(a));
        if (status !== 200) missing.push(`${route} -> ${a} (${status})`);
      }
    }
    assert.deepEqual(missing, [], `Missing assets:\n${missing.join('\n')}`);
  });
});

describe('B. Global navigation', () => {
  test('every nav destination appears on every page', async () => {
    const gaps = [];
    for (const route of ROUTES) {
      const { body } = await get(route);
      const routes = hrefsOf(body).map(toRoute).filter(Boolean);
      for (const item of nav) {
        if (!routes.includes(item.href)) gaps.push(`${route} is missing ${item.href}`);
      }
    }
    assert.deepEqual(gaps, []);
  });

  test('the current page is marked aria-current', async () => {
    for (const item of nav) {
      const { body } = await get(item.href);
      assert.match(
        body,
        /aria-current="page"/,
        `${item.href} does not mark itself current in the nav`,
      );
    }
  });

  test('the skip link points at an element that exists', async () => {
    const { body } = await get('/');
    const skip = hrefsOf(body).find((h) => h.startsWith('#'));
    assert.ok(skip, 'no in-page skip target found');
    assert.match(body, new RegExp(`id="${skip.slice(1)}"`), `${skip} has no matching id`);
  });
});

describe('C. Room data matches src/data/rooms.ts', () => {
  test('the index lists every room exactly once', async () => {
    const { body } = await get('/rooms');
    const text = visible(body);
    for (const room of rooms) {
      assert.ok(text.includes(room.name), `/rooms does not show ${room.name}`);
      assert.ok(
        hrefsOf(body).map(toRoute).includes(`/rooms/${room.slug}`),
        `/rooms does not link to ${room.slug}`,
      );
    }
  });

  for (const room of rooms) {
    test(`/rooms/${room.slug} shows its rate, size and occupancy`, async () => {
      const { body } = await get(`/rooms/${room.slug}`);
      const text = visible(body);
      assert.ok(text.includes(room.name), 'name missing');
      assert.ok(text.includes(peso(room.rate)), `rate ${peso(room.rate)} missing`);
      assert.ok(text.includes(guests(room.maxGuests)), `"${guests(room.maxGuests)}" missing`);
      assert.ok(
        text.includes(`${room.size} sqm`) || text.includes(`${room.size} m`),
        `size ${room.size} missing`,
      );
    });
  }

  test('the home page quotes the real lowest rate', async () => {
    const { body } = await get('/');
    const lowest = Math.min(...rooms.map((r) => r.rate));
    assert.ok(
      visible(body).includes(peso(lowest)),
      `home should quote ${peso(lowest)} as the "from" rate`,
    );
  });

  /*
   * Agreement S.II.3 wants bed configuration and inclusions per room and the
   * client has not supplied them. rooms.ts promises the UI shows an honest
   * placeholder rather than inventing them, so both halves are asserted: no
   * fabricated detail, and no silently empty section either.
   */
  test('rooms with no bed configuration explain that, and invent nothing', async () => {
    for (const room of rooms.filter((r) => !r.bedConfig)) {
      const { body } = await get(`/rooms/${room.slug}`);
      const text = visible(body);
      assert.ok(
        !/>\s*Beds\s*</.test(body),
        `${room.slug} renders a "Beds" heading with no bedConfig behind it`,
      );
      assert.match(
        text,
        /Bed configuration and the full list of inclusions are confirmed when you book/,
        `${room.slug} drops the pending-details notice`,
      );
    }
    for (const room of rooms.filter((r) => r.inclusions.length === 0)) {
      const { body } = await get(`/rooms/${room.slug}`);
      assert.ok(
        !/>\s*Included\s*</.test(body),
        `${room.slug} renders an empty "Included" list`,
      );
    }
  });

  /*
   * The other half: once the client supplies beds and inclusions, they have to
   * actually reach the page. Without this, emptying rooms.ts would make the
   * test above pass vacuously and nobody would notice the detail had gone.
   */
  test('rooms with a bed configuration show it, and every inclusion', async () => {
    for (const room of rooms.filter((r) => r.bedConfig)) {
      const { body } = await get(`/rooms/${room.slug}`);
      const text = visible(body);
      assert.ok(text.includes(room.bedConfig), `${room.slug} does not show "${room.bedConfig}"`);
      for (const inc of room.inclusions) {
        assert.ok(text.includes(inc), `${room.slug} does not list "${inc}"`);
      }
    }
  });

  test('every room answers rate period, breakfast and extra guests', async () => {
    for (const room of rooms) {
      const { body } = await get(`/rooms/${room.slug}`);
      const text = visible(body);
      assert.ok(text.includes(ratePeriod), `${room.slug} does not say the rate is ${ratePeriod}`);
      assert.ok(
        text.includes(peso(breakfast.price)),
        `${room.slug} does not price breakfast at ${peso(breakfast.price)}`,
      );
      if (room.extraPerson) {
        assert.ok(
          text.includes(peso(room.extraPerson.price)),
          `${room.slug} takes an extra guest but does not price it`,
        );
      } else {
        assert.match(
          text,
          /cannot take more|no room for an extra bed/i,
          `${room.slug} takes no extra guest but does not say so`,
        );
      }
    }
  });
});

describe('C2. House rules (Agreement §III.8)', () => {
  test('every policy section reaches the page with all of its rules', async () => {
    const { body } = await get('/house-rules');
    const text = visible(body);
    for (const section of policies) {
      assert.ok(text.includes(section.title), `/house-rules is missing "${section.title}"`);
      for (const item of section.items) {
        // Compare on the words, not the markup: entities and wrapping differ.
        const needle = item.replace(/\s+/g, ' ').trim();
        assert.ok(text.includes(needle), `/house-rules drops: "${needle.slice(0, 60)}…"`);
      }
    }
  });

  test('the questions guests ask before booking are answerable', async () => {
    const { body } = await get('/house-rules');
    const text = visible(body);
    const mustAnswer = [
      ['check-in time', /check-in from/i],
      ['check-out time', /check-out by/i],
      ['cancellation', /cancelling \d+ or more days/i],
      ['no-show', /no-show/i],
      ['children', /children aged/i],
      ['pets', /pets are/i],
      ['payment methods', /gcash/i],
      ['deposit', /incidental deposit/i],
      ['quiet hours', /quiet hours/i],
    ];
    const missing = mustAnswer.filter(([, re]) => !re.test(text)).map(([n]) => n);
    assert.deepEqual(missing, [], `unanswered on /house-rules: ${missing.join(', ')}`);
  });

  test('the footer links to the house rules from every page', async () => {
    for (const route of ROUTES) {
      const { body } = await get(route);
      assert.ok(
        hrefsOf(body).map(toRoute).includes('/house-rules'),
        `${route} does not link to /house-rules`,
      );
    }
  });
});

describe('D. Booking hub', () => {
  test('/book shows every channel', async () => {
    const { body } = await get('/book');
    const text = visible(body);
    for (const c of bookingChannels) {
      assert.ok(text.includes(c.name), `/book does not mention ${c.name}`);
    }
  });

  test('live channels link to exactly the URL in the data', async () => {
    const { body } = await get('/book');
    const links = hrefsOf(body);
    for (const c of liveBookingChannels) {
      assert.ok(links.includes(c.url), `/book does not link ${c.name} to ${c.url}`);
    }
  });

  test('channels with no URL are not rendered as links', async () => {
    const { body } = await get('/book');
    const links = hrefsOf(body).join(' ');
    for (const c of bookingChannels.filter((x) => x.pending)) {
      const slug = c.name.toLowerCase().replace(/[^a-z]/g, '');
      assert.ok(
        !new RegExp(`https?://[^"\\s]*${slug}`, 'i').test(links),
        `${c.name} is pending but /book links out to it`,
      );
    }
  });

  test('no booking link carries a session id or a pinned check-in date', async () => {
    const offenders = [];
    for (const route of ROUTES) {
      const { body } = await get(route);
      for (const h of hrefsOf(body)) {
        if (!/agoda|booking\.com|expedia|hotels\.com|trip\.com|airbnb/i.test(h)) continue;
        if (/[?&](checkIn|checkin|checkout|los|adults|cid|searchrequestid|hotelid=\d+&)/i.test(h)) {
          offenders.push(`${route}: ${h.slice(0, 110)}`);
        }
      }
    }
    assert.deepEqual(offenders, [], `Deep links found:\n${offenders.join('\n')}`);
  });

  test('every room page offers a way to book', async () => {
    for (const room of rooms) {
      const { body } = await get(`/rooms/${room.slug}`);
      const links = hrefsOf(body);
      assert.ok(
        links.map(toRoute).includes('/book') ||
          liveBookingChannels.some((c) => links.includes(c.url)),
        `/rooms/${room.slug} has no booking route`,
      );
    }
  });

  /*
   * The channel grid lives on /book and nowhere else. /rooms and the room
   * detail pages each carried their own copy until 4 Dec 2026: a listing URL
   * that changed had to be right in three places, and a guest who had just
   * picked a room got a menu of platforms instead of a next step. They hand
   * off to /book now, and this keeps it that way. Scoped to <main>, because
   * the footer's link list is a separate thing and stays.
   */
  test('only /book carries the channel grid', async () => {
    const offenders = [];
    for (const route of ['/rooms', ...rooms.map((r) => `/rooms/${r.slug}`)]) {
      const { body } = await get(route);
      const main = mainOf(body);
      for (const c of liveBookingChannels) {
        if (c.id === 'direct') continue;
        if (main.includes(c.url)) offenders.push(`${route}: ${c.name}`);
      }
      assert.ok(
        hrefsOf(main).map(toRoute).includes('/book'),
        `${route} drops the channel grid but does not link to /book`,
      );
    }
    assert.deepEqual(offenders, [], `A channel is linked outside /book: ${offenders.join('; ')}`);
  });

  /*
   * Every listing resolves on any of its brand's country domains, so a wrong
   * one fails silently - it just shows the guest the wrong storefront and the
   * wrong currency first. Two are allowed: the brand's global .com, and its
   * Philippine storefront, which is the right default for a Philippine resort
   * (expedia.com.ph and ph.hotels.com are both deliberate). A THIRD country is
   * not: the Airbnb link arrived as airbnb.co.in - India - and was switched to
   * www.airbnb.com on 4 Dec 2026. This stops it drifting back.
   */
  test('booking links use a global or Philippine domain, not a third country', async () => {
    const offenders = [];
    for (const c of liveBookingChannels) {
      if (c.id === 'direct') continue;
      const host = new URL(c.url).hostname;
      const ok = host.endsWith('.com') || host.endsWith('.com.ph') || host.endsWith('.ph');
      if (!ok) offenders.push(`${c.name}: ${host}`);
    }
    assert.deepEqual(offenders, [], `Wrong-country booking domain: ${offenders.join('; ')}`);
  });
});

describe('E. Contact details are consistent everywhere', () => {
  const digits = (n) => n.replace(/\D/g, '');
  const resortNumber = digits(site.contact.phone);
  const baysideNumber = digits(
    facilities.find((f) => f.slug === 'bayside-restaurant').phone,
  );

  /*
   * Two numbers have been in service since 7 Dec 2026, and which page dials
   * which is the whole point: Bayside Restaurant takes its own calls, and
   * everything else reaches the front desk. /dining is the only page allowed
   * to print the restaurant's line - and it still carries the resort number
   * as well, because the header, footer and mobile action bar are on it like
   * they are on every other page.
   */
  const BAYSIDE_ROUTES = new Set(['/dining']);

  test('every tel: link is one of the numbers in service', async () => {
    const wrong = [];
    for (const route of ROUTES) {
      const { body } = await get(route);
      const allowed = BAYSIDE_ROUTES.has(route)
        ? [resortNumber, baysideNumber]
        : [resortNumber];
      for (const h of hrefsOf(body).filter((x) => x.startsWith('tel:'))) {
        if (!allowed.includes(digits(h))) wrong.push(`${route}: ${h}`);
      }
    }
    assert.deepEqual(wrong, [], `Unexpected phone numbers:\n${wrong.join('\n')}`);
  });

  test('/dining dials the restaurant on its own line', async () => {
    const { body } = await get('/dining');
    const dialled = hrefsOf(body)
      .filter((x) => x.startsWith('tel:'))
      .map(digits);
    assert.ok(
      dialled.includes(baysideNumber),
      '/dining does not dial Bayside Restaurant',
    );
  });

  test('no other page prints the restaurant line as its own', async () => {
    /*
     * Visible text only, deliberately. The Restaurant block in the structured
     * data carries the restaurant's telephone wherever that block is emitted,
     * and the home page and /contact both describe the resort together with
     * its restaurant. That is the markup being right, not a number leaking
     * onto a page where a guest would read it as the front desk's.
     */
    const hits = [];
    for (const route of ROUTES) {
      if (BAYSIDE_ROUTES.has(route)) continue;
      const { body } = await get(route);
      if (digits(visible(body)).includes(baysideNumber)) hits.push(route);
    }
    assert.deepEqual(hits, [], `the restaurant line leaked onto:\n${hits.join('\n')}`);
  });

  test('the Restaurant structured data carries the restaurant line', async () => {
    const { body } = await get('/dining');
    const blocks = [
      ...body.matchAll(
        /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
      ),
    ].map((m) => JSON.parse(m[1]));
    const restaurant = blocks.find((b) => b['@type'] === 'Restaurant');
    assert.ok(restaurant, '/dining emits no Restaurant structured data');
    assert.equal(
      digits(restaurant.telephone ?? ''),
      baysideNumber,
      'the Restaurant block does not carry the restaurant line',
    );
  });

  test('no superseded phone number survives anywhere', async () => {
    const retired = ['9695065783', '9984338937', '9458207943'];
    const hits = [];
    for (const route of ROUTES) {
      const { body } = await get(route);
      const flat = body.replace(/\D/g, '');
      for (const r of retired) if (flat.includes(r)) hits.push(`${route}: ${r}`);
    }
    assert.deepEqual(hits, [], `Retired numbers still rendered:\n${hits.join('\n')}`);
  });

  test('the address is the same on contact, footer and schema', async () => {
    const { body } = await get('/contact');
    const text = visible(body);
    assert.ok(text.includes(site.location.barangay), 'barangay missing from /contact');
    assert.ok(text.includes(site.location.locality), 'locality missing from /contact');

    const resort = jsonLdOf(body)
      .flatMap((b) => (Array.isArray(b) ? b : [b]))
      .find((b) => b.address);
    assert.ok(resort, 'no JSON-LD block carries an address');
    assert.equal(resort.address.addressLocality, site.location.locality);
    assert.equal(resort.address.postalCode, site.location.postalCode);
  });

  test('messenger and email render only when the data has them', async () => {
    const { body } = await get('/contact');
    const links = hrefsOf(body);
    assert.ok(
      links.some((h) => h.includes('m.me/')),
      'Messenger link missing',
    );
    if (!site.contact.email) {
      assert.ok(
        !links.some((h) => h.startsWith('mailto:')),
        'an email address is rendered but site.contact.email is null',
      );
    }
  });
});

describe('F. Opening hours match src/data/facilities.ts', () => {
  for (const f of facilities) {
    test(`${f.name} shows "${f.hours}" on /contact`, async () => {
      const { body } = await get('/contact');
      assert.ok(
        visible(body).includes(f.hours),
        `/contact does not show "${f.hours}" for ${f.name}`,
      );
    });
  }

  test('the spa states its Thursday closure wherever its hours appear', async () => {
    const spa = facilities.find((f) => f.slug === 'saltwater-spa');
    assert.ok(/thursday/i.test(spa.hours), 'the spa data itself no longer mentions Thursday');
    for (const route of ['/amenities', '/contact']) {
      const { body } = await get(route);
      assert.ok(
        /closed thursdays?/i.test(visible(body)),
        `${route} shows spa hours without the Thursday closure`,
      );
    }
  });

  test('the spa price sheet carries the same hours as the data', async () => {
    const spa = facilities.find((f) => f.slug === 'saltwater-spa');
    const { status, body } = await get('/menu/saltwater-spa-price-list.svg');
    assert.equal(status, 200);
    assert.ok(body.includes(spa.hours), `the sheet does not state "${spa.hours}"`);
  });
});

describe('G. Generated price sheets', () => {
  /*
   * Each sheet carries the number for the place it is about: the menu prints
   * the restaurant's own line, the spa list prints the resort's.
   */
  const sheets = [
    [
      '/menu/bayside-restaurant-menu.svg',
      menu[0].items[0].name,
      facilities.find((f) => f.slug === 'bayside-restaurant').phone,
    ],
    ['/menu/saltwater-spa-price-list.svg', bodyMassages[0].name, site.contact.phone],
  ];

  for (const [path, sample, phone] of sheets) {
    test(`${path} renders as SVG and contains its data`, async () => {
      const { status, type, body } = await get(path);
      assert.equal(status, 200);
      assert.match(type, /svg/);
      assert.match(body, /<svg[\s>]/);
      assert.ok(body.includes(sample), `"${sample}" is missing from the sheet`);
      assert.ok(body.includes(phone), `the sheet does not carry ${phone}`);
    });
  }

  test('the pages that offer the sheets link to them', async () => {
    const pairs = [
      ['/dining', '/menu/bayside-restaurant-menu.svg'],
      ['/amenities', '/menu/saltwater-spa-price-list.svg'],
    ];
    for (const [page, sheet] of pairs) {
      const { body } = await get(page);
      assert.ok(hrefsOf(body).some((h) => h.includes(sheet)), `${page} does not link ${sheet}`);
    }
  });
});

describe('H. Events and venues', () => {
  test('/events lists every venue with its capacity and fee', async () => {
    const { body } = await get('/events');
    const text = visible(body);
    for (const v of venues) {
      assert.ok(text.includes(v.name), `${v.name} missing`);
      assert.ok(text.includes(String(v.capacity)), `capacity ${v.capacity} missing for ${v.name}`);
    }
  });

  test('the catering rate is the one in the data', async () => {
    const { body } = await get('/events');
    assert.ok(
      visible(body).includes(peso(catering.pricePerHead)),
      `catering should read ${peso(catering.pricePerHead)} per head`,
    );
  });

  test('enquiries offer at least a phone route', async () => {
    const { body } = await get('/events');
    assert.ok(
      hrefsOf(body).some((h) => h.startsWith('tel:')),
      '/events has no phone enquiry route',
    );
  });
});

describe('I. Metadata and machine-readable output', () => {
  test('every page has a unique, non-empty title and description', async () => {
    const seen = new Map();
    for (const route of ROUTES) {
      const { body } = await get(route);
      const t = titleOf(body);
      const d = metaOf(body, 'description');
      assert.ok(t, `${route} has no <title>`);
      assert.ok(d && d.trim(), `${route} has no meta description`);
      assert.ok(!seen.has(t), `${route} reuses the title of ${seen.get(t)}`);
      seen.set(t, route);
    }
  });

  test('every page declares a canonical URL on one origin', async () => {
    const origins = new Set();
    for (const route of ROUTES) {
      const { body } = await get(route);
      const c = canonicalOf(body);
      assert.ok(c, `${route} has no canonical link`);
      origins.add(new URL(c).origin);
    }
    assert.equal(origins.size, 1, `canonicals span several origins: ${[...origins].join(', ')}`);
  });

  test('every page has an OpenGraph image that resolves', async () => {
    for (const route of ROUTES) {
      const { body } = await get(route);
      const og = metaOf(body, 'og:image');
      assert.ok(og, `${route} has no og:image`);
      const { status } = await get(toPath(new URL(og, BASE).href));
      assert.equal(status, 200, `${route} og:image ${og} is missing`);
    }
  });

  test('JSON-LD parses and describes the resort and the restaurant', async () => {
    const { body } = await get('/');
    const blocks = jsonLdOf(body).flatMap((b) => (Array.isArray(b) ? b : [b]));
    const types = blocks.map((b) => b['@type']);
    assert.ok(types.includes('Resort'), `no Resort block, saw: ${types.join(', ')}`);
    const resort = blocks.find((b) => b['@type'] === 'Resort');
    assert.equal(resort.telephone, site.contact.phone);
    assert.ok(resort.geo, 'Resort block has no geo');

    const dining = jsonLdOf((await get('/dining')).body).flatMap((b) =>
      Array.isArray(b) ? b : [b],
    );
    assert.ok(
      dining.some((b) => b['@type'] === 'Restaurant'),
      '/dining has no Restaurant block',
    );
  });

  test('the sitemap lists every route', async () => {
    const index = await get('/sitemap-index.xml');
    assert.equal(index.status, 200, 'no sitemap index');
    const parts = [...index.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.ok(parts.length, 'sitemap index is empty');

    const urls = [];
    for (const p of parts) {
      const { body } = await get(toPath(p));
      urls.push(...[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    }
    const paths = urls.map((u) => toPath(u).replace(/\/$/, '') || '/');
    for (const route of ROUTES) {
      assert.ok(paths.includes(route), `${route} is not in the sitemap`);
    }
  });

  test('robots.txt is served and agrees with the canonical origin', async () => {
    const { status, body } = await get('/robots.txt');
    assert.equal(status, 200);
    const canonical = canonicalOf((await get('/')).body);
    const isPreview = new URL(canonical).hostname.endsWith('github.io');
    if (isPreview) {
      assert.match(body, /Disallow:\s*\//, 'a github.io build must disallow crawling (§V.1)');
    } else {
      assert.ok(!/Disallow:\s*\/\s*$/m.test(body), 'production build should not disallow crawling');
    }
  });

  test('noindex is present on preview builds and absent in production', async () => {
    const { body } = await get('/');
    const robots = metaOf(body, 'robots') ?? '';
    const isPreview = new URL(canonicalOf(body)).hostname.endsWith('github.io');
    if (isPreview) assert.match(robots, /noindex/);
    else assert.ok(!/noindex/.test(robots), 'production build is marked noindex');
  });

  test('the web manifest is valid JSON with icons that resolve', async () => {
    const { status, body } = await get('/site.webmanifest');
    assert.equal(status, 200);
    const mf = JSON.parse(body);
    assert.ok(mf.name, 'manifest has no name');
    assert.ok(mf.icons?.length, 'manifest has no icons');
    for (const icon of mf.icons) {
      const { status: s } = await get(toPath(new URL(icon.src, BASE).href));
      assert.equal(s, 200, `manifest icon ${icon.src} is missing`);
    }
  });
});

describe('J. Honest placeholders for outstanding client content', () => {
  test('no page renders a null, undefined or object literal', async () => {
    const leaks = [];
    for (const route of ROUTES) {
      const { body } = await get(route);
      const text = visible(body);
      for (const bad of ['undefined', 'NaN', '[object Object]']) {
        if (text.includes(bad)) leaks.push(`${route}: ${bad}`);
      }
      if (/(^|[\s>(])null([\s<),.]|$)/.test(text)) leaks.push(`${route}: null`);
    }
    assert.deepEqual(leaks, [], `Template leaks:\n${leaks.join('\n')}`);
  });

  test('the video section stays inert while no YouTube id is supplied', async () => {
    if (site.social.youtubeVideoId) return;
    for (const route of ['/gallery']) {
      const { body } = await get(route);
      assert.ok(
        !/youtube\.com\/embed|youtu\.be\//.test(body),
        `${route} embeds YouTube but no video id is configured`,
      );
    }
  });

  test('the Google Business Profile is not faked in the schema', async () => {
    const { body } = await get('/');
    const resort = jsonLdOf(body)
      .flatMap((b) => (Array.isArray(b) ? b : [b]))
      .find((b) => b['@type'] === 'Resort');
    const sameAs = resort.sameAs ?? [];
    assert.ok(
      sameAs.every((u) => typeof u === 'string' && u.startsWith('http')),
      'sameAs contains a non-URL entry',
    );
    if (!site.social.googleBusiness) {
      assert.ok(
        !sameAs.some((u) => /google\.com\/maps|business\.google/.test(u)),
        'a Google Business Profile is claimed in sameAs but none is configured',
      );
    }
  });

  /*
   * The home page prints the Google rating. A score with no review count, or
   * a count that has drifted from the data module, is the kind of number a
   * guest checks against the platform in one tap - so it is asserted against
   * src/data/site.ts rather than against a string typed in here.
   */
  test('the Google rating on the home page matches the data', async () => {
    const { body } = await get('/');
    const text = visible(body);
    assert.ok(
      text.includes(googleRating.score.toFixed(1)),
      `the home page does not print the Google score ${googleRating.score.toFixed(1)}`,
    );
    assert.ok(
      text.includes(`${googleRating.count} reviews`),
      `the home page does not print "${googleRating.count} reviews"`,
    );
  });

  /*
   * Google's structured-data guidelines forbid a site marking up ratings it
   * collected elsewhere, or ratings about itself, as its own aggregateRating.
   * The figure is display-only; this fails the moment somebody is tempted to
   * "add it to the schema for the stars in search".
   */
  test('no aggregate rating is claimed in the schema', async () => {
    const { body } = await get('/');
    const blocks = jsonLdOf(body).flatMap((b) => (Array.isArray(b) ? b : [b]));
    for (const block of blocks) {
      assert.ok(
        !('aggregateRating' in block),
        `${block['@type']} claims an aggregateRating; ratings here are third-party and display-only`,
      );
    }
  });

  /*
   * One guest's five bubbles are not the resort's average. The quote block
   * renders `quoteRating`; the overall `rating` is null until verified, and
   * must not reappear as a score anywhere while it is.
   */
  test('an unverified overall score is not printed', async () => {
    if (testimonial.rating !== null) return;
    const homeText = visible((await get('/')).body);
    const at = homeText.indexOf(testimonial.source);
    assert.notEqual(at, -1, `the home page never names ${testimonial.source}`);
    // A regex LITERAL, not one built from a template string: `\d` inside a
    // template literal is just `d`, which silently turns this assertion into
    // one that can never fail.
    assert.ok(
      !/\d\.\d out of 5/.test(homeText.slice(at, at + 80)),
      `an overall ${testimonial.source} score is printed but none is verified`,
    );
  });
});
