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

```text
node "<skill-dir>/scripts/before_after.cjs" shot --script "scenario.cjs" --url "http://localhost:3000" --crop "#results" --out "<output-dir>/before.png"
```

Wait for visible state or navigation with locators, not fixed sleeps. Keep credentials in environment variables. A base-branch worktree or a known base deployment can supply the before state when the change is already made; record which version and environment each side uses.

## Backend evidence

Show the user-visible effect where possible. Otherwise capture the relevant command output on each version and render it with `text --file ... --out ...`. Preserve the command's exit status: an image of command output is not proof of success. `--lines` limits the tail (default 50).

## Capture options and failures

Viewport defaults to `--width 1280 --height 800`, with 2× pixel density and `--locale en-US`. The application may also require a language cookie or URL. `--pad 60` controls padding around a marked element when no crop is given. Use `--timeout <ms>` for locator waits.

An invisible selector or a mark outside the crop is an error. Correct the state, crop or viewport; do not silently substitute a full-page screenshot. Use `node "<skill-dir>/scripts/before_after.cjs" --help` for the CLI contract, and inspect implementation details only if that does not resolve the problem.

## Linux and Windows dependencies

Use one shared skill folder on both platforms; keep `SKILL.md`, `scripts/`, `references/` and `agents/` together. The Node helper and CommonJS navigation contract are the same. Shell syntax and installed browser paths differ.

Playwright lookup: workspace, `PLAYWRIGHT_MODULE`, shared cache, then the helper's module resolution. The default cache is `<home>/.cache/agent-tools/playwright` on either OS, or `<XDG_CACHE_HOME>/agent-tools/playwright` when that variable is set. Install only if no existing module is available:

```text
npm install --prefix "<absolute-cache-dir>" playwright
node "<absolute-cache-dir>/node_modules/playwright/cli.js" install chromium
```

Replace `<absolute-cache-dir>` with that machine's cache path. To reuse Playwright elsewhere, set its module-directory path in the current shell:

```bash
# Linux / Bash
export PLAYWRIGHT_MODULE="/absolute/path/to/node_modules/playwright"
```

```powershell
# Windows / PowerShell
$env:PLAYWRIGHT_MODULE = 'C:\absolute\path\to\node_modules\playwright'
```

The helper prefers `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, `CHROME_PATH`, known Linux Chromium/Chrome paths, then Playwright's installed browser. On Windows, use the installed Playwright Chromium or point either override at an existing browser executable. Overrides are executable file paths, not command strings.

Use the host's supported execution tool. For Windows PowerShell 5.1, stop after a failed native command explicitly:

```powershell
node '<skill-dir>/scripts/before_after.cjs' selftest
if ($LASTEXITCODE -ne 0) { throw "Screenshot helper failed: $LASTEXITCODE" }
```

Use the same check after each dependent Node command in that shell. PowerShell 7 supports `&&` chains; Bash supports `set -e`. Do not continue to composition after a failed capture, because an older image could otherwise be reused. `selftest` checks capture, composition, terminal output and a missing selector. Dependency setup is not needed on every run.

## Sharing PR evidence

Use the PR's before/after section, with a sentence explaining each state, environment and version. Include short steps a reviewer can use to reproduce the change. Use the tools supported by the host for attachments; do not commit private application screenshots or assume a CLI supports attachment flags.
