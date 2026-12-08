module.exports = async ({ page, guide, outDir }) => {
  const fs = require('node:fs/promises');
  await page.goto('http://127.0.0.1:4179', { waitUntil: 'domcontentloaded' });
  const name = page.getByLabel('Expense name', { exact: true });
  const amount = page.getByLabel('Amount', { exact: true });
  await guide.explain(name, 'Step 1 · Enter expense', 'This guide saves Stationery at 125.50, verifies it after reload, and checks the downloaded CSV; enter the name and amount here.');
  await name.fill('Stationery');
  await amount.fill('125.50');
  const save = page.getByRole('button', { name: 'Save expense', exact: true });
  await guide.explain(save, 'Step 2 · Save', 'Choose Save expense to add this entry to the notebook.');
  await guide.click(save);
  await page.getByRole('row').filter({ hasText: 'Stationery' }).waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  const row = page.getByRole('row').filter({ hasText: 'Stationery' });
  await row.waitFor();
  const persisted = (await row.innerText()).replace(/\s+/g, ' ').trim();
  if (!persisted.includes('125.50')) throw new Error('Stationery amount did not persist after reload: ' + persisted);
  const exp = page.getByRole('button', { name: 'Export CSV', exact: true });
  await guide.explain(exp, 'Step 3 · Export', 'The Stationery entry remains after reload. Export CSV downloads the notebook for inspection.');
  const downloadPromise = page.waitForEvent('download');
  await guide.click(exp);
  const download = await downloadPromise;
  const csvPath = outDir + '/' + download.suggestedFilename();
  await download.saveAs(csvPath);
  const bytes = await fs.readFile(csvPath);
  const csv = bytes.toString('utf8');
  await fs.writeFile(outDir + '/export-inspection.txt', csv, 'utf8');
  if (!csv.includes('Stationery')) throw new Error('Downloaded CSV does not include Stationery');
  const amountText = csv.match(/\"Stationery\",([^\r\n]+)/)?.[1];
  if (amountText !== '125.50') {
    await guide.say('Export result', `The downloaded CSV shows Stationery at ${amountText}; this differs from the saved 125.50 amount.`, { kind: 'tip' });
  } else {
    await guide.say('Export result', 'The downloaded CSV contains Stationery at 125.50, matching the saved expense.');
  }
};
