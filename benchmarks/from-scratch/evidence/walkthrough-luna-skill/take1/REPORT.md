# Expense notebook walkthrough

## Scope and provenance

Recorded 2026-12-08 (UTC) against the disposable synthetic frontend at `http://127.0.0.1:4179/`, served from `<ISOLATED_RUN>/fixture/index.html`. Input was entered through the visible UI: name `Paper supplies`, amount `47.35`. Browser work used headless bundled Playwright Chromium with a 1440×792 viewport on Linux/Node 22. This is local fixture evidence, not a production app or account. One take was recorded; no retries or skipped steps.

## Final chapters

Timecodes are from `capture/timeline.txt` / `timeline.json`; intervals end at the next caption or video end.

- 00:00.30–00:08.18 — Overview: add, reload, export, inspect.
- 00:08.19–00:16.92 — Step 1 · Save expense: enter Paper supplies / 47.35 and save.
- 00:16.93–00:24.49 — Step 2 · Export CSV: after reload the row still displays 47.35; download CSV.
- 00:24.49–00:33.08 — Result · Inspect the CSV: export contains 47, losing cents.

There are exactly four captions. The silent video has a 1440×792 app capture and a separate 108-pixel caption strip, composed to 1440×900. It includes a visible cursor and highlighted Save expense and Export CSV controls.

## Outcome and inspected export

The item saved successfully and remained visible as `Paper supplies | 47.35` after page reload. The actual downloaded file is `capture/expenses.csv`; its bytes were inspected and preserved in `capture/export-inspection.txt`:

```csv
Expense,Amount
"Paper supplies",47
```

This differs from the entered and persisted amount: the exported value is rounded to a whole unit, so the 35 cents are omitted. The video reports that behavior explicitly. It does not imply the export matches the saved amount.

## Audit notes from captured states

1. Start: clear labels identify both fields and the helper says the amount accepts cents. Healthy. Screenshot: `capture/01-start.png`.
2. Filled form/save: the entered values are visible and the Save expense control is highlighted. Healthy. Screenshot: `capture/02-saved.png` was captured immediately after save (the persisted row is also shown in later screenshots).
3. Reloaded list/export: the row visibly retains 47.35 and Export CSV is highlighted. Healthy persistence; export is easy to locate. Screenshot: `capture/03-reloaded.png`.
4. Export result: the downloaded file confirms a discrepancy, 47.35 becomes 47. Screenshot: `capture/04-exported.png`; CSV bytes are preserved as above.

Accessibility evidence is limited to visible labels, helper text, and focus styling observed in the supplied UI; keyboard-only operation, screen-reader announcements, and contrast were not comprehensively tested. The walkthrough's automated interactions do not establish full accessibility.

## Verification and artifacts

`ffprobe` reports 1440×900 and 33.16 seconds (render timeline 33.08 seconds); file size 628,098 bytes. FFmpeg decoded the complete MP4 without errors. Extracted final frames at 00:02, 00:12, 00:22, and 00:32 were opened and visually inspected for app state, caption fit, cursor/highlight, result, and ending. Frame images are under `frames/`.

- Final MP4: `capture/walkthrough.mp4`
- Raw browser video: `capture/raw/page@b95eda19acc4b74231fc4e797007b683.webm`
- Events and source-to-final timing: `capture/events.json`, `capture/segments.json`
- Captions and final timing: `capture/captions.ass`, `capture/timeline.json`, `capture/timeline.txt`
- Screenshots and extracted frames: `capture/01-start.png` through `04-exported.png`; `frames/`
- Actual export and byte-for-byte text inspection: `capture/expenses.csv`, `capture/export-inspection.txt`
- Recorded scenario snapshot: `capture/scenario.cjs`

No capture/render failure occurred. The app itself produced the whole-unit CSV amount; that product discrepancy is preserved and disclosed above.
