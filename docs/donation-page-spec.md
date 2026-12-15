# Donation page spec

Route: `/donate` (`src/pages/donate.astro`). Follow `docs/architecture.md` and DESIGN.md:
- content in `src/data/` (extend `giving.json` and `sevas.json`; add the page to `nav.json` with search synonyms: donate, give, offering, robe, vastra, annadanam, abhishekam, palki)
- rules in `src/lib/` (pure TS, unit-tested)
- DOM glue in `src/scripts/donate.ts`, loaded from `main.ts`
- components in `src/components/`
- styles in `src/styles/site.css`, tokens only

Reuse `DoorwayFrame` (arch), `Flame`, `SectionHead`, `Icon`, `ThaliDrawing` and `KolamThreshold`. Placeholder content uses `TODO:` so the build guard catches it.

## Goal
A devotee picks one offering and gives in 3 steps or fewer. One decision per screen. Photos explain; copy is one line per choice.

## Rules
- One gift, one payment. A general gift may be split across temple needs (Venkat, 15 Dec 2026); no items, quantities, steppers or cart.
- At most 21 interactive controls between header and footer (20 at first; two options added and one project card merged on 15 Dec 2026).
- First viewport: hero + all 4 doors at 1440x900; hero + first row of 2 doors at 390x844.
- Each GiftFlow step has exactly one primary button.
- Targets 48px (Copy 44px). Body 18px, floor 16px. WCAG AA in day and night themes. Works at 200% text. Respect reduced motion.
- Each door is a real link (`/donate#robe`) when JS is off.
- Card numbers never touch our pages. Payment happens on PayPal, Paybee or the donor's bank (Zelle).
- Copy: sentence case, no em or en dashes, no emoji, no all-caps labels, no urgency ("only 2 left", countdowns). Buttons say what happens.

## Page sections (top to bottom)
1. **Hero** (sanctum band, toran on top; same composition as the homepage hero). Left: H1 "Offer to Baba", line "Every gift stays here at the Darbar in Sunnyvale." Right: Baba image (`murti-hero-wide`). Text never covers Baba's face.
2. **Doors**: 4 `OfferingDoor`s, overlapping the hero foot by 64px. Row of 4 on desktop, 2x2 on phone.
   Under them, 2 `GiveOption` cards (Ashok ji, 15 Dec 2026): "Double your donation by company match" (opens the Company match tab) and "Help your Shirdi Sai Baba temple grow" (opens `/grow`).
3. **Temple projects** (sandal band, kolam): 2 `CampaignCard`s, the Silver palki and Temple debt-free (the new temple's card was the same money as the loan). The large appeals are on `/grow` (docs/appeals.md).
4. **Where your gift goes** (surface): `WhereGiftsGo`.
5. **Other ways to give** (sandal): `WaysToGive`, then `TrustStrip`.
6. **Questions**: 3 `<details>`: tax receipt; monthly giving; giving from outside the US.

## Doors
| id | Title | Line | Price hint | Image (interim) |
| --- | --- | --- | --- | --- |
| general | Give any amount | For Baba's daily worship and the temple's upkeep | Any amount | darbar-shrine |
| annadanam | Feed the devotees | Thursday and weekend prasad meals | From $269 | `ThaliDrawing` on sanctum until a photo exists |
| robe | Offer Baba a robe | Kakad in the morning, Shej at night | From $65 | murti-arch |
| seva | Support daily seva | Abhishekam, flowers, lamps and the kitchen | From $21 | murti-face-wide crop |

## Components
| Component | Spec | States | Reuse on |
| --- | --- | --- | --- |
| `OfferingDoor` | Arch-topped photo (4:5), title, line, price hint. Whole card is one button: opens `GiftFlow` with its id. Sizes `tile`, `card`. | rest, hover (1px lift, lamp light), focus, pressed | homepage Give band, Sevas hub, Thursday event card |
| `GiftFlow` | Sheet: 480px right panel on desktop, full screen on phone. Opened from any page by `data-gift="<id>"` (`general`, `annadanam`, `robe`, `seva`, `project:<id>`). Shows the door photo (96px arch) and "Step n of 3". Back works; Esc and close keep choices. State in sessionStorage, cleared on thank-you. | step 1, 2, 3; Paybee handoff; waiting for PayPal; thank-you; error | site-wide |
| `SlotPicker` | Next 4 Thursdays, 4 seat dots each, text "1 of 4 sponsored". Data from `/api/annadanam`. | loading, live, full ("All four sponsored. Thank you."), feed down (hide dots, show "See open dates on Paybee"), stale ("as of 9:40 AM" if older than 1 hour) | Annadanam page, Thursday event card, Today strip |
| `SevaOption` | Radio card: small photo, name, price, one need line ("2 of 4 Thursdays offered this month"). Hidden when fully offered. | default, selected (saffron border, sandal fill) | Sevas hub |
| `CampaignCard` | Image, name, meter (existing FundraisingMeter), "Give a share" opens `GiftFlow` with `project:<id>`. | $0 ("The campaign has just begun."), in progress, goal reached | homepage Build band |
| `PaymentChooser` | Segmented: "PayPal, Venmo or card" (default) and "Zelle". | PayPal, Zelle, waiting, confirmed | GiftFlow |
| `CopyField` | Label, value, Copy button. Announces "Copied" (polite live region). If clipboard fails, select the value text. | rest, copied, fallback | everywhere |
| `WaysToGive` | Tabs: Zelle, Check, Stock, Company match, In person, Festival sponsorships. One panel at a time with `CopyField`s. | one per tab | homepage "More ways to give" |
| `TrustStrip` | "Tax ID (EIN) 27-3235464" + Copy, "501(c)(3) nonprofit. Gifts are tax-deductible.", Wall of Donors link. | default | GiftFlow step 3, homepage, footer |
| `WhereGiftsGo` | 3 photos with one-line captions: lamps, oil and wicks; flowers and garlands; the Annadanam kitchen (and the cleaning companies). No buttons. | default | homepage, About |
| `ThankYou` | Flame mark, "Thank you", what the gift becomes ("Your Kakad robe will be offered at the morning aarti on Thursday, December 24."), receipt line, "सबका मालिक एक", buttons "Offer another" and "Back to the page". | PayPal, Zelle | GiftFlow end |

## GiftFlow steps
**Step 1: Choose**
- `general`: amount field (placeholder "Any amount"), One time or Monthly. Under them, closed at first, "Choose what it goes to (optional)": six temple needs (`needs` in giving.json), each None, $11, $21, $51 or Other, with the total above Continue.
  - Opening it starts each need at $11 ($66 in all) until the devotee changes one. The starting amounts never raise a typed amount, and closing it again takes them off.
  - A typed amount above the choices: the rest goes where the temple needs it most. Choices above it: the amount grows to match.
  - Choices are a preference: "We follow your choices where we can."
  - The office reads the split in the PayPal line or Zelle memo. When the names would not fit, the amounts are dropped first, then the needs.
- `annadanam`: two options:
  - "Thursday evening · $789 per family": `SlotPicker`. Choosing a date ends the flow with one button, "Continue on Paybee" (external icon, new tab). Payment stays on Paybee so its 4-sponsor limit holds.
  - "Weekend meal · $269": day chips (next 4 weekends), then Breakfast, Lunch or Dinner.
- `robe`: option cards "Kakad robe · $125 · at the morning aarti" and "Shej robe · $65 · at the night aarti", then a date. Note: "The office confirms your date."
- `seva`: 4 to 6 `SevaOption`s from data, plus "Choose your own amount for daily seva".
- `project:<id>`: share chips $101, $251, $501, $1,001, Other.

**Step 2: In whose name** (optional; "Skip" as visible as "Continue")
- Names for the sankalp; gotra (optional).
- "Add a dedication" (collapsed): In honour of or In memory of, plus a name.
- Wall of Donors checkbox only when the gift is $2,001 or more. Name the tier; say "We will email you to confirm the wording." Tiers:
  - Bronze Arch: $2,001 to $5,000
  - Silver Arch: $5,001 to $15,000
  - Gold Arch: $15,001 to $25,000
  - Platinum Arch: $25,001 to $50,000
  - Diamond Arch: $50,001 to $250,000
  - Pillars: $251,000 and up
- Give anonymously (hides the name publicly; the sankalp name still goes to the office). Disables Wall of Donors.

**Step 3: Give**
- Summary card: photo, what, date, name, amount, and each need's share when the gift is split.
- `PaymentChooser`:
  - PayPal: the button "Copy $X and open PayPal" copies the amount, then opens `https://www.paypal.com/donate/?hosted_button_id=TDSGKU5BHTFFS&item_name=<summary>&currency_code=USD` in a new tab.
    - `item_name` shows under the charity name on PayPal. Max 127 chars, order: sankalp name, gotra, dedication, offering.
    - PayPal does not prefill the amount. Show "Paste $X in PayPal's amount box." and "Card details are entered only on PayPal's page."
    - For monthly, add "Tick 'Make this a monthly donation' on PayPal."
  - Zelle: `CopyField`s for email, phone, amount and memo (memo max 140 chars, same order as `item_name`). Note "Zelle needs a US bank account." Button "I have sent it by Zelle".
- `TrustStrip`.
- After PayPal opens, ask "Did PayPal show its thank-you?": "Yes, I have given" goes to `ThankYou`; "Not yet, open PayPal again".

## Data (extend `src/data/giving.json`; sevas can move to the Sheet later)
```json
{
  "doors": [{"id":"robe","title":"Offer Baba a robe","line":"Kakad in the morning, Shej at night","priceHint":"From $65","image":"murti-arch","alt":"..."}],
  "annadanam": {"thursdayPrice":789,"perThursday":4,"paybeeUrl":"https://paybee.io/@ssd_paybee@71","weekendPrice":269,"meals":["Breakfast","Lunch","Dinner"]},
  "robes": [{"id":"kakad","name":"Kakad robe","price":125,"when":"at the morning aarti"},{"id":"shej","name":"Shej robe","price":65,"when":"at the night aarti"}],
  "sevas": [{"id":"abhishekam","name":"Abhishekam for one Thursday","price":221,"line":"...","need":4,"offered":2,"image":"...","active":true}],
  "projects": [{"id":"palki","name":"Silver palki","goal":125000,"raised":0,"image":"..."}],
  "ways": {"zelle":{"email":"donations@shirdisaidarbar.org","phone":"408-482-0089"},"paypal":{"account":"saiseva@shirdisaidarbar.org","hostedButtonId":"TDSGKU5BHTFFS"},"check":{"payableTo":"SHIRDI SAI DARBAR","address":"255 San Geronimo Way, Sunnyvale, CA 94085"},"stock":{"broker":"Charles Schwab","accountName":"SHIRDI SAI DARBAR","accountNo":"5456-3049","dtc":"0164","email":"saiseva@shirdisaidarbar.org"},"employerMatch":{"ein":"27-3235464","email":"shirdisaisevak@yahoo.com"},"inPerson":"Cash or check in any donation box or hundi, or a card at the Square or Clover terminal in the lobby during temple hours.","festivals":"https://paybee.io/quickpay.html?handle=ssd_paybee#campaignList"},
  "ein": "27-3235464"
}
```
Sevas, seva prices and the new-temple and debt-free totals are placeholders: mark them with `TODO:` and render a small "Sample" tag in dev until the temple confirms. Known projects: Silver palki (goal $125,000, raised $0), Baba's new temple, Temple Debt-free campaign (`https://paybee.io/@ssd_paybee@124`).

## Paybee Worker (`/api/annadanam`)
- Cloudflare Worker. `POST https://paybee.io/api/campaign/get`, form field `p={"campaignIntId":71,"orgHadle":"ssd_paybee","allStatus":true}` ("orgHadle" is Paybee's spelling).
- Read `campaignTypeData.presetOptions[]`: `name` (e.g. "Thursday, December 24, 2026"), `amount`, `inventory` (4), `bookedCount`.
- Return upcoming dates only: `[{date, booked, of, remaining}]`. Cache 10 minutes (Cache API).
- Campaign id comes from an env var, not code (the 2026 campaign ends Dec 31, 2026).
- The feed is undocumented and has no CORS header, so the browser can't call it directly. On any failure the component shows its "feed down" state.

## Pure functions in `src/lib/donate.ts` (unit tests)
- `wallTier(amount)`: tier name, or null below $2,001.
- `offeringSummary(gift, names, max)`: sankalp, gotra, dedication, then the offering; truncated to `max` (127 for PayPal, 140 for Zelle).
- `paypalUrl(summary)`: hosted button URL with `item_name` and `currency_code`.
- `upcomingSlots(paybeeJson, today)`: parses Paybee options to `[{date, booked, of, remaining}]` (shared with the Worker).

## Upkeep (document in the README or ops notes)
- **Yearly Annadanam campaign switch.** The Worker reads one Paybee campaign. The current one, "Thursday Annadanam - 2026" (id 71), ends Dec 31, 2026.
  1. When the temple admin creates the next year's campaign on Paybee, get its link. It looks like `https://paybee.io/@ssd_paybee@<id>`; the number after the last `@` is the id.
  2. Update the Worker's campaign id setting (env var) and the `paybeeUrl` in `src/data/giving.json`.
  3. No code change and no redeploy of the site are needed for the Worker setting.
- **Make the switch hard to miss.** If the Worker finds no upcoming dates, it logs a warning, and the page shows the "See open dates on Paybee" fallback.
- **If Paybee changes its feed:** the page falls back on its own. Fix `upcomingSlots()` and its test, then redeploy the Worker.

## Out of scope
Cart, item-level needs list with prices, accounts or login, saved cards.

## Done when
- Every door reaches a payment, or the Paybee handoff, in 3 steps or fewer.
- Playwright tests at 1440x900 and 390x844:
  - each door's flow end to end
  - the Wall of Donors threshold ($2,000 hidden, $2,001 shown)
  - anonymous disables Wall of Donors
  - the PayPal link contains `item_name` and the copied amount
  - the SlotPicker feed-down state
  - no horizontal overflow at 320px
- Axe (or equivalent) shows no AA violations in day and night themes.
