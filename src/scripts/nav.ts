// The header's panels, the phone menu sheet and the quick finder. DOM only: ranking lives in src/lib/search.ts and
// the index in /search.json (built from src/data/nav.json).
import { opensNewTab } from '../lib/links';
import type { IndexEntry } from '../lib/nav';
import { search } from '../lib/search';

/** Panels open inside the sticky header and push the page down: never over Baba's murti. One open at a time. */
export function startPanels(header: HTMLElement) {
  const buttons = [...header.querySelectorAll<HTMLButtonElement>('[data-sd-panel-btn]')];
  const panelOf = (b: HTMLButtonElement) => document.getElementById(b.getAttribute('aria-controls')!)!;
  let open: HTMLButtonElement | null = null;
  const fit = () => header.style.setProperty('--panel-h', open ? `${panelOf(open).offsetHeight}px` : '0px');
  const ro = new ResizeObserver(fit);

  const close = (focusButton = false) => {
    if (!open) return;
    const b = open;
    b.setAttribute('aria-expanded', 'false');
    ro.unobserve(panelOf(b));
    panelOf(b).hidden = true;
    open = null;
    header.classList.remove('has-panel');
    fit();
    if (focusButton) b.focus();
  };
  const show = (b: HTMLButtonElement) => {
    close();
    open = b;
    b.setAttribute('aria-expanded', 'true');
    const p = panelOf(b);
    p.hidden = false;
    header.classList.add('has-panel');
    ro.observe(p);
    fit();
    if (b.hasAttribute('data-search')) p.querySelector<HTMLInputElement>('input')?.focus();
  };

  buttons.forEach((b) => b.addEventListener('click', () => (open === b ? close() : show(b))));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); close(true); }
    // "/" opens search from anywhere outside a field, as on most sites with a finder.
    const t = e.target as HTMLElement;
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !t.closest('input, textarea, select, [contenteditable]')) {
      const s = buttons.find((b) => b.hasAttribute('data-search'));
      if (s && s.offsetParent) { e.preventDefault(); show(s); }
    }
  });
  document.addEventListener('click', (e) => { if (open && !header.contains(e.target as Node)) close(); });
  // Leaving the header with Tab closes the panel; picking a link closes it too.
  header.addEventListener('focusout', (e) => { const to = e.relatedTarget as Node | null; if (open && to && !header.contains(to)) close(); });
  header.querySelectorAll('[data-sd-panel] a').forEach((a) => a.addEventListener('click', () => close()));
}

/** The phone menu: a full-screen modal sheet (native <dialog>: focus stays inside, Escape closes). */
export function startSheet(sheet: HTMLDialogElement) {
  const root = document.documentElement;
  let opener: HTMLButtonElement | null = null;
  // Menu opens the sheet; the phone's Search button opens it with the cursor in the search field.
  document.querySelectorAll<HTMLButtonElement>('[data-sd-sheet-open]').forEach((b) => b.addEventListener('click', () => {
    opener = b;
    sheet.showModal();
    root.classList.add('has-sheet');
    b.setAttribute('aria-expanded', 'true');
    if (b.hasAttribute('data-focus-search')) sheet.querySelector<HTMLInputElement>('[data-sd-search] input')?.focus();
  }));
  sheet.addEventListener('close', () => {
    root.classList.remove('has-sheet');
    opener?.setAttribute('aria-expanded', 'false');
    opener?.focus();
  });
  // A link to a place on this page would scroll behind the sheet: close it first.
  sheet.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (a && a.target !== '_blank') sheet.close();
  });
  // Wider than the sheet's breakpoint, the bar shows the groups again.
  matchMedia('(min-width: 1100px)').addEventListener('change', (m) => { if (m.matches && sheet.open) sheet.close(); });
}

let loading: Promise<{ index: IndexEntry[]; synonyms: Record<string, string[]> }> | null = null;
const load = () => (loading ??= fetch('/search.json').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }));

/** One finder: results as links, a polite count for screen readers, arrow keys between results. */
export function startSearch(root: HTMLElement) {
  const input = root.querySelector<HTMLInputElement>('input')!;
  const results = root.querySelector<HTMLUListElement>('[data-f="results"]')!;
  const none = root.querySelector<HTMLElement>('[data-f="none"]')!;
  const popular = root.querySelector<HTMLElement>('[data-f="popular"]')!;
  const status = root.querySelector<HTMLElement>('[data-f="status"]')!;
  const groups = root.closest('[data-sd-sheet]')?.querySelector<HTMLElement>('[data-f="groups"]');
  let timer = 0;

  const render = async () => {
    const q = input.value.trim();
    groups?.toggleAttribute('hidden', !!q);
    popular.hidden = !!q;
    if (!q) { results.hidden = true; none.hidden = true; status.textContent = ''; return; }
    let found: IndexEntry[];
    try {
      const { index, synonyms } = await load();
      found = search(index, q, synonyms);
    } catch {
      loading = null;
      results.hidden = true;
      none.hidden = false;
      none.textContent = 'Search could not load just now. Please try again, or use the menu.';
      status.textContent = none.textContent;
      return;
    }
    if (q !== input.value.trim()) return;
    results.replaceChildren(...found.map((e) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'sd-result';
      a.href = e.href;
      if (opensNewTab(e.href)) { a.target = '_blank'; a.rel = 'noopener'; }
      const t = document.createElement('span'); t.className = 'sd-result__title'; t.textContent = e.title;
      const d = document.createElement('span'); d.className = 'sd-result__desc'; d.textContent = `${e.group} · ${e.desc}`;
      a.append(t, d);
      if (a.target) { const sr = document.createElement('span'); sr.className = 'sd-sr'; sr.textContent = ' (opens in a new tab)'; a.append(sr); }
      li.append(a);
      return li;
    }));
    results.hidden = !found.length;
    none.hidden = !!found.length;
    if (!found.length) none.textContent = root.dataset.none!.replace('{q}', q);
    status.textContent = found.length ? `${found.length} ${found.length === 1 ? 'result' : 'results'}` : none.textContent;
  };

  input.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(render, 90); });
  input.addEventListener('focus', () => { load().catch(() => { loading = null; }); }, { once: true });
  input.addEventListener('keydown', (e) => {
    const first = results.querySelector<HTMLAnchorElement>('a');
    if (e.key === 'Enter' && first && !results.hidden) { e.preventDefault(); first.click(); }
    if (e.key === 'ArrowDown' && first && !results.hidden) { e.preventDefault(); first.focus(); }
  });
  results.addEventListener('keydown', (e) => {
    const links = [...results.querySelectorAll<HTMLAnchorElement>('a')];
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === 'ArrowDown' && i < links.length - 1) { e.preventDefault(); links[i + 1]!.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? links[i - 1]! : input).focus(); }
  });
}
