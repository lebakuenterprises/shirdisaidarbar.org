import { describe, expect, it, vi } from 'vitest';
import paybee from './fixtures/paybee-annadanam-71.json';
import { annadanam } from '../../worker/annadanam';

const now = new Date('2026-12-13T18:00:00Z'); // Sunday 10 AM in Sunnyvale
const ok = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));

describe('/api/annadanam', () => {
  it('asks Paybee for the campaign in the setting, with Paybee’s own field names', async () => {
    const fetcher = ok(paybee);
    await annadanam({ campaignId: '71', fetcher, now });
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://paybee.io/api/campaign/get');
    expect(init.method).toBe('POST');
    expect(JSON.parse(new URLSearchParams(init.body as string).get('p')!)).toEqual({ campaignIntId: 71, orgHadle: 'ssd_paybee', allStatus: true });
  });

  it('returns the upcoming Thursdays and when they were read, cached for 10 minutes', async () => {
    const res = await annadanam({ campaignId: '71', fetcher: ok(paybee), now });
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('public, max-age=600');
    expect(await res.json()).toEqual({
      slots: [
        { date: '2026-12-17', booked: 0, of: 4, remaining: 4 },
        { date: '2026-12-24', booked: 1, of: 4, remaining: 3 },
        { date: '2026-12-31', booked: 0, of: 4, remaining: 4 },
      ],
      asOf: '2026-12-13T18:00:00.000Z',
    });
  });

  it('says the feed is down when Paybee fails, so the page links to Paybee instead', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await annadanam({ campaignId: '71', fetcher: vi.fn(async () => new Response('busy', { status: 503 })), now });
    expect(res.status).toBe(502);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ slots: [], down: true });
    warn.mockRestore();
  });

  it('warns when the campaign has no Thursdays left: time for next year’s campaign id', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await annadanam({ campaignId: '71', fetcher: ok(paybee), now: new Date('2027-01-02T18:00:00Z') });
    expect(await res.json()).toMatchObject({ slots: [] });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no upcoming Thursdays'));
    warn.mockRestore();
  });

  it('says the feed is down, without asking Paybee, when no campaign id is set', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetcher = ok(paybee);
    const res = await annadanam({ campaignId: undefined, fetcher, now });
    expect(res.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
