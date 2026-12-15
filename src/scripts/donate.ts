// Giving in the browser: the GiftFlow sheet, Copy buttons, the Ways to give tabs and the Thursday seats.
// DOM only: every rule (amounts, dates, the summary PayPal and Zelle show, thank-you lines) is in src/lib/donate.ts.
import giving from '../data/giving.json';
import {
  defaultNeeds, describeGift, fitAmount, formatUsd, offeringSummary, parseAmount, paypalUrl, slotText, staleNote, upcomingSlots, wallTier, weekendDays,
  type Choice, type DoorId, type Gift, type GiftNames, type Needs, type Slot,
} from '../lib/donate';
import { addDays, formatDateLong, templeNow } from '../lib/time';

const KEY = 'sd-gift';
const $ = <T extends Element = HTMLElement>(root: ParentNode, f: string) => root.querySelector<T>(`[data-f="${f}"]`)!;

// ---------------------------------------------------------------- Copy

/** Copy the field's value; say "Copied" politely. If the clipboard is refused, select the value to copy by hand. */
export function startCopy(el: HTMLElement) {
  const button = el.querySelector<HTMLButtonElement>('.sd-copy__btn')!;
  const value = el.querySelector<HTMLElement>('.sd-copy__value')!;
  const label = $(el, 'copy-label');
  const status = $(el, 'copy-status');
  let timer = 0;
  button.addEventListener('click', async () => {
    window.clearTimeout(timer);
    if (await copyText(value.textContent ?? '')) {
      el.classList.add('is-copied');
      label.textContent = 'Copied';
      status.textContent = 'Copied';
    } else {
      const range = document.createRange();
      range.selectNodeContents(value);
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(range);
      status.textContent = 'Selected. Copy it with your device.';
    }
    timer = window.setTimeout(() => { el.classList.remove('is-copied'); label.textContent = 'Copy'; status.textContent = ''; }, 2500);
  });
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- Tabs (Other ways to give)

/** WAI-ARIA tabs: one panel at a time; arrows, Home and End move between tabs. */
export function startTabs(el: HTMLElement) {
  const list = el.querySelector<HTMLElement>('[role="tablist"]')!;
  const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const select = (tab: HTMLButtonElement, focus = false) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')!)!.hidden = !on;
    }
    if (focus) tab.focus();
  };
  list.hidden = false;
  el.classList.add('is-tabbed');
  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') ?? tabs[0]!);
  list.addEventListener('click', (e) => {
    const tab = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]');
    if (tab) select(tab);
  });
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined || i < 0) return;
    e.preventDefault();
    select(tabs[(to + tabs.length) % tabs.length]!, true);
  });
  // /donate#way-match, from the card under the doors or a shared link, opens that tab and brings the tabs into view.
  const fromHash = () => {
    const tab = tabs.find((t) => `#${t.getAttribute('aria-controls')}` === location.hash);
    if (!tab) return;
    select(tab);
    el.scrollIntoView();
    tab.focus({ preventScroll: true });
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);
  // Following the link again after changing tabs leaves the hash as it was, so no hashchange fires.
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#way-"]');
    if (link && link.href === location.href) { e.preventDefault(); fromHash(); }
  });
}

// ---------------------------------------------------------------- Thursday seats

type SlotState = 'loading' | 'live' | 'down';

/** Read the next four Thursdays from /api/annadanam and draw them; any failure shows the link to Paybee. */
async function loadSlots(el: HTMLElement, onState: (s: SlotState) => void) {
  const list = $(el, 'slots-list'), status = $(el, 'slots-status'), asof = $(el, 'slots-asof'), down = $(el, 'slots-down');
  const row = $<HTMLTemplateElement>(el, 'slot-row');
  const group = el.dataset.group!;
  onState('loading');
  let slots: Slot[] = [], asOf = '';
  try {
    const res = await fetch('/api/annadanam', { headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(String(res.status));
    const body = (await res.json()) as { slots?: Slot[]; asOf?: string };
    slots = Array.isArray(body.slots) ? body.slots.filter((s) => s.date >= templeNow().ymd).slice(0, 4) : [];
    asOf = body.asOf ?? '';
  } catch {
    slots = [];
  }
  el.setAttribute('aria-busy', 'false');
  if (!slots.length) {
    status.textContent = 'The open Thursdays are listed on Paybee.';
    down.hidden = false;
    onState('down');
    return;
  }
  status.textContent = '';
  list.replaceChildren(...slots.map((s) => {
    const node = row.content.firstElementChild!.cloneNode(true) as HTMLLabelElement;
    const input = node.querySelector('input')!;
    input.name = group;
    input.value = s.date;
    input.disabled = s.remaining <= 0;
    node.classList.toggle('is-full', s.remaining <= 0);
    $(node, 'slot-date').textContent = formatDateLong(s.date);
    $(node, 'slot-text').textContent = slotText(s);
    node.querySelector('.sd-slot__dots')!.replaceChildren(...Array.from({ length: s.of }, (_, i) => {
      const dot = document.createElement('span');
      if (i < s.booked) dot.className = 'is-taken';
      return dot;
    }));
    return node;
  }));
  const note = staleNote(asOf, new Date());
  asof.hidden = !note;
  asof.textContent = note ? `Seats ${note}` : '';
  onState('live');
}

// ---------------------------------------------------------------- The GiftFlow sheet

type Screen = 'general' | 'annadanam' | 'robe' | 'seva' | 'project' | 'names' | 'give' | 'paybee' | 'thanks';
interface Saved { door: DoorId; screen: Screen; values: Record<string, string>; ded: boolean; needs: { open: boolean; typed: string; touched: boolean } }

const doorScreen = (door: DoorId): Screen => (door.startsWith('project:') ? 'project' : (door as Screen));
const isDoor = (v: string): v is DoorId =>
  ['general', 'annadanam', 'robe', 'seva'].includes(v) || giving.projects.some((p) => !p.paybeeUrl && v === `project:${p.id}`);

export function startGiftFlow(dialog: HTMLDialogElement) {
  const form = $<HTMLFormElement>(dialog, 'form');
  const screens = [...dialog.querySelectorAll<HTMLElement>('[data-screen]')];
  const title = $(dialog, 'title'), step = $(dialog, 'step');
  const img = $<HTMLImageElement>(dialog, 'door-img');
  const error = $(dialog, 'error'), errorText = $(dialog, 'error-text');
  const btn = {
    back: $<HTMLButtonElement>(dialog, 'back'), next: $<HTMLButtonElement>(dialog, 'next'), skip: $<HTMLButtonElement>(dialog, 'skip'),
    paybee: $<HTMLAnchorElement>(dialog, 'paybee'), paybeeAgain: $<HTMLAnchorElement>(dialog, 'paybee-again'), done: $<HTMLButtonElement>(dialog, 'done'),
  };
  const actions = $(dialog, 'actions');
  const needsBox = $<HTMLDetailsElement>(dialog, 'needs');
  const needRows = [...needsBox.querySelectorAll<HTMLElement>('[data-need]')];
  const pay = dialog.querySelector<HTMLElement>('[data-sd-pay]')!;
  const slots = dialog.querySelector<HTMLElement>('[data-sd-slots]')!;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | RadioNodeList | null;
  const val = (name: string) => (field(name) as { value?: string } | null)?.value ?? '';

  let door: DoorId = 'general';
  let screen: Screen = 'general';
  let gift: Gift | null = null;
  let slotState: SlotState | null = null;
  let paidBy: 'paypal' | 'zelle' = 'paypal';
  let opener: HTMLElement | null = null;
  // The general gift's breakdown: what the devotee typed in the amount box (the box itself may show the larger sum of
  // their choices), and whether they changed a need, after which the starting amounts are left alone.
  let typed = '';
  let touched = false;

  const today = () => templeNow().ymd;

  // The weekend days and the robe's earliest date follow the devotee's day, not the build's.
  const fillDates = () => {
    const days = $(dialog, 'weekend-days');
    const chosen = val('weekend-day');
    days.replaceChildren(...weekendDays(today(), 4).map((d) => {
      const label = document.createElement('label');
      label.className = 'sd-daychip';
      const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'weekend-day', value: d, checked: d === chosen });
      const text = document.createElement('span');
      text.textContent = formatDateLong(d).replace(/^(\w+), /, (_, w: string) => `${w.slice(0, 3)}, `);
      label.append(input, text);
      return label;
    }));
    (field('robe-date') as HTMLInputElement).min = addDays(today(), 1);
  };

  // The breakdown of a general gift: read the rows, set them, and keep the amount box and the total line in step.
  const needs = (): Needs => Object.fromEntries(needRows.flatMap((row) => {
    const id = row.dataset.need!, share = val(`need-${id}`);
    return share ? [[id, share === 'other' ? parseAmount(val(`need-${id}-other`)) : Number(share)]] : [];
  }));
  const setNeeds = (to: Needs) => {
    for (const row of needRows) {
      const id = row.dataset.need!;
      // Each radio by hand: Chromium ignores RadioNodeList.value = '', which is "None" here.
      for (const r of row.querySelectorAll<HTMLInputElement>('input[type="radio"]')) r.checked = r.value === String(to[id] ?? '');
      (field(`need-${id}-other`) as HTMLInputElement).value = '';
    }
  };
  const total = () => {
    for (const row of needRows) $(row, 'need-other').hidden = val(`need-${row.dataset.need!}`) !== 'other';
    const chosen = needs();
    const sum = fitAmount(null, chosen);
    const box = parseAmount(val('amount-general'));
    const amount = fitAmount(box, chosen);
    $(dialog, 'total').hidden = screen !== 'general' || !amount || !(sum || needsBox.open);
    $(dialog, 'total-amount').textContent = amount ? `${box && sum && box < sum ? 'Your choices' : 'Your gift'}: ${formatUsd(amount)}` : '';
    const rest = amount && sum ? Math.round((amount - sum) * 100) / 100 : 0;
    $(dialog, 'total-rest').textContent = rest ? `${formatUsd(rest)} goes where the temple needs it most.` : '';
  };
  const fillAmount = () => {
    const amount = parseAmount(typed);
    const fit = fitAmount(amount, needs());
    (field('amount-general') as HTMLInputElement).value = fit === amount || (typed.trim() && !amount) ? typed : String(fit);
    total();
  };
  // Until a need is changed, opening the breakdown starts each at the lowest amount, and closing it takes them off.
  const startNeeds = () => { if (!touched) setNeeds(needsBox.open ? defaultNeeds(parseAmount(typed)) : {}); };

  const choice = (): Choice => {
    const c: Choice = { door };
    switch (doorScreen(door)) {
      case 'general': {
        const text = val('amount-general').trim();
        c.needs = needs();
        c.amount = text ? parseAmount(text) ?? NaN : undefined;
        c.monthly = val('general-when') === 'monthly';
        break;
      }
      case 'annadanam': {
        c.meal = (val('meal') || undefined) as Choice['meal'];
        c.date = (c.meal === 'thursday' ? val('thursday') : val('weekend-day')) || undefined;
        c.sitting = val('sitting') || undefined;
        break;
      }
      case 'robe': c.robe = val('robe') || undefined; c.date = val('robe-date') || undefined; break;
      case 'seva': c.seva = val('seva') || undefined; c.amount = parseAmount(val('amount-seva')) ?? undefined; break;
      default: {
        const share = val('share');
        c.amount = (share === 'other' ? parseAmount(val('amount-share')) : Number(share)) || undefined;
        if (!share) c.amount = undefined;
      }
    }
    return c;
  };

  const names = (): GiftNames => {
    const n: GiftNames = { sankalp: val('sankalp'), gotra: val('gotra') };
    if ($<HTMLDetailsElement>(dialog, 'dedication').open && val('ded-name').trim()) n.dedication = { kind: val('ded-kind') as 'honour' | 'memory', name: val('ded-name') };
    if ((field('anon') as HTMLInputElement).checked) n.anonymous = true;
    else if ((field('wall') as HTMLInputElement).checked && gift) n.wall = wallTier(gift.amount) ?? undefined;
    return n;
  };

  const showError = (text: string | null) => {
    error.hidden = !text;
    error.classList.remove('is-stale');
    errorText.textContent = text ?? '';
  };
  // A change answers the error: hide it but keep its space until the next step, so Continue stays under the finger.
  const answerError = () => { if (!error.hidden) error.classList.add('is-stale'); };

  const save = () => {
    const values: Record<string, string> = {};
    for (const el of form.elements) {
      const input = el as HTMLInputElement;
      if (!input.name || input.type === 'submit' || input.type === 'button') continue;
      if ((input.type === 'radio' || input.type === 'checkbox')) { if (input.checked) values[input.name] = input.type === 'checkbox' ? 'on' : input.value; }
      else values[input.name] = input.value;
    }
    const saved: Saved = { door, screen: screen === 'thanks' ? doorScreen(door) : screen, values, ded: $<HTMLDetailsElement>(dialog, 'dedication').open, needs: { open: needsBox.open, typed, touched } };
    try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode: choices last until reload */ }
  };

  const restore = (): Saved | null => {
    try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Saved | null; } catch { return null; }
  };

  const applyValues = (values: Record<string, string>) => {
    form.reset();
    for (const el of form.elements) {
      const input = el as HTMLInputElement;
      if (!input.name || !(input.name in values)) continue;
      if (input.type === 'radio') input.checked = input.value === values[input.name];
      else if (input.type === 'checkbox') input.checked = values[input.name] === 'on';
      else input.value = values[input.name]!;
    }
  };

  // What the door looks like at the top of the sheet: its photo in a small arch, and its title.
  const dress = () => {
    const d = giving.doors.find((x) => x.id === door);
    const project = giving.projects.find((p) => door === `project:${p.id}`);
    title.textContent = d?.title ?? `Give a share: ${project?.name ?? ''}`;
    const image = d?.image ?? (project?.image || 'door-general');
    img.src = `/img/${image}.webp`;
  };

  // Which sub-parts of step 1 show, and whether it ends on Continue or on Paybee.
  const reveal = () => {
    const meal = val('meal');
    dialog.querySelector<HTMLElement>('[data-sub="thursday"]')!.hidden = meal !== 'thursday';
    dialog.querySelector<HTMLElement>('[data-sub="weekend"]')!.hidden = meal !== 'weekend';
    dialog.querySelector<HTMLElement>('[data-sub="seva-own"]')!.hidden = val('seva') !== 'own';
    dialog.querySelector<HTMLElement>('[data-sub="share-other"]')!.hidden = val('share') !== 'other';
    if (meal === 'thursday' && slotState === null) void loadSlots(slots, (s) => { slotState = s; buttons(); });
    buttons();
  };

  const thursdayEnds = () => screen === 'annadanam' && val('meal') === 'thursday' && (slotState === 'down' || !!val('thursday'));

  const buttons = () => {
    const first = screen === doorScreen(door);
    btn.back.hidden = first || screen === 'thanks';
    btn.skip.hidden = screen !== 'names' || ['sankalp', 'gotra', 'ded-name'].some((n) => val(n).trim());
    btn.next.hidden = !(first || screen === 'names') || thursdayEnds();
    btn.paybee.hidden = !thursdayEnds();
    btn.paybeeAgain.hidden = screen !== 'paybee';
    btn.done.hidden = screen !== 'paybee';
    actions.hidden = screen === 'give' || screen === 'thanks';
    total();
  };

  const show = (to: Screen, focus = true) => {
    screen = to;
    for (const s of screens) s.hidden = s.dataset.screen !== to;
    const n = to === 'names' ? 2 : to === 'give' ? 3 : 1;
    step.textContent = to === 'thanks' || to === 'paybee' ? '' : `Step ${n} of 3`;
    step.hidden = !step.textContent;
    showError(null);
    if (to === 'names') wall();
    if (to === 'give') give();
    buttons();
    save();
    if (focus) (to === 'thanks' ? $(dialog, 'thanks-h') : title).focus();
    dialog.querySelector('.sd-giftflow__body')!.scrollTop = 0;
  };

  // Step 2: the Wall of Donors from $2,001, naming the tier; giving anonymously takes the name off it.
  const wall = () => {
    const tier = gift ? wallTier(gift.amount) : null;
    const box = $(dialog, 'wall');
    const check = field('wall') as HTMLInputElement, anon = field('anon') as HTMLInputElement;
    box.hidden = !tier;
    $(dialog, 'wall-tier').textContent = tier ? `${tier}` : '';
    if (!tier) check.checked = false;
    check.disabled = anon.checked;
    if (anon.checked) check.checked = false;
  };

  // Step 3: the summary, and the PayPal and Zelle details for this gift.
  const give = () => {
    if (!gift) return;
    const n = names();
    const amount = formatUsd(gift.amount);
    $<HTMLImageElement>(dialog, 'sum-img').src = img.src;
    $(dialog, 'sum-what').textContent = gift.what;
    $(dialog, 'sum-parts-row').hidden = !gift.parts;
    $(dialog, 'sum-parts').replaceChildren(...(gift.parts ?? []).map((p) => {
      const li = document.createElement('li');
      const share = Object.assign(document.createElement('strong'), { textContent: formatUsd(p.amount) });
      li.append(Object.assign(document.createElement('span'), { textContent: p.name }), ' ', share);
      return li;
    }));
    $(dialog, 'sum-date-row').hidden = !gift.date;
    $(dialog, 'sum-date').textContent = gift.date ? formatDateLong(gift.date) : '';
    $(dialog, 'sum-name').textContent = n.sankalp?.trim() || 'No name given';
    $(dialog, 'sum-amount').textContent = gift.monthly ? `${amount} a month` : amount;
    const url = paypalUrl(offeringSummary(gift, n, 127));
    for (const a of [$<HTMLAnchorElement>(pay, 'paypal-link'), $<HTMLAnchorElement>(pay, 'paypal-again')]) a.href = url;
    $(pay, 'paypal-label').textContent = `Copy ${amount} and open PayPal`;
    $(pay, 'paypal-paste').textContent = `Paste ${amount} in PayPal's amount box.`;
    $(pay, 'paypal-monthly').hidden = !gift.monthly;
    $(pay, 'zelle-amount').textContent = String(gift.amount);
    $(pay, 'zelle-memo').textContent = offeringSummary(gift, n, 140);
    payWaiting(false);
    payMethod();
  };

  const payMethod = () => {
    paidBy = val('pay') === 'zelle' ? 'zelle' : 'paypal';
    for (const p of pay.querySelectorAll<HTMLElement>('[data-pay]')) p.hidden = p.dataset.pay !== paidBy;
  };

  const payWaiting = (on: boolean) => {
    $(pay, 'paypal-go').hidden = on;
    $(pay, 'paypal-wait').hidden = !on;
    pay.classList.toggle('is-waiting', on);
  };

  const thank = () => {
    if (!gift) return;
    $(dialog, 'thanks-line').textContent = gift.thanks;
    $(dialog, 'thanks-receipt').textContent = paidBy === 'paypal'
      ? 'PayPal emails your receipt.'
      : `The office emails your receipt once it verifies your gift. If it does not arrive, email ${giving.receiptEmail}.`;
    show('thanks');
    try { sessionStorage.removeItem(KEY); } catch { /* nothing kept */ }
    gift = null;
  };

  const next = () => {
    if (screen === doorScreen(door)) {
      const r = describeGift(choice(), today());
      if (!r.ok) { showError(r.error); return; }
      gift = r.gift;
      show('names');
    } else if (screen === 'names') {
      show('give');
    }
  };

  const back = () => {
    if (screen === 'give') show('names');
    else if (screen === 'names' || screen === 'paybee') show(doorScreen(door));
  };

  const open = (to: DoorId, from: HTMLElement | null) => {
    opener = from;
    const saved = restore();
    door = to;
    const kept = saved?.door === to ? saved.needs : undefined;
    typed = kept?.typed ?? '';
    touched = kept?.touched ?? false;
    needsBox.open = kept?.open ?? false;
    if (saved && saved.door === to) {
      applyValues(saved.values);
      $<HTMLDetailsElement>(dialog, 'dedication').open = saved.ded;
    } else {
      form.reset();
      $<HTMLDetailsElement>(dialog, 'dedication').open = false;
    }
    fillDates();
    dress();
    const r = describeGift(choice(), today());
    gift = r.ok ? r.gift : null;
    const resume = saved && saved.door === to && gift && ['names', 'give'].includes(saved.screen) ? saved.screen : doorScreen(to);
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('has-sheet');
    reveal();
    show(resume);
  };

  form.addEventListener('submit', (e) => { e.preventDefault(); next(); });
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'pay') payMethod();
    if (t.name === 'anon' || t.name === 'wall') wall();
    if (['meal', 'seva', 'share', 'thursday'].includes(t.name)) reveal();
    if (t.name === 'amount-general' && !typed.trim()) fillAmount();
    answerError();
    save();
  });
  form.addEventListener('input', (e) => {
    const name = (e.target as HTMLInputElement).name;
    if (name === 'amount-general') { typed = val(name); startNeeds(); total(); }
    if (name.startsWith('need-')) { touched = true; fillAmount(); }
    save(); if (screen === 'names') buttons(); });
  // The toggle event comes after the click that caused it, and after a restore, when the rows are already as saved.
  needsBox.addEventListener('toggle', () => { startNeeds(); if (touched) total(); else fillAmount(); save(); });
  $(dialog, 'needs-clear').addEventListener('click', () => {
    touched = true;
    setNeeds({});
    fillAmount();
    answerError();
    save();
  });
  btn.back.addEventListener('click', back);
  btn.skip.addEventListener('click', () => {
    for (const n of ['sankalp', 'gotra', 'ded-name']) (field(n) as HTMLInputElement).value = '';
    (field('wall') as HTMLInputElement).checked = false;
    show('give');
  });
  btn.paybee.addEventListener('click', () => {
    const date = val('thursday');
    $(dialog, 'paybee-line').textContent = date
      ? `Finish on Paybee. Choose ${formatDateLong(date)} there.`
      : 'Finish on Paybee. Choose an open Thursday there.';
    show('paybee');
  });
  btn.done.addEventListener('click', () => dialog.close());
  $<HTMLAnchorElement>(pay, 'paypal-link').addEventListener('click', () => {
    if (gift) void copyText(String(gift.amount));
    payWaiting(true);
    pay.querySelector<HTMLElement>('.sd-pay__ask')!.focus();
  });
  $(pay, 'paypal-done').addEventListener('click', thank);
  $(pay, 'zelle-done').addEventListener('click', thank);
  // Offer another: back to the four doors (on /donate), or to /donate from any other page.
  $(dialog, 'again').addEventListener('click', () => {
    opener = null;
    dialog.close();
    const first = document.querySelector<HTMLElement>('.sd-doors [data-gift]');
    if (!first) { location.assign('/donate'); return; }
    first.closest('.sd-doors')!.scrollIntoView({ block: 'start' });
    first.focus();
  });
  $(dialog, 'close').addEventListener('click', () => dialog.close());
  $(dialog, 'dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (screen !== 'thanks') save();
    document.documentElement.classList.remove('has-sheet');
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    opener?.focus();
  });
  // A tap on the backdrop (outside the panel) closes it, as Esc does; the choices are kept.
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  // Every data-gift link opens the sheet; the link's own address is the way without JavaScript.
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('[data-gift]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const to = link.dataset.gift!;
    if (!isDoor(to)) return;
    e.preventDefault();
    history.replaceState(null, '', `#${to.replace(':', '-')}`);
    open(to, link);
  });
  // /donate#robe (a shared link, or the way back from PayPal) opens that door.
  // The same address on this page (search, the Back button) changes only the hash, so listen for that too.
  const fromHash = () => {
    const to = location.hash.slice(1).replace(/^project-/, 'project:');
    if (isDoor(to) && !dialog.open) open(to, document.querySelector<HTMLElement>(`[data-gift="${to}"]`));
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);
}
