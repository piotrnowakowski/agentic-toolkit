module.exports = async ({ page, step, highlight, wait }) => {
  await step("Open the expense notebook");
  await page.goto("http://127.0.0.1:4179/", { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Expense notebook" }).waitFor();
  await wait(900);

  const name = page.getByLabel("Expense name");
  const amount = page.getByLabel("Amount");
  await highlight(name);
  await step("Enter Stationery");
  await name.fill("Stationery");
  await wait(400);
  await highlight(amount);
  await step("Enter amount 125.50");
  await amount.fill("125.50");
  await wait(500);

  const expenseRow = page.getByRole("row").filter({ hasText: "Stationery" });
  await highlight(page.getByRole("button", { name: "Save expense" }));
  await step("Save the expense");
  await page.getByRole("button", { name: "Save expense" }).click();
  await expenseRow.waitFor({ state: "visible" });
  const savedRow = (await expenseRow.innerText()).replace(/\s+/g, " ").trim();
  await wait(900);

  await step("Reload and verify Stationery remains saved at 125.50");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expenseRow.waitFor({ state: "visible" });
  const persistedRow = (await expenseRow.innerText()).replace(/\s+/g, " ").trim();
  if (!persistedRow.includes("125.50")) {
    throw new Error(`Expense did not persist with the expected amount: ${persistedRow}`);
  }
  await wait(900);

  const connection = page.getByRole("button", { name: "Check connection" });
  await highlight(connection);
  await step("Check connection");
  await connection.click();
  const status = page.getByRole("status");
  await page.waitForFunction(() => {
    const text = document.querySelector('[role="status"]')?.textContent?.trim() || "";
    return text.length > 0;
  });
  const result = (await status.innerText()).trim();
  await step(`Connection check result: ${result}`);
  await wait(1800);
};
