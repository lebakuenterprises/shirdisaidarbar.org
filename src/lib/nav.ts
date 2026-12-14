// The site's map, from src/data/nav.json: the menu groups, the Sevas and pujas cards and the search index.
// Pure data shaping, no DOM; the header, footer, hub page and /search.json all read through here.
import nav from '../data/nav.json';
import { schedule } from './schedule-data';
import { specialWhen } from './schedule';
import { directionsUrl, site } from './site';

export interface NavLink { id: string; label: string; desc: string; href: string; keywords: string[] }
export interface NavGroup { id: string; label: string; /** the page's own name, e.g. "Sevas and pujas" */ page: string; blurb: string; href: string; title: string; lead: string; links: NavLink[] }
export interface Seva {
  id: string; name: string; short?: string; desc: string; when?: string; special?: string; alsoWhen?: string;
  amount: number | null; from?: boolean; free?: boolean; any?: boolean; tags: string[]; action: { label: string; href: string }; keywords: string[];
}

/** "site:paypal" -> the PayPal link in site.json; "site:directions" -> the Maps route; anything else as written. */
export function resolveHref(href: string): string {
  if (!href.startsWith('site:')) return href;
  const key = href.slice(5);
  if (key === 'directions') return directionsUrl;
  const v = (site.links as Record<string, string>)[key];
  if (!v) throw new Error(`nav.json links to site:${key}, which site.json does not have`);
  return v;
}

export const groups: NavGroup[] = nav.groups.map((g) => ({ ...g, links: g.links.map((l) => ({ ...l, href: resolveHref(l.href) })) }));
export const sevas: Seva[] = (nav.sevas as Seva[]).map((s) => ({ ...s, action: { ...s.action, href: resolveHref(s.action.href) } }));
export const filters = nav.filters;
export const searchCopy = nav.search;
export const synonyms: Record<string, string[]> = nav.synonyms;

export const group = (id: string): NavGroup => {
  const g = groups.find((x) => x.id === id);
  if (!g) throw new Error(`nav.json has no group "${id}"`);
  return g;
};
export const seva = (id: string): Seva => {
  const s = sevas.find((x) => x.id === id);
  if (!s) throw new Error(`nav.json has no seva "${id}"`);
  return s;
};
export const mostBooked: Seva[] = nav.mostBooked.map(seva);

/** When a seva happens, in words. Weekly clock times come from schedule.json. */
export const sevaWhen = (s: Seva): string => (s.special ? `${specialWhen(schedule, s.special)}${s.alsoWhen ? `, ${s.alsoWhen}` : ''}` : s.when ?? '');

/** The suggested amount, in words; "From" the lowest price when a seva has several (robe, Annadanam). */
export const suggestedAmount = (s: Seva): string =>
  s.amount ? (s.from ? `From $${s.amount}` : `$${s.amount} suggested`) : s.free ? 'Free' : s.any ? 'Any amount' : 'Ask the Darbar';

export interface IndexEntry { id: string; title: string; desc: string; href: string; group: string; kind: 'page' | 'seva'; keywords: string[] }

/** Every place search can take you: each group's page, each menu link and each seva card. */
export function buildIndex(): IndexEntry[] {
  const pages: IndexEntry[] = groups.flatMap((g) => [
    { id: g.id, title: g.title, desc: g.lead, href: g.href, group: g.label, kind: 'page' as const, keywords: [g.label] },
    ...g.links.map((l) => ({ id: l.id, title: l.label, desc: l.desc, href: l.href, group: g.label, kind: 'page' as const, keywords: l.keywords })),
  ]);
  const cards: IndexEntry[] = sevas.map((s) => ({
    id: s.id, title: s.name, desc: `${sevaWhen(s)}. ${suggestedAmount(s)}.`, href: `/sevas#${s.id}`, group: 'Sevas and pujas', kind: 'seva' as const,
    keywords: s.keywords,
  }));
  // One place, one entry: a later entry with an id already seen is dropped.
  const seen = new Set<string>();
  return [...pages, ...cards].filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)));
}
