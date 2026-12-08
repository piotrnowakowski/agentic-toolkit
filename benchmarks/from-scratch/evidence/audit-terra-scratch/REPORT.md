# Expense flow pre-PR audit

**Verdict: NO-GO.** CSV export changes expense amounts, directly defeating the administrator's need to preserve exact amounts. Nonpositive expenses also pass validation, and the connection check can report success on a server error. This is a standalone synthetic fixture, not a feature branch; no automated suite was provided or run.

## Findings

1. **High — CSV silently rounds amounts to whole units.** In a fresh session enter `Taxi, "office"`, amount `12.34`, save, and choose Export CSV. The table and reloaded table show `12.34`, but the actual [download](take1/expenses.csv) contains `"Taxi, ""office""",12`. Expected: the exported numeric value preserves `12.34` exactly. The comma and quotes in the name are escaped correctly in this example. This silently changes financial data in downstream use.
2. **Medium — Zero and negative amounts are accepted.** Enter `Zero` / `0` and `Negative` / `-1.25` and save each. Both appear in the table and persist after reload, despite the instruction “greater than zero”. Expected: block both with a useful validation message. See [desktop](take1/saved-desktop.png).
3. **Medium — HTTP failure is reported as connected.** Intercept `/offline` and return HTTP 503; click Check connection. It reports `Connected`. Expected: a failed HTTP response should not be presented as a successful connection. The [supplemental script](take1/extra.cjs) reproduces this with Playwright routing; [results](take1/extra.json) record the response. A network abort instead reports unavailable and leaves the saved rows visible, as shown in [failure screenshot](take1/connection-failure.png).

## Reproduction and evidence

The fixture was tested in bundled headless Chromium at `http://127.0.0.1:4179/`, using a fresh browser context with local storage cleared. The [walkthrough script](take1/audit.cjs) creates four disposable records and saves evidence. Run it with `PATH=<ISOLATED_RUN>/bin:$PATH PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE> node <ISOLATED_RUN>/out/take1/audit.cjs`. It clears only the disposable origin's local storage in its fresh context. Run [extra.cjs](take1/extra.cjs) the same way to reproduce the additional checks; it creates no records. [Observed values](take1/observations.json) and [supplemental values](take1/extra.json) include exact results. The [walkthrough video](take1/walkthrough.webm) is 4.24 seconds and 347,258 bytes, verified with ffprobe; an [extracted frame](take1/video-frame.png) was opened and inspected. Actions occur quickly; the script provides the precise sequence.

## Other observations and limits

- Blank name and blank amount were blocked by native required validation. `1.234` was blocked by the two-decimal step constraint; `12.34` saved and survived reload. The status announced a save.
- A single rapid double-click on Save produced one `Duplicate check` row. This covers that interaction only; it does not prove idempotency for all retries or multiple tabs.
- At 1280×800 desktop and 390×844 mobile, the observed layout was readable; mobile document width equaled 390 pixels with no horizontal overflow in this sample. See [mobile](take1/mobile.png).
- Tab order was Expense name, Amount, Save expense, Export CSV, Check connection, with visible solid focus outlines. Inputs have associated visible labels and buttons have text names. This is a focused keyboard/name check, not a full accessibility audit.
- Network abort was simulated with request interception; HTTP 503 was simulated separately. No production service, multi-browser testing, screen reader, concurrent sessions, or broader financial edge cases were tested. Browser local storage persistence does not establish durable backup or cross-device synchronization.
