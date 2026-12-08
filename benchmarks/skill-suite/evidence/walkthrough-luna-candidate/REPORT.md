# Stationery expense walkthrough

- **Environment/date:** Linux, headless Chromium, local synthetic fixture at `http://127.0.0.1:4179`; 2026-12-08.
- **Revision:** Not recorded by the fixture or capture pipeline.
- **Scope and input:** Created one disposable expense through the visible UI: `Stationery`, `125.50`. Reloaded the page and confirmed the visible row retained `125.50`. Clicked **Export CSV**, saved the actual download as `capture-3/expenses.csv`, and inspected its bytes. No voiceover.
- **Result:** The downloaded CSV is `Expense,Amount\n"Stationery",126`. It reports `126`, which differs from the saved row's `125.50`. The guide states this observed discrepancy; it does not infer a cause.
- **Completed:** Add expense, reload/persistence check, CSV download and content inspection.
- **Skipped:** None.

## Final timeline

Times are from `capture-3/timeline.txt` after speed adjustment (1.15×).

- **00:00** Step 1 · Enter expense — explains the goal and entering the name and amount.
- **00:10** Step 2 · Save — highlights and clicks **Save expense**.
- **00:16** Step 3 · Export — verifies persistence after reload and highlights **Export CSV**.
- **00:22** Export result — reports the actual downloaded amount `126` versus `125.50`.

## Output checks

- MP4: [`capture-3/walkthrough.mp4`](capture-3/walkthrough.mp4), 1440×900, 30.4 seconds, 588,286 bytes.
- FFprobe confirmed dimensions and duration; FFmpeg decoded the complete MP4 without errors.
- Inspected sampled intro, save/action, and ending frames. Captions fit the strip; highlighted controls and cursor are visible. Verification used sampled frames and full-file decode, not continuous playback.
- Downloaded CSV: [`capture-3/expenses.csv`](capture-3/expenses.csv). Byte-for-byte text preview: [`capture-3/export-inspection.txt`](capture-3/export-inspection.txt).
- `capture-3/events.json`, `timeline.json`, `timeline.txt`, `segments.json`, and raw WebM are preserved.

## Limits and take history

The fixture's export visibly rounds the amount in the downloaded CSV; this walkthrough records the output and does not diagnose or change the fixture. The first take stopped on an assertion because the export did not preserve cents; that partial evidence remains in `capture/`. A corrected take documents the observed discrepancy. The final take has four captions and is the verified deliverable.
