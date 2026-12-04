import { expect, test } from '@playwright/test';

test('ホーム画面に追加するための manifest とアイコンがある', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();

  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ name: '続刊トラッカー', start_url: '/', display: 'standalone' });
  for (const icon of manifest.icons as { src: string }[]) {
    const response = await request.get(icon.src);
    expect(response.ok(), icon.src).toBe(true);
    expect(response.headers()['content-type']).toBe('image/png');
  }

  await expect(
    page.locator('meta[name="mobile-web-app-capable"], meta[name="apple-mobile-web-app-capable"]'),
  ).not.toHaveCount(0);
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', '続刊トラッカー');
});

test.describe('iPhone の Safari', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });

  test('ホームに「ホーム画面に追加」の案内が出て、閉じたら次から出ない', async ({ page }) => {
    await page.goto('/');
    const hint = page.getByRole('region', { name: 'ホーム画面に追加すると、本棚が消えにくくなります' });
    await expect(hint).toBeVisible();

    await hint.getByRole('button', { name: 'ホーム画面への追加の案内を閉じる' }).click();
    await expect(hint).toBeHidden();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: '発売予定' })).toBeVisible();
    await expect(hint).toBeHidden();
  });
});

test('PC のブラウザでは案内を出さない', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: '発売予定' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'ホーム画面に追加すると、本棚が消えにくくなります' })).toHaveCount(0);
});
