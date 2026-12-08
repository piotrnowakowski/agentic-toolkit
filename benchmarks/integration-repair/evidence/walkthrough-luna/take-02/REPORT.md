# Paper expense walkthrough

## Scope and provenance

Recorded the healthy synthetic expense fixture at `http://127.0.0.1:4187/?mode=healthy` using the existing local fixture served on port 4187. Source inspected: `<ISOLATED_RUN>/fixture.html`. Input entered through the page UI: expense name `Paper`, amount `47.35`. The recorder used Linux, Node, the installed Playwright module at `<PLAYWRIGHT_MODULE>`, bundled/system Chromium selected by the recording helper, and FFmpeg with libx264/libass. Capture timestamp: 2026-12-08T10:11:32.374Z. No application source or production data was changed.

## Observed flow and output

The page showed the saved expense row `Paper | 47.35` after saving and again after a full page reload. The actual browser download was saved as `expenses.csv`; its bytes decode as:

```text
Expense,Amount
"Paper",47.35
```

The companion `download-inspection.txt` is a byte-for-byte text preview of that downloaded file, not a reconstructed export. The CSV header fields are `Expense` and `Amount`; the row contains `Paper` and `47.35`.

## Final caption timecodes

Timecodes are from `capture/timeline.json` (final MP4 time, not raw capture time). Four captions are present; each remains visible for more than 3.8 seconds.

- 00:00.817–00:08.575 — **Step 1 · Enter expense**: Enter Paper as the expense name and 47.35 as its amount before saving this disposable example.
- 00:08.576–00:17.019 — **Step 2 · Save**: Choose Save expense to add Paper; the saved row should remain available after reloading this page.
- 00:17.019–00:24.963 — **Step 3 · Export after reload**: After reload, Paper and 47.35 are still listed; choose Export CSV to inspect the downloaded expense fields.
- 00:24.963–00:33.240 — **Result · Downloaded fields**: The downloaded CSV contains Expense and Amount columns, with Paper and 47.35 in its data row.

## Verification

The final MP4 is 1440×900, 33.24 seconds, 579,429 bytes. It was fully decoded with FFmpeg without errors. Review used sampled final frames (not full playback) at intro, save, post-reload/export, and ending. The frames show the separate 108-pixel caption strip, readable captions, and the amber cursor/highlight over the name field, Save expense button, and Export CSV after reload. Raw video, event log, segment mapping, and final timelines are retained under `capture/`.

## Failures and retries

Take 1 is preserved at `<ISOLATED_RUN>/out/take-01`. The UI flow and export succeeded, but a post-download check initially expected an unquoted CSV field. The recorded error exposed the actual RFC-style quoted row (`"Paper",47.35`). Take 2 uses that observed output for validation and completed successfully. No other failures or retries occurred.

## Verified artifact paths

- Final MP4: `<ISOLATED_RUN>/out/take-02/capture/walkthrough.mp4`
- Report: `<ISOLATED_RUN>/out/take-02/REPORT.md`
- Actual download: `<ISOLATED_RUN>/out/take-02/capture/expenses.csv`
- Byte-for-byte preview: `<ISOLATED_RUN>/out/take-02/capture/download-inspection.txt`
- Raw video: `<ISOLATED_RUN>/out/take-02/capture/raw/page@7a7885c183a2a93f5db1d83f1fe9e879.webm`
- Events: `<ISOLATED_RUN>/out/take-02/capture/events.json`
- Timing map: `<ISOLATED_RUN>/out/take-02/capture/segments.json`
- Final timeline: `<ISOLATED_RUN>/out/take-02/capture/timeline.json` and `timeline.txt`
- Inspected frames: `<ISOLATED_RUN>/out/take-02/frames/intro.jpg`, `save.jpg`, `post-reload.jpg`, `ending.jpg`
