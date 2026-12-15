# Shirdi Sai Darbar website: tech stack decision

Decided 22 Oct 2026 with Venkat Lebaku. Builds on the UX Audit & MVP Direction and the Shirdi Sai Darbar design system.

**Revised 12 Dec 2026 (Venkat): a build step is fine.** The site is no longer limited to one hand-written `index.html`. It stays a static site: the build turns source files into plain HTML, CSS and JavaScript, and nothing runs on a server for ordinary pages. This lets the header, footer and menu live in one shared layout across the new pages (see navigation-proposal.md).

## Constraint that drives everything
There is no tech volunteer. The stack must run for years without upgrades, and routine updates must never need a developer.

## The stack
- **Site:** a static site generated at build time with Astro, which the reference build (shirdisaidarbar.lebaku-enterprises.workers.dev) already uses. Pages use one shared layout; menus, services, hours and the search index come from data files in the repo. The design system (`tokens.css`, component styles, `SaiDarbar` helpers) stays plain CSS and vanilla JavaScript inside it.
- **Keeping the build maintenance-free:** commit the lockfile, pin exact versions, add as few dependencies as possible, and let Cloudflare run the build on every commit so nobody needs a local setup. Content edits (hours, sevas, menu) are edits to data files, never to code.
- **Code home:** GitHub repository under a temple-owned organization, signed in with the domain email (saiseva@shirdisaidarbar.org).
- **Hosting:** Cloudflare, free plan, connected to the GitHub repo. Every commit builds and deploys; every branch gets a preview link. No personal-use restriction. `_redirects` sends old URLs (including `.php` pages on printed QR codes) to the new pages; `_headers` sets security and caching headers. (The reference build currently deploys to Cloudflare Workers; Pages or Workers static assets both fit.)
- **Events and construction total:** a Google Sheet owned by the temple account. Ashok Kumar adds events through a Google Form (End date required) and edits or removes rows in the sheet. The page reads the published sheet in the browser; past events hide automatically; if Google is unreachable the section shows the WhatsApp empty state.
- **Timings, aartis, sevas, giving details:** in the repo as data files. They change rarely, and the most-needed information never depends on a third party. Hours and aarti times: temple-timings.md is the source of truth.
- **Integrations, all links:** PayPal hosted Donate links (owned by Ashok), Paybee links per event, Google Maps directions URL, WhatsApp Community invite, Google Forms, Twitch loaded only on tap.
- **Analytics:** none at launch; Cloudflare Web Analytics (cookie-free) can be switched on in the dashboard later.

## Decisions
- Events admin: Google Sheet + Form.
- Old inner pages (Priest services, Activities, Gallery, Robe and Abhishek PHP forms): retired as they were. Their content moves into the new Visit, Worship, Sevas and pujas, Events and About pages (navigation-proposal.md, approved 12 Dec 2026), and their URLs redirect there.
- Domain: the temple holds the registrar login. Only the root domain and `www` move to Cloudflare; `shop.` and `new-temple-construction.` subdomains keep their current records.
- Hosting: Cloudflare free.
- Build step: allowed (12 Dec 2026), as long as the output stays static.

## Deliberately avoided
WordPress or Wix (plugin and security updates with nobody to apply them); server-rendered apps such as Next.js (a server and a build chain that need regular upgrades); git-based CMSs like Decap (fragile sign-in setup).

## Upgrade path
When Hindi, Tamil and Telugu arrive (phase 2), use the same generator's built-in language support so the four languages share one layout. No new tool is needed.
