# Project status

**Updated:** 2026-12-15 · **Branch:** `feature/donate-page` (from `nav-v1`, awaiting Ashok ji) · **Current:** M3 in progress

## Milestones
- [x] M0 Docs: research, spec, architecture, CLAUDE.md, glossary, ADRs
- [x] M1 Foundation: Astro 7.3.8 scaffold, DS CSS and images, `src/lib` with tests
- [x] M2 Page: 11 sections, action bar, privacy and 404; demo CSVs
- [x] M2.1 Sannidhi redesign: the day line, menu in page order, Day/Night switch, embellished bands; finish review 7 of 8 fixes resolved, 1 scope change; PRODUCT.md, DESIGN.md
- [x] M2.2 Order and richness: Venkat's section order, Highlights dropped, repetition cut, lower-half drawings
- [x] M2.3 Six sections: Today and Stay connected removed, temple tour video, doorway frames, varied bands, DS dhuni FlameMark, footer socials
- [x] M2.4 Light day theme: no dark sections in Day, palette-mixed band grounds, Twitch at 16:9 with a Twitch button, friezes removed
- [x] M2.5 Order and two grounds: Live darshan third, Events fifth; ivory and sandal alternating; kolam on hero, Events, footer
- [x] M2.6 Day and Night hero (DS light photos), bands shifted, shrine on Live, OSM street map on Visit, Give in the nav
- [x] M2.7 Stage photo in the Visit doorway; labelled OSM map with a Darbar marker; hero capped at 1600px
- [x] Nav v1: five groups (Visit, Worship, Seva and give, Events, About) with panels, phone sheet, search; pages /visit /worship /sevas /events /about; hours from the corrected timings
- [x] Donate page: /donate, the GiftFlow sheet (with an optional split across temple needs), the Paybee Worker (`/api/annadanam`), Playwright e2e; /grow with the loan and expansion appeals
- [ ] M3 Live data: Sheet CSVs wired (done), album and volunteer links (done), temple renderings (done), placeholder Seva amounts (done); left: admin guide draft, real photos placed, placeholder build guard check
- [ ] M4 Demo-ready: Playwright + Lighthouse ≥ 90 ×4, admin guide

## See it
`npm run dev`, then http://localhost:4321. Red dashed outlines mark links still `TODO:` (dev only).

## Needed from Venkat
| Item | Needed by | Status |
|---|---|---|
| Google Form + Sheet (Events, Settings) | M3 | done, wired; delete the three test rows, add the Oct 31 Suvasini Pooja |
| Temple photos | M3 | received (front, murti, festivals); placement to decide |
| WhatsApp Community invite (the channel link stands in), Google Photos album link | launch | channel live; album done |
| Seva amounts (placeholders shown now) and per-seva PayPal links | launch | Venkat to confirm with Ashok ji |
| Madhyan, Dhoop and Shej times; Thursday Annadanam hours; weekly puja rows; priest puja list | launch | unconfirmed, see the nav-v1 PR |
| Donate: seva prices and photos, the six temple needs and their amounts, project goals, PayPal and Zelle receipt details, the company match list, Pillars tier; the temple's photos for six stand-ins | launch | `TODO:` in giving.json; docs/image-credits.md |
| `PAYBEE_CAMPAIGN_ID=71` in the Cloudflare dashboard (docs/ops.md) | before the donate PR goes live | to set once |
| Static map image (4:3 WebP) and confirmed visit-guideline wording | launch | optional |

## Risks
- No tech owner yet (routine edits must stay in the Sheet or `src/data`).
- bundle.css `@import`s Google Fonts, which may cost Lighthouse points (check in M4).
- PDFs (pledge form, brochure, pocket card) are linked on shirdisaidarbar.org/pdf and must survive the domain move.
- Phone day line clears the action bar with little margin at 375×812; recheck when copy changes.
