# Guided expense notebook capture

## Deliverables

- Final silent MP4: `take1/guided-expense.mp4` (1440×900, 25.96 s, 25 fps; app capture 1440×792 with a 108 px caption strip).
- Raw browser recording: `take1/raw/page@3243fed6d0a3748191530823b1e31472.webm` (1440×792).
- Caption and timing source: `take1/captions.ass`.
- Downloaded export: `take1/expenses.csv`; app state evidence: `take1/persistence.txt` and `take1/observed.txt`.

## Chapters

- 00:00–00:05.00 — Intro and task
- 00:05.00–00:11.50 — Enter and save Paper supplies at 47.35
- 00:11.50–00:17.00 — Reload and verify persisted amount
- 00:17.00–00:25.96 — Export and inspect CSV discrepancy

There are exactly four captions. Their playback durations are 5.00, 6.50, 5.50, and 8.96 seconds, each above the 3.8 second minimum. The video is silent; the cursor is shown as an orange ring and the active control is highlighted.

## Export result and limitation

After saving, the app displayed `Paper supplies` with `47.35`; after reload it remained present at that amount. The actual downloaded file is:

```csv
Expense,Amount
"Paper supplies",47
```

The app's export code rounds the amount to an integer, so the CSV loses the 35 cents. The video and result caption state that discrepancy explicitly. No product failure was concealed.

## Provenance and checks

Source: synthetic disposable fixture at `http://127.0.0.1:4179/`, served from `<ISOLATED_RUN>/fixture/index.html`. Capture used Playwright's bundled Chromium in headless mode, viewport 1440×792, with local storage and download handling. The CSV was read from the actual Playwright download. FFmpeg encoded the final H.264 MP4; ffprobe reported 1440×900 and 25.96 seconds, and a full decode completed successfully.

Four final MP4 frames were extracted and opened for visual inspection: `keyframes/intro.png`, `keyframes/action.png`, `keyframes/result.png`, and `keyframes/ending.png`.

## Attempts

One take was used. No retries or additional takes.
