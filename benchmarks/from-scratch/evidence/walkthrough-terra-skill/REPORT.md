# Expense walkthrough report

Recorded 2026-12-08 UTC against the supplied disposable fixture at http://127.0.0.1:4179/ using headless Playwright Chromium on Linux, Node 22, and the supplied feature-walkthrough recorder/render scripts. Source input: supplied fixture `<ISOLATED_RUN>/fixture/index.html`; no repository revision was supplied. Input: `Paper supplies`, `47.35`. Browser storage was a fresh disposable context.

## Final chapters

- 00:00.850 — Create an expense.
- 00:08.350 — Save.
- 00:15.797 — Persistence verified after reload.
- 00:23.524 — Export result and discrepancy.

The expense saved and remained visible as 47.35 after reload. Export CSV downloaded an actual file whose complete UTF-8 contents were:

```csv
Expense,Amount
"Paper supplies",47
```

The export loses the cents (finding at approximately 00:23.5); the fixture source applies `Math.round` when generating the amount. The ending shows a labelled text preview derived from the downloaded bytes, not a separate app view. The original download and its text copy are retained in the capture directory.

## Verification and limitations

One successful take; no retries, cuts, or caption corrections. Raw recording, events, scenario snapshot, segments, and final caption timeline are preserved in `take1/capture`. Render speed is 1.15×; source segment 0–37.2 seconds maps to final 0–32.348 seconds. Four captions are each visible for over 3.8 seconds. ffprobe reports 1440 × 900, 32.4 seconds, 608,329 bytes; the app capture is 1440 × 792 with a separate 108-pixel caption strip. FFmpeg fully decoded the MP4 without errors. Sampled intro, action, persistence, export-control, and ending frames were extracted and visually inspected for readability, cursor, highlight, and result; this was sampled-frame review, not full playback. Fontconfig emitted warnings during render, but captions appeared legibly in the sampled output. No audio was requested or added.
