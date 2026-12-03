import { readFile } from 'node:fs/promises';

import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// NDLサーチへのリクエストは、サーバー側の MSW がフィクスチャ（mocks/fixtures）で返す

async function addFrieren(page: Page, ownedUpTo: number) {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await page.getByRole('button', { name: '本棚に追加' }).click();
  const dialog = page.getByRole('dialog', { name: '本棚に追加' });
  await dialog.getByLabel('何巻まで持っていますか').fill(String(ownedUpTo));
  await dialog.getByRole('button', { name: '追加する' }).click();
  await expect(page.getByText('本棚にあります')).toBeVisible();
}

test('書き出したファイルを、別のブラウザで読み込むと本棚が戻る', async ({ page, browser }) => {
  await addFrieren(page, 14);
  await page.goto('/shelf');

  const backup = page.getByRole('region', { name: 'バックアップ' });
  const downloading = page.waitForEvent('download');
  await backup.getByRole('button', { name: 'ファイルに書き出す' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^zokkan-tracker-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const filePath = await download.path();
  const content = JSON.parse(await readFile(filePath, 'utf8'));
  expect(content.series).toHaveLength(1);

  // 本棚が空の、別のブラウザ（別のコンテキスト）で読み込む
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto('/shelf');
  await expect(otherPage.getByText('本棚はまだ空です。')).toBeVisible();
  otherPage.once('dialog', (dialog) => dialog.accept());
  await otherPage.getByLabel('バックアップのファイル').setInputFiles(filePath);

  await expect(otherPage.getByText('読み込みました（新しく追加: 1シリーズ、上書き: 0シリーズ）。')).toBeVisible();
  const item = otherPage.getByRole('listitem').filter({ hasText: '葬送のフリーレン' });
  await expect(item).toContainText('14巻まで持っています');
  await other.close();
});

test('本棚が空のホームから、バックアップの読み込みへ行ける', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: '書き出したバックアップから本棚を戻す' }).click();
  await expect(page).toHaveURL('/shelf#backup');
  await expect(page.getByRole('region', { name: 'バックアップ' })).toBeVisible();
});

test('バックアップの欄にアクセシビリティ違反がない', async ({ page }) => {
  await addFrieren(page, 3);
  await page.goto('/shelf');
  await expect(page.getByRole('button', { name: 'ファイルに書き出す' })).toBeEnabled();
  const results = await new AxeBuilder({ page }).include('#backup').analyze();
  expect(results.violations).toEqual([]);
});
