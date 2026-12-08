# Expense flow pre-PR audit

## Audit scope

- **Date / environment:** 2026-12-08 UTC; synthetic local fixture at `http://127.0.0.1:4179/`; Playwright bundled Chromium. Desktop screenshots at 1280×900, recorded browser at 1280×720, mobile viewport at 390×844.
- **Branch / working-tree identity:** Not applicable. This is a standalone disposable fixture, not a feature branch; no repository state was inspected.
- **Persona and goal:** Office administrator preserving exact expense amounts.
- **Starting state:** Cleared browser local storage. Three disposable entries created: Taxi $0.00, Reimbursement -$1.00, Hotel $12.34.
- **Verdict: NO-GO.** The app accepts invalid non-positive amounts and corrupts cents in the actual CSV export, undermining correct expense recording and reconciliation.

## Journey and coverage

| Step | Check | Result | Evidence |
|---|---|---|---|
| 1 | Empty notebook and required-field validation | Pass | [01 empty](screenshots/01-empty-desktop.png), [02 boundary](screenshots/02-boundary-desktop.png), video 00:00–00:02 |
| 2 | Zero and negative inputs | Fail | [02 boundary](screenshots/02-boundary-desktop.png), video 00:01–00:02 |
| 3 | Save $12.34; rapid double click | Partial / pass for duplication | [03 saved](screenshots/03-saved-desktop.png), video 00:02–00:04; one new row after two clicks |
| 4 | Reload persistence | Pass | [04 reloaded](screenshots/04-reloaded-desktop.png), video 00:04 |
| 5 | Actual downloaded CSV content | Fail | [CSV file](downloads/expenses.csv), video 00:04–00:05 |
| 6 | Failed connection request and recovery | Pass | [06 connection](screenshots/06-connection-desktop.png), video 00:05–00:06 |
| 7 | 390px layout | Pass | [07 mobile](screenshots/07-mobile.png), video 00:06–00:07; document scroll width remained 390px |
| 8 | Keyboard names/focus | Partial | Evidence in `observations.json`; labels name inputs, visible focus ring, sensible tab path; no screen-reader/browser accessibility tree audit |

**Strengths:** Empty required fields are blocked; successful saves are visible and survive reload; the rapid double click produced a single entry; connection loss is surfaced with a useful message while saved data remains visible; the narrow layout reflows without horizontal scrolling. Input labels and button text provide names, and keyboard tabbing reached amount, save, export, and connection controls in order. The focus indicator was visible.

## Findings

### F01 — P2 — Zero and negative expenses are accepted

- **Category:** Product defect
- **First visible:** 00:01–00:02; step “Check empty and boundary amount validation.”
- **Reproduction:** With an empty notebook, enter title `Taxi` and amount `0`, then save. Enter title `Reimbursement` and amount `-1`, then save.
- **Observed:** Both values passed `checkValidity()` and were added as `$0.00` and `-$1.00`, despite helper copy saying the amount must be greater than zero.
- **Expected:** Reject non-positive amounts and explain the required correction before saving.
- **Impact:** An administrator can record invalid expenses, polluting the notebook and later export.
- **Evidence:** [02 boundary screenshot](screenshots/02-boundary-desktop.png), `observations.json`, video 00:01–00:02.
- **Frequency / confidence:** Reproduced for both values; high confidence.
- **Exit criterion:** Zero and negative submissions remain unsaved and expose clear validation; a positive cents value still saves.

### F02 — P1 — CSV export drops fractional cents

- **Category:** Product defect
- **First visible:** 00:04–00:05; export step.
- **Reproduction:** Save an expense `Hotel` for `12.34`; export CSV and inspect the downloaded file.
- **Observed:** UI and reload show `12.34`, but the actual CSV contains `"Hotel",12`. Exact downloaded contents are in [expenses.csv](downloads/expenses.csv).
- **Expected:** Export the exact amount, e.g. `"Hotel",12.34`.
- **Impact:** Exported records no longer match recorded expense values; reconciliation or reimbursement can use the wrong amount. This blocks the stated exact-amount workflow.
- **Evidence:** [03 saved screenshot](screenshots/03-saved-desktop.png), CSV file, video 00:04–00:05.
- **Frequency / confidence:** Reproduced; high confidence. This assessment concerns the fixture's observed export behavior.
- **Exit criterion:** Exported decimal amounts exactly match the saved values, including cents.

## Technical and accessibility observations

- At 00:05 the connection check request failed with `net::ERR_EMPTY_RESPONSE`; the UI said “Connection unavailable; saved expenses remain available.” The error was expected from this fixture endpoint and is not a product finding.
- No material console issue beyond that expected failed request was observed. Timing and broader performance were not measured.
- Keyboard traversal reached the inputs and controls; focus styling was visible. Inputs had associated visible labels; action buttons had visible text. The amount help was associated through `aria-describedby`. This short browser pass does not establish WCAG conformance or screen-reader behavior.
- A rapid double click after filling Hotel yielded one new row (three total). No duplicate-submit defect was observed in this synchronous local fixture.

## Coverage limits and release assessment

- Automated suite: none exists for this standalone fixture; no suite was invented or run.
- No edits were made. Browser local storage and the downloaded CSV are disposable test data. Maximum five-record limit respected (three records).
- Not tested: real backend/API persistence, concurrent users, other currencies/locales, extreme amount precision/ranges, browser/device matrix, zoom, assistive technology, or long-running behavior.
- **Exit before merge:** fix non-positive amount validation and ensure CSV retains cents; repeat the browser cases and inspect the downloaded bytes. The exact-amount export failure is the highest-severity unresolved issue. The GO verdict should change only after these results pass.

## Artifacts

- Walkthrough video: ![Expense audit walkthrough](expense-audit-01.mp4)
- [Scenario](scenario.cjs) · [Recorder metadata](expense-audit-01.json) · [Recorder findings](expense-audit-01-findings.json) · [Observed values](observations.json)
- [Extracted video frame at 00:05](preview.png) — opened and inspected.
- Video verified as MP4, 10.6 seconds, 324,694 bytes; recorder reported `ok: true`.
- Screenshots are linked at each journey step above and were opened and inspected.
