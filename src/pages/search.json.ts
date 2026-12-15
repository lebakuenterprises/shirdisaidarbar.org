// /search.json: the quick finder's index and temple synonyms, built from src/data/nav.json at build time.
import { buildIndex, synonyms } from '../lib/nav';

export function GET() {
  return new Response(JSON.stringify({ index: buildIndex(), synonyms }), { headers: { 'Content-Type': 'application/json' } });
}
