# Expense walkthrough report

Recorded 2026-12-08 UTC on Linux with headless Chromium against the supplied local synthetic fixture at http://127.0.0.1:4179. Fixture revision was not supplied. The requested input, Stationery and 125.50, came from the task. This was a single completed take, without voiceover.

## Final timeline

- 00:01 Create an expense: enter Stationery and 125.50.
- 00:07 Save expense and reload.
- 00:14 Confirm the saved row remains 125.50 and export CSV.
- 00:20 Inspect the downloaded CSV in a byte-for-byte text preview.

## Result and finding

The row persisted after reload with amount 125.50. The actual downloaded [expenses.csv](capture/expenses.csv) contains `"Stationery",126`; the exported value therefore differs from the displayed saved amount (finding recorded at raw 23.729 seconds, approximately final 00:20.63). The recording displays [expenses-preview.txt](capture/expenses-preview.txt), copied byte-for-byte from that download, because opening CSV directly can cause another download. All requested steps completed; none skipped.

## Verification and limitations

Capture events report success. The MP4 is 1440 × 900, 28.28 seconds, 452,004 bytes; FFmpeg decoded it without errors. Sampled intro, save, persisted result/export, and ending frames were inspected for captions and highlights; this was not full playback. The downloaded text is small in the ending frame, although the caption states the discrepancy. No idle cuts were made; segments map the full raw take at 1.15× speed. Raw video, events, segments, and final timeline remain in `capture/`. No corrections or separate takes were made. The test covers this single expense and browser session; it does not establish behavior for other values.
