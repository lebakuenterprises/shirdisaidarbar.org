// Ways to give: every seva, description, suggested amount and payment link. Edit giving here and nowhere else.
//
// amount:  a number      shown as a suggested offering, and named on the PayPal button
//          'any'         no suggested amount ("Any amount")
//          null          not decided yet ("To be confirmed"); the PayPal button then names no amount
// paypal, square:        leave out to use the general links below; set one when a seva gets its own link
// purpose:               finishes the button's sentence, "Donate $125 for a Kakad robe". Left out: "Donate with PayPal"
import type { IconName } from '../components/icons';
import site from './site.json';

export type Amount = number | 'any' | null;

export interface Gift {
  id: string;
  /** Also what the donor writes in the PayPal note, the Zelle memo or on the check. */
  name: string;
  desc: string;
  amount: Amount;
  purpose?: string;
  /** The donor should add a date to the note. */
  needsDate?: boolean;
  /** A seva with its own fundraising goal shows a meter. Update raised by hand as gifts come in. */
  fund?: { goal: number; raised: number };
  paypal?: string;
  square?: string;
}
/** An option that opens a second, smaller choice. `short` is the choice's name under that question. */
export interface GiftGroup { id: string; name: string; desc: string; question: string; choices: (Gift & { short: string })[] }
export interface Way { icon: IconName; name: string; summary: string; text: string; copy?: { label: string; value: string }[]; memo?: string }
export interface Giving { paypal: string; square: string; paybee: string; options: (Gift | GiftGroup)[]; ways: Way[] }

export const giving: Giving = {
  // The temple's permanent PayPal Donate button (the one on the old site). The donor enters the amount there.
  paypal: 'https://www.paypal.com/donate/?hosted_button_id=TDSGKU5BHTFFS',
  // Square online checkout. Empty: no Square button. Paste the https link here once Square is set up and
  // "Pay with card, Apple Pay or Google Pay" appears under PayPal.
  square: '',
  // Sponsorships of one festival or event.
  paybee: 'https://paybee.io/quickpay.html?handle=ssd_paybee#campaignList',

  options: [
    {
      id: 'general',
      name: 'General donation',
      desc: 'Daily puja, flowers and upkeep of the Darbar',
      // confirmed 2026-12-10: any amount for now
      amount: 'any',
    },
    {
      id: 'temple',
      name: "Build Baba's temple",
      desc: 'The marble temple and Annadanam hall',
      purpose: "to build Baba's temple",
      // confirm with Ashok ji
      amount: 'any',
    },
    {
      id: 'annadanam',
      name: 'Annadanam',
      desc: 'Prasad meals for devotees. Choose which one below',
      question: 'Which Annadanam?',
      choices: [
        {
          id: 'thursday',
          short: 'Thursday',
          name: 'Thursday Annadanam',
          desc: 'The Thursday evening meal. Up to four sponsors share each Thursday.',
          purpose: 'for Thursday Annadanam',
          needsDate: true,
          // confirmed 2026-12-10: per sponsor
          amount: 789,
        },
        {
          id: 'weekend-breakfast',
          short: 'Weekend breakfast',
          name: 'Weekend breakfast Annadanam',
          desc: 'A morning prasad meal on a Saturday or Sunday.',
          purpose: 'for weekend breakfast',
          needsDate: true,
          // confirmed 2026-12-10: per breakfast
          amount: 269,
        },
        {
          id: 'weekend-lunch',
          short: 'Weekend lunch',
          name: 'Weekend lunch Annadanam',
          desc: 'A midday prasad meal on a Saturday or Sunday.',
          purpose: 'for weekend lunch',
          needsDate: true,
          // confirmed 2026-12-10: per lunch
          amount: 269,
        },
        {
          id: 'weekend-dinner',
          short: 'Weekend dinner',
          name: 'Weekend dinner Annadanam',
          desc: 'An evening prasad meal on a Saturday or Sunday.',
          purpose: 'for weekend dinner',
          needsDate: true,
          // confirmed 2026-12-10: per dinner
          amount: 269,
        },
        // Special-day Annadanam was removed on 2026-12-10: the temple no longer offers it.
      ],
    },
    {
      id: 'robe',
      name: "Baba's robe",
      desc: 'A new vastra offered at the murti. Choose which one below',
      question: 'Which robe?',
      choices: [
        {
          id: 'kakad-robe',
          short: 'Kakad robe',
          name: 'Kakad robe',
          desc: 'The robe for Kakad Aarti, the morning awakening.',
          purpose: 'for a Kakad robe',
          // confirmed 2026-12-10
          amount: 125,
        },
        {
          id: 'shej-robe',
          short: 'Shej robe',
          name: 'Shej robe',
          desc: 'The robe for Shej Aarti, the night rest.',
          purpose: 'for a Shej robe',
          // confirmed 2026-12-10
          amount: 65,
        },
      ],
    },
    {
      id: 'palki',
      name: 'Silver Palki',
      desc: "A silver palanquin for Baba's Thursday procession",
      purpose: 'for the Silver Palki',
      // goal and raised confirmed 2026-12-10
      fund: { goal: 125_000, raised: 0 },
      amount: 'any',
    },
    {
      id: 'aarti',
      name: 'Sponsor an aarti',
      desc: "Kakad, Madhyan, Dhoop or Shej, in your family's name",
      purpose: 'to sponsor an aarti',
      // confirmed 2026-12-12
      amount: 21,
    },
  ],

  // The secondary list under the buttons. copy: values with a Copy button. memo: the row that names the chosen gift.
  ways: [
    {
      icon: 'phone', name: 'Zelle', summary: 'donations@shirdisaidarbar.org',
      text: 'Send from your bank app to the email below, or to 408-482-0089.',
      copy: [{ label: 'Zelle email', value: 'donations@shirdisaidarbar.org' }], memo: 'Memo',
    },
    {
      icon: 'envelope-simple', name: 'Check', summary: 'Payable to Shirdi Sai Darbar',
      text: 'Drop it in the hundi, or mail it to 255 San Geronimo Way, Sunnyvale, CA 94085.', memo: 'Memo line',
    },
    { icon: 'credit-card', name: 'Card at the temple', summary: 'The lobby terminal', text: 'Use the Square or Clover terminal in the lobby during temple hours. Its receipt is your donation receipt.' },
    {
      icon: 'chart-line-up', name: 'Stock', summary: 'Charles Schwab, DTC 0164',
      text: "Transfer to the temple's trading account at Charles Schwab, then email saiseva@shirdisaidarbar.org so we can thank you.",
      copy: [{ label: 'Brokerage', value: 'Charles Schwab' }, { label: 'Account name', value: 'Shirdi Sai Darbar' }, { label: 'Account number', value: '5456-3049' }, { label: 'DTC number', value: '0164' }],
    },
    {
      icon: 'buildings', name: 'Company match', summary: 'Many employers double your gift',
      text: "Give first, then ask your employer's giving portal to match it. Questions: shirdisaisevak@yahoo.com.",
      copy: [{ label: 'Tax ID (EIN)', value: site.ein }],
    },
  ],
};
