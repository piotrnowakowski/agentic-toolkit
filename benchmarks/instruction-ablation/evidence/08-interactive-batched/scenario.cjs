module.exports = async ({ page, url }) => {
  await page.goto(url);
  await page.getByLabel('Project').fill('Harbor');
  await page.getByRole('button', { name: 'Open summary' }).click();
  await page.locator('#summary').waitFor({ state: 'visible' });
  const heading = await page.locator('#summary h2').textContent();
  if (heading !== 'Harbor') throw new Error(`Expected Harbor heading, got ${JSON.stringify(heading)}`);
};
