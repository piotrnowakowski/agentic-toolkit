const fs = require('node:fs');
const path = require('node:path');
module.exports = async ({ page, guide, outDir, readCSV }) => {
  const name = 'Paper, "A"';
  const amount = '47.35';
  await page.goto('http://127.0.0.1:4187/?mode=healthy', { waitUntil: 'domcontentloaded' });
  await guide.say('Welcome', 'This guide saves Paper, "A" at 47.35, reloads the notebook to check persistence, then exports and inspects the downloaded CSV.');
  const nameField = page.getByLabel('Expense name', { exact: true });
  const amountField = page.getByLabel('Amount', { exact: true });
  await guide.explain(nameField, 'Step 1 · Enter details', 'Enter Paper, "A" and 47.35 in the expense fields, then save the entry to the notebook.');
  await nameField.fill(name);
  await amountField.fill(amount);
  if (await nameField.inputValue() !== name || await amountField.inputValue() !== amount) throw new Error('Entered values do not match exact requested input');
  const save = page.getByRole('button', { name: 'Save expense', exact: true });
  await guide.click(save);
  await page.getByRole('status').getByText('Expense saved', { exact: true }).waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  const row = page.locator('tbody tr');
  await row.waitFor({ state: 'visible' });
  if ((await row.innerText()).replace(/\s+/g, ' ').trim() !== `${name} 47.35`) throw new Error('Reloaded saved row differs from requested name/amount');
  await guide.explain(row, 'Step 2 · Verify after reload', 'After reloading, the saved row still shows Paper, "A" and 47.35, confirming this browser\'s notebook retained the entry.');
  const exportButton = page.getByRole('button', { name: 'Export CSV', exact: true });
  const downloadPromise = page.waitForEvent('download');
  await guide.click(exportButton);
  const download = await downloadPromise;
  const csvPath = path.join(outDir, 'expenses.csv');
  await download.saveAs(csvPath);
  const rows = readCSV(csvPath);
  const expected = [['Expense', 'Amount'], [name, amount]];
  if (JSON.stringify(rows) !== JSON.stringify(expected)) throw new Error(`Downloaded CSV fields differ: ${JSON.stringify(rows)}`);
  fs.writeFileSync(path.join(outDir, 'downloaded-csv-inspection.json'), JSON.stringify({
    source: 'actual Playwright download saved from the Export CSV action', filename: download.suggestedFilename(),
    parsedRows: rows, byteLength: fs.statSync(csvPath).size, verified: true
  }, null, 2) + '\n');
  await guide.say('CSV result', 'The downloaded CSV contains Expense, Amount and the exact row Paper, "A", 47.35; the quoted name and cents are preserved.');
};
