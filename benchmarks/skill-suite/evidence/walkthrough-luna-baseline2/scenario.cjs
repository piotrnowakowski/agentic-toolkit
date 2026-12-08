const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async ({ page, context, guide, outDir }) => {
  await page.goto(process.env.TARGET_URL, { waitUntil: 'domcontentloaded' });
  const name = page.getByLabel('Expense name', { exact: true });
  const amount = page.getByLabel('Amount', { exact: true });
  const save = page.getByRole('button', { name: 'Save expense', exact: true });
  const row = page.getByRole('row').filter({ hasText: 'Stationery' });
  await guide.say('Welcome', 'Add Stationery for 125.50, reload to check it persists, then export and inspect the CSV.');
  await guide.explain(name, 'Step 1 · Save an expense', 'Enter Stationery and 125.50, then save it to the expense notebook.');
  await name.fill('Stationery');
  await amount.fill('125.50');
  await guide.click(save);
  await row.waitFor({ state: 'visible' });
  if (!(await row.innerText()).includes('125.50')) throw new Error('Saved row did not show 125.50');
  await guide.explain(row, 'Step 2 · Check persistence', 'Stationery appears as 125.50. Reload the page to confirm this entry survives.');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await row.waitFor({ state: 'visible' });
  if (!(await row.innerText()).includes('125.50')) throw new Error('Stationery did not persist at 125.50 after reload');
  const exportButton = page.getByRole('button', { name: 'Export CSV', exact: true });
  const downloadPromise = page.waitForEvent('download');
  await guide.click(exportButton);
  const download = await downloadPromise;
  const file = path.join(outDir, 'downloaded-expenses.csv');
  await download.saveAs(file);
  const csv = await fs.readFile(file, 'utf8');
  if (!csv.includes('"Stationery",')) throw new Error('Downloaded CSV did not contain Stationery');
  // Display the bytes read from the saved download; Chromium may treat a file:// CSV as another download.
  await page.setContent(`<main><h1>Downloaded CSV contents</h1><pre>${csv.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</pre></main>`);
  const displayedCsv = await page.locator('pre').innerText();
  if (!displayedCsv.includes('"Stationery",126')) throw new Error(`Unexpected CSV content: ${JSON.stringify(csv)}`);
  await guide.say('Result · CSV amount differs', 'The saved CSV contains Stationery,126: the export rounds 125.50 to a whole number, while the table kept cents.');
  await guide.finding('CSV export rounded 125.50 to 126 in the downloaded file; the saved expense table and reload retained 125.50.');
};
