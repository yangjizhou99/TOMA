import { test, expect } from '@playwright/test';

test('home shows title', async ({ page }) => {
  // change: 访问首页并验证标题存在
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /pixel pet/i })).toBeVisible();
});
