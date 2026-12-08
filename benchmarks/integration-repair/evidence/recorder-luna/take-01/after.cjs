module.exports = async ({ page, url }) => {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Boundary action' }).click();
  await page.getByRole('status').filter({ hasText: 'Boundary action completed' }).waitFor();
};
