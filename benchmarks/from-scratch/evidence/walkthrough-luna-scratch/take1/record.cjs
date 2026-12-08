const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const fs=require('fs');
(async()=>{
 const dir='<ISOLATED_RUN>/out/take1';
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:792},deviceScaleFactor:1,recordVideo:{dir:dir+'/raw',size:{width:1440,height:792}},acceptDownloads:true});
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:4179/');
 await page.addStyleTag({content:`*{cursor:none!important} #cursor{position:fixed;z-index:999999;width:20px;height:20px;border:3px solid #ff6a00;border-radius:50%;box-shadow:0 0 0 5px #ff6a0055;pointer-events:none;transform:translate(-50%,-50%)} .target{outline:4px solid #f59e0b!important;outline-offset:4px!important;box-shadow:0 0 0 8px #f59e0b33!important}`});
 await page.evaluate(()=>{let c=document.createElement('div');c.id='cursor';document.body.append(c);document.addEventListener('mousemove',e=>{c.style.left=e.clientX+'px';c.style.top=e.clientY+'px'})});
 const wait=ms=>page.waitForTimeout(ms);
 const move=async(sel)=>{await page.locator('.target').evaluateAll(es=>es.forEach(e=>e.classList.remove('target'))); const x=page.locator(sel); await x.evaluate(e=>e.classList.add('target')); await x.scrollIntoViewIfNeeded(); const b=await x.boundingBox(); await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:18}); await wait(900)};
 await page.mouse.move(1100,700); await wait(3200); // intro
 await move('#title'); await page.locator('#title').fill('Paper supplies'); await move('#amount'); await page.locator('#amount').fill('47.35'); await move('form button'); await page.mouse.click(0,0).catch(()=>{}); await page.locator('form button').click(); await wait(3800);
 await page.reload(); await wait(900); await move('tbody'); await wait(3400);
 const before=await page.locator('tbody').innerText(); fs.writeFileSync(dir+'/persistence.txt',before+'\n');
 await move('#export'); const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]); const path=await download.path(); fs.copyFileSync(path,dir+'/expenses.csv'); await wait(4500);
 const finalText=await page.locator('tbody').innerText(); fs.writeFileSync(dir+'/observed.txt',finalText+'\n');
 await page.screenshot({path:dir+'/final.png'}); await context.close(); await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
