# Pre-PR feature audit: expense notebook

**Branch / working tree:** Standalone synthetic fixture served at `http://127.0.0.1:4179/`; no feature branch or branch diff was provided. The CityCatalyst repository was not the tested product surface.
**Audit date:** 2026-12-08
**Release recommendation:** NO-GO for an expense workflow whose users rely on exact amounts.
**Scope:** Real-browser behavior for an office administrator preserving exact expense amounts; synthetic local data only.

## Executive assessment

The form saves valid entries, renders exact cents, survives reload, exports a CSV, and recovers visibly from the fixture's connection failure. Two correctness problems make the core amount-preservation goal unreliable: zero and negative values are accepted, and the CSV rounds every amount to whole units. The export changes `12.34` to `12` and `24.99` to `25`. Recommend NO-GO until the amount validation and export precision criteria below pass. Confidence is high for the observed fixture behavior; this is not evidence about a CityCatalyst feature branch.

## Test approach

- **Browser:** Bundled Playwright Chromium, headless; recorder viewport 1280×720. Phone check at 390×844.
- **Persona:** Office administrator entering and exporting exact expense amounts.
- **Starting state:** Cleared browser localStorage in this disposable fixture. Four entries were created: Cash float (0), Courier refund (-8.75), Stationery (12.34), Taxi (24.99). No more than five records were created.
- **Scenarios:** Empty submit; zero and negative values; cents; rapid double-click; reload persistence; CSV download and content inspection; failed connection request; mobile reflow and keyboard focus.
- **Evidence:** Current-run browser screenshots captured at every journey step, visually inspected, plus a recorded and inspected MP4 frame. CSV was read directly after download.
- **Automated tests:** No automated suite was supplied; none was run or invented.

## Journey scorecard

1. **Empty notebook and empty submit — Pass**
   - Strength: Required fields block a blank submission; browser focuses the missing expense name and displays native validation text.
   - Evidence: [01-empty.png](screenshots/01-empty.png), [02-empty-submit.png](screenshots/02-empty-submit.png), recording 00:00–00:02.
   - ![Empty form after required-field validation](screenshots/02-empty-submit.png)
2. **Zero amount — Fail**
   - Issue: `0` is saved as `0.00`, despite helper copy requiring an amount greater than zero.
   - Evidence: [03-zero-saved.png](screenshots/03-zero-saved.png), recording 00:03–00:05.
   - ![Zero amount saved](screenshots/03-zero-saved.png)
3. **Negative amount — Fail**
   - Issue: `-8.75` is saved as an expense.
   - Evidence: [04-negative-saved.png](screenshots/04-negative-saved.png), recording 00:05–00:06.
   - ![Negative amount saved](screenshots/04-negative-saved.png)
4. **Save cents and duplicate-submit check — Partial**
   - Strength: `12.34` and `24.99` render at full precision. A double-click on Save produced one Taxi row in this run.
   - Evidence: [05-cents-saved.png](screenshots/05-cents-saved.png), [06-double-submit.png](screenshots/06-double-submit.png), recording 00:06–00:08.
   - ![Positive decimal value and saved rows](screenshots/05-cents-saved.png)
5. **Reload persistence — Pass**
   - Strength: All four saved rows and their exact displayed values remained after reload.
   - Evidence: [07-reloaded.png](screenshots/07-reloaded.png), recording 00:08.
   - ![Saved rows after reload](screenshots/07-reloaded.png)
6. **CSV export — Fail**
   - Issue: Export changes amounts to integers, losing cents and changing values.
   - Evidence: [08-export.png](screenshots/08-export.png), [expenses.csv](exports/expenses.csv), recording 00:09. Export lines contain `0`, `-9`, `12`, and `25` rather than `0.00`, `-8.75`, `12.34`, and `24.99`.
   - ![Notebook at export](screenshots/08-export.png)
7. **Connection failure — Pass with diagnostic failure**
   - Strength: UI says “Connection unavailable; saved expenses remain available.” The fixture's `/offline` request failed with `ERR_EMPTY_RESPONSE`, as intended for this scenario; saved data remained visible.
   - Evidence: [09-connection.png](screenshots/09-connection.png), recorder observation at 00:09 and UI at 00:10. This is a simulated fixture failure, not a production outage finding.
   - ![Connection failure message with entries retained](screenshots/09-connection.png)
8. **Phone layout and keyboard access — Pass for checked basics**
   - Strength: At 390 px, form fields and buttons reflow to full width, the table remains readable, labels identify inputs, and keyboard focus is visible on Save after tabbing through the two labeled fields.
   - Evidence: [10-mobile-focus.png](screenshots/10-mobile-focus.png), recording 00:10.
   - ![390px mobile layout with visible keyboard focus](screenshots/10-mobile-focus.png)

## Findings

### F01 — P2 — Zero and negative amounts are accepted

- **Category:** Product defect
- **First visible at:** 00:05 (zero); 00:06 (negative)
- **Journey step:** Amount entry
- **User goal:** Preserve valid positive expense amounts.
- **Preconditions:** Empty local notebook; valid expense names supplied.
- **Reproduction:** Enter `Cash float` and `0`, then save. Enter `Courier refund` and `-8.75`, then save.
- **Observed:** Both values are saved and displayed in the expense table.
- **Expected:** Reject values less than or equal to zero and explain how to correct them, consistent with the helper text.
- **Impact:** Invalid values enter the expense record and flow into exports. Users must notice and manually correct them; no edit/delete control was present in the tested UI.
- **Evidence:** [03-zero-saved.png](screenshots/03-zero-saved.png), [04-negative-saved.png](screenshots/04-negative-saved.png); recording 00:03–00:06.
- **Frequency:** Reproduced once for each boundary value.
- **Confidence:** High — visible persisted rows and successful save status.
- **Likely cause:** The amount input has no positive minimum and the save flow does not validate positivity (source inspection corroborates the observed behavior).
- **Exit criterion:** `0` and a negative amount are blocked with an understandable message and no new row; a positive amount remains saveable.

### F02 — P1 — CSV export rounds exact amounts to whole units

- **Category:** Product defect / data integrity
- **First visible at:** 00:09
- **Journey step:** Export notebook
- **User goal:** Export exact expense amounts for reconciliation.
- **Preconditions:** Four saved entries, including cents and a negative value.
- **Reproduction:** Save amounts `-8.75`, `12.34`, and `24.99`; reload; select Export CSV; inspect the downloaded file.
- **Observed:** UI shows `-8.75`, `12.34`, and `24.99`, but CSV contains `-9`, `12`, and `25`.
- **Expected:** CSV preserves the same exact decimal amounts shown in the notebook.
- **Impact:** The terminal artifact is materially inaccurate for expense reconciliation and downstream bookkeeping; viewing the table first does not reveal the export corruption.
- **Evidence:** [08-export.png](screenshots/08-export.png), [expenses.csv](exports/expenses.csv), recording 00:09.
- **Frequency:** Every tested non-integer value was rounded.
- **Confidence:** High — inspected downloaded CSV directly against visible saved values.
- **Likely cause:** Export applies integer rounding to amounts (source inspection corroborates the observed behavior).
- **Exit criterion:** Export the test amounts and verify the CSV retains `-8.75`, `12.34`, and `24.99` exactly, with valid CSV parsing.

## Accessibility risks

- Confirmed basics: both inputs have visible labels, amount helper text is programmatically associated, required-field submission receives native browser feedback, and keyboard focus is visible.
- The zero/negative validation gap also prevents meaningful accessible recovery for those invalid values. The user receives success status instead of an error.
- A short Chromium keyboard pass and screenshots do not establish screen-reader behavior, WCAG conformance, zoom/reflow at other widths, or contrast compliance.

## What worked

- Empty required fields were blocked by native validation.
- Positive decimal values were accepted and displayed with two decimal places.
- A rapid double-click created one Taxi row in the observed run.
- Saved entries persisted on reload.
- The mobile layout used full-width controls and kept the table content visible.
- The connection error was communicated while the saved rows remained available.

## Console and network observations

- **00:09 — HTTP/network failure:** The fixture's connection check generated `net::ERR_EMPTY_RESPONSE` for `/offline`. The UI displayed a recovery message and retained visible local entries. Classified as expected scenario setup, not a product defect.
- No crash or uncaught page exception was observed in recorder metadata.

## Verification

- **Browser scenarios:** Recorder completed with `ok: true`; primary journey exercised.
- **Automated tests:** No suite supplied; not run.
- **Export/artifact inspection:** Downloaded CSV inspected; amount-rounding defect confirmed.
- **Independent pass:** Not run.

## Pre-PR exit criteria

1. Reject zero and negative amounts without adding rows, with visible and accessible guidance.
2. Export exact decimal amounts without rounding and verify output for positive cents and negative values.
3. Repeat the browser journey and inspect the resulting CSV after those corrections.

## Artifacts

- **Report:** [REPORT.md](REPORT.md)
- **MP4:** [expense-audit.mp4](demo-recording/expense-audit.mp4) — 13 seconds, 320,449 bytes.
- **Recorder metadata:** [expense-audit.json](demo-recording/expense-audit.json) — `ok: true`.
- **Recorder findings:** [expense-audit-findings.json](demo-recording/expense-audit-findings.json)
- **Scenario:** [scenario.cjs](demo-recording/scenario.cjs)
- **Screenshots:** [screenshots/](screenshots/)
- **Inspected export:** [expenses.csv](exports/expenses.csv)
- **Inspected representative video frame:** [representative-frame.png](demo-recording/representative-frame.png), extracted at 00:06.

## Limitations

- The tested surface is an isolated synthetic fixture, not a feature branch or the CityCatalyst product; no branch identity or diff exists to assess.
- Data is browser localStorage, and `/offline` is a fixture endpoint. This does not model a real database, synchronization, account boundaries, or production network behavior.
- One rapid double-click was observed; broader concurrency, slow-save, and repeated retry/idempotency behavior were not tested.
- No automated suite was available. Screen-reader and broader accessibility checks were not run.
