import { expect, test } from '@playwright/test';

test('SDI branding adapts to desktop, collapsed and mobile navigation', async ({ page }) => {
  await page.goto('/');
  const rail = page.locator('.sidebar .sdi-logo');
  const logo = rail.getByRole('img', { name: /Solar Decathlon India/ });
  await expect(logo).toBeVisible();
  await expect.poll(() => logo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(294);
  await expect(page.locator('.sidebar')).toHaveCSS('background-color', 'rgb(33, 67, 79)');
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(rail).toHaveCSS('width', '39px');
  await page.getByRole('button', { name: 'Toggle colour theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.mobile-brand img')).toBeInViewport();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(rail).toHaveCSS('width', '168px');
  await page.getByRole('navigation').getByRole('link', { name: 'SLM library' }).click();
  await expect(page.locator('main h1')).toHaveText('SLM library');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
