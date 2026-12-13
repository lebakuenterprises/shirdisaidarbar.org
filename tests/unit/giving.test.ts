import { describe, expect, it } from 'vitest';
import { giving, type Giving } from '../../src/data/giving';
import { amountText, giftView } from '../../src/lib/giving';

const config: Giving = {
  paypal: 'https://paypal.example/general', square: '', paybee: 'https://paybee.example', ways: [],
  options: [
    { id: 'general', name: 'General donation', desc: 'Upkeep', amount: 'any' },
    { id: 'palki', name: 'Palki seva', desc: 'Procession', purpose: 'for Palki seva', amount: 51, paypal: 'https://paypal.example/palki' },
    { id: 'annadanam', name: 'Annadanam', desc: 'Meals', question: 'Which?', choices: [
      { id: 'thursday', short: 'Thursday', name: 'Thursday Annadanam', desc: 'Thursday meals', purpose: 'for Thursday Annadanam', amount: 1251 },
      { id: 'special-day', short: 'Special day', name: 'Special-day Annadanam', desc: 'A day', purpose: 'for a special-day Annadanam', amount: null, needsDate: true },
    ] },
  ],
};

describe('giftView', () => {
  it('names PayPal only for a general donation', () => {
    const v = giftView(config, 'general');
    expect(v.payLabel).toBe('Donate with PayPal');
    expect(v.note).toBe('On PayPal, enter any amount and write “General donation” in the note. You can make it monthly there.');
  });

  it('names the amount and the seva, and uses its own link', () => {
    const v = giftView(config, 'palki');
    expect(v.payLabel).toBe('Donate $51 for Palki seva');
    expect(v.note).toContain('enter $51 and write “Palki seva” in the note');
    expect(v.paypal).toBe('https://paypal.example/palki');
  });

  it('follows the second choice, falling back to the general link', () => {
    const v = giftView(config, 'annadanam', 'thursday');
    expect(v.payLabel).toBe('Donate $1,251 for Thursday Annadanam');
    expect(v.memo).toBe('Thursday Annadanam');
    expect(v.paypal).toBe(config.paypal);
  });

  it('never names an amount that is not confirmed, and asks for the date', () => {
    const v = giftView(config, 'annadanam', 'special-day');
    expect(v.payLabel).toBe('Donate for a special-day Annadanam');
    expect(v.note).toContain('enter your amount and write “Special-day Annadanam” and your date in the note');
  });

  it('uses the first choice when none, or an unknown one, is given', () => {
    expect(giftView(config, 'annadanam').memo).toBe('Thursday Annadanam');
    expect(giftView(config, 'nope').memo).toBe('General donation');
  });

  it('offers Square only for a real https link', () => {
    expect(giftView(config, 'palki').square).toBeNull();
    expect(giftView({ ...config, square: 'TODO:Square link' }, 'palki').square).toBeNull();
    expect(giftView({ ...config, square: 'https://square.link/u/x' }, 'palki').square).toBe('https://square.link/u/x');
  });
});

it('shows how far a seva with its own goal has come', () => {
  const palki = { id: 'p', name: 'Silver Palki', desc: '', amount: 'any' as const };
  const fund = (raised: number) => giftView({ ...config, options: [{ ...palki, fund: { goal: 125_000, raised } }] }, 'p').fund;
  expect(fund(0)).toEqual({ pct: 0, text: '$0 raised of $125,000' });
  expect(fund(31_250)).toEqual({ pct: 25, text: '$31,250 raised of $125,000' });
  expect(fund(200_000)!.pct).toBe(100);
  expect(giftView(config, 'general').fund).toBeNull();
});

it('writes amounts in words a donor can read', () => {
  expect([amountText(21), amountText('any'), amountText(null)]).toEqual(['$21', 'Any amount', 'To be confirmed']);
});

describe('the temple’s giving config', () => {
  const gifts = giving.options.flatMap((o) => ('choices' in o ? o.choices : [o]));

  it('has unique ids and an https PayPal link for every gift', () => {
    const ids = [...giving.options.map((o) => o.id), ...gifts.filter((g) => 'short' in g).map((g) => g.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const o of giving.options) {
      for (const c of 'choices' in o ? o.choices : [undefined]) expect(giftView(giving, o.id, c?.id).paypal).toMatch(/^https:\/\//);
    }
  });
});
