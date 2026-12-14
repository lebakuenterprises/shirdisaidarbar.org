import { describe, expect, it } from 'vitest';
import paybee from './fixtures/paybee-annadanam-71.json';
import { offeringSummary, paypalUrl, upcomingSlots, wallTier } from '../../src/lib/donate';

describe('upcomingSlots', () => {
  it('lists the Thursdays from today on, with seats booked and left', () => {
    expect(upcomingSlots(paybee, '2026-12-13')).toEqual([
      { date: '2026-12-17', booked: 0, of: 4, remaining: 4 },
      { date: '2026-12-24', booked: 1, of: 4, remaining: 3 },
      { date: '2026-12-31', booked: 0, of: 4, remaining: 4 },
    ]);
  });

  it('gives no dates when the feed changes shape, so the page falls back to Paybee', () => {
    expect(upcomingSlots({ error: 'not found' }, '2026-12-13')).toEqual([]);
    expect(upcomingSlots(null, '2026-12-13')).toEqual([]);
    expect(upcomingSlots({ campaignTypeData: { presetOptions: [{ name: 'Seat 1', inventory: 4, bookedCount: 0 }] } }, '2026-12-13')).toEqual([]);
  });

  it('gives no dates once the year’s campaign has ended', () => {
    expect(upcomingSlots(paybee, '2027-01-01')).toEqual([]);
  });
});

describe('wallTier', () => {
  it('names no tier below $2,001', () => {
    expect(wallTier(2000)).toBeNull();
  });

  it('names each Arch at its edges', () => {
    expect(wallTier(2001)).toBe('Bronze Arch');
    expect(wallTier(5000)).toBe('Bronze Arch');
    expect(wallTier(5001)).toBe('Silver Arch');
    expect(wallTier(15001)).toBe('Gold Arch');
    expect(wallTier(25001)).toBe('Platinum Arch');
    expect(wallTier(50001)).toBe('Diamond Arch');
    expect(wallTier(250000)).toBe('Diamond Arch');
    expect(wallTier(251000)).toBe('Pillars');
  });
});

describe('offeringSummary', () => {
  const robe = { offering: 'Kakad robe, Thursday, December 24' };

  it('reads sankalp name, gotra, dedication, then the offering', () => {
    const names = { sankalp: 'Ravi and Lakshmi Rao', gotra: 'Bharadwaj', dedication: { kind: 'memory' as const, name: 'Sita Rao' } };
    expect(offeringSummary(robe, names, 127)).toBe('Ravi and Lakshmi Rao; gotra Bharadwaj; in memory of Sita Rao; Kakad robe, Thursday, December 24');
  });

  it('leaves out what the devotee skipped', () => {
    expect(offeringSummary(robe, {}, 127)).toBe('Kakad robe, Thursday, December 24');
    expect(offeringSummary(robe, { sankalp: '  ', gotra: 'Kashyap' }, 127)).toBe('gotra Kashyap; Kakad robe, Thursday, December 24');
    expect(offeringSummary(robe, { dedication: { kind: 'honour', name: 'Amma' } }, 127)).toBe('in honour of Amma; Kakad robe, Thursday, December 24');
  });

  it('fits the limit by shortening the names, keeping the offering whole', () => {
    const long = { sankalp: 'Venkata Subramanya Ramachandra Murthy and family of Sunnyvale and Fremont, with children and grandchildren' };
    const s = offeringSummary(robe, { ...long, gotra: 'Bharadwaj' }, 127);
    expect(s.length).toBeLessThanOrEqual(127);
    expect(s.endsWith('; Kakad robe, Thursday, December 24')).toBe(true);
    expect(s.startsWith('Venkata Subramanya')).toBe(true);
    expect(s).toContain('…');
  });

  it('cuts the offering only when it alone is too long', () => {
    expect(offeringSummary(robe, {}, 10)).toBe('Kakad rob…');
  });
});

describe('paypalUrl', () => {
  it('opens the Darbar’s hosted donate button with the summary and US dollars', () => {
    const url = new URL(paypalUrl('Ravi Rao; Kakad robe, Thursday, December 24'));
    expect(`${url.origin}${url.pathname}`).toBe('https://www.paypal.com/donate/');
    expect(url.searchParams.get('hosted_button_id')).toBe('TDSGKU5BHTFFS');
    expect(url.searchParams.get('item_name')).toBe('Ravi Rao; Kakad robe, Thursday, December 24');
    expect(url.searchParams.get('currency_code')).toBe('USD');
  });

  it('encodes characters that would break the address', () => {
    expect(paypalUrl('A & B; in memory of #1')).toContain('item_name=A+%26+B%3B+in+memory+of+%231');
  });
});
