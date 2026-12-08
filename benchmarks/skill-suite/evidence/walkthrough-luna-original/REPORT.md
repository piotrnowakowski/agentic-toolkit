# Expense notebook walkthrough

## Scope and outcome

Recorded a captioned browser guide that adds a synthetic expense, verifies it after reload, exports CSV, and opens the actual downloaded file for inspection. The UI retained `125.50` after reload, while the CSV exported `"Stationery",126`; the export rounded the cents. The discrepancy is shown and described in the video. This is a local synthetic fixture walkthrough, not a product release or broad quality review.

## Environment and starting state

- Date: 2026-12-08 UTC
- Target: `http://127.0.0.1:4179/`, pre-running local fixture; headless Chromium and Playwright
- Workspace revision: `6da472e45`
- Starting view: Expense notebook with no Stationery row in the recording's browser context
- Input: disposable synthetic entry `Stationery`, amount `125.50`
- Capture speed: 1.15×; captions only, no voiceover

## Journey and final video timeline

- `00:01` — Add an expense: enter the name and amount.
- `00:06` — Save and reload: save the entry and check it remains stored.
- `00:14` — Export the list: the reloaded table shows `125.50`; click Export CSV.
- `00:21` — Inspect the CSV: the downloaded file shows `"Stationery",126`, unlike the table's `125.50`.

## Evidence and findings

The scenario asserted that the table showed `125.50` before and after reload. It saved the browser's download as `capture-final/expenses.csv`, read the downloaded bytes, then opened a copy of that content in the browser and confirmed the visible row. The file contains:

```csv
Expense,Amount
"Stationery",126
```

Finding: CSV export rounds the fractional amount from `125.50` to `126`. This was observed in both the downloaded artifact and the saved table comparison; no cause was inferred.

## Outputs and verification

- Video: `capture-final/walkthrough.mp4`
- Scenario: `scenario.cjs`
- Recorder evidence: `capture-final/events.json`; source recording and segment map remain in `capture-final/`
- Download: `capture-final/expenses.csv`; browser inspection copy: `capture-final/expenses-inspection.txt`
- Video metadata: 1440 × 900, 29.72 seconds, 472,280 bytes; FFprobe succeeded.
- FFmpeg decoded the complete MP4 without errors.
- Sampled and inspected frames at 00:02 (opening/action), 00:17 (export control and retained table value), 00:25 (CSV result), and 00:29 (ending). Captions fit in the lower strip and the selected controls are highlighted. Verification used sampled frames plus full decode, not continuous human playback.

## Limits and recording note

The walkthrough covers only add, reload persistence, and CSV export in this fixture. It does not test other inputs, connection behavior, or production systems. An initial capture attempt stopped at the local-file display assertion because the text locator did not match the browser's rendered file body; the scenario was corrected to assert the visible body text and the successful final take was recorded separately. The unsuccessful partial take is retained at `capture/` for traceability.
