# A small Worker for /api/*, beside the static site

ADR 0001 said anything needing a server is an outside service, never this repo. The Thursday Annadanam slot picker
needs Paybee's seat counts, and Paybee's campaign feed is undocumented and sends no CORS header, so a browser cannot
read it. We add one Worker to the same Cloudflare Worker that serves `dist/`: `wrangler.jsonc` sets `main` to
`worker/index.ts` and `run_worker_first` to `/api/*` only, so every page is still a static file and only
`/api/annadanam` runs code. It reads the feed server side, keeps the answer in the Cache API for 10 minutes, and on any
failure answers `{ slots: [], down: true }`, which the page shows as a link to Paybee. This supersedes ADR 0001's
"never by this repo" for read-only proxies of this kind; the Astro build is unchanged (still static, no adapter).

## Considered options

- **A separate Worker project:** its own deploy, a second place to look, CORS to set up, and absent from branch previews.
- **Read the feed at build time:** seat counts would be hours old, so a full Thursday could still look open.
- **No live seats:** always link to Paybee. Simplest, but devotees cannot see which Thursdays are open.

## Consequences

- The site has code that runs on requests again, but only for `/api/*`, and it holds no secrets and writes nothing.
- The campaign id is a dashboard variable (`PAYBEE_CAMPAIGN_ID`, kept across deploys by `keep_vars`), so the yearly
  switch needs no commit or redeploy ([ops.md](../ops.md)).
- If Paybee changes its feed, the page falls back to its link by itself; fix `upcomingSlots()` and its test, then
  redeploy.
