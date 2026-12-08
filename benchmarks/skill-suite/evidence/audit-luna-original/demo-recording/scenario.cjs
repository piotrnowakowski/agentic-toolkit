module.exports = async ({ page, context, step, highlight, wait, finding }) => {
  const base = 'http://127.0.0.1:4179';
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await step('Start with an empty expense notebook');
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/01-empty.png' });

  await page.getByRole('button', { name: 'Save expense' }).click();
  await wait(300);
  await step('Submit the empty form');
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/02-empty-submit.png' });

  const title = page.getByLabel('Expense name');
  const amount = page.getByLabel('Amount');
  await title.fill('Cash float'); await amount.fill('0');
  await highlight(amount);
  await step('Try zero as an amount');
  await page.getByRole('button', { name: 'Save expense' }).click();
  await wait(300);
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/03-zero-saved.png' });
  finding('needs-work', 'Zero amount is accepted', 'Cash float at 0.00 appears in Saved expenses despite the instruction to enter an amount greater than zero.');

  await title.fill('Courier refund'); await amount.fill('-8.75');
  await step('Try a negative amount');
  await page.getByRole('button', { name: 'Save expense' }).click();
  await wait(300);
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/04-negative-saved.png' });
  finding('needs-work', 'Negative amount is accepted', 'Courier refund at -8.75 is saved as an expense.');

  await title.fill('Stationery'); await amount.fill('12.34');
  await step('Save an expense containing cents');
  await page.getByRole('button', { name: 'Save expense' }).click();
  await wait(300);
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/05-cents-saved.png' });

  await title.fill('Taxi'); await amount.fill('24.99');
  await step('Double-click save to check duplicate submission');
  const save = page.getByRole('button', { name: 'Save expense' });
  await save.dblclick({ delay: 50 });
  await wait(300);
  const taxiRows = await page.locator('tbody tr').filter({ hasText: 'Taxi' }).count();
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/06-double-submit.png' });
  if (taxiRows > 1) finding('needs-work', 'Rapid double-click creates duplicate expenses', `${taxiRows} Taxi rows appeared after one double-click.`);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await step('Reload and verify saved rows persist');
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/07-reloaded.png' });

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  await download.saveAs('<WORK>/runs/audit-luna-original/exports/expenses.csv');
  await step('Export the expense notebook to CSV');
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/08-export.png' });

  await page.getByRole('button', { name: 'Check connection' }).click();
  await page.getByRole('status').waitFor({ state: 'visible' });
  await wait(250);
  await step('Check connection failure recovery');
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/09-connection.png' });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await step('Check phone layout and keyboard focus');
  await page.screenshot({ path: '<WORK>/runs/audit-luna-original/screenshots/10-mobile-focus.png', fullPage: true });
  const focused = await page.evaluate(() => ({ tag: document.activeElement.tagName, id: document.activeElement.id, name: document.activeElement.getAttribute('aria-label') }));
  if (focused.tag === 'INPUT' && !focused.id && !focused.name) finding('needs-work', 'Keyboard-focused input has no accessible name', 'An unnamed focused input was observed.');
};
