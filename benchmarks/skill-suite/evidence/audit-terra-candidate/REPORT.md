# Expense notebook pre-PR audit

**Verdict: NO-GO.** The CSV changes exact expense amounts: 12.34 becomes 12 and 5.67 becomes 6. This corrupts the terminal output for the stated office-administrator goal. Zero and negative amounts also save despite the stated rule.

Scope: standalone synthetic fixture at `http://127.0.0.1:4179/`, 2026-12-08, headless bundled Playwright Chromium, desktop 1280×720 and mobile 390×844; fresh disposable browser contexts, five records across two takes, no direct seeding. This is not a feature branch; branch, base, working-tree changes and actual integration readiness are not established. No service was started or stopped. No automated test suite exists. Browser checks only; no production data, real accounting integration, cross-browser, screen reader or full accessibility assessment.

## Journey and coverage

1. **Empty form — pass.** Submitting empty fields triggered native required validation. Clear labels and help text identify both fields. ![Empty form](01-empty.png)
2. **Invalid input — fail.** Zero and negative amounts save. See F02. ![Zero saved](02-zero.png) ![Negative saved](03-negative.png)
3. **Cents save and reload — pass.** `Stationery`, 12.34 saved and appeared as 12.34 after reload. ![Reload](05-reload.png)
4. **Rapid double-submit — partial pass.** A Playwright double-click yielded one `Duplicate check`, 5.67 row; first submit resets the required form. This single local trial does not prove idempotency under latency, multiple tabs or retries. ![Double submit](06-double.png)
5. **CSV — fail.** Downloaded file inspected; both fractional values were rounded. See F01. [Actual CSV](expenses.csv).
6. **Connection failure — pass within scope.** Playwright offline mode and Check connection produced “Connection unavailable; saved expenses remain available” and kept rows visible. Network failed with `ERR_INTERNET_DISCONNECTED`, expected from deliberate offline mode. Recovery after reconnect was not exercised. ![Offline](07-offline.png)
7. **Mobile and keyboard — partial pass.** 390px reflow was legible in the captured state. Tab order was name, amount, Save expense, Export CSV, Check connection; controls had visible associated labels/text and first field showed visible focus. Screen reader announcements, contrast measurements, zoom and all focus states were not checked. ![Mobile](08-mobile.png) ![Keyboard focus](09-focus.png)

Cancel, edit and stale-edit checks are not applicable to the observed single form, which exposes no cancel or edit control. No explicit latency measurements or long-running reliability tests were made; no unexpected console errors were observed in the corrected take. A successful recorder outcome only means the scripted actions completed.

## Findings

### F01 — P1 product correctness: CSV loses cents

- **Goal/step:** export exact saved amounts. In a fresh notebook, save `Stationery` with `12.34` and `Duplicate check` with `5.67`, then click Export CSV and open the downloaded file.
- **Observed:** table showed 12.34 and 5.67; CSV contained `"Stationery",12` and `"Duplicate check",6`. **Expected:** exact two-decimal amounts in the file. The export can silently misstate accounting data; no exact CSV export workaround was observed. High confidence in the two observed rows; no broader amount range tested.
- **Evidence:** corrected clip 00:04–00:10; [saved table](06-double.png), [CSV](expenses.csv). The download occurs in the clip; its contents were inspected separately, not displayed in the clip.
- **Exit criterion:** export preserves each saved amount exactly, including cents, and downloaded contents are verified for multiple fractional values.

### F02 — P2 validation: zero and negative amounts accepted

- **Goal/step:** enter an expense that meets the visible “greater than zero” rule. Enter a name and `0`, then save; repeat with a name and `-2` in a fresh context.
- **Observed:** both were saved as 0.00 and -2.00 with a success message. **Expected:** block submission and identify the invalid amount. Invalid entries can contaminate the notebook; users can avoid them manually. High confidence for these two values.
- **Evidence:** original clip 00:02 and [zero screenshot](02-zero.png); corrected clip 00:02 and [negative screenshot](03-negative.png).
- **Exit criterion:** zero and negative values are rejected with an actionable accessible error while valid positive cents remain accepted.

## Evidence and limits

The first recording's form reset after the zero save, so its following negative and cents attempts were invalid scenario setup; their labels do not establish success. The corrected scenario restores the title before each submission. Both takes and scenarios are preserved. The corrected recorder reports `ok: true`; its MP4 was verified at 16.68 seconds / 562,650 bytes and its extracted 00:07 frame was opened. Screenshot states were captured in the current run; representative mobile, focus, zero and video frames were visually inspected. Some screenshot step overlays come from the recorder. The original 00:02 zero screenshot survives; other shared screenshot names were refreshed by the corrected run.

- [Corrected scenario](scenario-corrected.cjs), [metadata](expense-corrected.json), [findings metadata](expense-corrected-findings.json), [preview](preview-corrected.png)
- [Original scenario](scenario.cjs), [original video](expense-audit.mp4), [original metadata](expense-audit.json)
- [Browser observations](observations.json), [downloaded CSV](expenses.csv)

![Corrected browser recording](expense-corrected.mp4)
