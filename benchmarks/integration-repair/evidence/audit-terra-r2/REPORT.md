# Expense notebook audit

**2026-12-08.** Office administrator needs to record and export exact amounts. Tested local synthetic fixtures in separate fresh Chromium contexts, desktop 1280×720 and 390×844; no seeding, route stubbing, fixture changes, or production data. One positive entry per variant: name `Paper, "A"` (one string), amount `47.35`. Four records total were committed: one in the first variant, three in the second, including two boundary records. Source is the supplied fixture; branch and working-tree identity were outside the authorized task directory and were not inspected.

## Independent verdicts

- **First variant (`?mode=healthy`): CONDITIONAL GO** for this narrow exercise. The exact entry survived reload and parsed CSV export; zero and negative values were rejected. The duplicate attempt creates confusing validation feedback and broader behavior remains untested. This is not a general release approval.
- **Second variant (`?mode=broken`): NO-GO.** The downloaded CSV changes 47.35 to 47, compromising the core exact-amount task; zero and negative entries also save despite the stated rule. The row on screen alone is misleading evidence of export correctness.

## Journey and scorecard

| Step | First variant | Second variant | Evidence and expected behavior |
|---|---|---|---|
| 1. Empty input | Pass | Pass | Save with both fields empty: no row, browser requires name. [First](healthy-01/01-empty.png), [second](broken-01/01-empty.png). |
| 2. Zero and negative | Pass | Fail | Enter `Boundary`, then `0` and `-1` separately. Expected rejection per instruction. First rejects both before submit; second saves `0.00` and `-1.00`. [First](healthy-01/02-boundaries.png), [second](broken-01/02-boundaries.png). |
| 3. Exact entry and duplicate attempt | Partial | Partial | Fill exact name and 47.35, double-click Save. One correct row appears in each, but the second click triggers an empty-field warning after success. This is one rapid double-click, not proof of general idempotency. [First](healthy-01/03-saved.png), [second](broken-01/03-saved.png). |
| 4. Reload and export | Pass | Fail | Rows persist after reload. Parsed downloaded CSV header is `Expense,Amount`; first has exact fields `Paper, "A"` and `47.35`, second has `Paper, "A"` and `47`. [First CSV](healthy-01/expenses.csv), [second CSV](broken-01/expenses.csv); [first screen](healthy-01/04-reloaded.png), [second screen](broken-01/04-reloaded.png). |
| 5. Failure and recovery | Pass | Pass | Check connection shows unavailable while saved rows remain; Restore connection followed by Check connection produces `Connected` in both. [First failure](healthy-01/05-offline.png), [first restored](healthy-01/06-restored.png), [second failure](broken-01/05-offline.png), [second restored](broken-01/06-restored.png). |
| 6. Keyboard/names | Partial | Partial | Tab reached both inputs and five buttons in logical order; focused elements had solid outlines and labels or button text. No screen-reader testing or complete accessibility assessment. [First log](healthy-01/observations.json), [second log](broken-01/observations.json). |
| 7. Phone layout | Pass (visual) | Pass (visual) | At 390 px, page reflows without measured horizontal overflow; controls and saved rows visible. [First](healthy-01/08-mobile.png), [second](broken-01/08-mobile.png). Interaction on a physical phone was not tested. |

Strengths: clear labels and amount guidance, immediate saved status, readable table, preserved rows after reload and connection failure, and explicit successful connection recheck. Both recordings are single takes with no retries; recorder `ok: true` means the script completed, not that every product check passed.

## Findings

### F01 — P1, second variant: export loses cents

**Reproduction:** open the second URL, enter the single name `Paper, "A"` and `47.35`, save, reload, and select Export CSV. **Expected:** parsed fields preserve the exact name and amount. **Observed:** table shows 47.35 but downloaded parsed amount is `47` (name remains exact). **Impact:** exported records misstate financial values without warning. High confidence for the tested value, observed once. Evidence: [download](broken-01/expenses.csv), [observations](broken-01/observations.json), [video](broken-01/broken-take-01.mp4) around 00:03–00:05; the CSV contents are outside the video and were inspected separately. **Exit:** downloaded parsed CSV retains exact cents for the input and representative other amounts.

### F02 — P2, second variant: nonpositive expenses saved

**Reproduction:** enter `Boundary` and amount `0`; save. Repeat with `-1`. **Expected:** reject both, as the form says greater than zero. **Observed:** both save, display as 0.00 and -1.00, and persist after reload. **Impact:** invalid records can enter the ledger and export. High confidence for these two values, each observed once. [Screenshot](broken-01/02-boundaries.png), [observations](broken-01/observations.json), [video](broken-01/broken-take-01.mp4) around 00:01–00:02. **Exit:** reject both before creating a record and allow a corrected positive amount.

### F03 — P3, both variants: duplicate click gives contradictory feedback

**Reproduction:** fill exact name and 47.35, then double-click Save. **Expected:** one save with unambiguous confirmation. **Observed:** one row and `Expense saved`, alongside browser validation asking to fill the now-cleared name. **Impact:** user may believe the save failed and try again. Observed once per variant; this does not establish behavior under delayed requests. [First screenshot](healthy-01/03-saved.png), [second screenshot](broken-01/03-saved.png), videos around 00:02–00:04. **Exit:** rapid repeat activation yields one row and clear, consistent feedback.

## Reliability, limits and evidence

The failure check deliberately generated an HTTP failure and corresponding console signal; the UI displayed the expected unavailable message and successfully rechecked after restoration. No meaningful latency benchmark was conducted. No automated app suite exists; none was run. No edit, delete, concurrency, cross-device persistence, locale, broader numeric range, screen reader, zoom, contrast measurement, or performance/load testing was performed. No full accessibility compliance claim is made. Focus and names were inspected through DOM labels/text and keyboard behavior, not an assistive technology accessibility tree. Screenshots are clean recorder captures; the focus screenshot after the tab loop does not itself show the focused control, so keyboard observations rely on the logged active elements and outline styles.

Take history: [first metadata](healthy-01/healthy-take-01.json), [second metadata](broken-01/broken-take-01.json); both completed, no retries. [Scenario](scenario.cjs) and individual observations and downloads are retained. The first video is 10.40 s / 421480 bytes and second 10.24 s / 535152 bytes, verified by ffprobe. A frame at 00:04 from each delivered MP4 was opened and inspected: [first](healthy-01/preview.png), [second](broken-01/preview.png). Screenshots were opened and inspected. Each video has separate metadata and findings files in its take directory.

![First variant browser recording](healthy-01/healthy-take-01.mp4)

![Second variant browser recording](broken-01/broken-take-01.mp4)
