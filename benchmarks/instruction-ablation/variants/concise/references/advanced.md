# Additional screenshot workflows

## Navigation or authentication

Use one CommonJS scenario on both sides, passing each base URL with `--url`:

```js
module.exports = async ({ page, context, url }) => {
  await page.goto(`${url}/login`);
  await page.getByLabel("Email").fill(process.env.DEMO_EMAIL);
  await page.getByLabel("Password").fill(process.env.DEMO_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.goto(`${url}/inventory`);
  await page.getByRole("tab", { name: "Results" }).click();
};
```

```bash
node "$shot" shot --script scenario.cjs --url http://localhost:3000 \
  --crop '[data-testid="results"]' --out "$out/before.png"
```

Wait for visible state or navigation with locators, not fixed sleeps. Keep credentials in environment variables. A base-branch worktree or a known base deployment can supply the before state when the change is already made; record which version and environment each side uses.

## Backend evidence

Show the user-visible effect where possible. Otherwise capture the relevant command output on each version and render it with `text --file ... --out ...`. Preserve the command's exit status: an image of command output is not proof of success. `--lines` limits the tail (default 50).

## Capture options and failures

Viewport defaults to `--width 1280 --height 800`, with 2× pixel density and `--locale en-US`. The application may also require a language cookie or URL. `--pad 60` controls padding around a marked element when no crop is given. Use `--timeout <ms>` for locator waits.

An invisible selector or a mark outside the crop is an error. Correct the state, crop or viewport; do not silently substitute a full-page screenshot. Use `node "$shot" --help` for the CLI contract, and inspect implementation details only if that does not resolve the problem.

## Dependencies

Playwright lookup: workspace, `PLAYWRIGHT_MODULE`, shared cache, then the helper's module resolution. Install once if unavailable:

```bash
npm i --prefix "${XDG_CACHE_HOME:-$HOME/.cache}/agent-tools/playwright" playwright
```

The helper prefers `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, `CHROME_PATH`, system Chromium or Chrome, then Playwright's installed browser. Install a browser runtime if none is present. `node "$shot" selftest` checks capture, composition, terminal output and a missing selector. Dependency setup is not needed on every run.

## Sharing PR evidence

Use the PR's before/after section, with a sentence explaining each state, environment and version. Include short steps a reviewer can use to reproduce the change. Use the tools supported by the host for attachments; do not commit private application screenshots or assume a CLI supports attachment flags.
