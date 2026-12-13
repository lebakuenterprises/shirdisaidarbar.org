# Navigation and service discoverability proposal (Dec 2026)

Proposed 12 Dec 2026 for Venkat Lebaku (workstream 7, Navigation and design). **Approved by Venkat, 12 Dec 2026.** Build prompt for Claude Code: navigation-build-prompt.md.

## Problem
- Reference build (shirdisaidarbar.lebaku-enterprises.workers.dev): header is Temple, Live, Give, Events, Visit, Donate, and every item is an anchor to a homepage band. It shows nothing that isn't already on the page.
- ssd.trysimmer.com has the full catalogue (about 25 working inner pages), but its Menu is the old structure: Login/Register first, 9 accordions, about 45 links, Annadanam listed 4 times, Sunrise/Moonrise pages. Its header also has Donate (10-item dropdown), Robe booking, Annadanam and a Search box.

## Proposal
1. Header: Visit, Worship, Seva and give, Events, About | Search icon | Live pill | Donate. Five intent groups replace five anchors.
2. Each group opens one mega panel (phone: full-screen sheet, search on top, five big rows). Every link has a one-line description and goes to an action or a real page, never to a scroll position.
3. "Most booked" chips at the top of Seva and give (Robe, Annadanam, Abhishekam). This settles open decision N1: actions are one click from the header without crowding it.
4. One "Sevas and pujas" hub page with filter chips (At the temple, At home, Weekly, Sponsor); every card has name, when, suggested amount, one button. The audit's planned "Services and pujas" page becomes this.
5. Search as a quick finder over a static JSON index with synonyms (vastra/robe, abhishek/abhishekam, housewarming/gruhapravesham, homam). No server.
6. Homepage bands keep their content; each heading gets a "See all" link into its group page. Add an "I want to..." row under the Today strip.
7. Footer becomes the full sitemap in the same five groups.

## Grouping (from trysimmer's menu)
- Visit: hours and aarti times, directions and parking, etiquette, contact, gift shop, volunteer.
- Worship: daily aartis, live darshan, weekly and monthly services, priest services and pooja list (temple and home), book a priest, Panchangam.
- Seva and give: robe, Annadanam, Palki/Singhasan, sandwich seva; festival/archana, annual abhishekam, monthly, new idols; build Baba's temple, Wall of Donors, ways to give, pledge, company match.
- Events: next featured event, upcoming, calendar PDF, announcements, past events and photos.
- About: Shirdi Sai Baba, eleven assurances, Sai Satcharitra, about the Darbar, new temple progress.
- Dropped: Login/Register, Sunrise/Moonrise (fold into Panchangam), duplicate Paybee links.

## Stack note
Adds 5 pages (Visit, Worship, Sevas and pujas, Events, About). A build step is allowed (tech-stack-decision.md, revised 12 Dec 2026), and the reference build already uses Astro, so the header and footer live in one shared layout and the menu, hub cards and search index read from one data file.

## Content conflicts found
Timings on both builds were wrong. Resolved 12 Dec 2026: see temple-timings.md (source of truth).
