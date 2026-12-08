const fs = require('fs');
module.exports = async ({page,context,step,wait,finding}) => {
 const out = process.cwd(); const obs=[];
 const snap=async(name)=>{await page.screenshot({path:`${out}/${name}.png`,fullPage:true}); obs.push({name,text:await page.locator('body').innerText(),active:await page.evaluate(()=>document.activeElement?.outerHTML)});};
 await page.goto('http://127.0.0.1:4179/',{waitUntil:'networkidle'});
 await step('Inspect the empty expense notebook'); await snap('01-empty'); await wait(800);
 await step('Try empty and invalid amounts'); await page.getByRole('button',{name:'Save expense'}).click(); obs.push({empty:await page.locator('input:invalid').evaluateAll(a=>a.map(x=>({id:x.id,message:x.validationMessage})))});
 await page.locator('#title').fill('Stationery'); await page.locator('#amount').fill('0'); await page.getByRole('button',{name:'Save expense'}).click(); await snap('02-zero');
 await page.locator('#amount').fill('-2'); await page.getByRole('button',{name:'Save expense'}).click(); await snap('03-negative');
 await page.locator('#amount').fill('12.34'); await step('Save an exact cents amount'); await page.getByRole('button',{name:'Save expense'}).click(); await wait(1000); await snap('04-save');
 await step('Reload and verify the saved amount'); await page.reload({waitUntil:'networkidle'}); await snap('05-reload'); await wait(600);
 await step('Try a rapid double submission'); await page.locator('#title').fill('Duplicate check'); await page.locator('#amount').fill('5.67'); await page.getByRole('button',{name:'Save expense'}).dblclick(); await wait(1000); await snap('06-double');
 await step('Export and inspect the CSV'); const d=page.waitForEvent('download'); await page.getByRole('button',{name:'Export CSV'}).click(); const dl=await d; await dl.saveAs(`${out}/expenses.csv`); obs.push({csv:fs.readFileSync(`${out}/expenses.csv`,'utf8')}); await wait(500);
 await step('Check connection while offline'); await context.setOffline(true); await page.getByRole('button',{name:'Check connection'}).click(); await wait(1000); await snap('07-offline'); await context.setOffline(false);
 await step('Inspect the mobile layout and keyboard focus'); await page.setViewportSize({width:390,height:844}); await snap('08-mobile'); await page.reload({waitUntil:'networkidle'}); for(let i=0;i<5;i++){await page.keyboard.press('Tab');obs.push({tab:i+1,active:await page.evaluate(()=>({tag:document.activeElement.tagName,outer:document.activeElement.outerHTML}))}); if(i===0)await snap('09-focus');} await wait(700);
 fs.writeFileSync(`${out}/observations.json`,JSON.stringify(obs,null,2));
};
