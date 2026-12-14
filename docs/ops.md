# Ops notes

Jobs that come round on a calendar, for whoever looks after the site.

## Yearly: switch the Thursday Annadanam campaign

The Thursday seats on `/donate` come from one Paybee campaign. The current one, "Thursday Annadanam - 2026"
(id **71**), ends on December 31, 2026. When it ends, the sheet shows "See open dates on Paybee" instead of the seats,
and the Worker logs `Paybee campaign 71 has no upcoming Thursdays` (Cloudflare dashboard, the Worker's Logs).

1. When the temple admin creates next year's campaign on Paybee, get its link. It looks like
   `https://paybee.io/@ssd_paybee@<id>`; the number after the last `@` is the id.
2. In the Cloudflare dashboard, open Workers and Pages, then `shirdisaidarbar`, then Settings, Variables and Secrets.
   Set `PAYBEE_CAMPAIGN_ID` (type Text) to the new id and deploy the change there. It takes effect at once; no commit
   and no redeploy of the site are needed, and `keep_vars` in `wrangler.jsonc` keeps it through later deploys.
3. Update `annadanam.paybeeUrl` in `src/data/giving.json` to the new link, so "Continue on Paybee" opens the new
   campaign. This one is a commit (it rebuilds the site).

First setup: the variable must exist once (step 2 with id `71`) before the seats show at all. Without it the Worker
answers "feed down" and the page links to Paybee.

## If Paybee changes its feed

The page falls back to the Paybee link on its own. Save a fresh response as
`tests/unit/fixtures/paybee-annadanam-71.json`, fix `upcomingSlots()` in `src/lib/donate.ts` until `npm test` passes,
and push: the next deploy carries the Worker fix.
