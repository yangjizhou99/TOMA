import { test, expect } from '@playwright/test'

test('feed increases hunger', async ({ page }) => {
  await page.goto('/')
  
  const before = Number(await page.getByTestId('stat-hunger-value').textContent())
  await page.getByTestId('btn-feed').click()
  const after = Number(await page.getByTestId('stat-hunger-value').textContent())

  expect(after).toBeGreaterThan(before)
  expect(after).toBeLessThanOrEqual(100)
})
