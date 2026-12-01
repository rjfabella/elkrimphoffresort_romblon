# Client Prerequisites — Status & Outstanding Items

Checked against **Agreement §III (Client Prerequisites)** and **§II (Scope of Work)**,
using the material supplied in `REFERENCES/` as of 24 Nov 2026.

> Under §IV, the **Start Date is the day the Developer confirms all prerequisites are complete.**
> Nine items below are still open. Confirming the start now would run the 14-day clock while
> content is missing — close these first, or confirm with the open items explicitly carved out
> in writing.

---

## ✅ Received

| § | Item | Status |
|---|---|---|
| III.2 | Photos — 155 files, ~30 MP, covering rooms, restaurant, spa, pool, function halls, property | ✅ Excellent quality |
| III.3 | Promo video (905 MB MP4) | ✅ Received — needs a hosting decision, see note 10 |
| III.5 | Room name, capacity, size, rate, description (4 room types) | ⚠️ Partial — see note 4 |
| III.6 | Restaurant hours, cuisine, 16 dish photographs, and the full menu with prices | ✅ Complete |
| III.7 | Phone numbers, Facebook, Instagram | ⚠️ Partial — see notes 5, 6 |
| III.8 | Resort tagline, venue descriptions, room descriptions | ⚠️ Partial — see note 7 |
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

### 2b. Tripadvisor listing URL *(new, 26 Nov — not met)*
The home page now shows a **5.0 Tripadvisor rating** in the welcome stat row, on the Developer's
instruction. Two things are needed to stand it up:
- The **Tripadvisor listing URL**, so the figure links to its source. An unlinked rating is just a
  claim; a linked one is evidence, and visitors do check.
- Confirmation that **5.0 is the current score**. Ratings move. If it slips and the site still says
  5.0, that is a misrepresentation on the client's own website, so it needs an owner.

Until the URL arrives the figure is displayed unlinked.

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

### 5. Missing booking platform links *(§II.2, §III.4 — partially met)*
Supplied: Agoda, Booking.com, Expedia.
Missing: **Hotels.com, Trip.com, Airbnb** — all three are named in the agreement scope. Please send
the live listing URLs, or confirm the resort is not listed on them so they are left off the hub.

Note: the three links supplied are deep links carrying session IDs and fixed check-in dates
(e.g. the Agoda link is pinned to 30 Jan 2027). We will replace them with the clean canonical
listing URLs so guests land on live availability — please confirm that is acceptable.

### 6. Google Business Profile link *(§II.9, §III.7 — not met)*
Needed to link the site to the profile and to add it to the structured data. If no profile exists
yet, creating one is strongly recommended — it is the single highest-impact free listing for a
resort and feeds the Google Maps panel.

### 7. Email address and Messenger link *(§II.5, §III.7 — not met)*
Scope requires the events/inquiries section to link to "Messenger, phone and email". Only phone
numbers and a Facebook page URL were supplied. Needed:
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

---

## 📎 Minor / nice-to-have

| Item | Note |
|---|---|
| Seabean Coffee House | Listed in the business details with hours, but has **no photos** and no contact details. Send 4–6 photos or it will be a text-only entry. |
| Pool photos | Folder contains `Pool 2–5` only — `Pool 1` appears to be missing, and 4 photos is thin for a headline amenity. |
| Rooftop terrace | Named in scope §II.6 but not identified in any photo folder. Which photos show it? |
| Testimonials | 3–5 short guest quotes (with first name + country) would significantly lift the homepage. Can be pulled from existing Agoda/Booking reviews with permission. |
| Staff / owner photo + short story | The "about the resort" section is much stronger with a face and a founding story. Optional. |
| Activities | Scope §II.1 includes "Amenities & **Activities**". Are there island hopping, diving, kayaking, tours or transfers to list, with prices? |

---

## Suggested message to the Client

> Hi Kristel — thank you for the photos and video, the quality is great. Before I start the 14-day
> build clock, I need a few things to complete the prerequisites in Section III:
>
> 1. **The domain spelling** — everything (your signage, logo, Facebook, Agoda, Booking.com) spells it
>    "El Krim**p**hoff". The brief has the domain without the P. Can we confirm we register
>    elkrim**p**hoffresort.com so it matches your listings?
> 2. **The logo** in vector (AI/SVG/EPS/PDF) or a transparent PNG — the file sent is small with a
>    white background and can't be used on the header or over photos.
> 3. ~~The names and prices of the dishes~~ — **received and built, thank you.** The full menu and
>    the spa price list are both on the site. Both queries are closed: the duplicate "Beef BBQ
>    Pizza" was a printing slip, and Brgy. Lonos is confirmed (item 8).
> 4. **Per room:** bed configuration, what's included, whether the rate is per night and whether
>    breakfast is included. (Also please double-check the Family Suite — it shows 20 sqm for 6 pax
>    at ₱2,200, smaller than the Double Room at the same price.)
> 5. **Booking links for Hotels.com, Trip.com and Airbnb** — or let me know if you're not listed there.
> 6. **Google Business Profile link**, your **inquiry email address**, and confirmation that
>    m.me/elkrimphoffresort is your Messenger link.
> 7. **House rules** — check-in/out times, cancellation policy, children, pets, corkage.
> 8. ~~**Your correct written address**~~ — **confirmed: Barangay Lonos.** The site now reads
>    *Sitio Babangtan, Barangay Lonos, Romblon, Romblon 5500*. Please check your Google Business
>    Profile says exactly the same — Google treats a different address as a different business.
> 9. The promo video is 905 MB, so it needs to go on **YouTube** and be embedded. Do you have a
>    channel, and is the background music licensed for online use?
>
> Once these are in, I'll confirm the Start Date in writing and the 14 days begin.
>
> **Update 26 Nov:** Start Date confirmed as **26 Nov 2026**; draft presentation **6 Dec**, final
> **9 Dec**. Items still outstanding above will be built with placeholders and swapped in on arrival —
> but under Section IV any that arrive late move the Final Date day-for-day.
