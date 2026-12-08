module.exports = async ({ page, step, highlight, wait, finding }) => {
  // The recorder creates an isolated browser context; start with an empty notebook.
  await page.addInitScript(() => {
    if (sessionStorage.getItem('benchmarkInitialized') !== 'yes') {
      localStorage.removeItem('expenses');
      sessionStorage.setItem('benchmarkInitialized', 'yes');
    }
  });
  await step('Open the expense notebook');
  await page.goto('http://127.0.0.1:4179/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Expense notebook' }).waitFor();
  await wait(700);

  await step('Create Stationery for 125.50');
  const name = page.getByRole('textbox', { name: 'Expense name' });
  const amount = page.getByRole('spinbutton', { name: 'Amount' });
  await highlight(name);
  await name.fill('Stationery');
  await highlight(amount);
  await amount.fill('125.50');
  const save = page.getByRole('button', { name: 'Save expense' });
  await highlight(save);
  await save.click();
  await page.getByRole('status').getByText('Expense saved', { exact: true }).waitFor();
  let row = page.getByRole('row').filter({ hasText: 'Stationery' });
  await row.getByText('125.50', { exact: true }).waitFor();
  await highlight(row);
  await wait(1200);

  await step('Reload and verify the saved expense');
  await page.reload({ waitUntil: 'domcontentloaded' });
  row = page.getByRole('row').filter({ hasText: 'Stationery' });
  await row.getByText('125.50', { exact: true }).waitFor();
  await highlight(row);
  await wait(1400);

  await step('Check connection and show the result');
  const check = page.getByRole('button', { name: 'Check connection' });
  await highlight(check);
  await check.click();
  await page.waitForFunction(() => Boolean(document.querySelector('[role="status"]')?.textContent.trim()));
  const result = (await page.getByRole('status').innerText()).trim();
  await step(`Connection result shown by app: ${result}`);
  if (result !== 'Connected') {
    finding('needs-work', 'Connection check reported unavailable', result);
  }
  await wait(1800);
};
