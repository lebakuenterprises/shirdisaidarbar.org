import { describe, expect, it } from 'vitest';
import paybee from './fixtures/paybee-annadanam-71.json';
import { describeGift, formatUsd, offeringSummary, openSevas, parseAmount, paypalUrl, slotText, staleNote, thankYouLine, upcomingSlots, wallTier, weekendDays } from '../../src/lib/donate';

describe('slotText', () => {
  it('counts the families sponsoring, and thanks them when all four are in', () => {
    expect(slotText({ date: '2026-12-24', booked: 1, of: 4, remaining: 3 })).toBe('1 of 4 sponsored');
    expect(slotText({ date: '2026-12-24', booked: 0, of: 4, remaining: 4 })).toBe('0 of 4 sponsored');
    expect(slotText({ date: '2026-12-24', booked: 4, of: 4, remaining: 0 })).toBe('All four sponsored. Thank you.');
  });
});

describe('staleNote', () => {
  it('says nothing while the seats were read within the hour', () => {
    expect(staleNote('2026-12-13T17:40:00Z', new Date('2026-12-13T18:39:00Z'))).toBeNull();
  });

  it('gives the temple time the seats were read, once older than an hour', () => {
    expect(staleNote('2026-12-13T17:40:00Z', new Date('2026-12-13T18:41:00Z'))).toBe('as of 9:40 AM');
  });

  it('says nothing for a time it cannot read', () => {
    expect(staleNote('soon', new Date('2026-12-13T18:41:00Z'))).toBeNull();
  });
});

describe('describeGift', () => {
  const today = '2026-12-13';
  const gift = (c: Parameters<typeof describeGift>[0]) => {
    const r = describeGift(c, today);
    if (!r.ok) throw new Error(r.error);
    return r.gift;
  };

  it('a robe: which one, its price and the day it is offered', () => {
    expect(gift({ door: 'robe', robe: 'kakad', date: '2026-12-24' })).toMatchObject({ offering: 'Kakad robe, Thursday, December 24', amount: 125, date: '2026-12-24' });
    expect(gift({ door: 'robe', robe: 'shej', date: '2026-12-20' }).amount).toBe(65);
  });

  it('a robe needs a robe and a date from tomorrow on', () => {
    expect(describeGift({ door: 'robe', date: '2026-12-24' }, today)).toEqual({ ok: false, error: 'Choose the Kakad or the Shej robe.' });
    expect(describeGift({ door: 'robe', robe: 'kakad' }, today)).toEqual({ ok: false, error: 'Choose a date from tomorrow on.' });
    expect(describeGift({ door: 'robe', robe: 'kakad', date: today }, today)).toEqual({ ok: false, error: 'Choose a date from tomorrow on.' });
  });

  it('any amount, once or monthly', () => {
    expect(gift({ door: 'general', amount: 51 })).toMatchObject({ offering: "Gift for Baba's daily worship and upkeep", amount: 51, monthly: false });
    expect(gift({ door: 'general', amount: 51, monthly: true })).toMatchObject({ offering: "Monthly gift for Baba's daily worship and upkeep", monthly: true });
    expect(describeGift({ door: 'general' }, today)).toEqual({ ok: false, error: 'Enter an amount of $1 or more.' });
  });

  it('a Thursday Annadanam hands off to Paybee, which keeps its four-family limit', () => {
    expect(gift({ door: 'annadanam', meal: 'thursday', date: '2026-12-24' })).toMatchObject({ offering: 'Thursday Annadanam, Thursday, December 24', amount: 789, handoff: 'paybee' });
    expect(describeGift({ door: 'annadanam', meal: 'thursday' }, today)).toEqual({ ok: false, error: 'Choose a Thursday.' });
  });

  it('a weekend meal names the day and the meal', () => {
    expect(gift({ door: 'annadanam', meal: 'weekend', date: '2026-12-19', sitting: 'Lunch' })).toMatchObject({ offering: 'Weekend Annadanam, lunch on Saturday, December 19', amount: 269, date: '2026-12-19' });
    expect(describeGift({ door: 'annadanam', meal: 'weekend', date: '2026-12-19' }, today)).toEqual({ ok: false, error: 'Choose breakfast, lunch or dinner.' });
    expect(describeGift({ door: 'annadanam' }, today)).toEqual({ ok: false, error: 'Choose a Thursday evening or a weekend meal.' });
  });

  it('a daily seva from the list, or an amount of your own', () => {
    expect(gift({ door: 'seva', seva: 'abhishekam' })).toMatchObject({ offering: 'Abhishekam for one Thursday', amount: 221 });
    expect(gift({ door: 'seva', seva: 'own', amount: 30 })).toMatchObject({ offering: 'Daily seva', amount: 30 });
    expect(describeGift({ door: 'seva' }, today)).toEqual({ ok: false, error: 'Choose a seva, or an amount of your own.' });
  });

  it('names what is given without its date, for the summary card', () => {
    expect(gift({ door: 'robe', robe: 'kakad', date: '2026-12-24' }).what).toBe('Kakad robe');
    expect(gift({ door: 'annadanam', meal: 'weekend', date: '2026-12-19', sitting: 'Lunch' }).what).toBe('Weekend Annadanam, lunch');
    expect(gift({ door: 'annadanam', meal: 'thursday', date: '2026-12-24' }).what).toBe('Thursday Annadanam');
    expect(gift({ door: 'seva', seva: 'palki' }).what).toBe('Palki seva');
  });

  it('a share in a temple project', () => {
    expect(gift({ door: 'project:palki', amount: 501 })).toMatchObject({ offering: 'Share in the Silver palki', amount: 501 });
    expect(describeGift({ door: 'project:nowhere', amount: 501 }, today)).toEqual({ ok: false, error: 'This project takes gifts on Paybee. Use its Give on Paybee button.' });
  });
});

describe('thankYouLine', () => {
  const today = '2026-12-13';
  const line = (c: Parameters<typeof describeGift>[0]) => {
    const r = describeGift(c, today);
    if (!r.ok) throw new Error(r.error);
    return thankYouLine(r.gift);
  };

  it('says what the gift becomes', () => {
    expect(line({ door: 'robe', robe: 'kakad', date: '2026-12-24' })).toBe('Your Kakad robe will be offered at the morning aarti on Thursday, December 24.');
    expect(line({ door: 'annadanam', meal: 'weekend', date: '2026-12-19', sitting: 'Dinner' })).toBe('Your dinner on Saturday, December 19 will be served to the devotees as prasad.');
    expect(line({ door: 'seva', seva: 'aarti' })).toBe('Your gift for an aarti will be offered in your name.');
    expect(line({ door: 'project:palki', amount: 251 })).toBe('Your share goes to the Silver palki.');
    expect(line({ door: 'general', amount: 21, monthly: true })).toBe("Your monthly gift goes to Baba's daily worship and the temple's upkeep.");
  });
});

describe('weekendDays', () => {
  it('lists the Saturdays and Sundays of the next four weekends, from tomorrow', () => {
    expect(weekendDays('2026-12-13', 4)).toEqual(['2026-12-19', '2026-12-20', '2026-12-26', '2026-12-27', '2027-01-02', '2027-01-03', '2027-01-09', '2027-01-10']);
  });

  it('starts with tomorrow’s Sunday when today is Saturday', () => {
    expect(weekendDays('2026-12-19', 1)).toEqual(['2026-12-20']);
  });
});

describe('openSevas', () => {
  const seva = (id: string, extra = {}) => ({ id, active: true, need: null, offered: null, ...extra });

  it('keeps active sevas still needing an offering, in order', () => {
    expect(openSevas([seva('a'), seva('b', { need: 4, offered: 2 })]).map((s) => s.id)).toEqual(['a', 'b']);
  });

  it('hides a seva once fully offered, and any the temple has paused', () => {
    expect(openSevas([seva('a', { need: 4, offered: 4 }), seva('b', { active: false }), seva('c')]).map((s) => s.id)).toEqual(['c']);
  });
});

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

  it('tells the office about the Wall of Donors and anonymous gifts, kept whole after the offering', () => {
    expect(offeringSummary(robe, { sankalp: 'Ravi Rao', wall: 'Bronze Arch' }, 127)).toBe('Ravi Rao; Kakad robe, Thursday, December 24; Wall of Donors: Bronze Arch');
    expect(offeringSummary(robe, { sankalp: 'Ravi Rao', anonymous: true }, 127)).toBe('Ravi Rao; Kakad robe, Thursday, December 24; anonymous');
    const long = { sankalp: 'Venkata Subramanya Ramachandra Murthy and family of Sunnyvale and Fremont, with children and grandchildren' };
    const s = offeringSummary(robe, { ...long, wall: 'Diamond' }, 127);
    expect(s.length).toBeLessThanOrEqual(127);
    expect(s.endsWith('; Kakad robe, Thursday, December 24; Wall of Donors: Diamond')).toBe(true);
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

describe('amounts', () => {
  it('reads what a devotee types as dollars', () => {
    expect(parseAmount('251')).toBe(251);
    expect(parseAmount(' $1,001 ')).toBe(1001);
    expect(parseAmount('51.50')).toBe(51.5);
  });

  it('refuses anything that is not a positive amount', () => {
    for (const bad of ['', 'abc', '0', '-5', '12.345', '1e3']) expect(parseAmount(bad)).toBeNull();
  });

  it('writes dollars the way PayPal and the office read them', () => {
    expect(formatUsd(1001)).toBe('$1,001');
    expect(formatUsd(51.5)).toBe('$51.50');
    expect(formatUsd(125000)).toBe('$125,000');
  });
});
