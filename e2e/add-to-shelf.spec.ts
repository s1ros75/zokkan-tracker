import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// テストごとにブラウザのデータ（IndexedDB）は空の状態から始まる（Playwright はテストごとに新しいブラウザ環境を作る）

test('検索結果から本棚に追加でき、再読み込みしても残る', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  const card = page.getByRole('listitem').filter({ hasText: '葬送のフリーレン' });

  await card.getByRole('button', { name: '本棚に追加' }).click();
  const dialog = page.getByRole('dialog', { name: '本棚に追加' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('何巻まで持っていますか').fill('14');
  await dialog.getByRole('button', { name: '追加する' }).click();

  await expect(dialog).toBeHidden();
  await expect(card.getByText('本棚にあります')).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole('listitem').filter({ hasText: '葬送のフリーレン' }).getByText('本棚にあります'),
  ).toBeVisible();
});

test('最新巻を超える巻数は追加できない', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await page.getByRole('button', { name: '本棚に追加' }).click();
  const dialog = page.getByRole('dialog', { name: '本棚に追加' });
  await dialog.getByLabel('何巻まで持っていますか').fill('99');
  await dialog.getByRole('button', { name: '追加する' }).click();

  await expect(dialog.getByRole('alert')).toHaveText('最新巻（15巻）以下で入力してください');
  await expect(dialog).toBeVisible();
  // 入力した値が初期値（最新巻）で上書きされていない
  await expect(dialog.getByLabel('何巻まで持っていますか')).toHaveValue('99');
});

test('画面幅が狭くても（スマートフォン）、入力した値が上書きされない', async ({ page }) => {
  // 以前、ダイアログを開いた直後の入力が初期値で上書きされる不具合があった（スマートフォンの幅で再現した）
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await page.getByRole('button', { name: '本棚に追加' }).click();
  const dialog = page.getByRole('dialog', { name: '本棚に追加' });
  await dialog.getByLabel('何巻まで持っていますか').fill('99');
  await dialog.getByRole('button', { name: '追加する' }).click();

  await expect(dialog.getByRole('alert')).toHaveText('最新巻（15巻）以下で入力してください');
  await expect(page.getByText('本棚にあります')).toBeHidden();
});

test('Esc キーでダイアログを閉じられる', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await page.getByRole('button', { name: '本棚に追加' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: '本棚に追加' })).toBeVisible();
});

test('ダイアログを開いた状態にアクセシビリティ違反がない', async ({ page }) => {
  await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
  await page.getByRole('button', { name: '本棚に追加' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
