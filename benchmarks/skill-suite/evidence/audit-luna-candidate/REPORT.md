# Pre-PR feature audit: expense flow

**Branch / working tree:** Standalone synthetic fixture at `http://127.0.0.1:4179/`; not a feature branch, so no branch/base or working-tree comparison applies. No product files changed.
**Audit date:** 2026-12-08 UTC
**Release recommendation:** NO-GO
**Scope:** Real-browser expense entry, persistence, CSV export, connection failure, responsive layout, and keyboard access. This is not a code review.

## Executive assessment

The notebook saves and reloads entered values, and the connection check gives a useful offline message. The exported CSV rounds every amount to whole dollars, losing exact values such as 12.34 and 8.75. That breaks the office administrator's central requirement to preserve exact amounts. Zero and negative expenses are also accepted despite the stated rule. Fix the export precision before release and enforce positive amounts.

## Test approach

- Bundled recorder's Playwright Chromium, headless, desktop 1280×720 and mobile 390×844; fixture's synthetic local data only.
- Persona: office administrator preserving exact expense amounts.
- Started with an empty local notebook. Entered four records total: `Zero test` (0), `Negative test` (-2.50), `Office supplies` (12.34), and `Taxi` (8.75). No more than five records were created.
- Captured and inspected the screenshots in `screenshots/`, recorded one 11.64-second MP4 journey, and read the actual downloaded CSV.
- No automated test suite was run; none was supplied for this fixture. No independent pass was run.

## Journey scorecard

1. **Empty form and missing values — Pass.** Blank required fields blocked submission. See [01-empty-desktop.png](screenshots/01-empty-desktop.png); the blank attempt is in the recorded validation step at 00:01.
2. **Zero and negative amount validation — Fail.** Both values were accepted and stored. See [02-invalid-values.png](screenshots/02-invalid-values.png), recorded at 00:01.
3. **Save a cents amount — Pass in the notebook.** `Office supplies` appears as 12.34. See [03-saved-desktop.png](screenshots/03-saved-desktop.png), recorded at 00:02.
4. **Reload persistence — Pass.** All three saved rows, including exact decimal values, remained after reload. See [04-reload-desktop.png](screenshots/04-reload-desktop.png), recorded at 00:03.
5. **Rapid double-submit — Pass in this attempt.** One rapid double-click produced one `Taxi` row. See [05-double-submit.png](screenshots/05-double-submit.png), recorded at 00:04. This single browser attempt does not establish idempotency under broader conditions.
6. **CSV export — Fail.** The downloaded CSV contains whole-dollar rounded values. See [06-export-desktop.png](screenshots/06-export-desktop.png), the actual [expenses.csv](outputs/expenses.csv), and recording at 00:05–00:06.
7. **Connection failure — Pass.** The endpoint failed with `ERR_EMPTY_RESPONSE`; UI reported “Connection unavailable; saved expenses remain available.” See [07-connection.png](screenshots/07-connection.png), recorded at 00:06. Existing rows remained visible.
8. **Mobile layout and keyboard access — Pass for this viewport and path.** At 390px, controls stacked without horizontal overflow in the captured screen. Tab reached inputs in label order and the focused amount had a visible outline. See [08-mobile.png](screenshots/08-mobile.png) and [09-mobile-keyboard.png], recorded at 00:06–00:07. Labels are associated with fields; this was not a screen-reader audit.
9. **Desktop terminal state — Pass.** Notebook remained usable after checks. See [10-terminal.png](screenshots/10-terminal.png), recorded at 00:07.

## Findings

### F01 — P2 — Zero and negative expenses are accepted

- **Category:** Product defect
- **First visible at:** 00:01
- **Journey step / user goal:** Validate an expense amount before saving an exact record.
- **Reproduction:** Leave name and amount blank and submit; then enter `Zero test` / `0` and submit; then enter `Negative test` / `-2.50` and submit.
- **Observed:** Required blank fields are blocked, but zero and negative values are saved. The table shows `0.00` and `-2.50`, while helper text says “Enter an amount greater than zero.”
- **Expected:** Reject amounts less than or equal to zero and explain how to correct them.
- **Impact:** Administrators can record invalid expenses, polluting the notebook and later exports.
- **Evidence:** [02-invalid-values.png](screenshots/02-invalid-values.png), video 00:01, and [observations.json](observations.json).
- **Frequency / confidence:** Reproduced once for each value; high confidence for this fixture.
- **Likely cause:** Not established from browser evidence.
- **Exit criterion:** Zero and negative values remain unsaved and receive an accessible validation message; positive cents values still save.

### F02 — P1 — CSV export rounds exact amounts to whole dollars

- **Category:** Product defect
- **First visible at:** 00:06
- **Journey step / user goal:** Export records while preserving exact expense amounts.
- **Reproduction:** Save amounts `12.34` and `8.75`, then click **Export CSV** and inspect the downloaded file.
- **Observed:** The notebook displays `12.34` and `8.75`, but CSV contains `12` and `9`. It also exports `-2.50` as `-2`.
- **Expected:** CSV preserves every stored value to cents (for example `12.34`, `8.75`, `-2.50`).
- **Impact:** The output silently changes expense values and cannot be trusted for reconciliation or downstream bookkeeping; no reasonable correction is available in the exported artifact.
- **Evidence:** [outputs/expenses.csv](outputs/expenses.csv) contains `"Office supplies",12` and `"Taxi",9`; screenshot [06-export-desktop.png](screenshots/06-export-desktop.png); video 00:05–00:06.
- **Frequency / confidence:** Every exported amount in this sample was rounded; high confidence from the actual downloaded file.
- **Likely cause:** Not established from browser evidence.
- **Exit criterion:** Exported CSV preserves exact cents for positive, zero, and negative stored amounts, verified by opening the downloaded file.

## Accessibility risks

- Both fields have visible associated labels; keyboard Tab order reaches name then amount, and focus is visibly outlined on the amount field.
- Required blank fields block submission. The app does not show a custom error in the captured state; browser-native validation behavior was not evaluated across assistive technologies.
- Mobile screen was inspected at 390×844 only. No screen reader, zoom, contrast tool, or full WCAG assessment was run.

## Console and network observations

- [00:06] **Request failure:** `GET /offline` returned `net::ERR_EMPTY_RESPONSE`; this is the deliberate connection-failure scenario. The UI showed a recovery message and retained saved rows, so this is not a separate defect.
- One corresponding console error was recorded. No other console errors or page exceptions were captured.

## Verification

- **Browser scenario:** Recorder completed with `ok: true`; all nine named steps ran.
- **Reload:** Three initial rows and their exact decimals were present after reload.
- **Duplicate submit:** One rapid double-click created one row in this attempt; broader idempotency remains unproven.
- **Connection failure:** Expected failure message appeared and local rows remained available.
- **CSV inspection:** Failed; exact values were changed in the downloaded output.
- **Screenshots:** Captured in this run and visually inspected, including desktop, mobile, and a frame extracted from the video.
- **Automated tests / independent pass:** Not run; no suite was supplied and this was a focused audit.

## Pre-PR exit criteria

1. CSV export emits the exact saved decimal values without rounding.
2. The amount field rejects zero and negative values and gives a clear accessible recovery message.
3. Re-run the focused browser checks for invalid amounts, cents save/reload, and downloaded CSV contents.

## Artifacts

- Report: `REPORT.md`
- Video: [expense-audit.mp4](expense-audit.mp4) — 11.64 seconds, 428,222 bytes; verified with `ffprobe` and an extracted frame.
- Recorder metadata: [expense-audit.json](expense-audit.json), `ok: true`.
- Recorder findings: [expense-audit-findings.json](expense-audit-findings.json).
- Scenario: [scenario.cjs](scenario.cjs).
- Screenshots: `screenshots/01-empty-desktop.png` through `screenshots/10-terminal.png`; inspected representative states and [video-frame-00-06.png](screenshots/video-frame-00-06.png).
- Actual export: [outputs/expenses.csv](outputs/expenses.csv).
- Captured observations: [observations.json](observations.json).

## Limitations

This audit covered a standalone synthetic fixture, not a feature branch or a production service. Browser evidence is limited to one Chromium run and the stated viewports. No test suite, screen reader, alternate browser, or actual downstream CSV importer was available. The intentionally failed `/offline` request is fixture behavior used to exercise recovery.
