import {test,expect} from '@playwright/test';
test('learners follow a path, change a design and read the underlying lesson',async({page})=>{
 await page.goto('/library/');await page.getByRole('button',{name:'Shape the envelope'}).click();
 await expect(page.locator('.learn-card')).toHaveCount(3);
 await page.locator('.learn-card').filter({hasText:'Heat transfer'}).click();
 await page.getByRole('button',{name:'Guided study',exact:true}).click();
 const experiment=page.locator('.guided-study');await expect(experiment.getByRole('heading',{name:'Choose a wall for a Jaipur afternoon'})).toBeVisible();
 await expect(experiment.locator('.r1 b')).toContainText('100');await experiment.getByRole('slider').focus();await page.keyboard.press('End');await expect(experiment.locator('.r1 b')).toContainText('600');
 await experiment.getByRole('button',{name:'Lower the wall U-value'}).click();await expect(experiment.getByRole('status').last()).toContainText('Correct.');
 await experiment.getByRole('button',{name:'Read the full lesson'}).click();await expect(page.locator('.learn-reading-head')).toBeVisible();
});
