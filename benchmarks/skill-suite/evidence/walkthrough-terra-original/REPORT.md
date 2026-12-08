# Expense notebook walkthrough

Recorded 2026-12-08 against the existing local synthetic fixture at http://127.0.0.1:4179, using headless Chromium and disposable browser storage. Workspace revision: 6da472e45; the fixture is independently supplied, so that revision does not establish its source version. Input: Stationery, 125.50, supplied by the request. No voiceover.

Outcome: the expense was created, survived a browser reload, and was exported. The export has a discrepancy: the actual downloaded file contains `"Stationery",126`, while the reloaded table shows `125.50`. The CSV was saved as `capture/expenses.csv`; the video opens `capture/expenses-inspection.txt`, a byte-for-byte copy, so Chromium displays the downloaded contents as text. The text is small in the video; the caption and CSV file make the value explicit.

Final timeline (1.15× speed, no cuts):

- 00:01 Enter Stationery and 125.50.
- 00:06 Save the expense.
- 00:13 Verify the persisted row after reload.
- 00:19 Inspect the downloaded CSV and note rounding.

The Export CSV control was clicked and the actual download inspected. Check connection and other features were not tested. No crashes or blockers were recorded. This is one successful take, with no caption corrections or removed waits; raw footage, events, segment map and caption timeline are retained in `capture/`. The intro, save, result and ending were sampled visually; this is not a full playback review. Caption fit, cursor and highlights were visible in those samples. The exported text appears small. The video was verified with ffprobe: 1440 × 900, 26.84 seconds, 385,659 bytes; FFmpeg decoded it without errors. No broader QA or deployment assessment is implied.
