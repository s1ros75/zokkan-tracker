import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// リリース前に必要な表示（データの出どころ、ページが見つからないとき、ダークモード）

test.describe('データの出どころの表示', () => {
  for (const path of ['/', '/search', '/shelf', '/about']) {
    test(`${path} のフッターに、国立国会図書館サーチの API を使っていることを出す`, async ({ page }) => {
      await page.goto(path);
      const footer = page.getByRole('contentinfo');
      await expect(footer).toContainText('書誌データは国立国会図書館サーチの API から取得しています。');
      await expect(footer.getByRole('link', { name: /このアプリについて/ })).toHaveAttribute('href', '/about');
    });
  }

  test('「このアプリについて」に、提供元・ライセンス・近刊の注意・保存の仕方を書く', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'このアプリについて' })).toBeVisible();

    const source = page.getByRole('region', { name: '書誌データの出どころ' });
    await expect(source.getByRole('link', { name: /CC BY 4\.0/ })).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/deed.ja',
    );
    await expect(source).toContainText('出版情報登録センター（JPRO）');
    await expect(source).toContainText('CiNii Research');
    await expect(source).toContainText('近刊の情報は、実際に発売される本と内容（発売日など）が異なる場合があります。');

    // CC BY 4.0: 提供元が推奨しているように見せない
    await expect(source).toContainText('各機関がこのアプリを推奨しているものでもありません');

    // CC BY 4.0: 元のデータに加工していることを、具体的に示す
    const modification = page.getByRole('region', { name: '書誌データの加工について' });
    await expect(modification).toContainText('元のデータと異なる場合があります');
    for (const heading of ['選び出し（表示しないデータ）', '表記の変更', 'まとめ方', 'このアプリ独自の判断']) {
      await expect(modification.getByRole('heading', { level: 3, name: heading })).toBeVisible();
    }
    await expect(modification).toContainText('日本以外で出版された版（翻訳版）は表示しません');

    const storage = page.getByRole('region', { name: '本棚のデータの保存の仕方' });
    await expect(storage).toContainText('お使いのブラウザの中（IndexedDB）にだけ保存します');
  });

  test('「このアプリについて」にアクセシビリティ違反がない', async ({ page }) => {
    await page.goto('/about');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test('存在しないページは、日本語で「ページが見つかりません」と出し、ホームへ案内する', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'ページが見つかりません' })).toBeVisible();
  await page.getByRole('link', { name: 'ホーム（発売予定）へ' }).click();
  await expect(page).toHaveURL('/');
});

test.describe('端末がダークモードのとき', () => {
  test.use({ colorScheme: 'dark' });

  test('検索結果の画面でも、文字と背景のコントラストが足りている', async ({ page }) => {
    // 以前は見出しや入力欄の名前が「暗い背景に暗い文字」になっていた
    await page.goto(`/search?q=${encodeURIComponent('葬送のフリーレン')}`);
    await expect(page.getByRole('heading', { name: '検索結果（1件）' })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('アイコンと、今いる画面の表示', () => {
  test('アプリのアイコンを用意している（Next.js 標準のアイコンではない）', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', /icon\.svg/);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', /apple-icon\.png/);
  });

  for (const [path, label] of [
    ['/', 'ホーム'],
    ['/shelf', '本棚'],
    ['/search', '検索'],
  ] as const) {
    test(`${path} では、ヘッダーの「${label}」に今いる画面の印が付く`, async ({ page }) => {
      await page.goto(path);
      const nav = page.getByRole('navigation', { name: 'メイン' });
      await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
      await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
    });
  }
});
