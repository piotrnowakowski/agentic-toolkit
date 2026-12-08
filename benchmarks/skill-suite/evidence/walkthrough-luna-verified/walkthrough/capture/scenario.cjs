const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async ({ page, guide, outDir }) => {
  await page.goto('http://127.0.0.1:4179/', { waitUntil: 'domcontentloaded' });
  await guide.say('Stationery expense', 'This guide adds a $125.50 stationery expense, checks it after reload, then inspects the exported CSV.');

  const title = page.getByLabel('Expense name', { exact: true });
  const amount = page.getByLabel('Amount', { exact: true });
  await title.fill('Stationery');
  await amount.fill('125.50');
  const save = page.getByRole('button', { name: 'Save expense', exact: true });
  await guide.explain(save, 'Step 1 · Save', 'Enter Stationery and 125.50, then save to add this disposable expense to the notebook.');
  await guide.click(save);
  await page.getByRole('status').filter({ hasText: 'Expense saved' }).waitFor();
  await page.getByRole('row').filter({ hasText: 'Stationery' }).waitFor();

  await page.reload({ waitUntil: 'domcontentloaded' });
  const savedRow = page.getByRole('row').filter({ hasText: 'Stationery' });
  await savedRow.waitFor();
  await page.getByRole('cell', { name: '125.50', exact: true }).waitFor();
  await guide.say('Step 2 · Verify reload', 'After reloading, the table still shows Stationery at 125.50, confirming this local entry persisted.');

  const exportButton = page.getByRole('button', { name: 'Export CSV', exact: true });
  await guide.explain(exportButton, 'Step 3 · Export', 'Export the saved notebook, then inspect the downloaded file itself to check the amount it contains.');
  const downloadWait = page.waitForEvent('download');
  await guide.click(exportButton);
  const download = await downloadWait;
  const downloadedPath = path.join(outDir, 'expenses.csv');
  await download.saveAs(downloadedPath);
  const csv = await fs.readFile(downloadedPath, 'utf8');
  if (!csv.startsWith('Expense,Amount\n') || !csv.includes('"Stationery",126')) {
    throw new Error(`Unexpected exported CSV contents: ${JSON.stringify(csv)}`);
  }
  await guide.finding('The downloaded CSV contains Stationery,126 although the saved table shows 125.50.');
  await guide.say('Export result', 'The downloaded expenses.csv contains Stationery,126; it rounds the saved 125.50 amount to a whole number.');
};
