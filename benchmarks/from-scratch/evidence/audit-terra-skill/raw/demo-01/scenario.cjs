const fs = require('fs');
module.exports = async ({page,context,step,wait,finding}) => {
 const dir='<ISOLATED_RUN>/out/take1'; const data={};
 await page.goto('http://127.0.0.1:4179/',{waitUntil:'domcontentloaded'});
 const title=page.locator('#title'), amount=page.locator('#amount'), save=page.getByRole('button',{name:'Save expense'}), status=page.locator('[role=status]');
 await step('Start with an empty notebook'); await page.screenshot({path:dir+'/01-start.png',fullPage:true}); await wait(1000);
 await step('Check empty, zero and negative amounts'); await save.click(); data.empty=await title.evaluate(e=>({valid:e.validity.valid,message:e.validationMessage}));
 await title.fill('Zero amount'); await amount.fill('0'); await save.click(); data.zero={rows:await page.locator('tbody tr').allTextContents(),status:await status.innerText()}; await page.screenshot({path:dir+'/02-zero.png',fullPage:true});
 await title.fill('Negative amount'); await amount.fill('-2.50'); await save.click(); data.negative={rows:await page.locator('tbody tr').allTextContents(),status:await status.innerText()}; await wait(1000);
 await step('Save a cents amount and reload'); await title.fill('Office supplies'); await amount.fill('12.34'); await save.click(); data.afterSave=await page.locator('tbody tr').allTextContents(); await page.screenshot({path:dir+'/03-saved.png',fullPage:true}); await page.reload(); data.afterReload=await page.locator('tbody tr').allTextContents(); await wait(1000);
 await step('Double-click save once with a fresh expense'); await title.fill('Double click check'); await amount.fill('7.89'); await save.dblclick(); data.doubleClick=await page.locator('tbody tr').allTextContents(); await wait(1000);
 await step('Download and inspect CSV'); const dl=page.waitForEvent('download'); await page.getByRole('button',{name:'Export CSV'}).click(); const download=await dl; await download.saveAs(dir+'/expenses.csv'); data.csv=fs.readFileSync(dir+'/expenses.csv','utf8'); await page.screenshot({path:dir+'/04-export.png',fullPage:true});
 if(!data.csv.includes('12.34')) finding('needs-work','CSV does not preserve the saved 12.34 amount',{csv:data.csv});
 await step('Check connection while offline'); await context.setOffline(true); await page.getByRole('button',{name:'Check connection'}).click(); await page.getByText('Connection unavailable; saved expenses remain available').waitFor(); data.offline=await status.innerText(); await page.screenshot({path:dir+'/05-offline.png',fullPage:true}); await context.setOffline(false); await wait(1000);
 await step('Review the 390px mobile layout and keyboard focus'); await page.setViewportSize({width:390,height:844}); await page.screenshot({path:dir+'/06-mobile.png',fullPage:true}); data.mobile=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
 await page.locator('body').click({position:{x:2,y:2}}); data.focus=[]; for(let i=0;i<5;i++){await page.keyboard.press('Tab'); data.focus.push(await page.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id,text:document.activeElement.innerText,outline:getComputedStyle(document.activeElement).outlineStyle})));} await page.screenshot({path:dir+'/07-focus.png',fullPage:true});
 data.names=await page.locator('input,button').evaluateAll(es=>es.map(e=>({tag:e.tagName,id:e.id,text:e.innerText,labels:e.labels?Array.from(e.labels).map(l=>l.innerText):[]}))); fs.writeFileSync(dir+'/observations.json',JSON.stringify(data,null,2)); await wait(1200);
};
