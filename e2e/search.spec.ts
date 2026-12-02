import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// NDLサーチへのリクエストは、サーバー側の MSW がフィクスチャ（mocks/fixtures）で返す

test('タイトルで検索すると、シリーズごとの結果が出る', async ({ page }) => {
  await page.goto('/search');
  await page.getByLabel('漫画のタイトル').fill('葬送のフリーレン');
  await page.getByRole('button', { name: '検索' }).click();

  await expect(page).toHaveURL(/\/search\?q=%E8%91%AC/);
  await expect(page.getByRole('heading', { name: '検索結果（1件）' })).toBeVisible();
  const card = page.getByRole('listitem').filter({ hasText: '葬送のフリーレン' });
  await expect(card.getByRole('heading', { name: '葬送のフリーレン' })).toBeVisible();
  await expect(card).toContainText('山田鐘人・小学館');
  await expect(card).toContainText('最新 15巻（2025年12月）');
});

test('副題の書き方が違う近刊も、同じシリーズの最新巻として出る', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('薬屋のひとりごと')}`);
  const card = page.getByRole('listitem').filter({ hasText: '猫猫の後宮謎解き手帳' });
  await expect(card).toContainText('最新 23巻（2026年12月14日');
});

test('見つからなければ、そう伝える', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('存在しないタイトル')}`);
  await expect(page.getByText('「存在しないタイトル」に一致する漫画が見つかりませんでした。')).toBeVisible();
});

test('NDLサーチが落ちていたら、エラーとやり直しのボタンを出す', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('障害テスト')}`);
  // Next.js も画面遷移の読み上げ用に role="alert" の要素を置くので、文言で絞る
  await expect(page.getByRole('alert').filter({ hasText: '検索できませんでした' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'もう一度検索する' })).toBeVisible();
});

test('検索結果の画面にアクセシビリティ違反がない', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await expect(page.getByRole('heading', { name: '検索結果（1件）' })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
