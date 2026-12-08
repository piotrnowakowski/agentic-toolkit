---
name: browser-demo-recorder
description: Record a real browser flow with the bundled Playwright recorder for PR evidence, bug reproduction, demos or “show it works” requests. Use before writing a custom video recorder. For still images use before-after-screenshots; for captioned tutorials use feature-walkthrough.
metadata:
  version: "1.4.2"
---

# Browser Demo Recorder

Use `scripts/record_demo.cjs` for every recorded flow. It owns browser setup, video capture, conversion and evidence. Write only the interaction scenario. A recording alone does not require Product Design or audit skills; load supporting review guidance only for an explicitly requested review.

Use one explicit absolute artifact root for every command and file; a command’s working directory does not persist to later calls. Inspect the known target URL or supplied source path before searching unrelated workspaces. Before delivery, check every linked file exists inside that artifact root.

## Boundaries

Exercise the real frontend, backend, authentication, data and AI/tool calls involved. Do not fabricate responses, mock routes or turn a failed step into apparent success unless the user explicitly requests a mock/prototype. Preserve and report blockers. Recording permits ordinary browser interaction and disposable local test data; it does not authorize production writes, messages, publication, destructive cleanup or stopping shared services. Keep credentials and unrelated private data out of view. Respect verification challenges; do not bypass them.

## One take

1. Infer URL, persona and flow from the task/repository. Reuse healthy services; record the identity of any service you start. Ask only for consequential missing choices.
2. Put scenario and evidence in an ignored `output/browser-demo-recording/` directory, unless the task supplies a location. Use a new `--name` per take; existing takes are refused, not overwritten. If the scenario writes screenshots/downloads, use a new take subdirectory too: changing the name protects helper files, not scenario-owned filenames.
3. Write a CommonJS scenario with real locators and assertions. Run `node --check "<output>/scenario.cjs"` before capture and after repairs; fix syntax errors before opening the browser. This does not detect undefined variables or prove the flow works. Navigation belongs in the scenario when using `--script`; `--wait-for` only checks server readiness.
4. Run the helper, inspect the outcome and verify the actual artifact. Batch independent checks in one tool call when practical. Reuse returned evidence; do not repeatedly read helpers or metadata.
5. Deliver the verified video and truthful scope/limits. Quick PR evidence needs two or three sentences, no report file. For a requested demo/report/audit, read [report-template.md](references/report-template.md) once and save the report alongside the evidence.

Commands below use quoted placeholders and work in Bash or PowerShell. Replace paths and URL. Use `--headless` for local/CI; `--headed` for public sites or a requested visible browser.

```text
node --check "<output>/scenario.cjs"
node "<skill-dir>/scripts/record_demo.cjs" --script "<output>/scenario.cjs" --wait-for "http://localhost:3000/" --output-dir "<output>" --name "demo-01" --headless --summary
ffprobe -v error -show_entries format=duration,size -of json "<returned-video-path>"
ffmpeg -v error -y -ss 2 -i "<returned-video-path>" -frames:v 1 -update 1 "<output>/preview.png"
```

For captures/renders, use a command wait of about 30 seconds; if still running, wait around 30 seconds before checking again. Avoid one-second polling: every check adds another model turn without improving the video. Follow the tool’s running-task instructions and keep the user informed during long takes.

Run sequential commands only after checking the previous result. Bash: `set -e` for success-only sequences. PowerShell 7: `&&`; Windows PowerShell 5.1: check `$LASTEXITCODE` after each native command (`if ($LASTEXITCODE -ne 0) { throw 'Command failed' }`). Exit 2 means partial scenario evidence: inspect it before deciding to retry. Do not mistake a failed native command for success because the shell continued.

## Scenario API

```js
module.exports = async ({ page, context, step, highlight, screenshot, wait, finding }) => {
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await step('Save the new item');
  const save = page.getByRole('button', { name: 'Save', exact: true });
  await highlight(save);
  await save.click();
  await page.getByText('Saved', { exact: true }).waitFor();
};
```

- `page`, `context`: normal Playwright objects. Prefer role/label/test-ID locators, state waits and assertions. A text-only status has no child element: wait for its actual text (e.g. `page.getByRole('status').filter({ hasText: 'Saved' }).waitFor()`), not a descendant `:not(:empty)`. Start a download/event wait **before** the triggering click. Inspect actual downloaded contents.
- `step(text)`: timestamped on-screen label; `highlight(locator)`: recording overlay; `wait(ms)`: viewer pacing only, not readiness polling. Keep ordinary evidence clips around 15–60 seconds unless the task needs more.
- `screenshot(options)`: normal Playwright screenshot options, with recorder-owned overlays hidden for the capture and restored afterward. Use this for UI evidence, e.g. `await screenshot({ path: "<take>/mobile.png", fullPage: true })`; do not screenshot a caption covering the state being reviewed.
- `finding(category, message, details?)`: timestamped observation. Categories: `needs-work`, `crashed-or-broke`, `blocker`, `setup-noise`. Record what was observed; identify inferred causes as hypotheses.

`--summary` returns outcome, artifact paths, counts, observation types and the first ten findings. Full steps, technical observations and all findings remain in metadata/findings JSON. Inspect relevant details if counts indicate problems; do not assume `ok: true` means the product is correct. Without `--summary`, stdout retains the full metadata contract.

## Verification and failure

Check `ok`/`error`, nonzero video duration and size, then **open and inspect** a representative extracted frame showing the important state. Sample short clips within their measured duration. Choose the delivered path from that take’s returned `video` metadata; extract the inspected frame from this same file, and check its state agrees with the report. List retries and their outcomes; do not keep a hard-coded filename from an earlier take. Metadata must match the delivered take; partial evidence must be labelled partial. Report meaningful failures with timecodes; distinguish cancelled requests/setup noise from user-visible defects. Preserve prompts and summarize actual results for AI flows.

Retry only after correcting an identified setup/locator/recorder problem; keep earlier takes. Do not rerun to conceal a reproducible product failure or splice takes to imply success. WebM is valid fallback if FFmpeg is unavailable or conversion fails. The helper snapshots the scenario entrypoint; preserve its imported dependencies separately if they may change. Preserve raw/final video, scenario, metadata, findings and requested evidence. Remove only disposable temporaries you created; stop only your own processes.

Embed the verified video as `![Browser demo](/absolute/path/demo.mp4)` and link any saved report with Markdown. Publication/upload requires authorization. Use the host's supported attachment flow; never invent a CLI upload flag or commit videos to the repository.

## Optional setup

Playwright resolves from workspace, `PLAYWRIGHT_MODULE`, shared cache, then the helper installation. Chromium resolves from `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, `CHROME_PATH`, known Linux system paths, then Playwright's browser. Reuse existing installations; do not alter product dependencies automatically. For missing dependencies, Windows/Linux setup, public-site blockers or conversion options, read only the needed section of [advanced.md](references/advanced.md).

When delegating, provide this skill's path and helper path explicitly. Do not make a delegate rediscover the recorder.
