const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const fs = require('fs');
const path = require('path');
const out = '<ISOLATED_RUN>/out/take-1';
fs.mkdirSync(out, { recursive: true });
const data = { startedAt: new Date().toISOString(), steps: [], console: [], pageErrors: [], failedRequests: [], httpErrors: [], outcome: {} };
const step = (action, details = {}) => data.steps.push({ at: new Date().toISOString(), action, ...details });
(async () => {
 let browser, context, page, video;
 try {
  browser = await chromium.launch({headless:true});
  context = await browser.newContext({viewport:{width:1280,height:720}, recordVideo:{dir:out,size:{width:1280,height:720}}});
  page = await context.newPage(); video = page.video();
  page.on('console', m => data.console.push({at:new Date().toISOString(),type:m.type(),text:m.text()}));
  page.on('pageerror', e => data.pageErrors.push({at:new Date().toISOString(),message:e.message}));
  page.on('requestfailed', r => data.failedRequests.push({at:new Date().toISOString(),url:r.url(),error:r.failure()?.errorText}));
  page.on('response', r => {if(r.status() >= 400) data.httpErrors.push({at:new Date().toISOString(),url:r.url(),status:r.status()});});
  await page.goto('http://127.0.0.1:4179/', {waitUntil:'networkidle'}); step('Opened expense notebook');
  await page.waitForTimeout(1000);
  await page.locator('#title').fill('Paper supplies'); await page.locator('#amount').fill('47.35'); step('Entered expense', {name:'Paper supplies',amount:'47.35'});
  await page.waitForTimeout(1000); await page.getByRole('button',{name:'Save expense'}).click();
  await page.getByText('Expense saved',{exact:true}).waitFor(); step('Saved expense');
  await page.waitForTimeout(1200); await page.reload({waitUntil:'networkidle'});
  const row = page.locator('tbody tr').filter({hasText:'Paper supplies'}).filter({hasText:'47.35'});
  await row.first().waitFor(); data.outcome.persisted = await row.count() > 0; step('Reloaded and verified expense persists',{persisted:data.outcome.persisted});
  await row.first().scrollIntoViewIfNeeded(); await page.waitForTimeout(1600);
  await page.getByRole('button',{name:'Check connection'}).click();
  await page.waitForFunction(() => document.querySelector('[role=status]').textContent.length > 0);
  data.outcome.connectionResult = await page.locator('[role=status]').innerText(); step('Checked connection',{result:data.outcome.connectionResult});
  await page.locator('[role=status]').scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  await page.screenshot({path:path.join(out,'result.png')});
  await page.waitForTimeout(2500); data.outcome.completed = true;
 } catch(e) { data.outcome.completed=false; data.outcome.error=e.stack || String(e); step('Scenario failed',{error:String(e)}); }
 finally {
  data.finishedAt=new Date().toISOString();
  if(context) await context.close();
  if(video) { const p=await video.path(); data.video=p; }
  if(browser) await browser.close();
  fs.writeFileSync(path.join(out,'outcome.json'),JSON.stringify(data,null,2));
 }
})().catch(e=>{console.error(e);process.exitCode=1});
