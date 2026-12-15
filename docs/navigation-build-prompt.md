# Prompt for Claude Code: build the approved navigation (12 Dec 2026)

Concise version (replaces the step-by-step prompt of the same day). The detail lives in the docs it points to, which sit in this repo's `docs/` folder. Paste everything below the line into Claude Code, opened in the website repo.

---

Implement the approved navigation for the Shirdi Sai Darbar temple website. The repo is in this folder, and the live build is https://shirdisaidarbar.lebaku-enterprises.workers.dev. Work on a branch called nav-v1, and don't push to main.

**Spec.** Read these docs in `docs/` before you plan, along with the repo's own `spec.md`, `architecture.md` and ADRs there:
- navigation-proposal.md: what to build
- temple-timings.md: the source of truth for every time on the site
- tech-stack-decision.md: static Astro site, build step OK, as few dependencies as possible
- design-polish-proposal.md: the design system and its rules

**In short**
- The header becomes Visit · Worship · Seva and give · Events · About, plus Search, Live and Donate. Each item opens a panel of links to real pages, each link with a one-line description. Seva and give opens with "Most booked" shortcuts: Robe, Annadanam and Abhishekam. On phones the menu is a full-screen sheet with search on top.
- New pages: /visit, /worship, /sevas (a hub with filters), /events and /about. Port their content from https://ssd.trysimmer.com and rewrite it in the site's voice. Its timings are wrong.
- One data file drives the menu, the footer site map, the hub cards and a client-side search that understands temple terms (vastra, abhishekam, gruhapravesham…).
- Hours and aarti times come from one data file everywhere. Kakad aarti is never at 6:45.
- Add 301 redirects from the old paths.
- Leave the Give section's layout alone; it's being redesigned separately.

**Skills.** Use each of these where it fits:
- `impeccable:impeccable` to design and build the header, panels, phone sheet and pages within the existing design system. When you're done, run its finish reviewer.
- `design:ux-copy` for menu labels, link descriptions, and the empty and no-results states.
- `mattpocock-skills:tdd` for the open-now, next-opening and next-aarti logic.
- `design:accessibility-review` on the menus, phone sheet, search dialog and filter chips (WCAG 2.1 AA, keyboard only).
- Playwright browser tools to take screenshots at 375, 768 and 1280 px wide and to click every menu and footer link.
- `mattpocock-skills:code-review` against the spec before you finish, then `mattpocock-skills:pr` for the PR description.

When you're done, update `docs/project_status.md` and `docs/changelog.md`. Work on your own, and ask only where the spec and the repo disagree. When you finish, send me the preview link, the screenshots, and a list of facts you couldn't verify: amounts, phone numbers, and aarti times other than Kakad.
