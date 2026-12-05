---
name: before-after-screenshots
description: Make the BEFORE/AFTER screenshots every pull request needs, with one bundled Playwright script that crops to the changed element, draws a red box, and joins both sides into one labelled image; it also turns terminal or test output into an image for backend changes. Use whenever you open or update a PR, are asked for a screenshot, proof or evidence of a UI change ("zrób screena", "pokaż przed i po", "dowód do PR"), want to see how a page looks after an edit, or are about to write a Playwright or Puppeteer screenshot script by hand. Also use it when `preview_snapshot` fails or reports no frames. For video use browser-demo-recorder.
metadata:
  version: "1.0.0"
---

# Before / after screenshots

A reviewer should see what changed without reading code. That takes two pictures of the same view, cropped to the change, with the change marked. `scripts/before_after.cjs` does the cropping, the 2x scale, the red box and the labels, so do not write your own Playwright screenshot code.

`<skill-dir>` is the directory containing this SKILL.md.

## Get the two states

- **Before** is the app without the change, **after** is the app with it. Same page, same input, same language. The script sets the browser locale to `en-US`; if the app keeps its language in a cookie or the URL, set English in the scenario.
- The cheapest moment for "before" is before you edit anything. If you load this skill at the start of UI work, take the "before" shot first.
- If the change is already made, run the base branch in a second worktree outside the repo on another port, or use the shared dev deployment when it still runs the base version. Say in the PR which one you used.
- Use the real app and real data. Do not mock a response to make either side look right.

## Commands

```bash
shot="<skill-dir>/scripts/before_after.cjs"
out="$(git rev-parse --show-toplevel)/output/before-after"   # use a temp folder if /output/ is not git-ignored

# One side. --crop is the area to cut out, --mark is the changed element (red box).
node "$shot" shot --url http://localhost:3000/inventory --crop "main" --out "$out/before.png"
node "$shot" shot --url http://localhost:3001/inventory --crop "main" --mark "role=button[name='Export CSV']" --out "$out/after.png"

# Join them: adds "BEFORE: without this PR" and "AFTER: with this PR".
node "$shot" pair --before "$out/before.png" --after "$out/after.png" --out "$out/before-after.png"
```

- `--mark` and `--crop` take any Playwright selector (CSS, `text=...`, `role=...`, `data-testid=...`).
- With only `--mark`, the crop is the marked element plus 60 px on each side (`--pad`).
- Leave `--mark` out on the side where the element does not exist yet, and give the same `--crop` on both sides so the pictures line up.
- A missing or hidden element is an error, not a silent full-page shot. Fix the selector or the state.
- The script prints JSON with the file path and pixel size. Run `node "$shot" selftest` if Playwright does not start.

### When the view needs steps

Write one CommonJS scenario and run it for both sides with a different `--url`:

```js
// output/before-after/scenario.cjs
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
node "$shot" shot --script "$out/scenario.cjs" --url http://localhost:3000 --crop "[data-testid='results']" --out "$out/before.png"
```

Wait for state with locators (`waitFor`, `waitForURL`), not fixed delays. Keep credentials in environment variables, not in the scenario file.

### No visible change (backend, logic, tests)

Show the user-visible effect if there is one (an API response rendered in the UI, a chat answer). Otherwise save the command output to a file on each side and render it:

```bash
npm test -- export.test.ts > "$out/before.txt" 2>&1   # on the base branch
node "$shot" text --file "$out/before.txt" --out "$out/before.png"
```

`text` keeps the last 50 lines (`--lines`) and strips colour codes.

## Check, then attach

1. Open `before-after.png` with the file-read tool. Check that the red box sits on the change, both sides show the same view, and no credentials or personal data are visible.
2. Put it in the PR body's `## Before / after` section, alone in its own paragraph, and upload with `gh pr edit <n> --body-file body.md --attach ./before-after.png`. Never commit the image.
3. Add one sentence per side: what is visible and where it was captured (environment, date, commit). End the section with **What we can show**: the shortest steps to demonstrate the change live.

## Delegating

Subagents do not load skills on their own. When you hand this work to a subagent, give it the skill name and the script path in the brief.

## Dependencies

Playwright is looked up in the workspace, then `PLAYWRIGHT_MODULE`, then the shared cache `~/.cache/agent-tools/playwright` (the same one browser-demo-recorder uses). If none exists, install once into the shared cache, not into the product repository:

```bash
npm i --prefix "${XDG_CACHE_HOME:-$HOME/.cache}/agent-tools/playwright" playwright
```
