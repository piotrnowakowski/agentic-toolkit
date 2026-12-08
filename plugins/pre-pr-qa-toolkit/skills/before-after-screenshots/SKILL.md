---
name: before-after-screenshots
description: Capture cropped, marked before/after UI screenshots, compose a labelled comparison, or render terminal output as an image. Use for visual change evidence; use browser-demo-recorder for video.
metadata:
  version: "1.1.0"
---

# Before / after screenshots

Use `scripts/before_after.cjs` relative to this skill folder. It handles Chromium, 2× captures, cropping, red outlines and labels. The commands below are enough for ordinary use; read the implementation only when diagnosing a failure or changing the helper.

## Capture and compose

Use the same view, inputs and language on both sides: before is the app without the change, after is the app with it. Capture before editing when possible; otherwise use the base version. Use the real app and data unless the user requests a synthetic example. Never fabricate a successful state.

```bash
shot="<skill-dir>/scripts/before_after.cjs"
out="/tmp/before-after"  # choose a task-specific output directory
node "$shot" shot --url http://localhost:3000/inventory --crop main --out "$out/before.png"
node "$shot" shot --url http://localhost:3001/inventory --crop main --mark '#export' --out "$out/after.png"
node "$shot" pair --before "$out/before.png" --after "$out/after.png" --out "$out/pair.png"
```

Run dependent commands in one shell call with `set -e` so an error stops the sequence. For a short run, allow the execution tool its normal completion window instead of repeatedly polling after one second. Preserve errors and inspect the resulting images; fewer calls must not skip verification.

- `--crop` and `--mark` accept Playwright selectors. With only `--mark`, the crop includes 60 px padding (`--pad`). Omit the mark on a side where the control does not exist.
- Missing/hidden selectors fail; fix the selector or state, not the failure check. `--timeout` is in milliseconds (default 15000).
- `--width 1280 --height 800` and locale `en-US` are defaults. Match application language too. JSON output contains artifact paths and dimensions.
- For terminal evidence: `node "$shot" text --file test-output.txt --out terminal.png`. This strips ANSI escapes and keeps the last 50 lines (`--lines`).

## Views that need interaction

Use `shot --script scenario.cjs --url BASE --crop SELECTOR --mark SELECTOR --out FILE`. The CommonJS module exports `async ({ page, context, url }) => { ... }`; it opens `url`, performs app-specific actions, and waits/asserts the visible result before returning. The helper owns browser setup and capture. This contract is sufficient for ordinary click/fill scenarios; the reference has a longer authentication example and dependency troubleshooting.

## Inspect and deliver

Open the comparison image. Verify matching states, readable labels, the outline location, no clipping and no private data. Inspect a terminal image too if one was requested. Report actual artifacts, environment/version and any blockers. Keep PR evidence outside tracked files; use the host's supported attachment mechanism when sharing, not an assumed CLI flag.

For authenticated navigation, backend evidence, dependency setup or additional capture options, read [references/advanced.md](references/advanced.md) only as needed. When delegating, provide the skill and helper paths.
