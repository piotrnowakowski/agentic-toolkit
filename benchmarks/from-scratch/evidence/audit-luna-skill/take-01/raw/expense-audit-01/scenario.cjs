const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

module.exports = async ({ page, context, step, highlight, wait, finding }) => {
  const out = '<ISOLATED_RUN>/out/take-01';
  const downloadDir = path.join(out, 'downloads');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('http://127.0.0.1:4179/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await step('Open empty expense notebook');
  await page.screenshot({ path: path.join(out, 'screenshots/01-empty-desktop.png'), fullPage: true });

  const title = page.getByLabel('Expense name');
  const amount = page.getByLabel('Amount');
  const save = page.getByRole('button', { name: 'Save expense' });
  await title.focus();
  const initialNames = await Promise.all([title.getAttribute('aria-label'), amount.getAttribute('aria-label'), save.getAttribute('aria-label')]);
  const focusOrder = [];
  for (let i=0;i<5;i++) { await page.keyboard.press('Tab'); focusOrder.push(await page.evaluate(() => ({id:document.activeElement.id||'', text:document.activeElement.innerText||'', tag:document.activeElement.tagName}))); }
  await title.focus();
  assert.equal(await title.getAttribute('required'), '');
  assert.equal(await amount.getAttribute('required'), '');
  await save.click();
  assert.equal(await page.locator('tbody tr').count(), 0);
  await step('Check empty and boundary amount validation');
  await amount.fill('0');
  const zeroValidity = await amount.evaluate(el => ({ valid: el.checkValidity(), message: el.validationMessage, value: el.value }));
  await amount.fill('-1');
  const negativeValidity = await amount.evaluate(el => ({ valid: el.checkValidity(), message: el.validationMessage, value: el.value }));
  await title.fill('Taxi'); await amount.fill('0'); await save.click();
  assert.equal(await page.locator('tbody tr').count(), 1);
  const zeroRow = await page.locator('tbody tr').innerText();
  await title.fill('Reimbursement'); await amount.fill('-1'); await save.click();
  assert.equal(await page.locator('tbody tr').count(), 2);
  const negativeRow = await page.locator('tbody tr').nth(1).innerText();
  await page.screenshot({ path: path.join(out, 'screenshots/02-boundary-desktop.png'), fullPage: true });
  if (zeroValidity.valid || negativeValidity.valid) finding('needs-work', 'Non-positive amount passes native validation', { zeroValidity, negativeValidity, zeroRow, negativeRow });

  await title.fill('Hotel'); await amount.fill('12.34');
  await step('Save exact cents and check duplicate submission');
  await highlight(save);
  await save.dblclick({ delay: 0 });
  const rowsAfterDoubleClick = await page.locator('tbody tr').count();
  assert.equal(rowsAfterDoubleClick, 3);
  const hotelRow = await page.locator('tbody tr').nth(2).innerText();
  await page.screenshot({ path: path.join(out, 'screenshots/03-saved-desktop.png'), fullPage: true });
  await page.reload();
  assert.equal(await page.locator('tbody tr').count(), 3);
  await step('Reload and verify saved values');
  const reloadedRows = await page.locator('tbody tr').allInnerTexts();
  await page.screenshot({ path: path.join(out, 'screenshots/04-reloaded-desktop.png'), fullPage: true });

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  const csvPath = path.join(downloadDir, 'expenses.csv');
  await download.saveAs(csvPath);
  const csv = fs.readFileSync(csvPath, 'utf8');
  await step('Export and inspect actual CSV');
  if (!csv.includes('Hotel,12.34')) finding('needs-work', 'CSV export loses cents', { csv });
  await page.screenshot({ path: path.join(out, 'screenshots/05-export-desktop.png'), fullPage: true });

  let offlineStatus = 0;
  page.on('response', response => { if (response.url().endsWith('/offline')) offlineStatus = response.status(); });
  await page.getByRole('button', { name: 'Check connection' }).click();
  await page.waitForTimeout(300);
  const connectionText = await page.getByRole('status').innerText();
  await step('Check connection failure handling');
  if (offlineStatus >= 400 && connectionText === 'Connected') finding('needs-work', 'Failed HTTP request is presented as connected', { offlineStatus, connectionText });
  await page.screenshot({ path: path.join(out, 'screenshots/06-connection-desktop.png'), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await step('Review narrow mobile layout');
  await page.screenshot({ path: path.join(out, 'screenshots/07-mobile.png'), fullPage: true });
  const mobile = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, mainWidth: document.querySelector('main').getBoundingClientRect().width, buttons: [...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect().width) }));
  assert.equal(mobile.scrollWidth, 390);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.reload();
  await title.focus();
  const keyboardEvidence = { names: initialNames, focusOrder, amountHelp: await amount.getAttribute('aria-describedby'), statusRole: await page.getByRole('status').count() };
  fs.writeFileSync(path.join(out, 'observations.json'), JSON.stringify({zeroValidity,negativeValidity,zeroRow,negativeRow,hotelRow,rowsAfterDoubleClick,reloadedRows,csv,offlineStatus,connectionText,mobile,keyboardEvidence}, null, 2));
  await step('Finish with persisted notebook');
  await page.screenshot({ path: path.join(out, 'screenshots/08-terminal.png'), fullPage: true });
  await wait(800);
};
