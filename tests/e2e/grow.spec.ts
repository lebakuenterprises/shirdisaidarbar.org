// /grow: the two large appeals and the request for an introduction (docs/appeals.md).
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('each appeal gives on its own Paybee campaign and emails about itself', async ({ page }) => {
  await page.goto('/grow');
  for (const [name, figure, campaign, subject] of [
    ["Make Baba's temple debt-free", '$6.3 million', 124, 'Debt-Free%20Temple'],
    ['Make room for more devotees', '$20 million', 125, 'Temple%20Expansion%20Appeal'],
  ] as const) {
    const appeal = page.getByRole('region', { name });
    await expect(appeal).toContainText(figure);
    await expect(appeal.getByRole('link', { name: /Give on Paybee/ })).toHaveAttribute('href', `https://paybee.io/@ssd_paybee@${campaign}`);
    await expect(appeal.getByRole('link', { name: 'donations@shirdisaidarbar.org' })).toHaveAttribute('href', `mailto:donations@shirdisaidarbar.org?subject=${subject}`);
  }
});

test('an introduction goes to Ashok ji', async ({ page }) => {
  await page.goto('/grow');
  await expect(page.getByRole('link', { name: 'Email Ashok ji' })).toHaveAttribute('href', /^mailto:ashokkumar@shirdisaidarbar\.org\?subject=/);
});

test('nothing scrolls sideways at 320px, and buttons are at least 48px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/grow');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const heights = await page.locator('main .sd-btn').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  expect(heights.length).toBe(4);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(47.5);
});

for (const theme of ['day', 'night'] as const) {
  test(`no WCAG AA findings from axe, ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('sd-theme', t), theme);
    await page.goto('/grow');
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(scan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}
