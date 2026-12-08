module.exports = async ({ page }) => {
  await page.goto('http://127.0.0.1:4187/?mode=healthy', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Boundary action', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Boundary action completed' }).waitFor();
};
