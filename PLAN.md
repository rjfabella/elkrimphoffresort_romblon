# El Krimphoff Resort — Website Project Plan

**Phase 1:** Resort Website & Booking Links Hub
**Contract:** ₱19,000.00 — ₱9,500 paid 23 Nov 2026, ₱9,500 + domain due before go-live
**Developer:** Rodel Joseph F. Fabella · **Client:** Kristel F. Mallen, Operational Manager
**Hosting:** GitHub Pages · **DNS:** Cloudflare · **Repo:** `rjfabella/elkrimphoffresort_romblon`

---

## Decisions confirmed (24 Nov 2026)

| Decision | Choice |
|---|---|
| Domain | **`elkrimphoffresort.com`** — correct spelling, matches brand and OTA listings |
| Stack | **Astro 5 + Tailwind CSS v4**, static output to GitHub Pages |
| Promo video | **Silent 10 s hero loop** (1.3 MB, built 24 Nov) + a **YouTube embed section** (link to be supplied by client later) |
| Phase 2 backend | **Cloudflare Workers + D1 + Cron Triggers + Cloudflare Access** |
| Brand spelling | **El Krimphoff Resort** everywhere. All "Krimhoff" (no P) references are disregarded. |
| Address | **Sitio Babangtan, Brgy. Lonos, Romblon, Romblon 5500** — confirmed by the client 26 Nov; supersedes the Brgy. Sawang printed in the agreement |
| **Start Date** | **Thu 26 Nov 2026** — confirmed by the Developer |

---

## 0. Blocking items (decide before build starts)

### 0.1 Brand spelling — the name is **KRIMPHOFF**, not **KRIMHOFF** ✅ resolved

Every authoritative source spells it with a **P**:

| Source | Spelling |
|---|---|
| Signed agreement (all 5 pages) | El Krim**p**hoff Resort |
| Physical building signage (`Information 1.jpg`) | EL KRIM**P**HOFF RESORT |
| Logo artwork (`logo.jpeg`) | EL KRIM**P**HOFF |
| Facebook page | facebook.com/elkrim**p**hoffresort |
| Instagram | @el_krim**p**hoff_resort |
| Agoda / Booking.com / Expedia listings | El Krim**p**hoff Resort |
| Google Maps place | El Krim**p**hoff Resort |

The brief specifies `elkrimhoffresort.com` (no P), and the GitHub repo was originally
`elkrimhoffresort_romblon` (no P) to match it.
**Decided:** register **`elkrimphoffresort.com`** as the canonical domain. A misspelled domain
permanently splits SEO from the OTA listings, the Google Business Profile and the Facebook page,
and looks like a typo on printed collateral. The repo has since been renamed to
**`elkrimphoffresort_romblon`** to match, so the pre-go-live preview URL carries the P as well:
`https://rjfabella.github.io/elkrimphoffresort_romblon/`. The client still needs to confirm this
spelling in writing before the domain is purchased in their name (Agreement V.2).

### 0.2 Promo video is 905 MB — cannot live in the repo ✅ resolved

GitHub blocks any single file over 100 MB and recommends repos stay under 1 GB.
**Decided:**
- Encode a **silent, 15–25 s, ~1280 px, 2–4 MB** loop from the best footage for the homepage hero
  background (muted + `playsinline` + poster image, disabled on `prefers-reduced-motion` and on
  slow connections). Requires `ffmpeg` — **not currently installed on this machine**, will install.
- Build a **"Watch the resort film" section** with a lazy click-to-play YouTube facade (0 KB until
  tapped, no cookies until play). The video ID comes from a single config value in
  `src/data/site.ts` — **client to supply the YouTube link later**; until then the section renders
  a poster still from the video with the play button disabled, and it is a one-line change to go live.
- Check the promo video's background music is licensed for web/YouTube use before upload.

### 0.3 Photo library is 1.7 GB / 155 files at ~30 MP each

Sources stay in `REFERENCES/` (gitignored). Build pipeline:
1. Curate ~70–85 photos (from 155) — the strongest 5–8 per room type and per facility.
2. Pre-downscale curated originals to max 2560 px long edge, quality 82 → ~25–35 MB committed to `src/assets/`.
3. Astro's `astro:assets` (sharp) generates AVIF + WebP at 400/800/1200/1600/2400 px with correct
   `srcset`/`sizes` at build time. Target: < 180 KB per above-the-fold image on mobile.
4. Blurhash/LQIP placeholders so the gallery never reflows.

---

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | **Astro 5** (static output) | Ships zero JS by default — critical for mobile data in Romblon. Native image pipeline. Content collections give typed room/venue data that Phase 2 can swap for an API with no template rewrites. |
| Styling | **Tailwind CSS v4** | Fast to build, tiny output, design tokens in one place and reusable by the Phase 2 admin dashboard. |
| Images | `astro:assets` + sharp | AVIF/WebP, responsive srcset, build-time only |
| Animation | CSS scroll-driven animations + View Transitions API; `IntersectionObserver` fallback | See §3. Total JS budget ≤ 15 KB gzipped. |
| Maps | Lazy-loaded Google Maps iframe behind a static map facade | Avoids a 1.5 MB third-party payload on first paint |
| Deploy | GitHub Actions → GitHub Pages | Official `withastro/action` |
| Analytics | Cloudflare Web Analytics (free, cookieless) | No cookie banner needed |

Alternative considered: hand-written HTML + Vite. Rejected — the 155-photo responsive image pipeline
and the Phase 2 data swap are exactly what Astro removes work from.

---

## 2. Site structure

| Route | Contract scope | Content |
|---|---|---|
| `/` | II.1 Home | Hero (video loop + "Your Paradise, Your Story, Your Escape."), intro, room preview rail, facility grid, location strip, testimonial/CTA |
| `/rooms` + `/rooms/[slug]` | II.1, II.3 | Standard · Double · Family Suite · Deluxe Double. Photos, capacity, sqm, rate, bed config, inclusions, per-room booking links |
| `/dining` | II.1, II.4 | Bayside Restaurant (Filipino/Italian/American, 0700–2000H, "The Flavor of Nature"), Seabean Coffee House (0800–2000H), menu highlights, dine-in/walk-in info |
| `/amenities` | II.1 | The Saltwater Massage & Spa (1200–2100H), Pool (0700–2200H), 24 h Information desk, bridge/gazebo, garden, seaside |
| `/events` | II.5 | El Jardin (150 pax, ₱5,000/4 h) · Isla Bonita (100 pax, ₱5,000/4 h) · Casa Amihan (60 pax, ₱5,000/4 h) · La Perla (10 pax, ₱500/4 h) · Bayside catering ₱580/head · inquiry CTAs to Messenger, phone, email |
| `/gallery` | II.6 | Filterable masonry grid by category + "Watch the resort film" YouTube facade |
| `/contact` | II.1, II.7 | Embedded map, directions from Romblon Port (15 min drive; 5 min from Bon Bon Beach), contact numbers, socials, 24 h operation |
| `/book` | II.2 | Centralised Book Now hub — Agoda, Booking.com, Hotels.com/Expedia, Trip.com, Airbnb, plus "Message us directly" |
| Global | II.8 | Sticky mobile action bar: **Book Now · Messenger · Call**. Desktop: floating Book Now + Messenger bubble |

---

## 3. Look & feel — "modern, mixed horizontal + vertical transitions"

Direction: **warm coastal editorial.** Palette seeded from the logo — deep ocean blue (`#1B4F7E`),
sunset terracotta (`#C96A2B`), palm brown (`#5C3A1E`), sand/off-white, with generous whitespace and
large photography. Display serif for headings (echoing the resort's own signage lettering) + a clean
geometric sans for body.

**Motion plan — "light but good":**

| Axis | Where | Technique |
|---|---|---|
| **Vertical** | Section reveals as you scroll | CSS `animation-timeline: view()` — fade + 16 px rise, staggered. No JS where supported. |
| **Vertical** | Hero | Subtle parallax on the hero media, headline fade-up on load |
| **Horizontal** | Room rail, gallery category rails, function hall cards | CSS `scroll-snap-type: x mandatory` — native swipe on mobile, arrow buttons on desktop |
| **Horizontal** | Page-to-page navigation | View Transitions API — rooms index → room detail slides laterally, hero image morphs via `view-transition-name` |
| **Horizontal** | Gallery lightbox | Snap-scroll filmstrip with swipe-to-dismiss |
| **Micro** | Buttons, nav, sticky bar | 150–200 ms transforms only (`transform`/`opacity` — never layout properties) |

Rules: every animation honours `prefers-reduced-motion: reduce`; nothing animates above the fold before
LCP; no scroll-jacking (native scroll only, no Lenis/Locomotive); no animation blocks a booking CTA.

**Mobile-first (primary target):** 375 px baseline, thumb-reachable CTAs, 44 px tap targets,
sticky bottom action bar, swipe-native carousels. Desktop is the enhancement, not the reverse.

**Performance budget:** Lighthouse mobile ≥ 95 performance / 100 accessibility; LCP < 2.0 s on
simulated 4G; CLS < 0.05; total JS ≤ 15 KB gzipped.

---

## 4. Domain, hosting & DNS (Cloudflare → GitHub Pages)

1. Register the domain **in the Client's name** (Agreement V.2).
2. `public/CNAME` containing the apex domain; GitHub Pages → Custom domain.
3. Cloudflare DNS records:
   - `A @` → `185.199.108.153`, `.109.153`, `.110.153`, `.111.153` (and the four AAAA records)
   - `CNAME www` → `rjfabella.github.io`
4. **Set the proxy to DNS-only (grey cloud) first.** GitHub needs an unproxied record to issue its
   Let's Encrypt certificate. Once "Enforce HTTPS" is green in GitHub, optionally switch to proxied
   (orange) with SSL mode **Full (strict)** — never Flexible, which causes redirect loops.
5. Cloudflare: Always Use HTTPS, Auto Minify off (Astro already minifies), Brotli on.
6. Until the balance + domain are paid, the site stays on the private preview URL
   `rjfabella.github.io/elkrimphoffresort_romblon` (Agreement V.1) with `noindex` set.

---

## 5. SEO & integrations (scope II.9)

- Per-page `<title>`/meta description, canonical URLs, OpenGraph + Twitter cards with generated share images
- `Hotel` + `Restaurant` + `LocalBusiness` JSON-LD (address, geo `12.5589681, 122.2513569`, price range,
  amenities, opening hours) — drives rich results
- `sitemap.xml` + `robots.txt`
- Link to Google Business Profile and Facebook Page; `sameAs` on the schema
- Submit to Google Search Console after go-live

---

## 6. Phase 2 preparation (Integrated Booking Calendar — subject to confirmation)

GitHub Pages is static-only, so Phase 2 needs a backend. Since the domain is already on Cloudflare:

**Decided architecture — Cloudflare Workers + D1 + Cron Triggers** (free tier covers this entirely).
The Phase 1 site stays on GitHub Pages; a Cloudflare Worker route serves `/admin` and the API on the
same domain:

| Need | Solution |
|---|---|
| Secure admin login | **Cloudflare Access** (Zero Trust, free up to 50 users) in front of `/admin` — email OTP or Google sign-in, zero passwords stored by us. Fallback: Worker session auth + WebAuthn. |
| Calendar dashboard | Worker-served SPA — month / week / per-room views, bookings colour-coded by source |
| OTA calendar sync (in) | Cron Trigger every 30–60 min fetches each platform's iCal export URL, parses VEVENTs, upserts into D1 tagged by source |
| Manual entry | Admin form → D1 (walk-in, phone, Facebook/Messenger bookings) |
| Overlap alerts | D1 query on write + on sync; flags any date range with >1 booking per room unit |
| Export feed (out) | `GET /ical/{room}/{secret-token}.ics` serving direct + manual bookings for the OTAs to subscribe to |

**What Phase 1 does now to make Phase 2 cheap:**
- Rooms modelled as a typed content collection with **stable slugs and unit counts** — Phase 2 swaps
  the data source without touching templates
- `/admin/*` reserved; decide whether admin lives at `elkrimphoffresort.com/admin` (Cloudflare Worker
  route over the Pages site) or `admin.elkrimphoffresort.com`
- Design tokens exported so the dashboard matches the brand with no redesign
- A `BookingSource` enum + colour map defined once, used by both phases

**Expectation to set with the Client now (important):**
iCal sync is **not real-time**. Platforms poll subscribed calendars on their own schedule — typically
every 2–24 hours. It materially reduces double bookings but cannot eliminate them. Also, **Expedia /
Hotels.com generally do not expose iCal for hotel-type listings** (only for some vacation-rental
products); true live sync there needs a paid channel manager. Worth stating in writing before Phase 2
is quoted so the deliverable is not over-promised.

---

## 7. Timeline (Agreement §IV — 14 calendar days from Start Date)

**Official Start Date: Thursday 26 November 2026**, confirmed by the Developer.

Nine Client Prerequisites under §III remain open (see `docs/CLIENT-PREREQUISITE-GAPS.md`). The
Developer has elected to start the clock regardless and build against placeholder content for the
open items. Under §IV, **late or replaced prerequisites move the Final Date day-for-day** — so if the
menu, logo, room inclusions or missing booking links arrive after the draft, the Final Date shifts
accordingly. Keep the gap list acknowledged in writing (Messenger or email counts, §X.2).

| Milestone | Day | Date |
|---|---|---|
| **Start Date** | 1 | **Thu 26 Nov 2026** |
| Build: scaffold, design system, content layer, image pipeline | 1–4 | 26–29 Nov |
| Build: Home, Rooms, Dining, Amenities, Events | 4–8 | 29 Nov – 3 Dec |
| Build: Gallery, Booking hub, Contact, motion layer, SEO | 8–10 | 3–5 Dec |
| **Draft presentation** | 11 | **Sun 6 Dec 2026** |
| Client feedback — one consolidated round (§VI.1) | 12 | Mon 7 Dec 2026 |
| Revisions + final QA | 13–14 | 8–9 Dec 2026 |
| **Final Date (ready for go-live)** | 14 | **Wed 9 Dec 2026** |
| Go-live | — | On receipt of ₱9,500 balance + domain payment (§V.1) |

Any delay in prerequisites or feedback moves the Final Date day-for-day (Agreement §IV).

---

## 8. Build order

1. Scaffold Astro + Tailwind, design tokens, base layout, fonts
2. Image curation + pre-downscale script; `src/assets/` populated
3. Content collections: rooms, venues, facilities, booking links
4. Home + global nav/footer + sticky mobile action bar
5. Rooms index + detail pages
6. Dining, Amenities, Events
7. Gallery + video
8. Booking hub, Contact + map
9. Motion layer (scroll-driven reveals, view transitions, snap rails)
10. SEO, schema, OG images, sitemap
11. QA: real-device mobile, Lighthouse, a11y (keyboard, contrast, reduced-motion), link check
12. GitHub Actions deploy → preview URL → draft presentation
13. Post-approval: domain + DNS + HTTPS → go-live
