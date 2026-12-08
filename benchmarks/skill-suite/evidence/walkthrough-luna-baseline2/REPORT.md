# Browser recording: Expense notebook walkthrough

## Executive outcome

- **Result:** Failed — the entry and reload worked, but CSV export changed the amount.
- **Recorded scope:** Create `Stationery` for `125.50`, reload, export CSV, and inspect the downloaded file.
- **Environment:** Local synthetic fixture at `http://127.0.0.1:4179`, headless Chromium, 1440 × 792 browser viewport, 2026-12-08. No source revision was inspected.
- **Persona and starting state:** Fresh browser context with an empty disposable notebook.
- **Terminal state:** Downloaded CSV contents are displayed and show `"Stationery",126`.
- **Confidence:** High — the UI row was checked before and after reload, and the actual downloaded file was saved, read, and checked.

## Journey

1. **Add Stationery — Pass**
   - User action: Entered `Stationery` and `125.50`, then selected **Save expense**.
   - Expected: The saved table shows the name and amount.
   - Observed: The table showed `Stationery` and `125.50`.
   - Evidence: 00:07–00:13; [action frame](capture-delivery/preview-action.png).

2. **Verify persistence — Pass**
   - User action: Reloaded the page.
   - Expected: The saved entry remains in the table.
   - Observed: `Stationery` remained with `125.50`; the scenario asserted the row after reload.
   - Evidence: 00:14–00:20; [persistence frame](capture-delivery/preview-persist.png).

3. **Export and inspect CSV — Fail**
   - User action: Selected **Export CSV**, saved the download, and inspected its contents.
   - Expected: The exported amount matches the saved amount.
   - Observed: The file contains `"Stationery",126`, while the UI retained `125.50`.
   - Evidence: 00:20–00:29; [result frame](capture-delivery/preview-result.png); [downloaded CSV](capture-delivery/downloaded-expenses.csv).

## What worked

- The expense saved and persisted through reload with cents intact.
- CSV download completed and contained the expected expense name.

## Needs work

- [00:20] **P2 — CSV export rounds cents to a whole number**
  - Observed: The downloaded CSV contains `126` for the saved `125.50` amount.
  - Expected: The exported amount should preserve the saved cents.
  - Impact: A user relying on the export receives a different amount from the one shown in the notebook.

## Crashed or broke

No crash observed in the final take.

## Struggles, blockers, and setup limitations

- Chromium treated direct `file://` navigation to the downloaded CSV as another download. The final take instead reads the saved file and displays those exact bytes for inspection. No fixture or app data was fabricated.
- An earlier take stopped at that file-navigation issue; its evidence remains in `capture/`. The final take completed after correcting the inspection step.

## Artifacts and verification

- **Video:** [walkthrough.mp4](capture-delivery/walkthrough.mp4) — 29.44 seconds, 512,141 bytes, 1440 × 900.
- **Recorder metadata:** [events.json](capture-delivery/events.json) — `ok: true`.
- **Findings:** Finding recorded in `events.json` at raw time; final caption time 00:20.
- **Report:** [REPORT.md](REPORT.md).
- **Previews:** Intro at 00:02, action at 00:13, persistence at 00:16, result at 00:25, and ending at 00:28. Each was inspected; final video has no cuts and runs at 1.15×.
- **Scenario:** [scenario.cjs](scenario.cjs).
- **Output check:** MP4 decoded fully with FFmpeg; ffprobe confirmed duration, dimensions, and nonzero size. The downloaded CSV was 32 bytes and read as `Expense,Amount\n"Stationery",126\n`.

## Not tested

- Other amounts, multiple expenses, CSV escaping, browsers, devices, or any production environment.
