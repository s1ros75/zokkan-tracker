import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// NDLサーチへのリクエストは、サーバー側の MSW がフィクスチャ（mocks/fixtures）で返す

async function addFromSearch(page: Page, title: string, ownedUpTo: number) {
  await page.goto(`/search?q=${encodeURIComponent(title)}`);
  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
  await card.getByRole('button', { name: '本棚に追加' }).click();
  const dialog = page.getByRole('dialog', { name: '本棚に追加' });
  await dialog.getByLabel('何巻まで持っていますか').fill(String(ownedUpTo));
  await dialog.getByRole('button', { name: '追加する' }).click();
  await expect(card.getByText('本棚にあります')).toBeVisible();
}

test('本棚が空なら、検索画面へ案内する', async ({ page }) => {
  await page.goto('/shelf');
  await expect(page.getByText('本棚はまだ空です。')).toBeVisible();
  await page.getByRole('link', { name: '漫画を検索して本棚に追加する' }).click();
  await expect(page).toHaveURL('/search');
});

test('検索から追加したシリーズが、ヘッダーの「本棚」から見られる', async ({ page }) => {
  await addFromSearch(page, '葬送のフリーレン', 14);

  await page.getByRole('navigation', { name: 'メイン' }).getByRole('link', { name: '本棚' }).click();
  await expect(page).toHaveURL('/shelf');
  await expect(page.getByRole('heading', { name: '登録しているシリーズ（1件）' })).toBeVisible();

  const item = page.getByRole('listitem').filter({ hasText: '葬送のフリーレン' });
  await expect(item).toContainText('14巻まで持っています');
  await expect(item).toContainText('15巻が発売済みです（2025年12月）');
  await expect(item).toContainText('未購入');
});

test('新しく追加した順に並ぶ', async ({ page }) => {
  await addFromSearch(page, '葬送のフリーレン', 15);
  await addFromSearch(page, '薬屋のひとりごと : 猫猫の後宮謎解き手帳', 22);

  await page.goto('/shelf');
  // ヘッダーのナビゲーションも listitem なので、本棚の一覧の中に絞る
  const items = page.getByRole('region', { name: /登録しているシリーズ/ }).getByRole('listitem');
  await expect(items.getByRole('heading', { level: 3 })).toHaveText([
    '薬屋のひとりごと : 猫猫の後宮謎解き手帳',
    '葬送のフリーレン',
  ]);
  await expect(items.first()).toContainText('23巻');
  await expect(items.last()).toContainText('分かっている最新巻まで持っています');
});

test('本棚の画面にアクセシビリティ違反がない', async ({ page }) => {
  await addFromSearch(page, '葬送のフリーレン', 14);
  await page.goto('/shelf');
  await expect(page.getByText('15巻が発売済みです')).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
