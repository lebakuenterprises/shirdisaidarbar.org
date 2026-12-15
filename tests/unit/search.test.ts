// The quick finder: a devotee types the word they use, and the right page or seva comes first.
import { describe, expect, it } from 'vitest';
import { buildIndex, synonyms } from '../../src/lib/nav';
import { search } from '../../src/lib/search';

const index = buildIndex();
const find = (q: string) => search(index, q, synonyms);
const first = (q: string) => find(q)[0]?.id;
const ids = (q: string, n = 3) => find(q).slice(0, n).map((r) => r.id);

describe('search', () => {
  it('understands temple words for the same seva', () => {
    expect(first('vastra')).toBe('robe');
    expect(first('abhishek')).toBe('abhishekam');
    expect(first('housewarming')).toBe('home-puja');
    expect(first('gruhapravesham')).toBe('home-puja');
  });

  it('finds homams among priest services', () => {
    expect(ids('homam')).toContain('home-puja');
  });

  it('matches the start of a word, in any case', () => {
    expect(first('ANNAD')).toBe('annadanam');
    expect(first('Robe')).toBe('robe');
  });

  it('answers practical questions with the right page', () => {
    expect(first('parking')).toBe('directions');
    expect(ids('kakad time', 2)).toEqual(expect.arrayContaining(['hours']));
    expect(first('zelle')).toBe('give');
  });

  it('gives nothing for an empty or unknown query', () => {
    expect(find('   ')).toEqual([]);
    expect(find('qwxzv')).toEqual([]);
  });

  it('lists each place once', () => {
    const r = find('aarti').map((x) => x.id);
    expect(new Set(r).size).toBe(r.length);
  });
});
