// Ways to give: step 2 (button, note, memo) follows the choice in step 1, and the Copy buttons.
import { giving } from '../data/giving';
import { giftView } from '../lib/giving';

export function startGive(form: HTMLFormElement): void {
  const f = (name: string) => form.querySelectorAll<HTMLElement>(`[data-f="${name}"]`);
  const text = (name: string, value: string) => f(name).forEach((el) => { el.textContent = value; });
  const picked = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;

  const update = (announce: boolean) => {
    const option = picked('seva') ?? giving.options[0]!.id;
    const v = giftView(giving, option, picked(`${option}-choice`));
    text('name', v.name);
    text('desc', v.desc);
    text('amount', v.amount);
    text('pay-label', v.payLabel);
    text('note', v.note);
    text('memo', v.memo);
    f('paypal').forEach((a) => { (a as HTMLAnchorElement).href = v.paypal; });
    f('square').forEach((a) => {
      a.hidden = !v.square;
      if (v.square) (a as HTMLAnchorElement).href = v.square;
    });
    f('fund').forEach((el) => { el.hidden = !v.fund; });
    if (v.fund) {
      text('fund-text', v.fund.text);
      f('fund-fill').forEach((el) => el.style.setProperty('--pct', `${v.fund!.pct}%`));
      f('fund-track').forEach((el) => { el.setAttribute('aria-valuenow', String(v.fund!.pct)); el.setAttribute('aria-valuetext', v.fund!.text); });
    }
    if (announce) text('said', `${v.name} chosen. Suggested amount: ${v.amount}.`);
  };

  form.addEventListener('change', () => update(true));
  form.addEventListener('submit', (e) => e.preventDefault());
  update(false); // the browser may have restored an earlier choice

  // "Donate" in the construction appeal lands here with Build Baba's temple chosen.
  document.querySelectorAll<HTMLAnchorElement>('[data-seva-pick]').forEach((a) => a.addEventListener('click', () => {
    const input = form.querySelector<HTMLInputElement>(`input[name="seva"][value="${a.dataset.sevaPick}"]`);
    if (input) { input.checked = true; update(true); }
  }));

  form.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
    const value = button.parentElement!.querySelector<HTMLElement>('[data-copy-value]')!;
    let timer = 0;
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(value.textContent!);
        button.textContent = 'Copied';
        text('said', `${value.textContent} copied`);
        clearTimeout(timer);
        timer = window.setTimeout(() => { button.textContent = 'Copy'; text('said', ''); }, 2500);
      } catch {
        // No clipboard access: select the value so it can be copied by hand.
        getSelection()?.selectAllChildren(value);
        text('said', `${value.textContent} selected, ready to copy`);
      }
    });
  });
}
