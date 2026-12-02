import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// NDLサーチへのリクエストは、サーバー側の MSW がフィクスチャ（mocks/fixtures）で返す。
// テストの結果が実行日に左右されないように、発売日が過去の巻（『葬送のフリーレン』15巻: 2025年12月）だけを使う

async function addFrieren(page: Page, ownedUpTo: number) {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await page.getByRole('button', { name: '本棚に追加' }).click();
  const dialog = page.getByRole('dialog', { name: '本棚に追加' });
  await dialog.getByLabel('何巻まで持っていますか').fill(String(ownedUpTo));
  await dialog.getByRole('button', { name: '追加する' }).click();
  await expect(page.getByText('本棚にあります')).toBeVisible();
}

test('本棚が空なら、検索画面へ案内する', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: '発売予定' })).toBeVisible();
  await page.getByRole('link', { name: '漫画を検索して本棚に追加する' }).click();
  await expect(page).toHaveURL('/search');
});

test('発売済みで持っていない巻が「発売済み・未購入」に並び、シリーズ詳細を開ける', async ({ page }) => {
  await addFrieren(page, 14);
  await page.getByRole('navigation', { name: 'メイン' }).getByRole('link', { name: 'ホーム' }).click();

  const released = page.getByRole('region', { name: '発売済み・未購入（1件）' });
  await expect(released).toContainText('葬送のフリーレン');
  await expect(released).toContainText('15巻');
  await expect(released).toContainText('2025年12月');
  await expect(released).toContainText('発売済み');

  await released.getByRole('link', { name: '葬送のフリーレン' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '葬送のフリーレン' })).toBeVisible();
});

test('最上部に、今すぐ買える巻の数を出す', async ({ page }) => {
  await addFrieren(page, 14);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: '発売予定' })).toBeVisible();
  await expect(page.getByText('今すぐ買える巻が1冊あります。')).toBeVisible();
});

test('本棚が空なら、アプリの特徴を出す', async ({ page }) => {
  await page.goto('/');
  for (const title of ['ブラウザに保存', '登録不要', '国立国会図書館のデータ']) {
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  }
});

test('最新巻まで持っていれば、そう伝える', async ({ page }) => {
  await addFrieren(page, 15);
  await page.goto('/');
  await expect(page.getByText(/分かっている最新巻まですべて持っています/)).toBeVisible();
});

test('ホームにアクセシビリティ違反がない', async ({ page }) => {
  await addFrieren(page, 14);
  await page.goto('/');
  await expect(page.getByRole('region', { name: '発売済み・未購入（1件）' })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
