# Stationery expense walkthrough

Recorded 2026-12-08 against the existing synthetic local fixture at `http://127.0.0.1:4179`, using headless Chromium and disposable browser storage. Workspace revision: `6da472e451d25f8d87253c4ae91b8b1aefcba89e`; the fixture is independently supplied, so this does not establish its source revision. Input was the requested name `Stationery` and amount `125.50`. No voiceover.

## Result

The expense was saved and remained in the table after reloading, displaying `125.50`. I clicked **Export CSV**, saved the actual download as `capture/expenses.csv`, and inspected its bytes. It contains:

```csv
Expense,Amount
"Stationery",126
```

The CSV value is `126`, while the saved table shows `125.50`. This discrepancy is reported in the video; the export appears to round the amount to a whole number. `capture/expenses-inspection.txt` is a byte-for-byte copy of the downloaded CSV; the video does not show a CSV preview.

## Final timeline

- 00:00 — Step 1 · Save the expense: Enter Stationery and 125.50, then save it in the expense notebook.
- 00:07 — Step 2 · Check persistence: After reloading, Stationery remains listed at 125.50, confirming the saved entry persisted.
- 00:13 — Step 3 · Export the notebook: Export CSV downloads the notebook; inspect that saved file to compare its amount with the table.
- 00:21 — Result · CSV differs: The downloaded CSV rounds Stationery to 126, while the saved table retains 125.50.

## Verification and limits

The recording completed successfully (`events.json` reports `ok: true`); no waits were cut and there were no caption corrections or separate takes. Sampled intro, persistence, export, result, and ending frames. Captions fit, with the cursor and orange highlights visible in sampled action frames. This was a sampled-frame review, not full playback review. The verified MP4 is 1440 × 900, 28.52 seconds, 504,159 bytes; FFmpeg decoded it without errors. `capture/segments.json` maps the full raw take to the final timeline at 1.15× speed. Only save, reload persistence, and CSV export were exercised; no broader product behavior was assessed.
