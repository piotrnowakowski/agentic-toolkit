# Expense notebook pre-PR audit

**Verdict: NO-GO.** CSV export changes saved amounts, preventing an office administrator from preserving exact expense values. The form also accepts zero and negative amounts contrary to its instruction.

**Scope and environment:** 8 December 2026, synthetic standalone fixture at `http://127.0.0.1:4179/`, headless Playwright-bundled Chromium on Linux, desktop 1280 × 720 and mobile 390 × 844. This is not a feature branch; no branch/base or working-tree diff was assessed, and no readiness claim is made for the CityCatalyst repository. Four disposable records were created through the UI; no direct seeding. No service was started or stopped.

## Journey and scorecard

1. **Empty form — partial:** Clicking Save with both fields empty displayed the browser's required-field message and created no row. The empty table has headings but no explanatory empty-state message. [Start screenshot](take1/01-start.png).
2. **Amount validation — fail:** Zero and negative cents were both saved despite the positive-amount instruction. [Negative and zero screenshot](take1/03-negative.png), video 00:01–00:02.
3. **Save and reload — pass:** Office paper, 12.34, appeared with confirmation and remained 12.34 after reload. [Saved](take1/04-saved.png), [reload](take1/05-reload.png), video 00:02–00:04.
4. **CSV — fail:** Downloaded file contains `"Office paper",12` rather than 12.34. [Actual CSV](take1/expenses.csv), video 00:04; the file contents are evidence outside the visible clip.
5. **Duplicate submit — pass for the tested gesture:** A double-click with all fields filled created one `Double click` 3.45 row. This does not establish idempotency for retries or concurrent clients. [Screenshot](take1/06-double.png), video 00:04–00:05.
6. **Connection failure — pass for simulated offline check:** With browser network offline, Check connection reported that connection was unavailable and the four rows remained visible. [Screenshot](take1/07-offline.png), video 00:05–00:06. This tests the explicit connection check, not saving during an outage or server-side errors.
7. **Mobile and keyboard — partial:** At 390 px the layout reflows without horizontal overflow (measured scroll width 390); labels and full-width buttons are visible. The first Tab focused Expense name with a solid focus outline. Inputs have accessible labels and buttons have text names as observed through role/label locators. Full keyboard traversal, screen reader behavior, contrast and zoom were not assessed. [Mobile screenshot](take1/08-mobile.png), [focus screenshot](take1/09-focus.png), video 00:06.

## Findings

### P1 — CSV silently changes amounts
**Reproduce:** Enter `Office paper` and `12.34`, save, then export CSV and open the downloaded file. The table displays 12.34, while the actual file contains 12. Expected the exported value to retain 12.34. The previously saved -2.50 likewise exports as -2. This corrupts the financial record used outside the notebook. Confidence: high for the inspected values. Evidence: [CSV](take1/expenses.csv), [saved screen](take1/04-saved.png), [observations](take1/observations.json), recording 00:04.

### P2 — Nonpositive amounts accepted
**Reproduce:** Enter a name and `0`, save; repeat with a name and `-2.50`. Both rows appear with “Expense saved,” although the help text says the amount must be greater than zero. Expected validation to prevent saving and explain the error. This permits records that contradict the stated rules. Confidence: high for these inputs. Evidence: [screen](take1/03-negative.png), [observations](take1/observations.json), recording 00:01–00:02.

## Other observations and limits

The page has clear labels, direct controls, an announced status region and an uncluttered mobile layout. No separate performance defect was established: the short local run was responsive, but no timings or load testing were performed. The one console error and failed request in recorder metadata occurred during the deliberately offline connection check. No automated test suite exists for this fixture; none was run. No screen-reader, cross-browser, long-session, concurrency, editing, or accessibility compliance assessment was performed. There was no separate broken-regression-coverage finding or audit blocker.

**Exit criteria:** Preserve exact entered cents in exported CSV and verify actual downloads for representative decimal values; reject zero and negative values with useful validation; rerun the affected browser journey and relevant keyboard checks. Assess retry/concurrency behavior if the product later gains a network-backed save.

**Artifacts:** [Recorder video](audit-take1.mp4), [scenario](scenario.cjs), [metadata](audit-take1.json), [findings](audit-take1-findings.json), [observations](take1/observations.json), and [extracted frame](preview.png). The MP4 was verified at 10.24 seconds and 569,071 bytes; its extracted frame and representative desktop/mobile screenshots were opened and inspected. Timecodes are recorder timestamps and approximate video positions.
