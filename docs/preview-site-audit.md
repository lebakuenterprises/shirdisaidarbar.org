# Preview site audit (ssd.carescribe.health)

Audited 27–28 Oct 2026 for Venkat Lebaku.
- Full report: "Shirdi Sai Darbar — Independent Website Experience Audit" (https://claude.ai/artifact/Pef9mv14o94sncZq124PGh)
- One-page summary for Ashok ji: https://claude.ai/artifact/Ld3uqaKGn6a2pAWf5vpbbm
- Design and development team report with annotated screenshots, preview vs reference build (shirdisaidarbar.lebaku-enterprises.workers.dev): "Temple website: structure and design comparison" (https://claude.ai/artifact/M1Mt2U5kHanEQksE6Nhjm9). This one deliberately does not name the design system.

## Verdict
Do not launch or patch the developer's preview; rebuild on the approved Sannidhi design system (v2.4). The reference build at shirdisaidarbar.lebaku-enterprises.workers.dev implements it.

## Key numbers
- Scorecard 23 / 80 (8 dimensions, launch bar 7 each); Nielsen heuristics 12 / 40 (Poor).
- Menu: 35 entries (17 items, 18 sub-items); Login first, Timings last, no Live darshan. (Earlier drafts said 37 / 20; corrected 28 Oct.)
- Visual system: 3–4 typefaces, 11 font sizes, 14 text colours, 5 near-duplicate oranges, 10 button styles, 4 tokens.
- Timings 10.5 screens down at 1200 x 900 (about 18 on a phone); homepage about 10 MB.
- Content errors: March events as "upcoming", July ticker. The COVID closure slide seen 27 Oct was gone on 28 Oct.
- Guest donation from Donation-page seva cards dead-ends (seen 27 and 28 Oct); robe booking lands on a login page; autoplay looping music.
- Reference build, 28 Oct: no contrast failures in 178 text elements, two typefaces, landmarks and skip link, structured data, no autoplay, about 0.2 MB first load.

## Proposed structure
Homepage bands (as the reference build): Header (Temple, Live, Give, Events, Visit, Donate), Hero and Today strip, Temple, Live darshan, Give, Events, Visit, Footer; phone bottom bar Directions, Live, Donate. Linked pages to add: Services and pujas; About Baba and the Darbar. Footer: Bay Area Hindu Temple, Gift shop, Panchangam, privacy. Removed: Login/Register, Sponsors page, Sunrise/Moonrise pages, empty Announcements, ticker, carousel, idol list.

Superseded for the header and linked pages by navigation-proposal.md (approved 12 Dec 2026).

## Open items for the temple
Resolved 12 Dec 2026: opening hours confirmed by Ashok ji, and Kakad never starts at 6:45. See temple-timings.md (source of truth). Madhyan, Dhoop and Shej times still to confirm. Still open: festival times, phone policy and live-stream link.
