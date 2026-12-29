import {test,expect} from '@playwright/test';
test('design scenarios retain comparable values and source',async({page})=>{
 await page.goto('/scenarios/');
 for(const [name,value] of [['Baseline office','90'],['Shaded office','65']]){
  await page.getByRole('button',{name:'Add scenario'}).click();
  await page.getByRole('combobox',{name:'Scenario name',exact:true}).fill(name);
  await page.getByLabel('Source, scope and assumptions').fill('Same occupancy and annual accounting boundary');
  await page.getByLabel('Energy performance index values',{exact:true}).fill(value);
  await page.getByRole('button',{name:'Save scenario'}).click();
  await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
 }
 await expect(page.locator('tbody')).toContainText('65');await expect(page.locator('tbody')).toContainText('-27.778%');
 await page.getByRole('button',{name:'Metric chart'}).click();await expect(page.locator('.recharts-bar').first()).toBeVisible();
});
test('financial study and mechanical diagram work',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/analysis/');
 await page.getByRole('button',{name:'Investment recovery',exact:true}).click();await expect(page.getByRole('button',{name:'Save cash flow'})).toBeEnabled();
 await page.getByRole('button',{name:'Save cash flow'}).click();await expect(page.getByRole('status')).toContainText('saved');
 await page.getByRole('button',{name:'HVAC schematics'}).click();await expect(page.locator('svg[id^=cycle]').first()).toBeVisible();
 await page.getByRole('button',{name:'Adaptive comfort',exact:true}).click();await expect(page.getByRole('heading',{name:'Adaptive comfort chart'})).toBeVisible();expect(errors).toEqual([]);
});
