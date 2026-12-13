// What step 2 of Ways to give says and links to, for the choice made in step 1. No DOM; used by the page and its script.
import type { Amount, Gift, Giving } from '../data/giving';

export interface GiftView { name: string; desc: string; amount: string; payLabel: string; paypal: string; square: string | null; note: string; memo: string; fund: { pct: number; text: string } | null }

const dollars = (n: number) => `$${n.toLocaleString('en-US')}`;

export const amountText = (a: Amount): string => (a === null ? 'To be confirmed' : a === 'any' ? 'Any amount' : dollars(a));

export function findGift(config: Giving, optionId: string, choiceId?: string): Gift {
  const option = config.options.find((o) => o.id === optionId) ?? config.options[0]!;
  return 'choices' in option ? (option.choices.find((c) => c.id === choiceId) ?? option.choices[0]!) : option;
}

export function giftView(config: Giving, optionId: string, choiceId?: string): GiftView {
  const g = findGift(config, optionId, choiceId);
  const sum = typeof g.amount === 'number' ? dollars(g.amount) : null;
  const square = g.square || config.square;
  return {
    name: g.name,
    desc: g.desc,
    amount: amountText(g.amount),
    payLabel: g.purpose ? `Donate ${sum ? `${sum} ` : ''}${g.purpose}` : 'Donate with PayPal',
    paypal: g.paypal || config.paypal,
    // Anything but a real link means no button.
    square: /^https:\/\//.test(square) ? square : null,
    note: `On PayPal, enter ${sum ?? (g.amount === 'any' ? 'any amount' : 'your amount')} and write “${g.name}”${g.needsDate ? ' and your date' : ''} in the note. You can make it monthly there.`,
    memo: g.name,
    fund: g.fund ? { pct: Math.min(100, Math.round((g.fund.raised / g.fund.goal) * 100)), text: `${dollars(g.fund.raised)} raised of ${dollars(g.fund.goal)}` } : null,
  };
}
