// The site's Worker (docs/adr/0003-paybee-worker.md). It runs only for /api/* (wrangler.jsonc run_worker_first);
// every other address is a static file from dist/, served as before. /api/annadanam keeps Paybee's answer in the
// Cache API for 10 minutes, so devotees opening the sheet do not each ask Paybee.
import { annadanam } from './annadanam';

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  /** Set in the Cloudflare dashboard (Variables), kept across deploys by keep_vars. README, Upkeep. */
  PAYBEE_CAMPAIGN_ID?: string;
}
interface Ctx { waitUntil: (p: Promise<unknown>) => void }

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== '/api/annadanam') {
      return url.pathname.startsWith('/api/') ? new Response('Not found', { status: 404 }) : env.ASSETS.fetch(request);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });

    const cache = (caches as unknown as { default: Cache }).default;
    const key = new Request(`${url.origin}/api/annadanam?campaign=${encodeURIComponent(env.PAYBEE_CAMPAIGN_ID ?? '')}`);
    const hit = await cache.match(key);
    if (hit) return hit;
    const res = await annadanam({ campaignId: env.PAYBEE_CAMPAIGN_ID, fetcher: (u, init) => fetch(u, init), now: new Date() });
    if (res.ok) ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
