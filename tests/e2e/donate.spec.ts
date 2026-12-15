// /donate and the GiftFlow sheet, at 1440x900 and 390x844 (playwright.config.ts projects). The "Done when" list of
// docs/donation-page-spec.md: every door reaches a payment or the Paybee hand-off in three steps or fewer, the Wall of
// Donors threshold, anonymous giving, the PayPal link and copied amount, the seats feed down, no overflow at 320px,
// and no WCAG AA findings from axe in Day and Night.
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const seats = { slots: [
  { date: '2099-12-17', booked: 0, of: 4, remaining: 4 },
  { date: '2099-12-24', booked: 1, of: 4, remaining: 3 },
  { date: '2099-12-31', booked: 4, of: 4, remaining: 0 },
], asOf: new Date().toISOString() };

async function setup(page: Page, feed: 'live' | 'down' = 'live') {
  await page.route('**/api/annadanam', (r) => (feed === 'live'
    ? r.fulfill({ json: seats })
    : r.fulfill({ status: 502, json: { slots: [], down: true } })));
  // PayPal and Paybee open in new tabs; answer them locally so tests never leave the machine.
  await page.context().route(/https:\/\/(www\.paypal\.com|paybee\.io)\//, (r) => r.fulfill({ body: 'away', contentType: 'text/plain' }));
  await page.goto('/donate');
  await page.evaluate(() => sessionStorage.clear());
}

const sheet = (page: Page) => page.locator('dialog[data-sd-giftflow]');
const door = (page: Page, name: RegExp) => page.locator('.sd-doors').getByRole('link', { name });
const next = (page: Page) => sheet(page).getByRole('button', { name: 'Continue', exact: true });

/** Steps seen on the way: each "Step n of 3" the sheet shows, so a test can say the flow took three or fewer. */
async function stepOf(page: Page) {
  return Number((await sheet(page).locator('[data-f="step"]').textContent())?.match(/Step (\d) of 3/)?.[1] ?? 0);
}

async function toPayment(page: Page) {
  await expect(sheet(page).getByText('Step 2 of 3')).toBeVisible();
  await sheet(page).getByRole('button', { name: 'Skip' }).click();
  await expect(sheet(page).getByText('Step 3 of 3')).toBeVisible();
  expect(await stepOf(page)).toBeLessThanOrEqual(3);
}

test.describe('each door reaches a payment in three steps or fewer', () => {
  test('Give any amount, then PayPal and the thank-you', async ({ page }) => {
    await setup(page);
    await door(page, /Give any amount/).click();
    await expect(sheet(page)).toBeVisible();
    await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('51');
    await next(page).click();
    await toPayment(page);
    const paypal = sheet(page).getByRole('link', { name: /Copy \$51 and open PayPal/ });
    const [tab] = await Promise.all([page.context().waitForEvent('page'), paypal.click()]);
    await tab.close();
    await expect(sheet(page).getByText('Did PayPal show its thank-you?')).toBeVisible();
    await sheet(page).getByRole('button', { name: 'Yes, I have given' }).click();
    await expect(sheet(page).getByRole('heading', { name: 'Thank you' })).toBeFocused();
    await expect(sheet(page).getByText("Your gift goes to Baba's daily worship and the temple's upkeep.")).toBeVisible();
  });

  test('Feed the devotees on a Thursday hands off to Paybee on step 1', async ({ page }) => {
    await setup(page);
    await door(page, /Feed the devotees/).click();
    await sheet(page).getByText('Thursday evening', { exact: true }).click();
    await expect(sheet(page).getByText('1 of 4 sponsored')).toBeVisible();
    await expect(sheet(page).getByText('All four sponsored. Thank you.')).toBeVisible();
    await expect(sheet(page).getByRole('radio', { name: /December 31/ })).toBeDisabled();
    await sheet(page).getByText('Thursday, December 24').click();
    const paybee = sheet(page).getByRole('link', { name: /Continue on Paybee/ });
    await expect(paybee).toHaveAttribute('href', 'https://paybee.io/@ssd_paybee@71');
    await expect(paybee).toHaveAttribute('target', '_blank');
    await expect(next(page)).toBeHidden();
    const [tab] = await Promise.all([page.context().waitForEvent('page'), paybee.click()]);
    await tab.close();
    await expect(sheet(page).getByText('Finish on Paybee. Choose Thursday, December 24 there.')).toBeVisible();
  });

  test('Feed the devotees on a weekend, then Zelle', async ({ page }) => {
    await setup(page);
    await door(page, /Feed the devotees/).click();
    await sheet(page).getByText('Weekend meal', { exact: true }).click();
    await sheet(page).locator('[data-f="weekend-days"] .sd-daychip').first().click();
    await sheet(page).getByText('Lunch', { exact: true }).click();
    await next(page).click();
    await toPayment(page);
    await expect(sheet(page).locator('[data-f="sum-what"]')).toHaveText('Weekend Annadanam, lunch');
    await sheet(page).getByText('Zelle', { exact: true }).click();
    await expect(sheet(page).locator('[data-f="zelle-amount"]')).toHaveText('269');
    await expect(sheet(page).locator('[data-f="zelle-memo"]')).toContainText('Weekend Annadanam, lunch on');
    await sheet(page).getByRole('button', { name: 'I have sent it by Zelle' }).click();
    await expect(sheet(page).getByText(/will be served to the devotees as prasad/)).toBeVisible();
    await expect(sheet(page).locator('[data-f="thanks-receipt"]')).toHaveText('The office emails your receipt once it verifies your gift. If it does not arrive, email info@shirdisaidarbar.org.');
  });

  test('Offer Baba a robe', async ({ page }) => {
    await setup(page);
    await door(page, /Offer Baba a robe/).click();
    await next(page).click();
    await expect(sheet(page).getByRole('alert')).toHaveText('Choose the Kakad or the Shej robe.');
    await sheet(page).getByText('Kakad robe', { exact: true }).click();
    const date = sheet(page).getByLabel('Date');
    const min = await date.getAttribute('min');
    await date.fill(min!);
    await next(page).click();
    await toPayment(page);
    await expect(sheet(page).getByRole('link', { name: /Copy \$125 and open PayPal/ })).toBeVisible();
  });

  test('Support daily seva', async ({ page }) => {
    await setup(page);
    await door(page, /Support daily seva/).click();
    await sheet(page).getByText('Abhishekam for one Thursday').click();
    await next(page).click();
    await toPayment(page);
    await expect(sheet(page).locator('[data-f="sum-amount"]')).toHaveText('$221');
  });

  test('Give a share in a temple project', async ({ page }) => {
    await setup(page);
    await page.getByRole('link', { name: /Give a share to the Silver palki/ }).click();
    await expect(sheet(page).getByRole('heading', { name: 'Give a share: Silver palki' })).toBeVisible();
    await sheet(page).getByText('$501', { exact: true }).click();
    await next(page).click();
    await toPayment(page);
    await expect(sheet(page).locator('[data-f="sum-what"]')).toHaveText('Share in the Silver palki');
  });
});

test.describe('a general gift split across the temple\'s needs', () => {
  const amount = (page: Page) => sheet(page).getByLabel('Amount in dollars').filter({ visible: true });
  const breakdown = (page: Page) => sheet(page).getByText('Choose what it goes to (optional)');
  const need = (page: Page, name: string) => sheet(page).getByRole('group', { name, exact: true });
  const pick = (page: Page, name: string, chip: string) => need(page, name).getByText(chip, { exact: true }).click();
  const total = (page: Page) => sheet(page).locator('[data-f="total"]');
  const open = async (page: Page) => { await setup(page); await door(page, /Give any amount/).click(); };

  test('opening it starts each need at $11, and closing it again changes nothing', async ({ page }) => {
    await open(page);
    await expect(total(page)).toBeHidden();
    await breakdown(page).click();
    await expect(amount(page)).toHaveValue('66');
    await expect(total(page)).toHaveText('Your gift: $66');
    await expect(need(page, 'Kitchen').getByRole('radio', { name: '$11' })).toBeChecked();
    await breakdown(page).click();
    await expect(amount(page)).toHaveValue('');
    await expect(total(page)).toBeHidden();
  });

  test('the starting amounts never raise what was typed', async ({ page }) => {
    await open(page);
    await amount(page).fill('101');
    await breakdown(page).click();
    await expect(total(page)).toContainText('Your gift: $101');
    await expect(total(page)).toContainText('$35 goes where the temple needs it most.');
    await amount(page).fill('21');
    await expect(need(page, 'Kitchen').getByRole('radio', { name: 'None' })).toBeChecked();
    await expect(total(page)).toHaveText('Your gift: $21');
    await next(page).click();
    await expect(sheet(page).getByText('Step 2 of 3')).toBeVisible();
  });

  test('a total built from needs reaches the summary, PayPal and Zelle', async ({ page }) => {
    await open(page);
    await breakdown(page).click();
    await sheet(page).getByRole('button', { name: 'Clear choices' }).click();
    await expect(amount(page)).toHaveValue('');
    await pick(page, 'Abhishekam', '$51');
    await pick(page, 'Kitchen', 'Other');
    await next(page).click();
    await expect(sheet(page).getByRole('alert')).toHaveText('Enter an amount for Kitchen, or choose None.');
    await sheet(page).getByLabel('Amount for Kitchen').fill('31');
    await expect(amount(page)).toHaveValue('82');
    await next(page).click();
    await sheet(page).getByLabel('Names for the sankalp').fill('Ravi Rao');
    await next(page).click();
    await expect(sheet(page).locator('[data-f="sum-parts"] li')).toHaveText(['Abhishekam $51', 'Kitchen $31']);
    await expect(sheet(page).locator('[data-f="sum-amount"]')).toHaveText('$82');
    const href = await sheet(page).getByRole('link', { name: /Copy \$82 and open PayPal/ }).getAttribute('href');
    expect(new URL(href!).searchParams.get('item_name')).toBe('Ravi Rao; Gift: abhishekam $51, kitchen $31');
    await sheet(page).getByText('Zelle', { exact: true }).click();
    await expect(sheet(page).locator('[data-f="zelle-amount"]')).toHaveText('82');
    await expect(sheet(page).locator('[data-f="zelle-memo"]')).toHaveText('Ravi Rao; Gift: abhishekam $51, kitchen $31');
  });

  test('choices grow a typed amount and fall back to it; typing too little says so', async ({ page }) => {
    await open(page);
    await amount(page).fill('70');
    await breakdown(page).click();
    await pick(page, 'Kitchen', '$51');
    await expect(amount(page)).toHaveValue('106');
    await pick(page, 'Kitchen', 'None');
    await expect(amount(page)).toHaveValue('70');
    await amount(page).fill('30');
    await next(page).click();
    await expect(sheet(page).getByRole('alert')).toHaveText('Your choices add up to $55. Enter $55 or more, or lower a choice.');
    await expect(amount(page)).toHaveValue('30');
  });

  test('Back, Esc and a reload keep the choices', async ({ page }) => {
    await open(page);
    await breakdown(page).click();
    await pick(page, 'Kitchen', '$51');
    const kept = async () => {
      await expect(amount(page)).toHaveValue('106');
      await expect(need(page, 'Kitchen').getByRole('radio', { name: '$51' })).toBeChecked();
      await expect(total(page)).toHaveText('Your gift: $106');
    };
    await next(page).click();
    await expect(total(page)).toBeHidden();
    await sheet(page).getByRole('button', { name: 'Back' }).click();
    await kept();
    await page.keyboard.press('Escape');
    await door(page, /Give any amount/).click();
    await kept();
    await page.reload(); // #general in the address opens the sheet again
    await kept();
    await pick(page, 'Kitchen', 'None');
    await expect(amount(page)).toHaveValue('55');
  });

  test('a split reaching $2,001 can join the Wall of Donors', async ({ page }) => {
    await open(page);
    await breakdown(page).click();
    await pick(page, 'Equipment and furniture', 'Other');
    await sheet(page).getByLabel('Amount for Equipment and furniture').fill('1946');
    await next(page).click();
    await expect(sheet(page).getByText('Add our names to the Wall of Donors (Bronze Arch)')).toBeVisible();
  });

  test('fits 320px, with 48px targets and no axe findings', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await open(page);
    await breakdown(page).click();
    await pick(page, 'Kitchen', 'Other');
    expect(await sheet(page).evaluate(smallTargets)).toEqual([]);
    expect(await sheet(page).locator('.sd-giftflow__body').evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
    for (const theme of ['day', 'night']) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      const scan = await new AxeBuilder({ page }).include('dialog[data-sd-giftflow]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(scan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    }
  });
});

test('the Wall of Donors shows from $2,001, naming the tier', async ({ page }) => {
  await setup(page);
  await door(page, /Give any amount/).click();
  const wall = sheet(page).getByLabel(/Add our names to the Wall of Donors/);
  await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('2000');
  await next(page).click();
  await expect(wall).toBeHidden();
  await sheet(page).getByRole('button', { name: 'Back' }).click();
  await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('2001');
  await next(page).click();
  await expect(wall).toBeVisible();
  await expect(sheet(page).getByText('Add our names to the Wall of Donors (Bronze Arch)')).toBeVisible();
});

test('giving anonymously turns the Wall of Donors off', async ({ page }) => {
  await setup(page);
  await door(page, /Give any amount/).click();
  await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('5001');
  await next(page).click();
  const wall = sheet(page).getByLabel(/Add our names to the Wall of Donors/);
  await wall.check();
  await sheet(page).getByLabel('Give anonymously').check();
  await expect(wall).toBeDisabled();
  await expect(wall).not.toBeChecked();
});

test('asking for the Wall of Donors reaches the office in the PayPal line', async ({ page }) => {
  await setup(page);
  await door(page, /Give any amount/).click();
  await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('2500');
  await next(page).click();
  await sheet(page).getByLabel('Names for the sankalp').fill('Ravi Rao');
  await sheet(page).getByLabel(/Add our names to the Wall of Donors/).check();
  await next(page).click();
  const href = await sheet(page).getByRole('link', { name: /open PayPal/ }).getAttribute('href');
  expect(new URL(href!).searchParams.get('item_name')).toBe("Ravi Rao; Gift for Baba's daily worship and upkeep; Wall of Donors: Bronze Arch");
});

test('after an error, one press of Continue moves on', async ({ page }) => {
  await setup(page);
  await door(page, /Give any amount/).click();
  await next(page).click();
  await expect(sheet(page).getByRole('alert')).toHaveText(/Enter an amount of \$1 or more/);
  await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('51');
  await next(page).click();
  await expect(sheet(page).getByText('Step 2 of 3')).toBeVisible();
});

test('the PayPal link carries the summary, and the amount is copied', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await setup(page);
  await door(page, /Give any amount/).click();
  await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('108');
  await next(page).click();
  await sheet(page).getByLabel('Names for the sankalp').fill('Ravi Rao');
  await next(page).click();
  const paypal = sheet(page).getByRole('link', { name: /Copy \$108 and open PayPal/ });
  const url = new URL((await paypal.getAttribute('href'))!);
  expect(url.searchParams.get('hosted_button_id')).toBe('TDSGKU5BHTFFS');
  expect(url.searchParams.get('item_name')).toBe("Ravi Rao; Gift for Baba's daily worship and upkeep");
  expect(url.searchParams.get('currency_code')).toBe('USD');
  const [tab] = await Promise.all([context.waitForEvent('page'), paypal.click()]);
  await tab.close();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('108');
});

test('when the seats feed is down, the picker links to Paybee and shows no dots', async ({ page }) => {
  await setup(page, 'down');
  await door(page, /Feed the devotees/).click();
  await sheet(page).getByText('Thursday evening', { exact: true }).click();
  await expect(sheet(page).getByRole('link', { name: /See open dates on Paybee/ })).toBeVisible();
  await expect(sheet(page).locator('.sd-slot__dots')).toHaveCount(0);
  await expect(sheet(page).getByRole('link', { name: /Continue on Paybee/ })).toBeVisible();
});

test('closing keeps the choices; a door link works without the sheet', async ({ page }) => {
  await setup(page);
  await door(page, /Offer Baba a robe/).click();
  await sheet(page).getByText('Shej robe', { exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toBeHidden();
  await expect(door(page, /Offer Baba a robe/)).toBeFocused();
  await door(page, /Offer Baba a robe/).click();
  await expect(sheet(page).getByRole('radio', { name: /Shej robe/ })).toBeChecked();
  await expect(door(page, /Give any amount/)).toHaveAttribute('href', '/donate#general');
});

test('the tax receipt answer covers each way to give and who to email', async ({ page }) => {
  await setup(page);
  await page.getByText('How do I get a tax receipt?').click();
  const answer = page.locator('.sd-faq__item').filter({ hasText: 'How do I get a tax receipt?' });
  await expect(answer.getByRole('listitem')).toHaveCount(5);
  await expect(answer.getByText('Online through PayPal or Paybee:')).toBeVisible();
  await expect(answer.getByRole('link', { name: 'info@shirdisaidarbar.org' })).toHaveAttribute('href', 'mailto:info@shirdisaidarbar.org');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('company match opens its tab, with the companies and the details to send, every time', async ({ page }) => {
  await setup(page);
  const card = page.getByRole('link', { name: /Double your donation by company match/ });
  const panel = page.getByRole('tabpanel', { name: 'Company match' });
  await card.click();
  await expect(panel).toBeInViewport();
  await expect(page.getByRole('tab', { name: 'Company match' })).toBeFocused();
  await panel.getByText('Companies that match gifts to the Darbar').click();
  await expect(panel.getByRole('paragraph').filter({ hasText: 'Through Benevity:' })).toContainText('Google');
  await panel.getByText('Company not listed? Ask it to add the Darbar').click();
  await expect(panel.getByText('Religious organization')).toBeVisible();
  expect(await page.locator('main').evaluate((m) => m.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('tab', { name: 'Check' }).click();
  await card.click();
  await expect(panel).toBeVisible();
});

test('a shared link to company match opens its tab', async ({ page }) => {
  await page.goto('/donate#way-match');
  await expect(page.getByRole('tabpanel', { name: 'Company match' })).toBeInViewport();
});

test('help the temple grow opens its own page', async ({ page }) => {
  await setup(page);
  await page.getByRole('link', { name: /Help your Shirdi Sai Baba temple grow/ }).click();
  await expect(page).toHaveURL(/\/grow$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Help our temple grow' })).toBeVisible();
});

test('the loan has one project card, with its meter and Paybee', async ({ page }) => {
  await setup(page);
  await expect(page.locator('.sd-campaign')).toHaveCount(2);
  const card = page.getByRole('article', { name: 'Temple debt-free' });
  await expect(card).toContainText('About $6.3 million remains on the temple loan');
  await expect(card.getByRole('link', { name: /Give on Paybee/ })).toHaveAttribute('href', 'https://paybee.io/@ssd_paybee@124');
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByRole('meter')).toBeVisible();
});

test('at most 21 controls between the header and the footer', async ({ page }) => {
  await setup(page);
  const count = await page.locator('main').evaluate((main) =>
    [...main.querySelectorAll('a[href], button, input, select, textarea, summary')].filter((el) => el.checkVisibility()).length);
  expect(count).toBeLessThanOrEqual(21);
});

test('nothing scrolls sideways at 320px, page or sheet', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await setup(page);
  const width = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await width()).toBeLessThanOrEqual(320);
  await door(page, /Feed the devotees/).click();
  await sheet(page).getByText('Weekend meal', { exact: true }).click();
  expect(await sheet(page).evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
});

for (const theme of ['day', 'night'] as const) {
  test(`no WCAG AA findings from axe, ${theme}`, async ({ page }) => {
    await setup(page);
    await page.evaluate((t) => localStorage.setItem('sd-theme', t), theme);
    await page.reload();
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
    const pageScan = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(pageScan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    await door(page, /Feed the devotees/).click();
    await sheet(page).getByText('Thursday evening', { exact: true }).click();
    await expect(sheet(page).getByText('1 of 4 sponsored')).toBeVisible();
    const sheetScan = await new AxeBuilder({ page }).include('dialog[data-sd-giftflow]').withTags(tags).analyze();
    expect(sheetScan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('each door goes to a plain way to give on the page', async ({ page }) => {
    await page.goto('/donate#robe');
    await expect(page.locator('#robe')).toContainText('Kakad robe, $125');
    await expect(page.locator('#robe').getByRole('link', { name: 'PayPal' })).toHaveAttribute('href', /hosted_button_id=TDSGKU5BHTFFS/);
  });
});

/** Visible controls smaller than 48px either way; a radio or checkbox counts with its label. */
const smallTargets = (root: Element) => [...root.querySelectorAll<HTMLElement>('a, button, input, summary')].flatMap((el) => {
  if (!el.checkVisibility()) return [];
  const label = el instanceof HTMLInputElement ? el.labels?.[0] : null;
  const boxes = [el, label].flatMap((x) => (x ? [x.getBoundingClientRect()] : [])).filter((r) => r.width && r.height);
  if (!boxes.length) return [];
  const w = Math.max(...boxes.map((r) => r.width)), h = Math.max(...boxes.map((r) => r.height));
  return w < 47.5 || h < 47.5 ? [`${el.textContent?.trim() || el.getAttribute('name')} ${Math.round(w)}x${Math.round(h)}`] : [];
});

test('every control on the page and in the sheet is at least 48px', async ({ page }) => {
  await setup(page, 'down');
  expect(await page.locator('main').evaluate(smallTargets)).toEqual([]);
  const small = () => sheet(page).evaluate(smallTargets);
  for (const name of [/Offer Baba a robe/, /Support daily seva/]) {
    await door(page, name).click();
    expect(await small()).toEqual([]);
    await page.keyboard.press('Escape');
  }
  await door(page, /Feed the devotees/).click();
  for (const meal of ['Thursday evening', 'Weekend meal']) {
    await sheet(page).getByText(meal, { exact: true }).click();
    expect(await small()).toEqual([]);
  }
  await page.keyboard.press('Escape');
  await door(page, /Give any amount/).click();
  await sheet(page).getByLabel('Amount in dollars').filter({ visible: true }).fill('2500');
  await next(page).click();
  expect(await small()).toEqual([]);
  await sheet(page).getByRole('button', { name: 'Skip' }).click();
  expect(await small()).toEqual([]);
  await sheet(page).getByText('Zelle', { exact: true }).first().click();
  expect(await small()).toEqual([]);
});
