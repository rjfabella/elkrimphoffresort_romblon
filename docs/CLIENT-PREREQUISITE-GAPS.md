# Client Prerequisites — Status & Outstanding Items

Checked against **Agreement §III (Client Prerequisites)** and **§II (Scope of Work)**,
using the material supplied in `REFERENCES/`. First compiled 24 Nov 2026, last updated 4 Dec 2026.

> **Start Date confirmed as 26 Nov 2026** with the open items carved out in writing. Draft
> presentation **6 Dec**, Final Date **9 Dec**. **Six items below are still open** — each is
> built as an honest placeholder, so none of them blocks the draft, but under §IV anything that
> arrives late moves the Final Date day for day. Keep that acknowledged in writing (§X.2).
>
> **One correction already made:** the 5.0 Tripadvisor rating has been **removed** from the home
> page, because it was never verified and may be 3.7. See note 2b — it goes back the moment
> someone reads the real figure off the live listing.
>
> **One figure added in its place (4 Dec):** the **Google rating, 4.4 from 71 reviews**, supplied
> by the owner as a screenshot of Google's own review panel. It is displayed, not marked up as
> structured data — Google's guidelines forbid a site publishing third-party or self-referential
> ratings as its own `aggregateRating`, and a test now enforces that. It also means note 6 is
> half answered: a Google listing plainly exists, so what is missing is only the link to it.

---

## ✅ Received

| § | Item | Status |
|---|---|---|
| III.2 | Photos — 155 files, ~30 MP, covering rooms, restaurant, spa, pool, function halls, property; plus 4 Seabean Cafe photos (4 Dec) | ✅ Excellent quality |
| III.3 | Promo video (905 MB MP4) | ✅ Received — needs a hosting decision, see note 10 |
| III.4 | Booking platform links — all six (Agoda, Booking.com, Expedia, Hotels.com, Trip.com, Airbnb) | ✅ Complete as of 4 Dec — one query on the Airbnb domain, see note 5 |
| III.5 | Room name, capacity, size, rate, description (4 room types) | ⚠️ Partial — see note 4 |
| III.6 | Restaurant hours, cuisine, 16 dish photographs, and the full menu with prices | ✅ Complete |
| III.7 | Contact number (single, confirmed 1 Dec), Facebook, Instagram | ⚠️ Partial — email and Google Business Profile still missing, see notes 6, 7 |
| — | Facility opening hours, incl. the spa's Thursday closure (confirmed 1 Dec) | ✅ Complete |
| III.8 | Resort tagline, venue descriptions, room descriptions | ⚠️ Partial — house rules still missing, see note 8 |
| — | Google Maps link, directions, operating hours, function hall rates, catering rate | ✅ Received |

---

## ❗ Outstanding — needed to complete Phase 1

### 1. ~~Correct spelling of the resort name / domain~~ ✅ RESOLVED 24 Nov
The agreement, the building signage, the logo, Facebook, Instagram, Google Maps and all three OTA
listings spell it **El Krim*p*hoff Resort**. The brief specifies the domain `elkrimhoffresort.com`
(no **P**). Please confirm which spelling the domain should use before registration —
**Resolved: the correct spelling is KRIMPHOFF.** The domain is `elkrimphoffresort.com` and all
"Krimhoff" references are disregarded. Client to acknowledge in writing before purchase (§V.2).

### 2. Logo in high resolution *(§III.1 — partly met, 26 Nov)*
The client supplied **`Logo_NoText.png`, 1442 × 1091, the mark without the wordmark**. Still a
white background rather than transparency, but 2.3× the resolution of the original and free of
baked-in type, which is a real improvement.

**Now in use: every brand surface.** `scripts/prepare-logo.mjs` (keying shared via
`scripts/lib/key-logo.mjs`) removes the white background and outputs the mark, the favicons, the
touch icon, the price-sheet logo and the social share cards — all from `Logo_NoText.png`, as of
26 Nov. The old 618 × 468 `logo.jpeg` is no longer the source of anything.

- **Header and footer** show the mark alone. Both already set "El Krimphoff / Resort · Romblon" in
  type immediately beside it, so the full logo put two wordmarks touching, which reads as a
  mistake. The mark is set larger now that it is not competing with type.
- **Favicons** are legible at 32 and 48 px and a recognisable shape at 16 px, where a wordmark
  cannot be legible by definition. `favicon.ico` is now a real multi-size ICO (16/32/48).
- **Share cards** do carry the wordmark, typeset beside the mark in the header's arrangement — a
  card can be saved and reposted with no title attached, so it is the one surface where nothing
  else names the resort.

**Still outstanding:**
- **Vector artwork** (AI, SVG, EPS or PDF). Both supplied files are raster. At 1442 px the mark is
  fine for the header, favicons and share cards but cannot be printed large or placed at
  full-bleed.
  *If no vector exists, we can hand-trace it to SVG — budget ~half a day, quote separately.*
- A **transparent** version of the mark would let us drop the keying step. Not blocking: the
  pipeline keys the white out reliably.

### 2b. Tripadvisor — listing URL, score, and a review to quote *(26 Nov — partly met 4 Dec)*

**The listing URL is found.** It is in `src/data/site.ts` as `testimonial.url`:
`tripadvisor.com/Hotel_Review-g2154777-d7235087-Reviews-El_Krimphoff_Resort-Romblon_Romblon_Island_Visayas.html`
Please confirm this is the resort's own listing and not a duplicate.

**⚠️ The 5.0 was removed on 4 Dec 2026. The score still needs verifying.**
The home page showed a **5.0 Tripadvisor rating**, added on the Developer's instruction and never
checked against the listing. A web search on 4 Dec 2026 indicated the live listing shows **3.7
from three reviews**. That could not be confirmed: Tripadvisor serves the page behind a DataDome
bot check, which returns 403 to any automated fetch and which we will not work around.

It was taken down rather than left standing, on the owner's instruction, because the risk had
just gone up: the page now *links* to the listing, so a guest is one click from the real number
and a stale 5.0 would have the site contradicting itself in public. The stat row shows the
opening rate in its place.

**Someone still has to open the listing in an ordinary browser and read the number off it.**
Then, client's call:
1. it really is 5.0 → set it back and we are where we started;
2. it is 3.7 → set 3.7, and the stars fill to match;
3. three reviews is too thin to headline either way → leave the number off and let the guest's
   own words carry it, which is arguably the better page regardless.

Restoring is one value: `testimonial.rating` in `src/data/site.ts`. The stat cell and its stars
come back on their own.

**A review is now quoted** *(4 Dec 2026)* — Wojtek R, Warsaw, Poland, April 2015, five bubbles,
*"Perfect place to fully enjoy Romblon"*, supplied as a screenshot of the live listing. Two
caveats the client should see:

- **It is the review's headline, not its body.** The screenshot did not include the body text,
  and the headline is the reviewer's own words, so that is what is quoted. If you send the body,
  it replaces the quote and the attribution stays as it is.
- **It is from April 2015 — over eleven years old**, and it is the only review we hold. Quoting
  it is honest; whether a review that old is the strongest thing to lead the home page with is a
  judgement call, and more recent ones would be better. If there are good reviews on Agoda,
  Booking.com or Facebook, they can be quoted the same way.

**The five bubbles on the quote are that reviewer's rating, not the resort's average.** They are
stored separately (`quoteRating`) from the overall score (`rating`, still `null`), precisely so
that showing one never silently reinstates the other.

### 3. ~~Restaurant menu~~ ✅ RESOLVED 26 Nov

The client supplied ten menu sheets and two spa sheets in `REFERENCES/PRICING/`. All of it is
transcribed into `src/data/menu.ts` and `src/data/spa.ts`, and both pages now render a generated
price sheet that visitors can read on the page or download. **Agreement §II.4 is met.**

All three follow-up questions were answered by the client on 26 Nov. Nothing outstanding:

1. ~~**The pizza sheet lists "Beef BBQ Pizza — 495" twice.**~~ ✅ Confirmed a duplication error on
   the sheet, not a second pizza. It appears once on the site. Worth fixing on the printed sheet.
2. ~~**Spelling corrected in three places**~~ ✅ Corrections accepted: "Chicken Ceasar Salad" →
   Caesar, "Beef Brocolli" → Broccoli, "Chopseuy" → Chopsuey. Prices untouched.
3. ~~**The spa sheets give the address as "Sitio Babangtan, Brgy. Lonos, Romblon"**~~ ✅ **Brgy.
   Lonos is correct**, and the spa's collateral was right all along. The site now uses it — see
   note 9.

### 4. Room bed configuration and inclusions *(§II.3, §III.5 — not met)*
Scope requires "bed configuration, capacity, inclusions" per room type. Supplied data has capacity,
size and rate only. Needed per room type (Standard, Double, Family Suite, Deluxe Double):
- Bed configuration (e.g. 1 queen; 2 double; 1 queen + 1 bunk)
- Inclusions (aircon, hot shower, WiFi, TV, towels, toiletries, mini-fridge, balcony …)
- Whether the rate is per night, and whether breakfast is included
- Extra-person charge, if any; peak/holiday rates, if any

Also to confirm: the **Family Suite** is listed at **20 sqm for up to 6 pax at ₱2,200** — the same
rate as the 25 sqm Double Room, and smaller. Please confirm both the size and the price are correct.

### 5. ~~Missing booking platform links~~ ✅ RESOLVED 4 Dec 2026
All six platforms named in the agreement scope are now live on the hub: Agoda, Booking.com and
Expedia (supplied 24 Nov) plus **Hotels.com, Trip.com and Airbnb** (supplied 4 Dec). Nothing on
`/book` renders as a "listing link coming soon" placeholder any more. **§II.2 / §III.4 are met.**

Each button also carries a platform chip. The chips are two-letter monograms in the platform's
brand colour, **not** the platforms' own logos: those are registered marks whose guidelines
govern colour, clear space and minimum size, and we hold none of the official SVGs. Redrawing
six logos by eye would be both a guess and a licensing problem. If the client wants the real
marks, send the official assets and they are a drop-in swap.

Two notes on the links themselves:
- The first three were deep links carrying session IDs and fixed check-in dates (the Agoda one
  was pinned to 30 Jan 2027). They were reduced to clean canonical listing URLs so guests land
  on live availability.
- **The Airbnb link is settled (4 Dec).** It was supplied as `airbnb.co.in/rooms/19831930` —
  Airbnb's *India* domain — and is now `www.airbnb.com/rooms/19831930` on the owner's
  instruction. Same listing id, same room; a guest anywhere outside India no longer meets an
  Indian storefront first.
- **Expedia and Hotels.com keep their Philippine domains on purpose.** `expedia.com.ph` and
  `ph.hotels.com` are the right storefront for a Philippine resort — PHP pricing for the
  largest share of its visitors, and they redirect everyone else. A test allows a brand's
  global `.com` and its Philippine storefront, and fails on any third country, which is what
  made the India link worth changing and leaves these two alone.

### 6. Google Business Profile link *(§II.9, §III.7 — partly met 4 Dec)*
**What arrived (4 Dec):** a screenshot of the Google review summary for the resort — **4.4 out of
5 from 71 reviews**. That figure is now on the home page, next to the Google mark, with the review
count and no claim about when it was last checked beyond "December 2026".

**What this tells us:** the profile is not missing. Seventy-one reviews cannot exist without a
Google listing, so the question is no longer "shall we create one" but "who controls it". Still
needed, and all three are quick:
- The **public link** to the listing (open it in Google Maps and use Share → Copy link). It goes
  into `site.social.googleBusiness`, which then adds the profile to the page's structured data
  and turns the rating on the home page into a link a guest can check.
- Confirmation that the resort has **claimed** the profile — an unclaimed listing can be edited by
  the public and shows a "Claim this business" prompt to anyone who looks.
- Whether the hours, phone number and address on it match this site (see note 11 and the
  consistency warning below). Google treats conflicting details as a ranking signal.

The rating is **display-only** and must stay that way: it is not in `Schema.astro` and a test in
`tests/functional.test.mjs` fails the build if anyone adds an `aggregateRating`.

### 7. Email address and Messenger link *(§II.5, §III.7 — not met)*
Scope requires the events/inquiries section to link to "Messenger, phone and email". The phone
number (note 11) and a Facebook page URL are in hand; the other two are not. Needed:
- The resort's booking/inquiry **email address**
- Confirmation that `m.me/elkrimphoffresort` is the correct Messenger link

### 8. House rules and policies *(§III.8 — not met)*
Needed: check-in / check-out times, cancellation and no-show policy, children policy, pets policy,
corkage, outside food, security deposit, payment methods accepted on site, quiet hours.
Guests ask these before booking; their absence costs direct bookings.

### 9. ~~Address discrepancy~~ ✅ RESOLVED 26 Nov — *revised, supersedes the 24 Nov reading*
Three sources, two addresses:
- Agreement §I: *Sawang–Agnipa Road, Brgy. Sawang, Romblon, Romblon*
- Business Details sheet: *Sitio Babangtan, Barangay Lonos, Romblon Island, Romblon, 5500*
- The spa's printed price list: *Sitio Babangtan, Brgy. Lonos, Romblon*

**Resolved: Brgy. Lonos is correct**, confirmed by the client on 26 Nov. The agreement is the odd
one out. The website, footer, contact page and schema markup now use
**Sitio Babangtan, Barangay Lonos, Romblon, Romblon, Philippines 5500**, with the map pin unchanged
at 12.5589681, 122.2513569. The "Sawang–Agnipa Road" line was dropped with the Sawang reading,
and the Developer confirmed on 26 Nov that it stays out: the address is the sitio and the barangay,
exactly as the client's own two sources print it. No street line.

⚠️ Two follow-ups for the client, neither blocking the build:
- The **Google Business Profile** has to match this character for character or the local SEO work is
  wasted. If it says Brgy. Sawang, it needs correcting there.
- The **signed agreement §I prints the old address**. Harmless for the website, but worth a note on
  file in case it matters to the contract record.

### 10. Promo video — hosting and music rights
The file is 905 MB, which cannot be hosted on the website's own hosting. Plan is to upload it to the
resort's **YouTube channel** and embed it (free, no bandwidth cost), plus cut a short silent loop for
the homepage background. Please confirm:
- The resort has (or wants us to help set up) a YouTube channel
- The background music in the video is licensed for public/commercial web use — otherwise YouTube
  may mute or block it, and we should swap the audio

### 11. ~~Contact number and spa hours~~ ✅ RESOLVED 1 Dec 2026
Two corrections from the client, both now live:

- **One contact number for the whole resort: +63 923 803 8731.** The business details sheet gave
  three — one for the resort, one for Bayside Restaurant, one for the spa. All three surfaces now
  use the single number, including both price sheets and the structured data.
- **The Saltwater Spa is closed on Thursdays**, 12:00 PM – 9:00 PM on the other six days. It is
  the only facility that is not open daily.

⚠️ Two follow-ups for the client, neither blocking:
- Confirm the single number is correct for the **restaurant and the spa** as well, since each has
  its own Facebook page. Reinstating a separate line for either is a one-line change.
- The **Google Business Profile and the Facebook pages** should show the same number and the same
  spa hours. Guests check the listing more often than the website, and Google treats conflicting
  details as a signal the listing is unmaintained.

---

## 📎 Minor / nice-to-have

| Item | Note |
|---|---|
| ~~Seabean Coffee House~~ | ✅ **Resolved 4 Dec 2026.** Four photos supplied and curated into `src/assets/photos/seabean`; the Facebook page (`facebook.com/SeabeanCoffeeHouse`) supplied as the contact route. `/dining` now runs copy, hours and a *Message Seabean* button beside a four-photo grid, the home page tile has a real photograph, and the gallery's dining group carries them. Four is enough; two more wide shots of the room itself would round it out. |
| Pool photos | Folder contains `Pool 2–5` only — `Pool 1` appears to be missing, and 4 photos is thin for a headline amenity. |
| Rooftop terrace | Named in scope §II.6 but not identified in any photo folder. Which photos show it? |
| Testimonials | The home page now has **one** quote slot, built and waiting on text — see note 2b. 3–5 more would lift the page further; they can be pulled from existing Agoda/Booking/Tripadvisor reviews with permission. Send them verbatim with the reviewer's display name, not paraphrased. |
| Staff / owner photo + short story | The "about the resort" section is much stronger with a face and a founding story. Optional. |
| Activities | Scope §II.1 includes "Amenities & **Activities**". Are there island hopping, diving, kayaking, tours or transfers to list, with prices? |

---

## Suggested message to the Client

*Rewritten 1 Dec 2026, updated 4 Dec after the booking links and the Seabean photos arrived.
The build is underway, the draft is on 6 Dec, so this is a list of what is still missing rather
than a request to start.*

> Hi Kristel — the site is coming along well. The menu and spa price list you sent on 26 Nov are
> both built and look great, the address and the spelling are both settled, and the three
> booking links and the Seabean photos you sent today are already live. Thank you.
>
> **I'm presenting the draft on Sunday 6 Dec.** Six things are still open. Everything below
> is already on the site as a placeholder, so nothing is blocked — but each one is a real gap a
> guest would notice, and under Section IV anything that arrives after the draft moves the final
> date day for day.
>
> **Two things I've just changed — please confirm I have them right:**
>
> - **One contact number.** Everything now shows **+63 923 803 8731**. You had three different
>   numbers on the business details sheet — one for the resort, one for Bayside Restaurant and
>   one for the spa. Is this one number correct for all three? If the restaurant or the spa
>   should keep its own line, tell me which and I'll put it back.
> - **The spa is closed Thursdays.** It now shows *12:00 PM – 9:00 PM, closed Thursdays*
>   everywhere, including the downloadable price list. Is that permanent, or seasonal?
>
> If either of those is also wrong on your **Google Business Profile or Facebook**, please fix it
> there too — guests check the listing more often than the website.
>
> **Still needed:**
>
> 1. **The logo in vector** (AI, SVG, EPS or PDF). The textless PNG you sent covers the website
>    beautifully — header, favicons, share images are all rebuilt from it. But it's a photo-type
>    file, so it can't be printed large or put on signage without going soft. If no vector exists,
>    I can trace one; it's about half a day and I'd quote it separately.
> 2. **Tripadvisor — a review I can quote, and a check on the score.** The home page now has a
>    space for a guest review, with the Tripadvisor logo and a link through to your listing. It's
>    sitting empty because I won't write a review and put a guest's name on it — please copy me
>    **the review itself, the reviewer's name as it appears, and the date**, and I'll drop it in.
>    Thank you for the review screenshot — Wojtek R's is on the home page now, with his five
>    bubbles. Two things on it: I've quoted the **headline** because the screenshot didn't catch
>    the body text, so send the body if you'd like the full thing; and it's from **April 2015**,
>    which is over eleven years ago. It's genuine so I'm happy to run it, but a recent one would
>    work harder. If you have good reviews on Agoda, Booking.com or Facebook, send those too.
>
>    *And one number I've taken down for now.* The page used to show a Tripadvisor score of
>    **5.0**. When I went looking for your listing I saw an indication it's actually **3.7 from
>    three reviews**, and I couldn't confirm it either way — Tripadvisor blocks automated access.
>    I've removed the number rather than leave it up, because the page now links straight to your
>    listing and I don't want a guest clicking through to a different figure. **Could you open
>    your listing and tell me what it actually says?** If it's 5.0 I'll put it straight back. If
>    it's 3.7, we can show that honestly — or leave the number off and lead with a guest's words
>    instead, which with only three reviews may read better anyway.
> 3. **Per room — bed configuration and what's included.** For each of the four room types: the
>    beds (e.g. one queen, or two doubles), what's in the room (aircon, hot shower, WiFi, TV,
>    towels, toiletries, fridge, balcony), whether the rate is per night, and whether breakfast
>    is included. Any extra-person charge or holiday rate too.
>    *Also worth a second look:* the **Family Suite** shows 20 sqm for 6 guests at ₱2,200 —
>    smaller than the Double Room at the same price. Is that right?
> 4. **Nothing needed — just so you know about the Airbnb link.** All six booking platforms are
>    live now, thank you — no more "coming soon" buttons. The Airbnb address you sent was the
>    **airbnb.co.in** one, which is Airbnb's India site; it's now **airbnb.com**, the same
>    listing without the detour. Expedia and Hotels.com are staying on their Philippine
>    addresses, which is the right call for a resort here.
>    *Note:* the Agoda, Booking.com and Expedia links you sent are deep links with session IDs and
>    a fixed check-in date (the Agoda one is pinned to 30 Jan 2027). I'm replacing them with the
>    plain listing URLs so guests land on live availability — let me know if you'd rather not.
> 5. **Your Google Business Profile link.** Thanks for the review screenshot — your **4.4 from 71
>    reviews** is now on the home page next to the Google mark, and it's the strongest piece of
>    proof on the page. The 71 reviews tell me the listing already exists, so all I need is the
>    link: open it in Google Maps, tap **Share → Copy link**, and send me what it gives you. Two
>    things worth checking while you're in there: that the business is **claimed** under your
>    account (an unclaimed listing can be edited by anyone), and that the phone number, address
>    and hours on it match the website. Guests check the Google listing more often than the site.
> 6. **An inquiry email address**, and confirmation that **m.me/elkrimphoffresort** is your
>    Messenger link. The events page is meant to offer Messenger, phone and email; right now it
>    can only offer two of the three.
> 7. **House rules** — check-in and check-out times, cancellation and no-show policy, children,
>    pets, corkage, outside food, deposit, how guests can pay on site. Guests ask these before
>    they book, and not answering them costs you direct bookings.
> 8. **The promo video.** It's 905 MB, too large to host on the site itself, so it needs to go on
>    a **YouTube channel** and be embedded. Do you have one, or shall I help set it up? And is the
>    background music licensed for online use — otherwise YouTube may mute it and we should swap
>    the audio.
>
> If you can get me the room details (3) and the Tripadvisor review and score (2) before the
> weekend, those are the two that change the draft most.

**Already closed, for the record:** the KRIMPHOFF spelling and the domain (24 Nov); the restaurant
menu and spa price list, including the duplicate pizza line and the three spelling corrections
(26 Nov); the Barangay Lonos address and the confirmation that it carries no street line (26 Nov);
the single contact number and the spa's Thursday closure (1 Dec); the Hotels.com, Trip.com and
Airbnb listing links, and the Seabean Coffee House photos and Facebook page (4 Dec).
