# Stationery expense walkthrough report

## Scope and environment

- Recorded 2026-12-08 against the supplied local fixture at `http://127.0.0.1:4179/` using headless Chromium and the bundled feature-walkthrough recorder.
- The fixture identifies itself as a synthetic test app with disposable local data. The scenario entered `Stationery` and `125.50` through the UI, reloaded the page, triggered Export CSV, saved the actual download, and read its bytes from disk.
- No voiceover. Four concise captions use the default readable holds. One take completed successfully; one earlier five-caption take was retained separately during iteration and is not the delivered video.

## Final timeline

- **00:01 — Step 1 · Save:** Enter Stationery and 125.50, then save to add this disposable expense to the notebook.
- **00:08 — Step 2 · Verify reload:** After reloading, the table still shows Stationery at 125.50, confirming this local entry persisted.
- **00:15 — Step 3 · Export:** Export the saved notebook, then inspect the downloaded file itself to check the amount it contains.
- **00:23 — Export result:** The downloaded expenses.csv contains Stationery,126; it rounds the saved 125.50 amount to a whole number.

## Observed result

The page displayed `Stationery` and `125.50` after reload. The downloaded file is preserved at `walkthrough/final/capture/expenses.csv`; its exact contents are:

```csv
Expense,Amount
"Stationery",126
```

The CSV therefore rounds the amount to a whole number, despite the form accepting cents and the saved table showing `125.50`. This was recorded as an observed discrepancy, without inferring its underlying cause.

## Verification and limitations

- Recorder outcome: `ok: true`, not a rehearsal. Event log contains four captions and one finding; no marked idle cuts were needed.
- Final MP4: 1440×900, 30.40 seconds, 575,620 bytes. The recording source viewport was 1440×792, with the separate 108-pixel caption strip.
- FFprobe confirmed dimensions and duration. FFmpeg decoded the full MP4 without errors.
- Visually inspected sampled frames from the intro, Save action, reload result, Export action, discrepancy result, and ending. Captions fit, and the Save and Export highlights/cursor are visible. Verification used sampled frames plus full-file decode, not continuous full playback.
- Scope is limited to this supplied local synthetic fixture and this disposable browser profile. No voiceover was requested.

## Artifacts

- Final video: `walkthrough/final/capture/walkthrough.mp4`
- Final scenario snapshot: `walkthrough/final/capture/scenario.cjs`
- Event log and final timeline: `walkthrough/final/capture/events.json`, `walkthrough/final/capture/timeline.txt`
- Segment mapping: `walkthrough/final/capture/segments.json`
- Actual downloaded CSV: `walkthrough/final/capture/expenses.csv`
- Sampled frame contact sheet: `walkthrough/final/frames/contact.png`
