// The quick finder over the static index (/search.json): the words a devotee uses, temple synonyms, no server.
import type { IndexEntry } from './nav';

const STOP = new Set(['a', 'an', 'the', 'to', 'at', 'of', 'for', 'in', 'on', 'my', 'i', 'is', 'how', 'what', 'when', 'where', 'do', 'can', 'want', 'and', 'or', 'with']);

/** Lower case, accents dropped, punctuation to spaces: "Bābā's" -> "baba s". */
export const normalize = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const words = (s: string) => normalize(s).split(' ').filter(Boolean);

/** How well one query word (or a synonym of it) meets a list of words: whole word beats the start of a word. */
function meet(alts: string[], list: string[], whole: number, start: number): number {
  let best = 0;
  for (const w of list) for (const a of alts) {
    if (w === a) best = Math.max(best, whole);
    else if (a.length >= 2 && w.startsWith(a)) best = Math.max(best, start);
  }
  return best;
}

/**
 * Ranked places for a query. A match in the title beats a keyword, which beats the description; places that match
 * every word come first; a seva card (an action) wins a tie with a page.
 */
export function search(index: IndexEntry[], query: string, synonyms: Record<string, string[]> = {}, limit = 8): IndexEntry[] {
  const tokens = words(query).filter((t) => !STOP.has(t));
  if (!tokens.length) return [];
  const expanded = tokens.map((t) => [t, ...(synonyms[t] ?? []).flatMap(words)]);
  return index
    .map((e, i) => {
      const title = words(e.title), keys = e.keywords.flatMap(words), desc = words(e.desc);
      let score = 0, hit = 0;
      for (const alts of expanded) {
        const best = Math.max(meet(alts, title, 10, 7), meet(alts, keys, 5, 3), meet(alts, desc, 2, 1));
        if (best) { hit++; score += best; }
      }
      if (score && hit === tokens.length) score += 20;
      if (score && e.kind === 'seva') score += 0.5;
      return { e, score, i };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.e);
}
