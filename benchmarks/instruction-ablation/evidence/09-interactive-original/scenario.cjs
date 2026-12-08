const assert = require('node:assert/strict');
module.exports = async ({ page, url }) => {
  await page.goto(url, { waitUntil: 'load' });
  await page.getByLabel('Project').fill('Harbor');
  await page.getByRole('button', { name: 'Open summary' }).click();
  await page.locator('#summary').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#summary h2').innerText(), 'Harbor');
};
