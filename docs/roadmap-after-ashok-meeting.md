# Roadmap after the meeting with Ashok ji (Dec 2026)

Tracker: "Shirdi Sai Darbar website roadmap" Sheet — https://claude.ai/artifact/Gws2T1vC4ggmNbcRzLt6t7 (one row per task; IDs like D2, R1).

## What Ashok ji said
- Approves the new design (the reference build at shirdisaidarbar.lebaku-enterprises.workers.dev), especially Baba's picture as the face of the page, and agrees it fixes the UX pain points.
- Wants header buttons to start actions (Robe booking, Annadanam) rather than jump to sections. Venkat is not convinced; open decision N1. (12 Dec 2026: navigation-proposal.md, approved by Venkat, answers this with "Most booked" shortcuts inside the Seva and give menu.)
- Gaps he sees:
  1. Donations are the top priority. Every channel donors want: PayPal, Zelle, Apple Pay, Google Pay, Samsung Pay, Clover, Square online (he still has to set some up). Donation prompts around the page. Bring in the Wall of Donors program (shirdisaidarbar.org/wall-of-donors.html; copied badly to the preview's /wallofdonar).
  2. Robe booking must become easy. Today: button on shirdisaidarbar.org, read 4 steps, open a Google Drive folder, download an image, pay and screenshot, join WhatsApp and post image + screenshot + date, wait for the admin to confirm, negotiate if the date is taken.
  3. Annadanam: the preview's 12 identical buttons need one clear picker.
  4. The next big event must stand out (e.g. Ayyappa Mandal Puja, New Year Eve and Day 2027). He makes every flyer in ChatGPT on the temple Gmail and wants to publish events from there, without a developer or a form.
  5. Visitor numbers matter to him (why the "people viewing" badge exists), and so do correct open hours. (Hours confirmed by Ashok ji on 12 Dec 2026: temple-timings.md is the source of truth.)

## Workstreams (each gets its own chat or agent)
1. Launch and migration — confirm times, developer transition, content move, redirects, stack check.
2. Donations — channels, one hosted checkout, Give flow, prompts, Wall of Donors.
3. Robe booking — map the process, choose a booking tool, design the flow, admin view.
4. Annadanam — slots and amounts, guided picker.
5. Events — featured event, publish from ChatGPT into the Google Sheet, Form as backup.
6. Analytics and hours — Cloudflare Web Analytics in place of the badge; hour overrides.
7. Navigation and design — header-button decision, devotee usability test. (12 Dec 2026: navigation-proposal.md approved; build prompt in navigation-build-prompt.md.)

## Stack position
Keep a static site (built with Astro; a build step is fine since 12 Dec 2026) + Google Sheet (see tech-stack-decision.md). Add hosted services for payments and bookings (Square or Stripe checkout, a booking tool) before any custom code. If something needs a server, use Cloudflare Workers next to the existing site, not a new framework. Never handle card numbers on the temple's own pages.
