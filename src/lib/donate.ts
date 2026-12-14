// Giving rules for /donate and the GiftFlow sheet: pure functions, no DOM. upcomingSlots is shared with the Paybee
// Worker (worker/index.ts), so the page and the Worker read Paybee's feed the same way.
import giving from '../data/giving.json';
import type { Ymd } from './time';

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

export interface GiftNames { sankalp?: string; gotra?: string; dedication?: { kind: 'honour' | 'memory'; name: string } }

const cut = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, Math.max(0, max - 1)).trimEnd()}…`);

/** The line the office reads under the gift (PayPal's item_name, 127; the Zelle memo, 140): sankalp name, gotra,
 * dedication, then the offering. Over the limit, the names are shortened first so the offering stays whole. */
export function offeringSummary(gift: { offering: string }, names: GiftNames, max: number): string {
  const dedication = names.dedication?.name.trim() ? `in ${names.dedication.kind} of ${names.dedication.name.trim()}` : '';
  const who = [names.sankalp?.trim() ?? '', names.gotra?.trim() ? `gotra ${names.gotra.trim()}` : '', dedication].filter(Boolean).join('; ');
  if (!who) return cut(gift.offering, max);
  const room = max - gift.offering.length - 2;
  if (room < 2) return cut(gift.offering, max);
  return `${cut(who, room)}; ${gift.offering}`;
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
