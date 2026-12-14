// /api/annadanam: the Thursday Annadanam seats, read from Paybee's campaign feed for the SlotPicker.
// Paybee's feed is undocumented and sends no CORS header, so the browser cannot read it; this does, server side.
// Any failure answers { slots: [], down: true } and the page links to Paybee instead (docs/donation-page-spec.md).
import { upcomingSlots } from '../src/lib/donate';
import { templeNow } from '../src/lib/time';

const FEED = 'https://paybee.io/api/campaign/get';
const ORG = 'ssd_paybee';

interface Options {
  /** PAYBEE_CAMPAIGN_ID: the number after the last @ in the campaign's Paybee link (README, Upkeep). */
  campaignId: string | undefined;
  fetcher: (url: string, init: RequestInit) => Promise<Response>;
  now: Date;
}

const json = (body: unknown, status: number, cache: string) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });

export async function annadanam({ campaignId, fetcher, now }: Options): Promise<Response> {
  const id = Number(campaignId);
  if (!Number.isInteger(id) || id <= 0) {
    console.warn('PAYBEE_CAMPAIGN_ID is not set: the Thursday seats show the link to Paybee. See README, Upkeep.');
    return json({ slots: [], down: true }, 503, 'no-store');
  }
  try {
    // "orgHadle" is Paybee's own spelling.
    const body = new URLSearchParams({ p: JSON.stringify({ campaignIntId: id, orgHadle: ORG, allStatus: true }) }).toString();
    const res = await fetcher(FEED, { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Paybee answered ${res.status}`);
    const slots = upcomingSlots(await res.json(), templeNow(now).ymd);
    if (!slots.length) console.warn(`Paybee campaign ${id} has no upcoming Thursdays: set next year's campaign id (README, Upkeep).`);
    return json({ slots, asOf: now.toISOString() }, 200, 'public, max-age=600');
  } catch (e) {
    console.warn(`Paybee feed failed for campaign ${id}: ${String(e)}`);
    return json({ slots: [], down: true }, 502, 'no-store');
  }
}
