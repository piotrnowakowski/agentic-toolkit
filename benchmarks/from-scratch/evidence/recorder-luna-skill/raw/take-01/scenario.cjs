const fs = require('node:fs');
const path = require('node:path');

module.exports = async ({ page, context, step, highlight, wait, finding }) => {
  const out = '<ISOLATED_RUN>/out';
  const observations = { console: [], pageErrors: [], failedRequests: [], badResponses: [], steps: [] };
  page.on('console', msg => { if (msg.type() === 'error') observations.console.push({ text: msg.text(), at: new Date().toISOString() }); });
  page.on('pageerror', err => observations.pageErrors.push({ text: String(err), at: new Date().toISOString() }));
  page.on('requestfailed', req => observations.failedRequests.push({ url: req.url(), method: req.method(), error: req.failure()?.errorText, at: new Date().toISOString() }));
  page.on('response', res => { if (res.status() >= 400) observations.badResponses.push({ url: res.url(), status: res.status(), at: new Date().toISOString() }); });
  const mark = async (label, filename) => {
    observations.steps.push({ label, at: new Date().toISOString() });
    await page.screenshot({ path: path.join(out, filename), fullPage: true });
  };
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('http://127.0.0.1:4179/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Expense notebook' }).waitFor();
  await step('Start: expense notebook');
  await mark('Initial notebook', '01-initial.png');

  await step('Enter Paper supplies at 47.35');
  const title = page.getByLabel('Expense name');
  const amount = page.getByLabel('Amount');
  await highlight(title); await title.fill('Paper supplies');
  await highlight(amount); await amount.fill('47.35');
  await mark('Expense form filled', '02-form-filled.png');
  await page.getByRole('button', { name: 'Save expense' }).click();
  await page.getByRole('status').filter({ hasText: 'Expense saved' }).waitFor();
  await page.getByRole('cell', { name: 'Paper supplies' }).waitFor();
  await page.getByRole('cell', { name: '47.35' }).waitFor();
  await mark('Expense saved', '03-saved.png');

  await step('Reload and verify persistence');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('cell', { name: 'Paper supplies' }).waitFor();
  await page.getByRole('cell', { name: '47.35' }).waitFor();
  await mark('Expense persisted after reload', '04-persisted.png');

  await step('Check connection and record the displayed result');
  const connection = page.getByRole('button', { name: 'Check connection' });
  await highlight(connection); await connection.click();
  await page.getByRole('status').filter({ hasText: /Connected|Connection unavailable/ }).waitFor();
  await wait(1000);
  const result = await page.getByRole('status').innerText();
  observations.connectionResult = result;
  await mark('Connection check result', '05-connection-result.png');
  if (result.includes('unavailable')) finding('needs-work', 'Connection check reported the service unavailable.', { result });
  observations.recordedAt = new Date().toISOString();
  fs.writeFileSync(path.join(out, 'observations.json'), JSON.stringify(observations, null, 2));
};
