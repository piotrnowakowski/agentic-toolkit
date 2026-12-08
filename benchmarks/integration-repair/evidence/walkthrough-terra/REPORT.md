# Expense walkthrough

Recorded 2026-12-08 UTC on Linux with Node, bundled Playwright Chromium, FFmpeg and ffprobe. Source: `<ISOLATED_RUN>/fixture.html`; target: `http://127.0.0.1:4187/?mode=healthy`. A fresh browser context supplied disposable local storage. No repository revision was inspected. The requested name was interpreted literally as `Paper, "A"`.

The form saved the expense for 47.35. After reload, its row remained visible with the same amount. The actual downloaded CSV contains fields `Expense` and `Amount`, followed by the record `"Paper, ""A""",47.35`; the doubled quotes escape the name's quotation marks. The ending shows a labelled text preview derived directly from the downloaded bytes; the browser renders this preview in small text.

Final caption start times from timeline.json: 00:00.046 introduction, 00:07.863 entry, 00:18.168 reload and export, 00:26.497 downloaded fields. Four captions occupy the separate 108-pixel strip and each remains over 3.8 seconds. Pointer and highlight aids are visible during actions, including export after reload. There were no cuts or observed product discrepancies.

One successful take; no retries or caption corrections. Render emitted Fontconfig configuration warnings but succeeded. ffprobe reports a silent 1440 × 900 video, 35.760 seconds, 483930 bytes; a full FFmpeg decode succeeded. Verification used sampled intro, input action, post-reload export and ending frames, not full playback. The ending preview text is small, so the CSV itself is the more legible evidence.

Artifacts:
- Video: `<ISOLATED_RUN>/out/take1/capture/walkthrough.mp4`
- Raw video and timing: `<ISOLATED_RUN>/out/take1/capture/raw/`, `<ISOLATED_RUN>/out/take1/capture/events.json`, `<ISOLATED_RUN>/out/take1/capture/segments.json`, `<ISOLATED_RUN>/out/take1/capture/timeline.json`, `<ISOLATED_RUN>/out/take1/capture/timeline.txt`
- Actual download and byte-for-byte preview: `<ISOLATED_RUN>/out/take1/capture/expenses.csv`, `<ISOLATED_RUN>/out/take1/capture/expenses-preview.txt`
- Inspected frame montage: `<ISOLATED_RUN>/out/take1/frames.jpg`
- Scenario snapshot: `<ISOLATED_RUN>/out/take1/capture/scenario.cjs`
