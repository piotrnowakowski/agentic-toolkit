const assert = require('node:assert/strict');

module.exports = async ({ page, url }) => {
  await page.goto(url);
  await page.getByLabel('Project').fill('Harbor');
  await page.getByRole('button', { name: 'Open summary' }).click();
  const summary = page.locator('#summary');
  await summary.waitFor({ state: 'visible' });
  assert.equal(await summary.getByRole('heading').innerText(), 'Harbor');
};
