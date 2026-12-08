const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1280,height:900},recordVideo:{dir:'<ISOLATED_RUN>/out/take1/video',size:{width:1280,height:900}}});
 const page=await context.newPage(); await page.addInitScript(()=>{if(!sessionStorage.getItem('audit-clean')){localStorage.clear();sessionStorage.setItem('audit-clean','1')}});
 const logs=[]; page.on('console',m=>logs.push('console '+m.type()+': '+m.text())); page.on('pageerror',e=>logs.push('pageerror '+e.message));
 await page.goto('http://127.0.0.1:4179/');
 await page.screenshot({path:'<ISOLATED_RUN>/out/take1/01-empty.png'});
 const title=page.locator('#title'), amount=page.locator('#amount');
 const names={title:await title.getAttribute('aria-label'),amount:await amount.getAttribute('aria-label'),titleLabel:await page.locator('label[for=title]').innerText(),amountLabel:await page.locator('label[for=amount]').innerText()};
 await page.locator('button').first().focus(); const focusName=await page.evaluate(()=>({tag:document.activeElement.tagName,text:document.activeElement.innerText,outline:getComputedStyle(document.activeElement).outlineStyle}));
 await page.locator('button').first().click(); const emptyStatus=await page.locator('[role=status]').innerText();
 await title.fill('Zero test'); await amount.fill('0'); await page.locator('button').first().click(); const zero={valid:await amount.evaluate(x=>x.validity.valid),rows:await page.locator('tbody tr').count(),status:await page.locator('[role=status]').innerText()};
 await amount.fill('-2'); const negative={valid:await amount.evaluate(x=>x.validity.valid),message:await amount.evaluate(x=>x.validationMessage)};
 await title.fill('Negative test'); await amount.fill('-2'); await page.locator('button').first().click(); await page.waitForTimeout(100); await title.fill('Transit'); await amount.fill('12.34'); await page.locator('button').first().click(); await page.waitForTimeout(200);
 await title.fill('Quote, "Taxi"'); await amount.fill('0.45'); await page.locator('button').first().click(); await page.waitForTimeout(200);
 await page.screenshot({path:'<ISOLATED_RUN>/out/take1/02-saved.png'});
 await page.reload(); const reloadRows=await page.locator('tbody tr').allInnerTexts();
 // duplicate submit attempt via rapid double click
 await title.fill('Double'); await amount.fill('3.21'); const save=page.locator('form button'); await Promise.all([save.click(),save.click()]); await page.waitForTimeout(200); const afterDouble=await page.locator('tbody tr').allInnerTexts();
 const downloadPromise=page.waitForEvent('download'); await page.locator('#export').click(); const download=await downloadPromise; const p='<ISOLATED_RUN>/out/take1/export.csv'; await download.saveAs(p); const csv=fs.readFileSync(p,'utf8');
 await page.route('**/offline',route=>route.abort()); await page.locator('#connection').click(); await page.waitForTimeout(100); const conn=await page.locator('[role=status]').innerText();
 await page.setViewportSize({width:390,height:844}); await page.screenshot({path:'<ISOLATED_RUN>/out/take1/03-mobile.png',fullPage:true}); const mobile=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,innerWidth,buttons:[...document.querySelectorAll('button')].map(b=>({text:b.innerText,width:b.getBoundingClientRect().width})),tableWidth:document.querySelector('table').getBoundingClientRect().width}));
 await page.locator('#title').focus(); const focusInput=await page.evaluate(()=>({id:document.activeElement.id,outline:getComputedStyle(document.activeElement).outlineStyle}));
 fs.writeFileSync('<ISOLATED_RUN>/out/take1/results.json',JSON.stringify({names,focusName,emptyStatus,zero,negative,reloadRows,afterDouble,csv,conn,mobile,focusInput,logs},null,2));
 await context.close(); await browser.close();
})();
