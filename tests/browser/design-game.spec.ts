import { expect, test, type Locator } from '@playwright/test';

const solutions: Record<string, [number, number][]> = {
  energy: [[1, 0], [2, 1], [2, 2]],
  'heat-transfer': [[1, 1], [1, 1], [1, 2]],
  'passive-design': [[1, 1], [1, 2], [2, 1]],
  'thermal-comfort': [[0, 1], [1, 2], [1, 2]],
  'operative-temperature': [[1, 1], [1, 1], [1, 2]],
  'indoor-air-quality': [[0, 1], [1, 2], [2, 2]],
  'hvac-design': [[1, 0], [1, 2], [2, 2]],
  'mechanical-hvac': [[1, 0], [1, 2], [2, 1]],
  water: [[0, 1], [1, 2], [2, 2]],
  resilience: [[1, 0], [2, 0], [2, 1]],
  cost: [[1, 0], [0, 2], [1, 1]],
  'embodied-carbon': [[0, 1], [0, 2], [2, 2]],
};
async function choose(game: Locator, axis: number, index: number) {
  const group = game.getByRole('group').nth(axis);
  await group.locator('label').nth(index).click();
  await expect(group.getByRole('radio').nth(index)).toBeChecked();
}

for (const [id, designs] of Object.entries(solutions)) {
  test(id + ' can be played through all three levels', async ({ page }) => {
    await page.goto('/library/?item=' + id);
    const game = page.getByRole('article', { name: 'Design game' });
    await expect(game.getByRole('button', { name: /^Level 2,/ })).toBeDisabled();
    for (const [i, [a, b]] of designs.entries()) {
      await choose(game, 0, a);
      await choose(game, 1, b);
      await game.getByRole('button', { name: 'Test design' }).click();
      await expect(game.getByText('Level cleared', { exact: true })).toBeVisible();
      if (i < 2) await game.getByRole('button', { name: 'Play level ' + (i + 2) }).click();
    }
    await expect(game.getByText('9/9 stars')).toBeVisible();
    await game.getByRole('link', { name: 'Choose another module' }).click();
    await expect(page.locator('.learn-card').filter({ hasText: '3/3 levels cleared' })).toHaveCount(1);
  });
}

test('a mobile learner retries, resumes and improves a personal best', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/library/?item=energy');
  const game = page.getByRole('article', { name: 'Design game' });
  const submit = game.getByRole('button', { name: 'Test design' });
  await submit.click();
  await expect(game.getByText('Target missed', { exact: true })).toBeVisible();
  await expect(submit).toBeDisabled();
  await choose(game, 1, 1);
  await submit.click();
  await expect(game.getByText('1 test left', { exact: true })).toBeVisible();
  await choose(game, 1, 2);
  await submit.click();
  await expect(game.getByText('Out of tests')).toBeVisible();
  await page.reload();
  await game.getByRole('button', { name: 'Retry level' }).click();
  await game.getByRole('button', { name: 'Use hint' }).click();
  await choose(game, 0, 1);
  await submit.click();
  await expect(game.getByText('2/9 stars')).toBeVisible();
  await game.getByRole('button', { name: 'Play level 2' }).click();
  await choose(game, 0, 2);
  await page.reload();
  await expect(game.getByRole('heading', { name: 'Shared rooftop' })).toBeVisible();
  await expect(game.getByRole('group').nth(0).getByRole('radio').nth(2)).toBeChecked();
  await game.getByRole('button', { name: /^Level 1,/ }).click();
  await game.getByRole('button', { name: 'Replay level' }).click();
  await choose(game, 0, 1);
  await submit.click();
  await expect(game.getByText('3/9 stars')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await game.getByRole('button', { name: 'Read the full lesson' }).click();
  await expect(page.locator('.learn-reading-head')).toBeVisible();
});
