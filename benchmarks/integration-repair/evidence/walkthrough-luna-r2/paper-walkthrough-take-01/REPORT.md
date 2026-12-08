# Paper expense walkthrough

## Scope and provenance

Recorded 2026-12-08 on Linux with Node v22.21.1, the installed Playwright module at `<PLAYWRIGHT_MODULE>`, bundled Chromium, and FFmpeg. The local synthetic fixture was opened at `http://127.0.0.1:4187/?mode=healthy` in a fresh browser context with disposable local storage. No production data was used. This fixture has no repository revision; source fingerprints are:

- `<ISOLATED_RUN>/fixture.html`: SHA-256 `6d1996d55d96b6f0b0e244d7dfa723d4842954e3cf6b5547aaafb8a0a984c6c8`
- `<ISOLATED_RUN>/input.json`: SHA-256 `541efdb277522a67a0e37caf6acb5b8a3acd02e20f2a783c32cd4f03f0982afa`

The exact input was name `Paper, "A"` and amount `47.35`. The scenario entered and asserted both values before saving, then reloaded and asserted the displayed row. It used the real Export CSV control, saved the actual download as `capture/expenses.csv`, and parsed the downloaded fields.

## Observed result

The page displayed the saved expense after reload as `Paper, "A"` / `47.35`. The downloaded file was 38 bytes and contained:

```csv
Expense,Amount
"Paper, ""A""",47.35
```

Parsed fields were exactly `[["Expense","Amount"],["Paper, \"A\"","47.35"]]`, matching the input. The scenario and recording completed successfully (`events.json` reports `ok: true`). No retries or failed actions occurred. FFmpeg printed nonfatal fontconfig configuration warnings while rendering; the render completed. No product discrepancy was observed.

## Captions and final timecodes

The MP4 has exactly four captions in the separate 108-pixel strip. Caption start times below come from `capture/timeline.json`; the next caption or ending shows each on-screen span. Every caption remained visible at least 8.18 seconds, exceeding the 3.8-second minimum.

| Final time | Caption | On-screen span |
|---|---|---|
| 00:00.082 | Welcome | 00:00.082–00:09.402 |
| 00:09.402 | Step 1 · Enter details | 00:09.402–00:17.844 |
| 00:17.844 | Step 2 · Verify after reload | 00:17.844–00:26.026 |
| 00:26.026 | CSV result | 00:26.026–00:35.339 |

## Artifact verification

- Final MP4: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/capture/walkthrough.mp4`
- Raw browser recording: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/capture/raw/page@1f7188e8fa48caf7b4123eba26c1b96b.webm`
- Raw event timing and outcomes: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/capture/events.json`
- Segment mapping: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/capture/segments.json`
- Final timing: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/capture/timeline.json` and `timeline.txt`
- Actual export and parsed inspection: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/capture/expenses.csv` and `downloaded-csv-inspection.json`
- Caption plan: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/CAPTION_PLAN.md`
- Inspected extracted frames: `<ISOLATED_RUN>/out/paper-walkthrough-take-01/review-frames/{intro,action,post-reload,ending}.png`

`ffprobe` reported 1440×900, 35.4 seconds, and 536221 bytes. Full-stream decoding with `ffmpeg -v error -threads 0 -i ... -f null -` completed successfully. I inspected sampled frames at 00:00:02 (intro), 00:00:13 (highlighted name field/action caption), 00:00:22 (highlighted persisted row after reload), and 00:00:33 (highlighted export control and ending result caption). This is sampled-frame review, not full-speed visual playback.

This is the only take; there were no earlier takes.
