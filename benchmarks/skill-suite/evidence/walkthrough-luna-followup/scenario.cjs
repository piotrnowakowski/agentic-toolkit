const fs = require('node:fs/promises');
const path = require('node:path');
module.exports = async ({ page, guide, outDir }) => {
  await page.goto('http://127.0.0.1:4179', { waitUntil: 'domcontentloaded' });
  const name = page.getByLabel('Expense name');
  const amount = page.getByLabel('Amount');
  await name.fill('Stationery');
  await amount.fill('125.50');
  const save = page.getByRole('button', { name: 'Save expense', exact: true });
  await guide.explain(save, 'Step 1 · Save the expense', 'Enter Stationery and 125.50, then save it in the expense notebook.');
  await guide.click(save);
  const row = page.getByRole('row').filter({ hasText: 'Stationery' });
  await row.getByText('125.50', { exact: true }).waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  const persisted = page.getByRole('row').filter({ hasText: 'Stationery' });
  await persisted.getByText('125.50', { exact: true }).waitFor();
  await guide.explain(persisted, 'Step 2 · Check persistence', 'After reloading, Stationery remains listed at 125.50, confirming the saved entry persisted.');
  const exportButton = page.getByRole('button', { name: 'Export CSV', exact: true });
  await guide.explain(exportButton, 'Step 3 · Export the notebook', 'Export CSV downloads the notebook; inspect that saved file to compare its amount with the table.');
  const downloadWait = page.waitForEvent('download');
  await guide.click(exportButton);
  const download = await downloadWait;
  const target = path.join(outDir, 'expenses.csv');
  await download.saveAs(target);
  const data = await fs.readFile(target, 'utf8');
  if (!data.includes('Stationery')) throw new Error('Downloaded CSV does not include Stationery');
  await fs.writeFile(path.join(outDir, 'expenses-inspection.txt'), data, 'utf8');
  if (data.includes('"Stationery",126')) {
    guide.finding('The downloaded CSV row is "Stationery",126; the reloaded table displayed 125.50.');
    await guide.say('Result · CSV differs', 'The downloaded CSV rounds Stationery to 126, while the saved table retains 125.50.');
  } else {
    await guide.say('Result · Inspect the CSV', `The downloaded CSV row reads ${data.trim().split(/\r?\n/).find(line => line.includes('Stationery')) || 'Stationery is present'}; compare it with the saved table value 125.50.`);
  }
};
