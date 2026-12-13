import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const example = JSON.parse(readFileSync(new URL('../src/lib/fixtures/overview-v1.json', import.meta.url), 'utf8'));

const NOW = new Date(2026, 11, 13, 21, 0);
const API = '**/api/overview';

async function open(page: Page, respond: (route: Parameters<Parameters<Page['route']>[1]>[0]) => Promise<void>) {
  await page.clock.install({ time: NOW });
  await page.route(API, respond);
  await page.goto('/');
  return page.getByRole('region', { name: 'Træning' });
}

test('the training tile shows this week, streak, last workout, key lift and record', async ({ page }) => {
  const tile = await open(page, (r) => r.fulfill({ json: example }));
  await expect(tile.getByTestId('week-count')).toHaveText('3 / 4');
  await expect(tile.getByRole('meter', { name: 'Ugens mål' })).toHaveAttribute('aria-valuenow', '3');
  await expect(tile).toContainText('6 uger i træk');
  await expect(tile).toContainText('Push · i går · 62 min');
  await expect(tile).toContainText('Bænkpres');
  await expect(tile).toContainText('102,5 kg +2,5 kg / 4 uger');
  await expect(tile).toContainText('Squat 140 kg × 3');
  await expect(tile).toContainText('opdateret lige nu');
  await expect(tile).not.toHaveClass(/stale/);
  await page.screenshot({ path: 'test-results/training-tile.png' });
});

test('says "Ikke forbundet" when there is no API and no saved data', async ({ page }) => {
  const tile = await open(page, (r) => r.fulfill({ status: 404, body: 'Not found' }));
  await expect(tile).toContainText('Ikke forbundet');
});

test('keeps the last numbers, dimmed, when Løft stops answering', async ({ page }) => {
  let up = true;
  const tile = await open(page, (r) => (up ? r.fulfill({ json: example }) : r.abort()));
  await expect(tile.getByTestId('week-count')).toHaveText('3 / 4');
  up = false;
  // Refreshes every 5 minutes keep failing; after ~35 minutes the data counts as old
  await page.clock.runFor(35 * 60_000);
  await expect(tile).toContainText(/opdateret for 3\d min\. siden · Ikke forbundet/);
  await expect(tile.getByTestId('week-count')).toHaveText('3 / 4');
  await expect(tile).toHaveClass(/stale/);
});

test('shows the saved numbers at once after a reload, even if Løft is down', async ({ page }) => {
  let up = true;
  const tile = await open(page, (r) => (up ? r.fulfill({ json: example }) : r.abort()));
  await expect(tile.getByTestId('week-count')).toHaveText('3 / 4');
  up = false;
  await page.reload();
  await expect(tile.getByTestId('week-count')).toHaveText('3 / 4');
  await expect(tile).toContainText('Ikke forbundet');
});
