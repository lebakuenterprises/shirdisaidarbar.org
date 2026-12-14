# Shirdi Sai Darbar: design polish proposal ("Sannidhi" pass)

Prepared 22 Oct 2026 for Venkat Lebaku, to hand to Claude Code.

**Status, 23 Oct 2026: approved and built into the design system as "v2 Sannidhi", then "v2.1 Highlights carousel" "v2.2 Darbar doorway, eleven assurances" and "v2.3 Dhuni flame mark".** Claude Code should now build the website from the design system: its README, tokens, `components/bundle.css`, `components/bundle.js`, and the HomePage preview, which holds the whole page. This document records the reasoning and the decisions.

**12 Dec 2026: "Ways to give v3" proposed (section 8), to simplify the Give section. Agreed in principle with Venkat; not yet built.**

**12 Dec 2026: temple hours and Kakad time confirmed by Ashok ji. temple-timings.md is the source of truth for every time on the site.**

- **Baseline kept:** the earlier design is saved as **"v1 Serene baseline"** in the design system's version history.
- **Reference for charm:** the Udaya design system (Sri Sai Vidyanikethan): sun mark before headings, muggu texture, arch-topped cards and tiles, a sun rising behind the hero, a saffron horizon rule, a night band for devotional content, hover lifts.

## Decisions (23 Oct 2026)

| Topic | Decision |
| --- | --- |
| Hero in the day theme | Revised 24 Oct (v2.4): an ivory sanctum by day. Baba lifted off the dark shrine onto ivory with a marigold glow and a thin gold halo (`murti-hero-wide-light`, `murti-face-wide-light`); maroon text and buttons. Night keeps the dark sanctum. |
| Toran | Marigolds with mango leaves |
| Aarti countdown | Yes: within 30 minutes, "begins in 18 min", flame lit, Watch live leads |
| Sabka Malik Ek sign-off | Yes: closes the footer |
| Carousel | Yes: one carousel per page. First built as "Moments at the Darbar" (DarbarCarousel); replaced in v2.1 by **Highlights**, a full-width carousel the admin fills (see below) |
| Live darshan frame (v2.2) | The squashed arch became the Darbar doorway: a double gold line with even corners and a small Dwarkamai crown with a gold bindu |
| Baba's words (v2.2) | Rotate through all eleven assurances: starts on the day's one, crossfades every 9 seconds, always with Pause, Previous and Next; still under reduced motion |
| FlameMark (v2.3) | The Dwarkamai dhuni (option E of six studied): flame on crossed logs inside the Dwarkamai arch |
| Festival mode, Thursday touch | Parked for later |
| Everything else in sections 2 to 6 | Approved |

## Highlights carousel (v2.1, 23 Oct 2026)

DarbarCarousel only cycled three temple photos, so it was replaced by **Highlights**: a full-width carousel on its own sandal band, right after Build Baba's temple, that the temple's admin fills with any kind of slide.

- **Slide kinds, shown as tags:** Event, Campaign, Update, Highlight.
- **Slide layout:** words on the left (tag, title, one line, optional date, one button), picture on the right; on phones the picture sits on top. Pictures can be any shape: photos fill the frame, flyers and posters are shown whole, never cropped. A slide without a picture shows the dhuni flame on the sanctum.
- **Admin:** a "Highlights" tab in the same Google Sheet as events. Columns: kind, title, line, when, image, alt, button, link, start, end, order, pinned. Slides appear on their start date and disappear after their end date; pinned first; eight at most; with none, the band hides.
- **Behaviour:** manual by default (swipe, Previous and Next, dots). Optional autoplay always shows Pause, pauses on hover and focus, stops on any use, and never runs under reduced motion. Off-screen slides are inert. Nothing essential lives only in a slide.
- **Code:** `SaiDarbar.renderHighlights(el, rows)` builds slides from sheet rows (text only, safe links only); `SaiDarbar.highlights(el)` wires it; `start()` wires every `[data-sd-highlights]`.

### Ashok's Google Photos album

Google no longer lets websites read a Google Photos album. Since March 31, 2025 the Library API only returns photos an app uploaded itself, and shared-album calls fail ([Google Photos API updates](https://developers.google.com/photos/support/updates)). So the album **cannot feed the carousel officially**. In the design it is a "See all photos" link under the carousel.

Ways for the admin to get pictures into slides:

| Option | How it works | Effort | Recommendation |
| --- | --- | --- | --- |
| A. Form + Drive + nightly copy | Ashok fills a Google Form (title, line, dates, photo upload). Rows land in the sheet, photos in a temple Drive folder. A nightly GitHub Action copies them into the site as small WebP files. | One-time developer setup; nothing for Ashok to learn beyond a form | **Recommended** |
| B. Google Photos Picker | A private admin page where Ashok signs in and picks photos from his library with Google's Picker; the page stores copies on Cloudflare. | More code and an OAuth app to maintain | Only if picking from Photos is a must |
| C. Scrape the shared album | Unofficial embed tools read the public share page. | Breaks without warning | Not recommended |

## What v2 added to the design system

- **New components:** HomePage (the whole page), Hero (Sannidhi), TodayStrip, Toran, FlameMark, Bands, SanctumBand, Highlights (v2.1, replaces DarbarCarousel).
- **Updated components:** SectionHeading (flame mark), AartiSchedule (lamp-lit next row, countdown), EventCard (arch date tiles; empty and could-not-load states), FundraisingMeter (gold milestones, a lamp at the end of the fill), SevaChoice (lit choice, PayPal fallback; to be replaced by SevaChips if v3 is approved), LiveDarshan (caption below the photo, offline state), Footer (toran, Sabka Malik Ek), Button (lamp-light hover, sanctum variants), Cover.
- **Tokens:** `sanctum` #140C08 in both themes, `marigold`, `leaf`, `gold-light`, `on-sanctum`, `on-sanctum-muted`, `action-sanctum`, `shadow-md`, `shadow-glow`, type styles `kicker`, `signoff` and `hero-mantra`, layout `hero-min`, `today-overlap` and `toran-h`, breakpoint `bp-hero-split` (1100px), duration `dur-flicker`.
- **Assets:** `murti-hero-wide-1920` and `-1280`; a Motifs group (toran, flame day and night, kolam); the `arrow-left` icon pair.
- **Logic:** `SaiDarbar.start()` fills the Today strip, aarti list and chips, runs the countdown, swaps the hero buttons, refreshes every 30 seconds, and wires the Highlights carousel.
- **Changes made while building:**
  - The Live darshan play disc and caption moved into a footer below the photo, because over the poster they sat on Baba's face and robe.
  - The Today strip's saffron accent became an inset tab instead of a thick top border on a rounded card.

## 1. Critique of v1 (impeccable critique method)

**Design health score: 30 / 40.** Strong on fit and clarity, weak on aesthetic appeal and recovery states.

| Heuristic | Score | Note |
| --- | --- | --- |
| Visibility of status | 3 | Open now and Next aarti chips are computed live |
| Match with the real world | 4 | Kakad, Madhyan, Dhoop, Shej; devotee language |
| User control | 3 | Live darshan loads only on tap; no autoplay |
| Consistency | 4 | One radius rule, one accent family, one label per intent |
| Error prevention | 3 | Events expire by date; Donate button repeats the amount |
| Recognition over recall | 3 | Action bar, anchors, but sections look alike |
| Flexibility and efficiency | 3 | Sticky Directions, Live, Donate on phones |
| Aesthetic and minimalist | **2** | Minimal, but flat: no motif, no surface rhythm, nothing to remember |
| Error recovery | **2** | Twitch offline, Google Sheet unreachable, PayPal failure not yet designed (designed in v2) |
| Help and guidance | 3 | Before-you-visit guidelines |

**AI-slop verdict: pass, with a "generic-minimal" warning.** No purple gradients, glass or identical icon-card grids, but the restraint was so complete that, apart from the photos, it could be any warm-toned nonprofit page. Udaya feels authored because three shapes recur everywhere; v1 had one arch, used once.

**What works (kept):**
1. The palette: ivory ground, sindoor maroon, bhagwa saffron, gold hairlines, every pair at AA in both themes.
2. Tiro display with Anek text, chosen for Hindi, Tamil and Telugu later.
3. The live helpers and the hard rules: no autoplay by default, 18px body, 48px targets.

**Priority issues and their fixes:**

| # | Severity | Problem | Fix |
| --- | --- | --- | --- |
| 1 | P1 | Hero lacked presence: a small arch photo on flat ivory | Sannidhi hero (2) |
| 2 | P1 | No motif system | Three Shirdi motifs (3) |
| 3 | P2 | Flat surface rhythm | Band rhythm (4) |
| 4 | P2 | Static interactions | Micro-interactions (5) |
| 5 | P3 | Square date tiles, generic cards | Arch shape language (3) |

**Persona red flags:**
- *Kamala, 72, regular devotee on a mid-range Android, large system text:* text over imagery must stay big and high contrast; motion must stay calm.
- *Rahul, 29, first-time visitor from a Google search:* needs "where and when" in one glance. The Today strip answers it.
- *Lakshmi's family in Hyderabad, on a slow connection:* the hero image stays light (134 KB at 1920w) and preloaded; Live darshan loads on tap.

## 2. The Sannidhi hero (validated in a concept, built in v2)

A naive full-bleed version failed: the temple's close-up is so tight that the headline landed across Baba's face, and the Devanagari line measured only 1.5:1 on phones. The built version measures 8:1 to 18:1 for all hero text at every width, with Baba never covered.

**Rule: text never sits over Baba's face or body.** The overlay darkens the surroundings only, never the murti. No blur, tint or mirroring of the murti.

**From 1100px:**
- Full-bleed hero below a solid ivory header, filling the viewport up to 860px, minimum 640px, on `sanctum`.
- `murti-hero-wide` with `object-position: 100% 30%`, so Baba's face sits about 70% across and the words sit on darkness to his left.
- Overlays: `linear-gradient(90deg, rgba(20,12,8,.6) 0, rgba(20,12,8,.35) 34%, transparent 46%)`, a bottom fade `.7` over 28%, a top fade `.55` over 18%.
- Diya glow: a radial marigold behind Baba's head (`mix-blend-mode: screen`), breathing over 6s only without reduced motion.
- Copy, left, max 540px:
  1. Kicker "श्रद्धा · सबुरी" (`hero-mantra`, `gold-light`).
  2. H1 "Baba's home in the Bay Area".
  3. One sentence.
  4. Get directions (`sd-btn--glow`) and Watch live (`sd-btn--ghost`).

**Under 1100px:** `murti-face-wide` on top, fading into `sanctum`, copy centred below. Phones hide the two buttons (the action bar has Directions, Live and Donate) and use a 48svh image so the Today strip peeks above the action bar.

**Today at the Darbar strip:** overlaps the hero foot by 64px (56px on phones). Four cells: open state, next aarti with countdown, live darshan, address. It replaces the hero status chip.

**Asset recipe, `murti-hero-wide`:**
- Source: `ssd-murti-face.jpg` (2048 x 1360).
- Crop x 0 to 1690, scale to 1200px tall.
- Place flush right on a 2600 x 1200 `#140C08` canvas with a 560px feather.
- Export 1920w and 1280w WebP at quality 78.

## 3. Three Shirdi motifs

- **Toran:** marigolds and mango leaves on a gold string; hanging along the top of the hero and the top of the footer, nowhere else.
- **Dwarkamai arch:** pill top, square foot; icon tiles, event date tiles, the Live darshan frame. The full DarshanFrame stays reserved for Baba. Highlights pictures keep a plain rounded frame so flyers are never cut by an arch.
- **Dhuni flame:** the dhuni itself (since v2.3: a three-tongued flame on two crossed logs, chosen over the diya, kund, samidha, Dwarkamai and plain-flame options) above every section heading (the mark alone by default, a kicker only when it adds information), in the next aarti row and cell, and beside the sign-off; it flickers only while an aarti is live or close.
- **Kolam:** a faint gold lattice at 12% on sandal bands, one per screen.

## 4. Band rhythm down the page (v2.1)

| # | Section | Ground |
| --- | --- | --- |
| 1 | Header | solid ivory, sticky |
| 2 | Hero + Today strip | sanctum, toran on top |
| 3 | Build Baba's temple | surface, centred |
| 4 | Highlights (the admin's carousel) | sandal |
| 5 | Today at the Darbar | surface |
| 6 | Upcoming events | sandal, kolam |
| 7 | Live darshan + Baba's words | sanctum band |
| 8 | Ways to give | surface |
| 9 | Stay connected | sandal |
| 10 | Plan your visit | surface |
| 11 | Footer | sandal, toran on top, Sabka Malik Ek sign-off |

## 5. Micro-interactions (built)

- The primary button lifts 1px with lamp light on hover; quiet buttons' arrows slide 3px.
- Seva cards lift 1px; the chosen one lights its dot. (Goes away with SevaChoice if v3 is approved.)
- The next aarti row glows from the flame side.
- The meter has gold milestones at $1M and $2M and a lamp at the end of the fill.
- One optional section fade-up.
- Everything is still under reduced motion.

## 6. More ideas

1. **Festival mode** (parked). A body class from the events sheet doubles the toran, swaps the hero kicker for the festival name and adds a one-line ribbon; it turns off after the end date.
2. **Thursday touch** (parked). On Baba's day the Today strip mentions Thursday seva and the flame turns marigold.
3. **Aarti countdown** (approved, built).
4. **Sabka Malik Ek sign-off** (approved, built).
5. **Highlights carousel** (approved, built in v2.1; replaced the Darbar photo carousel). Admin-run from the sheet; manual by default with optional autoplay and Pause; "See all photos" links to the temple's Google Photos album.

Still not proposed: glitter, animated GIFs, mandala wallpaper, audio, parallax, autoplay without Pause, or anything over the murti.

## 7. Order of work for Claude Code (building the website)

1. Start from the design system's HomePage preview and README. Copy the markup, load `tokens.css`, `components/bundle.css` and `components/bundle.js`, and call `SaiDarbar.start()` once.
2. Serve the hero images from the site's own folder (`murti-hero-wide-1920` and `-1280`, `murti-face-wide`), preloaded, with the `<picture>` source at 1100px.
3. Wire real data: the events Google Sheet (with the could-not-load state), the Highlights tab (`renderHighlights`), the construction total, PayPal links per seva, the Twitch channel, the WhatsApp invite, the Google Photos album link.
4. Set up the chosen Highlights image route (option A unless the temple picks B).
5. Use the confirmed hours and aarti times from temple-timings.md (Mon, Tue, Wed, Fri: 7 to 9 AM, 11:30 AM to 1 PM, 6 to 9 PM; Thu, Sat, Sun: 7 AM to 9 PM; Kakad never at 6:45). Confirm the before-you-visit wording.
6. Polish pass: contrast in both themes, 320px reflow, reduced motion, the keyboard path through the Highlights carousel, LCP under 2.5s on 4G. Re-run the critique and compare with 30/40.
7. When v3 is approved: rebuild the Give section as in section 8, and check every row of the "where each detail goes" table on the live page before removing the old section.

## 8. Ways to give v3 (proposed 12 Dec 2026)

### Why

Reviewed on the reference build (shirdisaidarbar.lebaku-enterprises.workers.dev, #give) on 12 Dec 2026.

- **Too long:** about 1,050px on a laptop and about 1,980px on a phone (more than two screens).
- **Main action buried on phones:** the six "Other ways to give" rows come before the seva list, so the only online-giving button sits about two screens down.
- **A picker that picks nothing:** choosing a seva only changes the button label ("Donate for Baba's robe with PayPal"). Every choice opens the same PayPal link, and the devotee still types the amount.
- **Duplication:** "Build Baba's temple" has its own section with a Donate button directly above, and it is also option 2 in the list.
- **Misplaced items:** Robe and Annadanam are dated bookings with their own roadmap workstreams; festival sponsorships belong with events; stock and company match are rare and need no equal billing.
- **No hierarchy:** two equal columns, six equal accordion rows, six equal radio cards and three lines of fine print.

### Principle

The section answers one question first: "How do I give right now?" Everything else follows in order of how often devotees need it.

### Layout, top to bottom (same order on every width)

1. **Heading and intro:** "Ways to give" and "Your offering keeps the lamps lit, the kitchen cooking and Baba's new temple rising."
2. **Two cards side by side** (stacked on phones, Give online first):
   - **Give online** (the one primary button, "Give now"). Line: "Card, Apple Pay, Google Pay or PayPal. One-time or monthly. Any amount is welcome." Until the hosted checkout is live, the button opens the current PayPal link and the line reads "PayPal or card. One-time or monthly. Any amount is welcome." The checkout covers Apple Pay, Google Pay and card wallets such as Samsung Pay, so new channels never add buttons. Clover stays the lobby terminal.
   - **Zelle** (flat, no accordion). Email `donations@shirdisaidarbar.org` with a Copy button, phone 408-482-0089 with a Copy button. Line: "No fees for the temple. Add the seva in the memo."
3. **Offer a seva:** one row of chips, each showing its suggested offering. A chip opens a small panel with the seva's one line and a give button labelled with the seva's name (today: the PayPal link; later: the Robe and Annadanam booking flows when they exist). A short line above the chips: "Suggested offerings. Any amount is welcome."
   - Thursday Annadanam · $251: prasad meal for devotees after aarti
   - Baba's robe · $101: a new vastra offered at the murti
   - Palki seva · $51: Thursday palanquin procession
   - Sponsor an aarti · $21: Kakad, Madhyan, Dhoop or Shej, in your family's name
4. **More ways to give:** one line with a disclosure. Text: "Give by check, in person, with stock or through an employer match." Link: "More ways to give". ("In person" is its own item with its own verb, so nothing reads as available only at the temple.) The panel, each group with a short heading:
   - **By check:** payable to Shirdi Sai Darbar. Mail it to 255 San Geronimo Way, Sunnyvale, CA 94085, or drop it in the hundi.
   - **In person:** use the card terminal in the lobby during temple hours, or the hundi.
   - **Stock:** Charles Schwab, DTC 0164, account 5456-3049, for Shirdi Sai Darbar. Email saiseva@shirdisaidarbar.org so we can thank you.
   - **Employer match:** give, then ask your employer's giving portal to match it, using EIN 27-3235464.
   - **Festival sponsorships:** each festival's sponsorships are listed on Paybee. "See current sponsorships" (https://paybee.io/quickpay.html?handle=ssd_paybee#campaignList).
5. **Trust line:** "Shirdi Sai Darbar is a 501(c)(3) nonprofit, EIN 27-3235464. Gifts are tax-deductible, and online gifts get an emailed receipt."

Removed from the section: the General donation and Build Baba's temple options (the Give online button and the Build section cover them), the six radio cards, and the two-column split.

### Where each detail goes (nothing dropped)

| Detail in the current section | In v3 |
| --- | --- |
| Intro sentence | Unchanged, under the heading |
| Zelle email | Zelle card, with Copy |
| Zelle phone 408-482-0089 | Zelle card, with Copy |
| "Add the seva in the memo" | Zelle card line |
| Check payable to Shirdi Sai Darbar; mail to 255 San Geronimo Way, Sunnyvale, CA 94085, or hundi | More ways panel, By check |
| Lobby card terminal during temple hours | More ways panel, In person |
| Stock: Schwab, DTC 0164, account 5456-3049; email saiseva@ | More ways panel, Stock |
| Company match with EIN | More ways panel, Employer match |
| Festival sponsorships on Paybee, with link | More ways panel, and a "Sponsor" link on each festival's event card plus "See all sponsorships" under Upcoming events |
| General donation (daily puja, flowers, upkeep) | Give online card; intro sentence |
| Build Baba's temple option | Build Baba's temple section (Donate, See donor recognition) |
| Four sevas with one-line descriptions and suggested amounts | Seva chips (name and amount) and their panels (description) |
| Seva name on the give button | Seva panel button ("Give for Baba's robe") |
| Amounts are suggested; any amount welcome | Give online line and the line above the chips |
| Monthly giving | Give online line |
| 501(c)(3), EIN | Trust line; also Employer match and footer |
| PayPal emails the tax receipt | Trust line ("online gifts get an emailed receipt") |

### Expected result

About one screen on a phone, with the main button visible as soon as the action bar's Donate opens #give. The header Donate, the action bar Donate and the Build section's Donate all lead to this one place.

### Design system changes (if approved)

- Retire SevaChoice (radio cards); add **SevaChips** (chip row plus a small panel per seva) and **CopyField** (value plus Copy button, used for Zelle).
- Reuse the existing disclosure pattern for More ways to give, with grouped headings inside.
- The Give online card is the only primary button in the section.

## Open questions for the temple

1. ~~Confirm the daily opening hours.~~ Confirmed by Ashok ji, 12 Dec 2026 (temple-timings.md). Still to confirm: Madhyan, Dhoop and Shej times.
2. Highlights image route: A (form and Drive) or B (Google Photos Picker)?
3. The Google Photos album share link for "See all photos".
4. When festival mode is picked up again: which festivals, and who sets them in the sheet.
5. (v3) Do Zelle and check donors get a tax receipt, and how? If yes, the trust line can say "Every gift gets a receipt".
6. (v3) Is the Zelle phone number meant to stay public alongside the email?
7. (v3) Are the suggested seva amounts current ($251, $101, $51, $21)?
