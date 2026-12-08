---
name: feature-walkthrough
description: Record a real feature as a guided video with readable on-screen captions, a visible cursor, highlighted controls and a verified MP4. Use for tutorial or step-by-step feature walkthrough requests; captions are silent unless voiceover is requested.
metadata:
  version: "1.2.1"
---

# Feature Walkthrough

Use this skill's `record.cjs` and `render.cjs`. Write only the scenario. The capture/render pipeline owns browser setup, cursor/highlights, captions, idle cuts and final timing. Common API and checks are below; read [style-and-scenario.md](references/style-and-scenario.md) only for additional style examples or setup. Do not load the generic recorder or Product Design for a walkthrough alone; this pipeline is self-contained. Load audit guidance only if an audit is also requested.

Use one explicit absolute artifact root for every command and file; a command’s working directory does not persist to later calls. Inspect the known target URL or supplied source path before searching unrelated workspaces. Before delivery, check every linked file exists inside that artifact root.

## Boundaries and plan

Record the real frontend, backend, authentication, AI calls and output. No fabricated responses, mocks or invisible shortcuts unless explicitly requested. Preserve blockers and partial takes. Recording does not authorize production writes, deployment, code changes, messages or publication. Use disposable local data, preserve existing services, and keep secrets/private unrelated content out of view. Stop only processes you started.

Infer feature, URL, environment, language and input from the task; ask only for consequential missing choices. Plan goal → actions → visible result → inspected output. Use the UI's language unless specified. Preserve exact requested input values, including punctuation; assert them after entry and reload rather than shortening names for narration. Source inputs and example outputs must remain distinct. For exports, inspect the **actual downloaded artifact**. Describe only capabilities actually exercised; a visible control is not proof it works.

## Record and render

Use a new ignored `output/browser-demo-recording/<feature>-<take>/` per take (or the task's chosen location). Create its parent; `record.cjs` creates the **new** capture directory and refuses existing ones.

```text
node "<skill-dir>/scripts/record.cjs" "<run>/scenario.cjs" "<run>/capture"
node "<skill-dir>/scripts/render.cjs" "<run>/capture/events.json"
ffprobe -v error -show_entries format=duration,size:stream=width,height -of json "<run>/capture/walkthrough.mp4"
ffmpeg -v error -i "<run>/capture/walkthrough.mp4" -f null -
```

For captures/renders, use a command wait of about 30 seconds; if still running, wait around 30 seconds before checking again. Avoid one-second polling: every check adds another model turn without improving the video. Follow the tool’s running-task instructions and keep the user informed during long takes.

These quoted commands work in Bash and PowerShell. Check each result before continuing. Bash: `set -e` for success-only sequences; PowerShell 7: `&&`; PowerShell 5.1: check `$LASTEXITCODE` after each native command and throw on nonzero. Capture exit 2 preserves a partial take: inspect `events.json`; rendering it does **not** make the scenario successful. A rehearsal must deliberately stop before costly/consequential actions and stays labelled rehearsal.

```js
module.exports = async ({ page, context, guide, outDir, readCSV, rehearsal }) => {
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await guide.say('Welcome', 'This guide shows how to save an item and check the result.');
  const save = page.getByRole('button', { name: 'Save', exact: true });
  await guide.explain(save, 'Save', 'Choose Save after checking the details.');
  if (rehearsal) return; // Only when this is the intended rehearsal boundary.
  await guide.click(save);
  await page.getByText('Saved', { exact: true }).waitFor();
  await guide.say('Result', 'The saved confirmation is now visible.');
};
```

Guide methods:

- `say(label, text, {kind, ms}?)`: caption and reading hold; kind `step`/`tip`/`wait`. Default holds account for playback speed. Do not shorten them merely to finish sooner.
- `explain(locator, label, text, options?)`: visible cursor/highlight plus explanation; fails for invisible targets.
- `click(locator)`: highlighted real click. Use unique role/label/test-ID locators and actual-state assertions.
- `waitFor(label, text, asyncOperation)`: readable wait caption and explicitly marked idle cut. Assert completion inside the operation; failed waits stay visible.
- `finding(message)`: observed issue at raw time, not an asserted root cause.

When a nonblocking product discrepancy is observed, keep the evidence, log `guide.finding(...)`, and explain it in the reserved result caption. Do not abort only because an inspected value differs from the intended value when the requested task is to show and explain the actual outcome. Do not change an assertion to the known incorrect value and call the product correct. Stop and label partial only when further steps cannot be exercised truthfully.

The scenario’s `readCSV(file)` returns parsed rows, including the header, preserving quoted names, embedded commas/newlines and exact field strings. Compare the intended row/column to the requested input; do not compare raw CSV line substrings.

For downloads, start `page.waitForEvent('download')` before clicking, then save under `outDir` and inspect contents. CSV may download again when opened with `page.goto(fileURL)`; inspect its bytes directly, or display a labelled byte-for-byte `.txt` copy for the recording. If showing a derived text preview, use legible text (at least 24px at the capture resolution), not the browser’s tiny default plain-text view. Keep the original file and disclose the preview; never manufacture a replacement result. Count both `say` and `explain` toward the requested caption count. Write the caption plan before recording and reserve its **last caption for the inspected result**, including any discrepancy; do not append an extra result caption beyond the budget or narrate the same action twice. Use 12–28 words per caption, one point each. Explain action, purpose and observed result; do not claim an absent highlight/completion. Duration follows the flow, not a fixed chapter count.

## Verify and deliver

The 1440×792 capture gains a separate 108-pixel caption strip (1440×900 MP4); overlays are recording aids. Default speed is 1.15× (`GUIDE_SPEED` override); keep readable holds. Cut only marked idle waits with a visible explanation. The recorder snapshots the scenario entrypoint in the capture directory; preserve imported dependencies separately if they may change. Preserve raw video, events, `segments.json` and final timelines. Caption corrections belong in a copy of events, with a disclosed correction history; never rewrite source evidence.

Check events outcome, final duration/dimensions/size and FFmpeg decode. Batch these independent checks where practical. Extract and **inspect** frames at intro, action, result, cut boundaries, export and ending as applicable; check caption fit/timing, cursor, highlights and modals. Include a post-navigation/reload interaction in frame review when the flow navigates; use `guide.explain`/`guide.click` again on the new page so aids are recreated. State whether verification used sampled frames or full playback.

Save `REPORT.md`: environment/date/revision, scope and input provenance; completed/skipped steps; prompts/results; chapters from **final** `timeline.json`/`.txt`; inspected outputs; findings with final timecodes; limitations/corrections/separate takes; artifact checks. Map raw evidence through `segments.json`; raw timecodes change after cuts/speedup. Deliver only the MP4 checked for the reported take; list earlier takes and verify the linked path matches the final timeline and inspected frames. Deliver the verified MP4 as `![Feature walkthrough](/absolute/path/walkthrough.mp4)` and link the report with Markdown. Upload/publish only when authorized. Preserve partial evidence and final artifacts; clean only your own disposable temporaries.

## Setup only when needed

Reuse installed Playwright (`PLAYWRIGHT_MODULE` can name its module directory), Chromium, FFmpeg and ffprobe. FFmpeg needs libx264 and libass/subtitles; fonts must be available. Do not change product dependencies automatically. Platform setup and overrides are in [style-and-scenario.md](references/style-and-scenario.md).
