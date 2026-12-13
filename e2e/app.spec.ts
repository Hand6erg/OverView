import { expect, test } from '@playwright/test';

test('the screen shows the clock and the tiles', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 13, 9, 5) });
  await page.goto('/');
  const clock = page.getByRole('region', { name: 'Ur' });
  await expect(clock).toContainText('09:05');
  await expect(clock).toContainText('søndag 13. december');
  await expect(page.getByRole('region', { name: 'Træning' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Gaming' })).toBeVisible();
});

test('the clock moves on by itself', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 13, 9, 5) });
  await page.goto('/');
  await page.clock.runFor(60_000);
  await expect(page.getByRole('region', { name: 'Ur' })).toContainText('09:06');
});

test('the page fits the screen without scrolling', async ({ page }) => {
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);
  expect(overflow).toBe(false);
});
