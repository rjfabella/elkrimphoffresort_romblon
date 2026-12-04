# El Krimphoff Resort — Website

Phase 1: Resort Website & Booking Links Hub.
Romblon Island, Philippines. Built with Astro 5, Tailwind CSS v4, deployed to GitHub Pages.

> **The resort is spelled KRIM-P-HOFF.** The signage, logo, signed agreement, Facebook,
> Instagram, Google Maps and every OTA listing carry the P — and so, now, does the
> repository: `rjfabella/elkrimphoffresort_romblon`. The brief's `elkrimhoffresort.com`
> (no P) is disregarded. The live domain is **elkrimphoffresort.com**.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:4321
```

The repository does not contain the client's source media. `REFERENCES/` (2.5 GB of
original photos, the promo video and the signed agreement) is gitignored. The curated,
downscaled photos in `src/assets/photos/` **are** committed, so the site builds and runs
on a fresh clone without it.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Type check, then production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run media:photos` | Curate 155 originals → 93 web-ready photos in `src/assets/photos/` |
| `npm run media:logo` | Key out the logo background, emit favicons |
| `npm run media:og` | Build the 1200×630 social share image |
| `npm run media:video` | Cut the silent hero loop + matching still from the promo video (needs ffmpeg) |

The `media:*` scripts only run on a machine that has `REFERENCES/`. They are not part of
the build and never run in CI — their output is committed.

## Project structure

```
src/
  assets/photos/      Curated photos by category (committed, ~29 MB)
  assets/brand/       Resort logo (background keyed out) + Tripadvisor and Google marks
  components/         UI. Rail + PhotoGrid carry the horizontal motion.
  data/               site.ts, rooms.ts, venues.ts, facilities.ts — all business facts
  layouts/Base.astro  Head, SEO, view transitions, global chrome
  lib/                photos.ts (image registry), link.ts (base-aware URLs), format.ts
  pages/              One file per route
  styles/global.css   Design tokens + the whole motion system
scripts/              Media pipeline (run manually, not in CI)
docs/                 Client prerequisite gaps
```

**`src/data/` is the single source of truth.** Every business fact — rates, hours, phone
numbers, booking links — lives there, not in a template. Phase 2 swaps the room data for
an API without touching a single page.

## Design and motion

Palette and type are tokenised in `src/styles/global.css` under `@theme`. Ocean blue,
sunset terracotta and palm brown come from the logo; Fraunces for display, Lexend for body.

Motion is CSS-first and budgeted under 15 KB of JavaScript in total:

- **Vertical** — section reveals via `animation-timeline: view()`, which runs off the main
  thread. `Base.astro` carries a ~600-byte IntersectionObserver fallback for browsers
  without it.
- **Horizontal** — `scroll-snap` rails (`.rail`) for rooms, gallery and the lightbox:
  native momentum swipe on mobile, arrow buttons on desktop. Plus View Transitions for
  lateral page-to-page slides, with the room hero morphing via `transition:name`.
- Everything is disabled under `prefers-reduced-motion: reduce`.

Mobile is the primary target: 375 px baseline, 44 px tap targets, and a sticky
**Call · Message · Book now** bar in the thumb zone.

## Images

### Hero video

`scripts/prepare-video.mjs` cuts the home hero loop from the 905 MB promo video: four
clips of the resort — aerial approach, entrance gate, over the rooms, coast aerial —
joined with crossfades, at **8.37 s / 4.03 MB**, silent, 1920×1080, CRF 35.
That is the source's native resolution; the promo master is 1080p60, so there is no more
detail to be had. It was 1280×720 / 1.83 MB until 4 Dec 2026 — CRF stayed at 35, so the
extra pixels cost the extra bytes.

The loop point is hidden by crossfading the tail back over the head, so playback ends
exactly where the tail began and wraps with no visible join. The clip order puts that
seam between two aerials of the coast; blending an aerial into a ground-level shot would
show, because the horizon jumps. Every xfade offset is derived from the running length
rather than hand-written, so retiming one clip cannot drift the loop out of sync.

An earlier version played a single 5 s shot forward then reversed. That loops perfectly
by construction, but the reversal reads as a glitch the moment anything in frame has
direction, and one shot never showed the building.

It also emits `src/assets/hero/hero-still.jpg`, the loop's first frame, which the hero
uses as its backdrop — so the loop fades in without changing scene. Because the loop
starts mid-blend, that frame is a blend too. MP4 only — a tuned VP9/WebM encode came out
just 14% smaller at visibly worse quality.

The loop is skipped entirely on `save-data`, 2G and `prefers-reduced-motion`; those
visitors get the still and nothing else downloads.

### Photos

Two stages, on purpose:

1. `scripts/prepare-photos.mjs` turns 30 MP originals (10–17 MB each) into 2200 px
   intermediates at ~300 KB. 1,070 MB → 31 MB, committed.
2. Astro's `<Image>` generates responsive WebP at build time from those intermediates.

Each source folder picks its photos one of three ways: `pick` by the trailing number in
the filename (the photographer's set), `pickFiles` by exact filename with an output slug
(the Seabean Cafe folder came off Facebook and its filenames are upload IDs with no
number to address), or `cap` as a plain fallback. Order is curation order — the first
entry becomes the category hero.

Never commit anything from `REFERENCES/`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which type-checks, builds and
publishes to GitHub Pages.

**Before go-live** the workflow builds for the private preview at
`https://rjfabella.github.io/elkrimphoffresort_romblon/`. That build automatically sets
`noindex, nofollow` and `Disallow: /`, so the preview can never outrank the real domain
later. All internal links go through `url()` in `src/lib/link.ts`, so they work correctly
under the repo subpath.

**To go live** (after the balance and domain are paid, Agreement §V.1):

1. Register `elkrimphoffresort.com` **in the client's name**.
2. Set two repository variables under *Settings → Secrets and variables → Actions → Variables*:
   - `SITE_URL` = `https://elkrimphoffresort.com`
   - `CUSTOM_DOMAIN` = `elkrimphoffresort.com`
3. Cloudflare DNS:
   - `A @` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME www` → `rjfabella.github.io`
   - **Set the proxy to DNS-only (grey cloud) first** — GitHub needs an unproxied record
     to issue its certificate.
4. In the repo: *Settings → Pages → Custom domain*, then wait for "Enforce HTTPS".
5. Only then, optionally switch Cloudflare to proxied (orange) with SSL mode
   **Full (strict)**. Never Flexible — it causes a redirect loop.
6. Re-run the workflow and submit the sitemap in Google Search Console.

## Outstanding client content

Five items under Agreement §III are still open — the logo in vector, a **verified Tripadvisor
score**, room bed configurations and inclusions, the Google Business Profile, an inquiry
email, house rules and the YouTube link.

Every one of them renders as an honest placeholder rather than invented content, and each
is a one-line swap in `src/data/`.

The home page quotes a real Tripadvisor review as of 4 Dec — Wojtek R, April 2015. Two
things worth knowing: it is the review's **headline**, because that is all the supplied
screenshot contained, and it is **eleven years old**, being the only one we hold. The
five bubbles beside it are **that reviewer's** rating (`quoteRating`), deliberately a
separate field from the resort's overall score (`rating`), so that showing one can never
silently reinstate the other.

Closed since: the restaurant menu and spa price list arrived 26 Nov and are built (§II.4
met); the brand spelling and the address are confirmed; the **last three booking links**
(Hotels.com, Trip.com, Airbnb) arrived 4 Dec, so nothing on the booking hub is a dead
button any more; and **Seabean Coffee House** has photos and a contact route as of 4 Dec.

**The Tripadvisor rating has been taken off the page.** It stated **5.0**, added on the
Developer's instruction and never verified against the listing; a search on 4 Dec 2026
suggested the live figure is nearer **3.7 from three reviews**, and the listing could not
be read to confirm either way because Tripadvisor serves it behind a DataDome bot check.
Since the page now links through to that listing, a stale score would have had the site
contradicting itself one click later, so it was removed on the owner's instruction.

The stat row shows the opening rate in its place. To put a score back, read it off the
live listing and set `testimonial.rating` in `src/data/site.ts` — the cell returns on its
own, with the stars filled to match.

See **[docs/CLIENT-PREREQUISITE-GAPS.md](docs/CLIENT-PREREQUISITE-GAPS.md)** for the full
list and a ready-to-send message.

## Phase 2

The booking calendar (subject to confirmation) is planned as Cloudflare Workers + D1 +
Cron Triggers, with Cloudflare Access fronting `/admin`. Phase 1 prepares for it: stable
room slugs, a shared `BookingSource` colour map in `src/data/site.ts`, and exported design
tokens. See [PLAN.md](PLAN.md) §6 — including the caveat that iCal sync is not real-time
and that Expedia/Hotels.com generally do not expose iCal for hotel listings.
