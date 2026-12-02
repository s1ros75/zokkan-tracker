import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('ホームに発売予定の見出しが出る', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: '発売予定' })).toBeVisible();
});

test('ホームにアクセシビリティ違反がない', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
