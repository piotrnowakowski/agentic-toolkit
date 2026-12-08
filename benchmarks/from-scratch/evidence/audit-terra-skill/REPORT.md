# Expense flow pre-PR audit

**Verdict: NO-GO.** CSV export changes exact expense amounts, a core requirement for the office administrator, and the form accepts amounts that its instructions forbid. Resolve both before release and repeat the checks below.

**Scope and environment:** 8 December 2026; standalone synthetic fixture at `http://127.0.0.1:4179/`, headless Playwright-bundled Chromium on Linux, desktop 1280×720 and 390×844 mobile viewport. This is not a feature branch; branch/base/working-tree identity and repository checks are not applicable. A pre-existing service was reused; none was started. Four disposable records were created through the UI, with no direct seeding. No automated suite exists for this fixture.

## Journey and scorecard

1. **Empty form — partial.** Submitting both fields empty blocks submission and reports “Please fill out this field” for the name. Empty amount alone and malformed numeric input were not independently exercised. [Start](take1/01-start.png); video 00:00–00:02.
2. **Boundary validation — fail.** Zero and negative amounts save despite the positive-amount instruction. [Zero](take1/02-zero.png), [saved values](take1/03-saved.png); video 00:02–00:04.
3. **Save and reload — pass for the sampled value.** “Office supplies”, 12.34, appeared as 12.34 and remained after reload. [Saved](take1/03-saved.png); video 00:04–00:06.
4. **Duplicate-submit risk — pass for one double-click, limited.** After filling “Double click check”, 7.89, a Playwright double-click added exactly one row. Other race conditions, repeated submissions after refilling, and multiple tabs were not tested. [Rows](take1/04-export.png); video 00:06–00:08.
5. **CSV — fail.** The downloaded [actual CSV](take1/expenses.csv) contains 12 for 12.34 and 8 for 7.89. [Rows before export](take1/04-export.png); video 00:08–00:09. The file itself, not just the download event, was inspected.
6. **Connection failure — pass for simulated browser offline.** The connection check reports “Connection unavailable; saved expenses remain available” and rows remain visible. [Offline](take1/05-offline.png); video 00:09–00:10. Server errors and recovery after reconnect were not tested.
7. **Responsive and keyboard — partial.** At 390 px the page reflows without document horizontal overflow (scroll width 390); five Tab presses reached name, amount, save, export and connection in order, with solid computed outlines and associated visible labels/button text. [Mobile](take1/06-mobile.png), [focus](take1/07-focus.png); video 00:10 onward. Screen reader announcements, contrast measurement, zoom, touch and full keyboard operation were not tested; no conformance claim is made. Recorder captions partly cover the bottom of the mobile screenshots.

## Findings

### P1 — Export silently changes monetary values

1. Enter “Office supplies” and `12.34`, save, then select **Export CSV** and open the downloaded file.
2. The table shows `12.34`, but the file contains `"Office supplies",12`. Another sampled value, `7.89`, is exported as `8`.
3. Expected: the CSV preserves the exact saved monetary value including cents. Actual: values are rounded, risking incorrect accounting and reconciliation. Confidence is high for the sampled values; no claim is made for all numeric edge cases. Evidence: [CSV](take1/expenses.csv), [table](take1/04-export.png), [video](demo-01.mp4) 00:08–00:09.

### P2 — Zero and negative expenses are accepted

1. Enter “Zero amount” and `0`, then save. Enter “Negative amount” and `-2.50`, then save.
2. Both entries appear in the table with “Expense saved,” despite the visible instruction to enter an amount greater than zero.
3. Expected: reject both with an actionable validation message and preserve the entered data. Actual: invalid records persist, undermining the stated input rule. Confidence is high for these two values. Evidence: [zero](take1/02-zero.png), [subsequent rows](take1/03-saved.png), [video](demo-01.mp4) 00:02–00:04.

## Strengths, limits and exit criteria

The form uses visible field labels, explains cents, provides a save status, retains a sampled value across reload, and gives a useful offline message while retaining visible rows. The desktop and sampled mobile layouts are legible, with full-width mobile actions. The empty notebook has headings but no explanatory empty-state message. No performance benchmark was run; the recorder logged a failed request and console error during the intentional offline check, not an independent performance finding. Browser and local-storage behavior may differ in other browsers, devices or storage conditions.

Exit criteria: preserve exact cents in downloaded CSV and verify multiple positive values against saved rows; reject zero and negative values with clear feedback; rerun the recorded journey and inspect exported bytes, persistence and recovery. Independently test amount-only empty/invalid input, assistive technology and server-error handling before claiming broader coverage.

Artifacts: [walkthrough MP4](demo-01.mp4), [scenario](scenario.cjs), [observations](take1/observations.json), [recorder metadata](demo-01.json), [findings](demo-01-findings.json), and [extracted frame](frame.png). The MP4 was verified at 13.64 seconds and 457,610 bytes; the extracted frame was opened and showed the expense screen. Screenshots above were opened and inspected. Video timecodes follow recorder step metadata and may differ slightly from playback timing.
