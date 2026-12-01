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
  assets/brand/       Logo with the background keyed out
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
joined with crossfades, at **8.37 s / 1.83 MB**, silent, 1280×720, CRF 35.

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
   intermediates at ~300 KB. 983 MB → 29 MB, committed.
2. Astro's `<Image>` generates responsive WebP at build time from those intermediates.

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

Eight items under Agreement §III are still open — the logo in vector, the Tripadvisor
listing URL, room bed configurations and inclusions, three booking links, the Google
Business Profile, an inquiry email, house rules and the YouTube link.

Every one of them renders as an honest placeholder rather than invented content, and each
is a one-line swap in `src/data/`.

Three earlier gaps are closed: the restaurant menu and spa price list arrived on 26 Nov and
are built (§II.4 met), and the brand spelling and the address are both confirmed. See
**[docs/CLIENT-PREREQUISITE-GAPS.md](docs/CLIENT-PREREQUISITE-GAPS.md)** for the full list
and a ready-to-send message.

## Phase 2

The booking calendar (subject to confirmation) is planned as Cloudflare Workers + D1 +
Cron Triggers, with Cloudflare Access fronting `/admin`. Phase 1 prepares for it: stable
room slugs, a shared `BookingSource` colour map in `src/data/site.ts`, and exported design
tokens. See [PLAN.md](PLAN.md) §6 — including the caveat that iCal sync is not real-time
and that Expedia/Hotels.com generally do not expose iCal for hotel listings.
