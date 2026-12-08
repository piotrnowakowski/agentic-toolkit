const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

module.exports = async ({ page, guide, outDir }) => {
  await page.goto('http://127.0.0.1:4179/', { waitUntil: 'domcontentloaded' });
  const name = page.getByLabel('Expense name', { exact: true });
  await guide.explain(name, 'Step 1 · Add an expense', 'Enter Stationery and 125.50, then save it to the expense list.');
  await name.fill('Stationery');
  await page.getByLabel('Amount', { exact: true }).fill('125.50');
  const save = page.getByRole('button', { name: 'Save expense', exact: true });
  await guide.explain(save, 'Step 2 · Save and reload', 'Save the entry, then reload to check that the name and cents remain stored.');
  await guide.click(save);
  let row = page.getByRole('row').filter({ hasText: 'Stationery' });
  await row.getByText('125.50', { exact: true }).waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  row = page.getByRole('row').filter({ hasText: 'Stationery' });
  await row.getByText('125.50', { exact: true }).waitFor();
  await guide.explain(page.getByRole('button', { name: 'Export CSV', exact: true }), 'Step 3 · Export the list', 'The reloaded table keeps 125.50. Export CSV to check whether the downloaded amount matches.');

  const downloadPromise = page.waitForEvent('download');
  await guide.click(page.getByRole('button', { name: 'Export CSV', exact: true }));
  const download = await downloadPromise;
  const csvPath = path.join(outDir, 'expenses.csv');
  await download.saveAs(csvPath);
  const csv = fs.readFileSync(csvPath, 'utf8');
  const matchingLine = csv.split(/\r?\n/).find(line => line.includes('Stationery'));
  if (!matchingLine) throw new Error('Downloaded CSV did not include Stationery: ' + csv);
  const inspectionPath = path.join(outDir, 'expenses-inspection.txt');
  fs.writeFileSync(inspectionPath, csv, 'utf8');
  await page.goto(pathToFileURL(inspectionPath).href, { waitUntil: 'load' });
  const displayed = await page.locator('body').innerText();
  if (!displayed.includes(matchingLine)) throw new Error(`Opened downloaded file did not visibly contain ${matchingLine}: ${displayed}`);
  if (matchingLine !== '"Stationery",125.50') {
    guide.finding(`CSV amount differs from the saved table: ${matchingLine}; table showed 125.50.`);
  }
  await guide.say('Result · Inspect the CSV', `The downloaded CSV shows ${matchingLine}; the table showed 125.50, so the export rounded the cents.`);
};
