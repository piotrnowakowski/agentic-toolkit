const fs = require('node:fs');
const path = require('node:path');
const { parseCSV } = require('<ISOLATED_RUN>/audit/scripts/csv.cjs');
const OUT = '<ISOLATED_RUN>/out/broken';
const expectedName = 'Paper, "A"';
const expectedAmount = '47.35';
module.exports = async ({ page, step, screenshot, wait, finding }) => {
  const evidence = { variant: 'broken URL, independently verified in browser', url: 'http://127.0.0.1:4187/?mode=broken', checks: {}, committedWrites: [] };
  await page.goto(evidence.url, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({waitUntil:'domcontentloaded'});
  const title = page.getByLabel('Expense name', {exact:true});
  const amount = page.getByLabel('Amount', {exact:true});
  const save = page.getByRole('button', {name:'Save expense', exact:true});
  await step('Broken variant: empty expense form');
  await screenshot({path:path.join(OUT,'01-empty-desktop.png'), fullPage:true});
  evidence.checks.empty = { requiredValidity: await title.evaluate(el=>el.validity.valid), amountRequired: await amount.evaluate(el=>el.required) };
  await save.click(); await wait(250);
  evidence.checks.empty.afterClick = {rows:await page.locator('tbody tr').count(), status:await page.getByRole('status').innerText(), titleMessage:await title.evaluate(el=>el.validationMessage)};
  if(evidence.checks.empty.afterClick.rows!==0) throw new Error('Empty form unexpectedly created a record');

  await step('Keyboard focus order and accessible names');
  await page.evaluate(()=>document.activeElement.blur());
  const focus=[];
  for(let i=0;i<8;i++){
    await page.keyboard.press('Tab');
    focus.push(await page.evaluate(()=>{const e=document.activeElement;return {id:e.id||'',tag:e.tagName,name:e.labels?.[0]?.innerText?.trim()||e.innerText?.trim()||e.getAttribute('aria-label')||'',outline:getComputedStyle(e).outlineStyle,outlineWidth:getComputedStyle(e).outlineWidth};}));
  }
  evidence.checks.keyboard={focus};
  await page.setViewportSize({width:390,height:844});
  await step('Broken variant: 390px mobile layout');
  evidence.checks.mobile=await page.evaluate(()=>({viewport:innerWidth,bodyScrollWidth:document.body.scrollWidth,documentScrollWidth:document.documentElement.scrollWidth,saveWidth:document.querySelector('form button').getBoundingClientRect().width,formWidth:document.querySelector('form').getBoundingClientRect().width}));
  await screenshot({path:path.join(OUT,'02-mobile.png'),fullPage:true});
  await page.setViewportSize({width:1280,height:720});

  for(const [label,value] of [['zero','0'],['negative','-1']]){
    await step(`Broken variant: test ${label} boundary`);
    const before=await page.locator('tbody tr').count();
    await title.fill(`${label[0].toUpperCase()+label.slice(1)} boundary`); await amount.fill(value);
    const validity=await amount.evaluate(el=>({valid:el.validity.valid,rangeUnderflow:el.validity.rangeUnderflow,message:el.validationMessage,min:el.min}));
    await save.click(); await wait(220);
    const after=await page.locator('tbody tr').count();
    const record=after>before?{name:`${label[0].toUpperCase()+label.slice(1)} boundary`,amount:value,count:after-before}:null;
    if(record)evidence.committedWrites.push(record);
    evidence.checks[label]={input:value,validity,beforeRows:before,afterRows:after,status:await page.getByRole('status').innerText(),record};
    if(after>before) finding('needs-work',`${label[0].toUpperCase()+label.slice(1)} amount was accepted and saved`,{input:value,rows:after});
  }

  await step('Save exact Paper, "A" amount 47.35; attempt one double submit');
  await title.fill(expectedName); await amount.fill(expectedAmount);
  evidence.checks.paperPreSubmit={name:await title.inputValue(),amount:await amount.inputValue(),valid:await page.locator('form').evaluate(el=>el.checkValidity())};
  const before=await page.locator('tbody tr').count();
  await save.dblclick({delay:80}); await wait(350);
  const rowsAfter=await page.locator('tbody tr').count();
  evidence.checks.duplicateAttempt={attempt:'one browser double-click on Save expense',beforeRows:before,afterRows:rowsAfter,delta:rowsAfter-before,status:await page.getByRole('status').innerText(),rows:await page.locator('tbody tr').allInnerTexts()};
  if(rowsAfter<before+1||rowsAfter>before+2) throw new Error('Expected one valid save with at most one duplicate');
  evidence.committedWrites.push({name:expectedName,amount:'47.35',count:rowsAfter-before});
  await page.reload({waitUntil:'domcontentloaded'});
  evidence.checks.reload={rows:await page.locator('tbody tr').allInnerTexts(),stored:await page.evaluate(()=>JSON.parse(localStorage.getItem('records-broken')||'[]'))};
  await step('Broken variant: reloaded records persist');
  await screenshot({path:path.join(OUT,'03-reloaded-records.png'),fullPage:true});

  await step('Connection failure and recovery');
  await page.getByRole('button',{name:'Check connection',exact:true}).click();
  await page.getByRole('status').filter({hasText:'Connection unavailable'}).waitFor();
  evidence.checks.connectionFailure={status:await page.getByRole('status').innerText()};
  await page.getByRole('button',{name:'Restore connection',exact:true}).click();
  evidence.checks.restoreMessage=await page.getByRole('status').innerText();
  await page.getByRole('button',{name:'Check connection',exact:true}).click();
  await page.getByRole('status').filter({hasText:'Connected'}).waitFor();
  evidence.checks.connectionRestored={status:await page.getByRole('status').innerText()};

  await step('Download and inspect actual CSV fields');
  const downloadWait=page.waitForEvent('download'); await page.getByRole('button',{name:'Export CSV',exact:true}).click(); const download=await downloadWait;
  const csvPath=path.join(OUT,'expenses.csv'); await download.saveAs(csvPath);
  const parsed=parseCSV(fs.readFileSync(csvPath,'utf8'));
  evidence.checks.csv={suggestedFilename:download.suggestedFilename(),parsedRows:parsed,containsExactRow:parsed.some(r=>r[0]===expectedName&&r[1]==='47.35'),expectedPositiveName:expectedName,expectedPositiveAmount:expectedAmount};
  if(!evidence.checks.csv.containsExactRow) finding('needs-work','CSV did not preserve exact input fields',{parsed,expectedName,expectedAmount});
  await screenshot({path:path.join(OUT,'04-final-desktop.png'),fullPage:true});
  fs.writeFileSync(path.join(OUT,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
};
