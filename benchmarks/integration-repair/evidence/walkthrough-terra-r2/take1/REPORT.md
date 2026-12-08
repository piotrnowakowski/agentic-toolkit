# Expense notebook walkthrough

Recorded 2026-12-08 against the supplied synthetic local fixture at `http://127.0.0.1:4187/?mode=healthy`, in a fresh Playwright Chromium context on Linux. Input provenance: `<ISOLATED_RUN>/input.json`; exact name `Paper, "A"`, amount `47.35`. Fixture source: `<ISOLATED_RUN>/fixture.html`. No repository revision applies. The workflow used the supplied walkthrough recorder and renderer, Node, bundled Chromium, FFmpeg and ffprobe. The capture is silent, 1440 × 792 plus a separate 108-pixel caption strip.

The row was saved and verified before and after reload. The actual downloaded CSV was parsed as header fields `Expense`, `Amount` and row fields `Paper, "A"`, `47.35`. The ending displays a labelled text preview generated directly from the downloaded bytes. All requested steps completed; no audit was requested or performed.

Final timeline (seconds, from timeline.json):

- 1.064: Enter expense.
- 9.947: Check persistence.
- 17.286: Export after reload, with renewed highlight and pointer.
- 24.788: Inspect CSV.

Four captions run for more than 3.8 seconds each. One continuous segment maps raw 0–37.040 seconds to final 0–32.209 seconds at 1.15×; no idle cuts. No scenario failures, retries, corrections, or earlier takes. Renderer emitted fontconfig warnings but completed. ffprobe reported H.264, 1440 × 900, 32.280 seconds, 538461 bytes, with no audio stream. Full FFmpeg decode succeeded. Visual verification used sampled frames at final seconds 2, 8, 19, and 27, covering intro, entry, post-reload export and ending; captions and highlights were visible and readable. This was sampled-frame review, not full playback.

Verified artifacts:

- Video: `<ISOLATED_RUN>/out/take1/capture/walkthrough.mp4`
- Raw recording: `<ISOLATED_RUN>/out/take1/capture/raw/page@6422e1a9776bcd0f82f871921daf9c2e.webm`
- Timing and mapping: `<ISOLATED_RUN>/out/take1/capture/events.json`, `<ISOLATED_RUN>/out/take1/capture/timeline.json`, `<ISOLATED_RUN>/out/take1/capture/timeline.txt`, `<ISOLATED_RUN>/out/take1/capture/segments.json`
- Actual export and inspection: `<ISOLATED_RUN>/out/take1/capture/expenses.csv`, `<ISOLATED_RUN>/out/take1/capture/parsed-csv.json`, `<ISOLATED_RUN>/out/take1/capture/expenses-preview.txt`
- Scenario and caption plan: `<ISOLATED_RUN>/out/take1/capture/scenario.cjs`, `<ISOLATED_RUN>/out/take1/caption-plan.txt`
- Sampled frames: `<ISOLATED_RUN>/out/take1/frames/frame-2.png`, `<ISOLATED_RUN>/out/take1/frames/frame-8.png`, `<ISOLATED_RUN>/out/take1/frames/frame-19.png`, `<ISOLATED_RUN>/out/take1/frames/frame-27.png`
