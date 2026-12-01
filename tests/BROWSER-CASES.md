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

| # | Case | Steps | Expected | 2 Dec 2026 |
|---|---|---|---|---|
| B1 | Menu opens | At 375 and 768, tap the hamburger | Panel at `x: 0`, first link at `x: 24`, a tap at the link's centre hits the link | ✅ |
| B2 | Menu traps focus | Open the menu | Everything in `<body>` except the header is `inert`; page scroll locked | ✅ |
| B3 | Menu closes on Escape | Press Escape | Panel inert, scroll freed, background un-inerted, focus back on the toggle | ✅ |
| B4 | Menu link navigates | Open, tap *Dining* | Lands on `/dining`, menu closed after the swap | ✅ |
| B5 | Menu survives a view transition | After a client-side nav, open the menu again | Opens normally on the new page | ✅ |
| B6 | Hero video | Load `/` | `muted`, `loop`, `playsinline`, autoplaying | ✅ |
| B7 | Gallery filters | Click each of the five chips | Rendered photo count equals the count on the chip; `aria-pressed` tracks | ✅ 32/15/20/12/17 |
| B8 | Lightbox opens | Click a thumbnail | `<dialog>` is modal, focus moves inside, counter reads `1 / n`, scroll locked | ✅ |
| B9 | Lightbox pages | Press ArrowRight | Counter advances | ✅ |
| B10 | Lightbox closes | Press Escape | Closes, scroll restored, focus returns to the thumbnail that opened it | ✅ |
| B11 | Rail arrows page | At 1440, click the right arrow | Rail scrolls by ~80% of its width, clamped to its extent | ✅ 16 → 264 |
| B12 | Rail arrow bounds | Scroll to each end | Arrow for the exhausted direction is `disabled` | ✅ fixed 2 Dec 2026, see below |
| B13 | Rail labels | Inspect the arrows | Each arrow names its rail and direction | ✅ |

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
