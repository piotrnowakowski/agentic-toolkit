const fs = require('node:fs');
module.exports = async ({page, guide, outDir}) => {
  await page.goto('http://127.0.0.1:4187/?mode=healthy', {waitUntil:'domcontentloaded'});
  await guide.say('Expense notebook', 'This walkthrough saves a disposable expense, checks it after reloading, and inspects the actual CSV download.');
  const name = page.getByLabel('Expense name');
  await guide.explain(name, 'Enter expense', 'Enter Paper, "A" as the expense name and 47.35 as the amount, then save the expense.');
  await guide.click(name); await name.fill('Paper, "A"');
  const amount = page.getByLabel('Amount'); await guide.click(amount); await amount.fill('47.35');
  await guide.click(page.getByRole('button',{name:'Save expense'}));
  await page.getByRole('status').getByText('Expense saved').waitFor();
  await page.reload({waitUntil:'domcontentloaded'});
  const row = page.getByRole('row').filter({hasText:'Paper, "A"'});
  await row.waitFor(); if (!(await row.innerText()).includes('47.35')) throw new Error('Persisted amount missing');
  const exportButton = page.getByRole('button',{name:'Export CSV'});
  await guide.explain(exportButton, 'Reload and export', 'After reloading, the saved row still shows Paper, "A" and 47.35; select Export CSV to inspect its fields.');
  const downloaded = page.waitForEvent('download'); await guide.click(exportButton); const download = await downloaded;
  const file = outDir + '/expenses.csv'; await download.saveAs(file);
  const bytes = fs.readFileSync(file, 'utf8'); fs.writeFileSync(outDir + '/expenses-preview.txt', bytes);
  if (bytes !== 'Expense,Amount\r\n"Paper, ""A""",47.35\r\n') { guide.finding('CSV bytes differed from expected: ' + JSON.stringify(bytes)); throw new Error('Unexpected CSV fields'); }
  await page.goto('data:text/plain;charset=utf-8,' + encodeURIComponent('Downloaded CSV — byte-for-byte text preview\n\n' + bytes));
  await guide.say('Inspect the download', 'The downloaded CSV contains Expense and Amount columns; the quoted name preserves its comma and quotation marks, with 47.35.');
};
