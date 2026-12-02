import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// NDLサーチへのリクエストは、サーバー側の MSW がフィクスチャ（mocks/fixtures）で返す

async function addFrierenAndOpenDetail(page: Page, ownedUpTo: number) {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await page.getByRole('button', { name: '本棚に追加' }).click();
  const dialog = page.getByRole('dialog', { name: '本棚に追加' });
  await dialog.getByLabel('何巻まで持っていますか').fill(String(ownedUpTo));
  await dialog.getByRole('button', { name: '追加する' }).click();
  await expect(page.getByText('本棚にあります')).toBeVisible();

  await page.goto('/shelf');
  await page.getByRole('link', { name: '葬送のフリーレン' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '葬送のフリーレン' })).toBeVisible();
}

test('本棚からシリーズ詳細を開き、巻ごとに付け外しでき、再読み込みしても残る', async ({ page }) => {
  await addFrierenAndOpenDetail(page, 14);
  // 画面を移ったあとも、前の画面（本棚）は隠れた状態でページに残るので、詳細画面の中に絞る
  const summary = page.getByRole('region', { name: '持っている巻と次の巻' });
  await expect(summary).toContainText('15巻が発売済みです（2025年12月）');

  // 15巻を買った
  await page.getByRole('checkbox', { name: /^15巻/ }).check();
  await expect(summary).toContainText('分かっている最新巻まで持っています');

  // 3巻は手放した
  await page.getByRole('checkbox', { name: /^3巻/ }).uncheck();
  await expect(summary).toContainText('15巻まで持っています（抜け: 3巻）');

  await page.reload();
  await expect(page.getByRole('checkbox', { name: /^15巻/ })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: /^3巻/ })).not.toBeChecked();
});

test('本棚から外すと、本棚の一覧からも消える', async ({ page }) => {
  await addFrierenAndOpenDetail(page, 14);

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: '本棚から外す' }).click();
  await expect(page.getByRole('button', { name: '本棚に追加' })).toBeVisible();

  await page.goto('/shelf');
  await expect(page.getByText('本棚はまだ空です。')).toBeVisible();
});

test('見つからないシリーズの ID なら、そう伝える', async ({ page }) => {
  await page.goto('/series/unknown-id');
  await expect(page.getByRole('heading', { name: 'シリーズが見つかりませんでした' })).toBeVisible();
});

test('シリーズ詳細の画面にアクセシビリティ違反がない', async ({ page }) => {
  await addFrierenAndOpenDetail(page, 14);
  await expect(page.getByRole('checkbox', { name: /^15巻/ })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
