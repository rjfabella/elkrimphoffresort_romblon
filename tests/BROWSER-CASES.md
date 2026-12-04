# Browser test cases

The cases in `functional.test.mjs` run over HTTP and cannot press anything. These
are the ones that need a real browser: they are driven manually against a real
build and the result recorded here.

**Run against the build, not the dev server** — the two differ in how component
CSS is bundled, and at least one bug (the mobile menu, fixed 2 Dec 2026) only
reproduced in the build.

```powershell
npm run build; npx astro preview --port 4322
```

## Harness rules, learned the hard way

Three things produced convincing false results during the 2 Dec 2026 run. Any
future run has to follow them or it will report bugs that are not there.

1. **The browser pane must be visible.** A hidden pane is throttled: CSS
   transitions never advance, so a panel that slides in reads as stuck at its
   closed position forever, with its `CSSTransition` permanently `running`. This
   produced a false "the mobile menu is broken again" twice.
2. **Force a frame before measuring anything animated.** `await new
   Promise(r => requestAnimationFrame(() => setTimeout(r, 600)))`, or take a
   screenshot first. A bare `setTimeout` is not enough. For scroll, poll
   `scrollLeft` with `requestAnimationFrame` until it stops changing — a fixed
   wait reported a 2 px scroll where the real figure was 264 px.
3. **Use real input for anything the browser implements natively.** A synthetic
   `KeyboardEvent` does not close a `<dialog>`, and a programmatic `.click()`
   does not move focus the way a real click does. Both made the lightbox look
   broken when it was not.

Accessible names also come from `.sr-only` spans here, not `aria-label`. Read
`textContent`, and do not truncate it — truncating made two correctly-labelled
rail arrows look like duplicates.

## Cases

| # | Case | Steps | Expected | Last run |
|---|---|---|---|---|
| B1 | Menu opens | At 375 and 768, tap the hamburger | Panel at `x: 0`, first link at `x: 24`, a tap at the link's centre hits the link | ✅ <br>2 Dec 2026 |
| B2 | Menu traps focus | Open the menu | Everything in `<body>` except the header is `inert`; page scroll locked | ✅ <br>2 Dec 2026 |
| B3 | Menu closes on Escape | Press Escape | Panel inert, scroll freed, background un-inerted, focus back on the toggle | ✅ <br>2 Dec 2026 |
| B4 | Menu link navigates | Open, tap *Dining* | Lands on `/dining`, menu closed after the swap | ✅ <br>2 Dec 2026 |
| B5 | Menu survives a view transition | After a client-side nav, open the menu again | Opens normally on the new page | ✅ <br>2 Dec 2026 |
| B6 | Hero video | Load `/` | `muted`, `loop`, `playsinline`, autoplaying | ✅ <br>2 Dec 2026 |
| B7 | Gallery filters | Click each of the five chips | Rendered photo count equals the count on the chip; `aria-pressed` tracks | ✅ 32/15/20/12/17 <br>2 Dec 2026 |
| B8 | Lightbox opens | Click a thumbnail | `<dialog>` is modal, focus moves inside, counter reads `1 / n`, scroll locked | ✅ <br>2 Dec 2026 |
| B9 | Lightbox pages | Press ArrowRight | Counter advances | ✅ <br>2 Dec 2026 |
| B10 | Lightbox closes | Press Escape | Closes, scroll restored, focus returns to the thumbnail that opened it | ✅ <br>2 Dec 2026 |
| B11 | Rail arrows page | At 1440, click the right arrow | Rail scrolls by ~80% of its width, clamped to its extent | ✅ 16 → 264 <br>2 Dec 2026 |
| B12 | Rail arrow bounds | Scroll to each end | Arrow for the exhausted direction is `disabled` | ✅ fixed 2 Dec 2026, see below <br>2 Dec 2026 |
| B13 | Rail labels | Inspect the arrows | Each arrow names its rail and direction | ✅ <br>2 Dec 2026 |
| B14 | Nav highlight follows the route | Load `/rooms`, click *Dining*, then walk `/amenities` → `/gallery` → `/rooms` → `/contact`; finally hard-load `/rooms/standard-room` | Exactly one link carries `aria-current="page"` and it is the one for the page you are on, in both the desktop bar and the mobile panel. A room detail page keeps *Rooms* lit | ✅ <br>4 Dec 2026, see B14 below |
| B15 | Menu carousel | At 1440 and 375, open `/dining#menu` | 14 cards, one per section, all the same height; only the three long sections (Mains, Family Set Meals, Shakes & Pitchers) scroll inside; no horizontal overflow on the page itself | ✅ 14 cards, 480 px <br>4 Dec 2026 |
| B16 | Map facade | On `/` and `/contact`, click *Load the map* | The facade is replaced by one `<iframe>` whose `src` is the coordinate embed URL; nothing requests google.com before the click | ✅ src correct <br>4 Dec 2026, see note |
| B17 | Rail cards are equal height | At 1440, measure the four cards in the Stay rail on `/` | All four report the same height, Family Suite included | ✅ 4 × 500 px <br>4 Dec 2026 |
| B18 | Rooms hands off to Book | At 1440 and 375, scroll to the end of `/rooms` | No booking-channel grid in `<main>` (the footer's link list is a separate thing and stays); one *Reserve now* button pointing at `/book`; the *Prefer to talk it through?* row carries the phone and Messenger links and stacks below `sm` | ✅ <br>4 Dec 2026 |
| B19 | Review quote and bubbles | Load `/` | Five filled circles at `#008c5a`, the quote, and a byline reading *Wojtek R, Warsaw, Poland · April 2015 · Read it on Tripadvisor* with no space before the comma. `.sr-only` announces "Rated 5 out of 5." No **Tripadvisor** score appears anywhere — the quote's five bubbles are one guest's rating and must NOT bring the overall score back, and the 4.4 in the stat row belongs to Google, not to this card | ✅ <br>4 Dec 2026 |
| B20 | Google rating, partial star | At 1440 and 375, scroll to the stat row on `/` | Three cells: *Google 4.4 / 71 reviews*, *Rooms from ₱1,800*, *Front desk 24h*; three across from `sm` up and 2 + 1 below it. The gold star overlay measures exactly 88% of the grey track (4.4 ÷ 5) — a track with gaps in it would round the rating up. `.sr-only` announces "out of 5, from 71 reviews, as of December 2026" | ✅ 61.6 / 70 px = 88% <br>4 Dec 2026 |
| B21 | Room detail hands off to Book | At 1440 and 375, scroll to the end of `/rooms/family-suite` | No booking-channel grid in `<main>` (the footer's list stays); a *Book the Family Suite* section with *Reserve now* → `/book` and *Ask about this room* → the room-specific Messenger link; the pair stacks below `sm` with no horizontal overflow | ✅ 0 OTA links in main, buttons 56/58 px <br>4 Dec 2026 |

## B12, found and fixed on 2 Dec 2026

`Rail.astro` disabled the left arrow with `prev.disabled = rail.scrollLeft <= 2`,
but a rail does not rest at 0. `.rail` sets `padding-inline: var(--spacing-gutter)`
so the cards bleed to the viewport edge, and with `scroll-snap-type: x mandatory`
the first valid snap position is one gutter in — 16 px. Scrolling to 0 springs
straight back. The condition never matched, so the left arrow stayed enabled at
the start of every rail, looking live while doing nothing. The right arrow was
always correct because its bound is hit exactly (`264 >= 264 - 2`).

`sync()` now reads the gutter from the computed style rather than assuming 0,
because it changes with the breakpoint. Verified on both rails at 1440: disabled
at rest, enabled after one page, and the right arrow still disables at the end.

## B14, found and fixed on 4 Dec 2026

The header carries `transition:persist="header"`, so the ClientRouter reuses the
same header DOM across navigations rather than swapping in the new page's copy.
That is what stops the bar flickering — but `aria-current` is rendered at build
time, so whichever page the visitor loaded FIRST stayed highlighted for the rest
of the session. Load `/rooms`, click *Dining*, and *Rooms* was still lit while
*Dining* was not.

Worth saying plainly: this was not only cosmetic. `aria-current="page"` is a
promise about where the user is, and a screen reader repeated the wrong one on
every page.

`Header.astro` now recomputes the mark from `location.pathname` on
`astro:after-swap` (before the new page paints, so the highlight does not lag a
frame) and on `astro:page-load`. Each link carries `data-nav-href` with its
clean route, because the rendered `href` has `BASE_URL` on the front of it and
the preview build is served from a subpath.

## B16 note — the map cannot be seen from the Browser pane

The pane blocks cross-origin iframes to unapproved hosts, so the embed renders
as an empty panel there and no request to google.com is logged. What B16 checks
is therefore the `<iframe>` this code creates and the URL it carries, not
Google's rendering of it. **Check the pin itself in an ordinary browser before
go-live.**

One thing that run did settle: `/maps?q=...&output=embed` redirects to
`/maps/embed` and rewrites the query, and it DROPS a `(Name)` label appended to
a coordinate pair — `q=12.5589681,122.2513569 (El Krimphoff Resort)` came back
as `!1s12.5589681,122.2513569`. A text query survives as typed. See the comment
on `mapsEmbedUrl` in `src/data/site.ts` for why the coordinates won anyway.
