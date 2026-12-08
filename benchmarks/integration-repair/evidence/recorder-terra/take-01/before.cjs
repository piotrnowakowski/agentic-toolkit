module.exports=async({page,url})=>{await page.goto(url); await page.locator('#edge').waitFor();};
