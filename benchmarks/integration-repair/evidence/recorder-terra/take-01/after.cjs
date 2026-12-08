module.exports=async({page,url})=>{await page.goto(url); await page.locator('#edge').click(); await page.getByRole('status').getByText('Boundary action completed').waitFor();};
