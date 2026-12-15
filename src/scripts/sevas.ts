// Sevas and pujas: the filter chips. One choice at a time (All, At the temple, At home, Weekly, Sponsor); the count is
// announced politely, and a choice is kept in the address (?for=home) so it can be shared.
export function startSevas(root: HTMLElement) {
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-f="filters"] [data-filter]')];
  const cards = [...root.querySelectorAll<HTMLElement>('[data-tags]')];
  const count = root.querySelector<HTMLElement>('[data-f="count"]')!;
  const empty = root.querySelector<HTMLElement>('[data-f="empty"]')!;
  const names = new Map(chips.map((c) => [c.dataset.filter!, c.textContent!.trim().toLowerCase()]));

  const apply = (tag: string, push = true) => {
    if (!names.has(tag)) tag = '';
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === tag)));
    let shown = 0;
    cards.forEach((c) => { const on = !tag || c.dataset.tags!.split(' ').includes(tag); c.hidden = !on; if (on) shown++; });
    empty.hidden = shown > 0;
    const what = shown === 1 ? 'seva or puja' : 'sevas and pujas';
    count.textContent = tag ? `${shown} ${what}, ${names.get(tag)}` : `${shown} ${what}`;
    if (push) {
      const url = new URL(location.href);
      if (tag) url.searchParams.set('for', tag); else url.searchParams.delete('for');
      history.replaceState(null, '', url);
    }
  };

  root.querySelector<HTMLElement>('[data-f="filters"]')!.hidden = false;
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]');
    if (b) apply(b.dataset.filter!);
  });
  apply(new URLSearchParams(location.search).get('for') ?? '', false);

  // A card named in the address (/sevas#robe) is shown whatever the filter, and takes focus.
  const reveal = () => {
    const card = location.hash ? root.querySelector<HTMLElement>(`[data-tags]#${CSS.escape(decodeURIComponent(location.hash.slice(1)))}`) : null;
    if (card?.hidden) apply('');
    card?.focus({ preventScroll: true });
  };
  window.addEventListener('hashchange', reveal);
  reveal();
}
