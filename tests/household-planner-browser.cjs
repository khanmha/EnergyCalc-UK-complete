const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = 'http://127.0.0.1:8765';
(async () => {
 const browser=await chromium.launch({headless:true});
 const errors=[];
 try {
  for(const width of [320,390,768,1280]){
   const context=await browser.newContext({viewport:{width,height:900}});
   const page=await context.newPage();
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await page.goto(base+'/tools/household-energy-planner/');
   await page.locator('[data-example]').click();
   await page.getByRole('button',{name:'Calculate plan'}).click();
   assert.equal(await page.locator('[data-out="annual"]').textContent(),'£531.12');
   assert.equal(await page.locator('[data-out="saving"]').textContent(),'£174.29 less per year');
   assert.equal(await page.locator('[data-result] tbody tr').count(),3);
   assert.match(await page.locator('[data-result] tbody tr').first().textContent(),/Heater/);
   assert.equal(await page.locator('[data-print]').isEnabled(),true);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'document overflow at '+width);
   await page.locator('[data-field="plannedUses"]').first().fill('0');
   assert.equal(await page.locator('[data-result]').isHidden(),true);
   assert.equal(await page.locator('[data-print]').isDisabled(),true);
   await page.getByRole('button',{name:'Calculate plan'}).click();
   assert.equal(await page.locator('[data-result]').isVisible(),true);
   await page.locator('[data-remove]').first().click();
   assert.equal(await page.locator('[data-rows] fieldset').count(),2);
   await page.locator('[data-add]').click();
   assert.equal(await page.locator('[data-rows] fieldset').count(),3);
   await page.getByRole('button',{name:'Calculate plan'}).click();
   assert.equal(await page.locator('[data-error]').isVisible(),true);
   await page.locator('[data-reset]').click();
   assert.equal(await page.locator('[data-rows] fieldset').count(),1);
   assert.equal(await page.locator('[data-remove]').isDisabled(),true);
   assert.equal(await page.locator('#plan-rate').inputValue(),'');
   assert.equal(new URL(page.url()).search,'');
   await page.locator('[data-example]').click();
   await page.getByRole('button',{name:'Calculate plan'}).click();
   await page.reload();
   assert.equal(await page.locator('[data-result]').isHidden(),true);
   assert.equal(await page.locator('#plan-rate').inputValue(),'');
   await context.close();
   console.log('Planner interaction and responsive checks passed at '+width+'px');
  }
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await page.goto(base+'/tools/appliance-replacement-payback/');
  await page.getByRole('button',{name:'Compare options'}).click();
  assert.equal(await page.locator('[data-out="netSaving"]').textContent(),'£169.53');
  assert.equal(await page.locator('[data-out="payback"]').textContent(),'2.71 years');
  await page.locator('#newPrice').fill('0');
  assert.equal(await page.locator('[data-result]').isHidden(),true);
  await page.getByRole('button',{name:'Compare options'}).click();
  assert.match(await page.locator('[data-out="payback"]').textContent(),/No extra/);
  await page.locator('#rate').fill('');
  await page.getByRole('button',{name:'Compare options'}).click();
  assert.equal(await page.locator('[data-error]').isVisible(),true);
  for(const width of [320,390,768,1280]){
   await page.setViewportSize({width,height:900});
   await page.goto(base+'/tools/electricity-bill-estimator/');
   await page.getByRole('button',{name:'Estimate bill'}).click();
   assert.equal(await page.locator('[data-out="total"]').textContent(),'£85.00');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'bill overflow '+width);
   await page.locator('#offKwh').fill('0');
   assert.equal(await page.locator('[data-result]').isHidden(),true);
   await page.locator('#offRate').fill('');
   await page.getByRole('button',{name:'Estimate bill'}).click();
   assert.equal(await page.locator('[data-out="total"]').textContent(),'£75.00');
   await page.locator('#days').fill('0');
   await page.getByRole('button',{name:'Estimate bill'}).click();
   assert.equal(await page.locator('[data-error]').isVisible(),true);
   await page.goto(base+'/tools/electricity-tariff-comparison/');
   await page.getByRole('button',{name:'Compare tariffs'}).click();
   assert.equal(await page.locator('[data-out="saving"]').textContent(),'£47.50');
   assert.equal(await page.locator('[data-out="threshold"]').textContent(),'32.8%');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'tariff overflow '+width);
   await page.locator('#share').fill('101');
   assert.equal(await page.locator('[data-result]').isHidden(),true);
   await page.getByRole('button',{name:'Compare tariffs'}).click();
   assert.equal(await page.locator('[data-error]').isVisible(),true);
   console.log('Bill and tariff interaction and responsive checks passed at '+width+'px');
  }
  await page.setViewportSize({width:390,height:844});
  const xml=fs.readFileSync('sitemap.xml','utf8');
  const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
  for(const path of urls){
   const response=await page.goto(base+path);
   assert.equal(response.status(),200,path);
   assert.equal(await page.locator('h1').count(),1,path);
   if(path.startsWith('/calculators/')){
    const output=page.locator('[data-out="perYear"]').first();
    await output.waitFor({state:'visible'});
    assert.match(await output.textContent(),/^£\d/,path);
    await page.locator('[data-calculator] button[type="submit"]').first().click();
    assert.match(await output.textContent(),/^£\d/,path);
   }
  }
  await context.close();
  assert.deepEqual(errors,[]);
  console.log('All '+urls.length+' sitemap routes and existing calculator smoke checks passed.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
