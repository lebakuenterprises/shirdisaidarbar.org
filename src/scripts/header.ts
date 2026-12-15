// The Day/Night switch. The header's panels, phone sheet and search live in nav.ts.

export function startTheme(button: HTMLButtonElement) {
  const root = document.documentElement;
  const meta = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  const apply = (t: 'day' | 'night') => {
    root.dataset.theme = t;
    // The header and the phone menu each have a switch: keep both labels true.
    document.querySelectorAll('[data-sd-theme]').forEach((b) => b.setAttribute('aria-label', t === 'day' ? 'Switch to the night theme' : 'Switch to the day theme'));
    meta.forEach((m) => { m.content = t === 'day' ? '#FBF7EF' : '#140E0B'; m.removeAttribute('media'); });
  };
  apply(root.dataset.theme === 'night' ? 'night' : 'day');
  button.addEventListener('click', () => {
    const t = root.dataset.theme === 'night' ? 'day' : 'night';
    apply(t);
    try { localStorage.setItem('sd-theme', t); } catch { /* private mode: the switch still works for this visit */ }
  });
  // Follow the device while the visitor has not chosen.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let chosen: string | null = null;
    try { chosen = localStorage.getItem('sd-theme'); } catch { /* ignore */ }
    if (!chosen) apply(e.matches ? 'night' : 'day');
  });
}
