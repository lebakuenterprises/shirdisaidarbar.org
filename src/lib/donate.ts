// Giving rules for /donate and the GiftFlow sheet: pure functions, no DOM. upcomingSlots is shared with the Paybee
// Worker (worker/index.ts), so the page and the Worker read Paybee's feed the same way.
import giving from '../data/giving.json';
import { addDays, formatDateLong, formatTime, templeNow, type Ymd } from './time';

export interface Slot { date: Ymd; booked: number; of: number; remaining: number }

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "Thursday, December 24, 2026" -> "2026-12-24"; anything else -> null. */
function ymdFromName(name: unknown): Ymd | null {
  const m = typeof name === 'string' ? name.match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/) : null;
  const month = m ? MONTHS.indexOf(m[1]!) + 1 : 0;
  if (!m || !month) return null;
  return `${m[3]}-${String(month).padStart(2, '0')}-${m[2]!.padStart(2, '0')}`;
}

/** Paybee's campaign feed -> the Thursdays from today (Pacific) on. Seats left are counted from inventory and
 * bookedCount, because Paybee's own availableInventory reads 0 for open dates. */
export function upcomingSlots(paybeeJson: unknown, today: Ymd): Slot[] {
  const options = (paybeeJson as { campaignTypeData?: { presetOptions?: unknown } })?.campaignTypeData?.presetOptions;
  if (!Array.isArray(options)) return [];
  return options.flatMap((o) => {
    const date = ymdFromName(o?.name);
    const of = Number(o?.inventory), booked = Number(o?.bookedCount);
    if (!date || date < today || !(of > 0) || !(booked >= 0)) return [];
    return [{ date, booked, of, remaining: Math.max(0, of - booked) }];
  }).sort((a, b) => a.date.localeCompare(b.date));
}

/** The Wall of Donors tier a gift earns (giving.json wallTiers, lowest first), or null below the first tier ($2,001). */
export function wallTier(amount: number): string | null {
  let tier: string | null = null;
  for (const t of giving.wallTiers) if (amount >= t.from) tier = t.name;
  return tier;
}

export interface GiftNames {
  sankalp?: string; gotra?: string; dedication?: { kind: 'honour' | 'memory'; name: string };
  /** The Wall of Donors tier the devotee asked to be named under, or that they give anonymously. */
  wall?: string; anonymous?: boolean;
}

const cut = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, Math.max(0, max - 1)).trimEnd()}…`);

/** The line the office reads under the gift (PayPal's item_name, 127; the Zelle memo, 140): sankalp name, gotra,
 * dedication, the offering, then any Wall of Donors or anonymous request. Over the limit, the names are shortened
 * first so the offering and the request stay whole. */
export function offeringSummary(gift: { offering: string }, names: GiftNames, max: number): string {
  const dedication = names.dedication?.name.trim() ? `in ${names.dedication.kind} of ${names.dedication.name.trim()}` : '';
  const who = [names.sankalp?.trim() ?? '', names.gotra?.trim() ? `gotra ${names.gotra.trim()}` : '', dedication].filter(Boolean).join('; ');
  const ask = names.anonymous ? 'anonymous' : names.wall ? `Wall of Donors: ${names.wall}` : '';
  const what = ask ? `${gift.offering}; ${ask}` : gift.offering;
  if (what.length > max) return cut(gift.offering, max);
  if (!who) return what;
  const room = max - what.length - 2;
  if (room < 2) return what;
  return `${cut(who, room)}; ${what}`;
}

/** PayPal's hosted donate button for the Darbar. PayPal shows item_name under the charity's name; it cannot prefill
 * the amount, so the sheet copies the amount for the devotee to paste. */
export function paypalUrl(summary: string): string {
  const url = new URL('https://www.paypal.com/donate/');
  url.searchParams.set('hosted_button_id', giving.ways.paypal.hostedButtonId);
  url.searchParams.set('item_name', summary);
  url.searchParams.set('currency_code', 'USD');
  return url.toString();
}

/** What a devotee types in an amount box -> dollars, or null unless it is a positive amount with at most cents. */
export function parseAmount(text: string): number | null {
  const s = text.trim().replace(/^\$/, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n > 0 ? n : null;
}

/** The Saturdays and Sundays of the next `weekends` weekends, from tomorrow (temple dates). */
export function weekendDays(today: Ymd, weekends: number): Ymd[] {
  const out: Ymd[] = [];
  for (let d = addDays(today, 1), sundays = 0; sundays < weekends; d = addDays(d, 1)) {
    const day = new Date(`${d}T12:00:00Z`).getUTCDay();
    if (day === 6) out.push(d);
    if (day === 0) { out.push(d); sundays += 1; }
  }
  return out;
}

/** Sevas to offer now: active, and not yet fully offered this month. */
export function openSevas<T extends { active: boolean; need: number | null; offered: number | null }>(sevas: T[]): T[] {
  return sevas.filter((s) => s.active && !(s.need && (s.offered ?? 0) >= s.need));
}

/** A door of the GiftFlow sheet: the four on /donate, or a temple project's "Give a share". */
export type DoorId = 'general' | 'annadanam' | 'robe' | 'seva' | `project:${string}`;

/** What the devotee chose on step 1. Only the fields of the chosen door matter. */
export interface Choice {
  door: DoorId;
  amount?: number;
  monthly?: boolean;
  meal?: 'thursday' | 'weekend';
  sitting?: string;
  robe?: string;
  seva?: string;
  date?: Ymd;
}

/** One gift, ready for step 2 and 3: what the office reads, the amount, and the day it is offered. */
export interface Gift {
  door: DoorId;
  /** What is given, without its date (the summary card). */
  what: string;
  offering: string;
  amount: number;
  monthly: boolean;
  date?: Ymd;
  /** Paybee takes the gift itself (Thursday Annadanam), so the flow ends on step 1. */
  handoff?: 'paybee';
  thanks: string;
}

export type Described = { ok: true; gift: Gift } | { ok: false; error: string };

const fail = (error: string): Described => ({ ok: false, error });
const AMOUNT = 'Enter an amount of $1 or more.';

/** Step 1's choices -> the gift, or the one thing still missing, in words for the devotee. */
export function describeGift(c: Choice, today: Ymd): Described {
  const done = (g: Omit<Gift, 'door' | 'monthly' | 'what'> & { monthly?: boolean; what?: string }): Described => ({ ok: true, gift: { door: c.door, monthly: false, what: g.offering, ...g } });
  const amount = c.amount && c.amount > 0 ? c.amount : null;
  switch (c.door) {
    case 'general':
      if (!amount) return fail(AMOUNT);
      return done({
        offering: `${c.monthly ? 'Monthly gift' : 'Gift'} for Baba's daily worship and upkeep`, amount, monthly: !!c.monthly,
        thanks: `Your ${c.monthly ? 'monthly gift' : 'gift'} goes to Baba's daily worship and the temple's upkeep.`,
      });
    case 'robe': {
      const robe = giving.robes.find((r) => r.id === c.robe);
      if (!robe) return fail('Choose the Kakad or the Shej robe.');
      if (!c.date || c.date <= today) return fail('Choose a date from tomorrow on.');
      const day = formatDateLong(c.date);
      return done({ what: robe.name, offering: `${robe.name}, ${day}`, amount: robe.price, date: c.date, thanks: `Your ${robe.name} will be offered ${robe.when} on ${day}.` });
    }
    case 'annadanam': {
      const a = giving.annadanam;
      if (c.meal === 'thursday') {
        if (!c.date) return fail('Choose a Thursday.');
        const day = formatDateLong(c.date);
        return done({ what: 'Thursday Annadanam', offering: `Thursday Annadanam, ${day}`, amount: a.thursdayPrice, date: c.date, handoff: 'paybee', thanks: `Your Thursday Annadanam on ${day} is booked on Paybee.` });
      }
      if (c.meal === 'weekend') {
        if (!c.date || c.date <= today) return fail('Choose a Saturday or Sunday.');
        if (!c.sitting || !a.meals.includes(c.sitting)) return fail('Choose breakfast, lunch or dinner.');
        const meal = c.sitting.toLowerCase(), day = formatDateLong(c.date);
        return done({ what: `Weekend Annadanam, ${meal}`, offering: `Weekend Annadanam, ${meal} on ${day}`, amount: a.weekendPrice, date: c.date, thanks: `Your ${meal} on ${day} will be served to the devotees as prasad.` });
      }
      return fail('Choose a Thursday evening or a weekend meal.');
    }
    case 'seva': {
      if (c.seva === 'own') {
        if (!amount) return fail(AMOUNT);
        return done({ offering: 'Daily seva', amount, thanks: 'Your gift for the daily seva will be offered in your name.' });
      }
      const seva = giving.sevas.find((s) => s.id === c.seva);
      if (!seva) return fail('Choose a seva, or an amount of your own.');
      return done({ offering: seva.name, amount: seva.price, thanks: `Your gift for ${seva.thanks} will be offered in your name.` });
    }
    default: {
      const project = giving.projects.find((p) => `project:${p.id}` === c.door && !p.paybeeUrl);
      if (!project) return fail('This project takes gifts on Paybee. Use its Give on Paybee button.');
      if (!amount) return fail(AMOUNT);
      return done({ offering: `Share in ${project.called}`, amount, thanks: `Your share goes to ${project.called}.` });
    }
  }
}

/** A Thursday's seats in words: "1 of 4 sponsored", or the thanks once every family is in. */
export const slotText = (s: Slot): string => (s.remaining > 0 ? `${s.booked} of ${s.of} sponsored` : 'All four sponsored. Thank you.');

/** "as of 9:40 AM" (temple time) when the seats were read more than an hour ago; otherwise null. */
export function staleNote(asOf: string, now: Date): string | null {
  const read = new Date(asOf);
  if (Number.isNaN(read.getTime()) || now.getTime() - read.getTime() <= 3600e3) return null;
  const { minutes } = templeNow(read);
  return `as of ${formatTime(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`)}`;
}

/** The thank-you's one line: what the gift becomes. */
export const thankYouLine = (gift: Gift): string => gift.thanks;

/** 1001 -> "$1,001"; 51.5 -> "$51.50". */
export const formatUsd = (n: number): string =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
