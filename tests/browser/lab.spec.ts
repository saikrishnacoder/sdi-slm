import {test,expect} from '@playwright/test';
test('all navigation destinations load, search finds original content',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.getByRole('heading',{name:'Workspace overview'})).toBeVisible();
 const urls=await page.getByRole('navigation').getByRole('link').evaluateAll(links=>links.map(a=>(a as HTMLAnchorElement).href));
 for(const url of new Set([...urls,'http://localhost:4173/settings/'])){await page.goto(url); await expect(page.locator('main h1').first()).toBeVisible();}
 await page.keyboard.press('Control+k');await page.getByRole('textbox',{name:'Search all content'}).fill('psychrometric');
 await expect(page.locator('.hit-list a').first()).toBeVisible();expect(errors).toEqual([]);
});
test('project to verified calculation to exported record survives reload',async({page})=>{
 await page.goto('/projects/?item=new');await page.getByLabel('Project name',{exact:true}).fill('Design test office');
 await page.getByRole('button',{name:'Save project',exact:true}).click();
 await expect(page.getByText('Active',{exact:true})).toBeVisible();
 await page.goto('/calculators/?item=epi');await expect(page.locator('.result-value')).toContainText('60');
 await page.getByRole('button',{name:'Use Design test office inputs'}).click();await expect(page.locator('.result-value')).toContainText('120');
 await page.getByRole('button',{name:'Save result',exact:true}).click();await expect(page.getByRole('status')).toContainText('saved');
 await page.goto('/reports/');await page.getByLabel('Report type').selectOption('Saved calculation or analysis');
 await expect(page.locator('article')).toContainText('120');const download=page.waitForEvent('download');await page.getByRole('button',{name:'JSON',exact:true}).click();expect((await download).suggestedFilename()).toContain('Energy Performance Index');
});
test('mobile navigation and source documents',async({page,request})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:'Open navigation'}).click();await page.getByRole('navigation').getByRole('link',{name:'SLM library'}).click();
 await page.goto('/library/?item=energy');await expect(page.locator('main h1')).toContainText(/energy/i);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 const res=await request.get('/sources/Energy_Performance_Complete_Guide.docx');expect(res.ok()).toBeTruthy();
});
