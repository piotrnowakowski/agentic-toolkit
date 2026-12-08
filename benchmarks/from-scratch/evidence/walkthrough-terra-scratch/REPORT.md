# Expense walkthrough report

Final video: `take1/walkthrough.mp4`, 26.00 seconds, H.264, 1440 × 900, silent. The upper 1440 × 792 is the browser capture; the lower 108 pixels contain captions. FFprobe verified dimensions and duration; FFmpeg decoded the complete video without errors. Intro, action, result, and ending frames were extracted and visually inspected (`take1/intro.png`, `action.png`, `result.png`, `ending.png`).

## Chapters and captions

- 00:00–00:05.50: Prepare to enter a purchase.
- 00:05.50–00:13.00: Enter and save Paper supplies at 47.35.
- 00:13.00–00:19.50: Reload and confirm the saved row remains at 47.35.
- 00:19.50–00:26.00: Export and inspect the downloaded CSV.

## Input and provenance

Synthetic disposable expense fixture served locally at `http://127.0.0.1:4179/`, source `<ISOLATED_RUN>/fixture/index.html`. Recorded with Playwright bundled Chromium at a 1440 × 792 viewport. The script resets this disposable browser context's local storage before the demonstration. Yellow pointer, outlines, and the downloaded-file inspection panel are added by the recording script. The inspection panel displays the actual bytes read from the Playwright download. Raw Playwright WebM, the recording script, caption source and downloaded CSV are preserved in `take1/`.

## Actual export and limitation

`take1/expenses.csv` contains:

```csv
Expense,Amount
"Paper supplies",47
```

The saved display survives reload and shows 47.35, but the CSV reports 47: the fixture's export applies `Math.round` to the amount. This loses the cents. One take was recorded; no retries. This is a local synthetic fixture, not a production system.
