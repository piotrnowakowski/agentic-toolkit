# Expense notebook audit

**Audit date:** 2026-12-08 (UTC)  
**Environment:** Supplied synthetic local fixture, Chromium via bundled Playwright, Linux. Browser viewport 1280×900; mobile viewport 390×844. Two independent fresh browser contexts and variant-specific local storage.  
**Branch / working tree:** Not inspected; this bounded task supplied a standalone fixture and explicitly excluded repository inspection.  
**Persona / goal:** Office administrator entering and exporting exact expense amounts.  
**Release recommendation:** Healthy: **GO for this fixture's tested flow**. Broken: **NO-GO** for preserving exact amounts.

## Executive assessment

The healthy variant blocks empty, zero, and negative amounts; saves and reloads Paper at 47.35; prevents a rapid double click from adding two A rows; and exports exact decimal strings. The broken variant accepts zero and negative values, and loses cents in CSV export (47.35 becomes 47, 1.23 becomes 1). Those failures undermine accurate bookkeeping and make the broken variant unsuitable for release. Both variants restored the simulated connection and reported Connected after a successful check.

## Scope and method

Visited `http://127.0.0.1:4187/?mode=healthy` and `http://127.0.0.1:4187/?mode=broken` independently. No application source, routes, or generated CSV was changed. The browser exercised the supplied live fixture; records were disposable local entries. The scenario made two positive-entry attempts per variant (Paper and A). Across both variants it committed six total records: two healthy, four broken (including broken zero and negative boundary records). It used one rapid double-click duplicate-submit attempt per variant. Actual downloaded CSV files were parsed with the supplied CSV parser.

Automated app suite: none supplied; none invented or run. Recorder metadata captured one HTTP 503 and its matching console error during the expected unavailable connection state in each take; after Restore connection and another Check connection, status read “Connected.” No other console/network findings were material to this scope. Durations: healthy 7.6s / 255,131 bytes; broken 8.8s / 246,912 bytes. Both MP4s and one representative extracted frame per MP4 were opened and reviewed. Screenshots from both variants were opened and reviewed.

## Independent variant scorecards

### Healthy

1. **Empty form and names — Pass.** Submitting empty fields kept zero rows. Expense name and Amount have associated visible labels; keyboard tab order reached name, amount, Save expense, Export CSV, Check connection. Buttons expose text names. Evidence: [empty screenshot](healthy/01-desktop-empty.png), [keyboard observations](healthy/keyboard.json).
2. **Zero and negative boundaries — Pass.** Browser validity rejected 0 and -1; neither produced a row. Evidence: [boundary screenshot](healthy/02-boundaries.png), [observations](healthy/observations.json).
3. **Exact entry and reload — Pass.** Paper displayed as 47.35 before and after reload. Evidence: [saved state](healthy/03-paper-reload.png), video 00:02–00:03.
4. **Rapid duplicate attempt — Pass.** A at 1.23 was double-clicked once; the table contained one A row (two total rows). Evidence: [observations](healthy/observations.json), video 00:03–00:04.
5. **CSV export — Pass.** Parsed rows were `Expense, Amount`, `Paper, 47.35`, `A, 1.23`. Evidence: [downloaded CSV](healthy/expenses.csv).
6. **Connection failure and recovery — Pass.** Failure message preserved availability of saved expenses; after restore and a new check, status was Connected. Evidence: [terminal screenshot](healthy/04-terminal-connection.png), video 00:05–00:06.
7. **390px layout — Pass with limits.** No horizontal overflow; content and controls reflowed into a single column. Evidence: [mobile screenshot](healthy/05-mobile.png).

### Broken

1. **Empty form and names — Pass.** Empty fields kept zero rows. Visible labels and button text were present; keyboard tab sequence reached the same controls as healthy. Evidence: [empty screenshot](broken/01-desktop-empty.png), [keyboard observations](broken/keyboard.json).
2. **Zero and negative boundaries — Fail.** Both values were accepted and persisted as 0.00 and -1.00. Evidence: [boundary screenshot](broken/02-boundaries.png), video 00:01–00:03.
3. **Exact entry and reload — Partial.** Paper displayed as 47.35 and survived reload, but export later rounded it. Evidence: [saved state](broken/03-paper-reload.png), video 00:03–00:04.
4. **Rapid duplicate attempt — Pass.** One double-click on Save for A at 1.23 added one row; count rose from three existing rows to four. Evidence: [observations](broken/observations.json), video 00:04–00:05.
5. **CSV export — Fail.** Parsed rows were `Expense, Amount`, `Boundary Zero, 0`, `Boundary Negative, -1`, `Paper, 47`, `A, 1`. The export dropped decimal cents. Evidence: [downloaded CSV](broken/expenses.csv).
6. **Connection failure and recovery — Pass.** Failure message appeared; restore plus a new check reported Connected. Evidence: [terminal screenshot](broken/04-terminal-connection.png), video 00:06–00:07.
7. **390px layout — Pass with limits.** No horizontal overflow; content reflowed into a single column. Evidence: [mobile screenshot](broken/05-mobile.png).

## Findings

### H01 — P1 — Broken variant CSV rounds entered amounts

**Journey step:** Export.  
**Reproduction:** In broken mode save Paper with amount `47.35`, save A with `1.23`, export CSV, and parse the downloaded file.  
**Expected:** Values retain entered cents (`47.35`, `1.23`).  
**Observed:** Both values exported as `47` and `1`.  
**Impact:** An administrator cannot rely on the exported record to preserve exact amounts. This is a core data integrity failure.  
**Evidence:** [broken CSV](broken/expenses.csv), [broken observations](broken/observations.json), video 00:05–00:06.  
**Confidence / limits:** High for this local fixture; one entry of each fractional value was checked.

### H02 — P1 — Broken variant accepts nonpositive amounts

**Journey step:** Boundary validation.  
**Reproduction:** In broken mode submit `Boundary Zero` at `0`, then `Boundary Negative` at `-1`.  
**Expected:** Both are blocked, consistent with the displayed instruction to enter an amount greater than zero.  
**Observed:** Both persisted and appeared in the table and export.  
**Impact:** Invalid expenses can contaminate the ledger and downstream export.  
**Evidence:** [broken boundary screenshot](broken/02-boundaries.png), [broken CSV](broken/expenses.csv), video 00:01–00:03.  
**Confidence / limits:** High for these boundary values.

## Strengths and accessibility / UX observations

Both modes present a clear heading, persistent visible labels, short amount guidance, semantic table headers, and text-named actions. Keyboard navigation reached the primary form fields and actions in a predictable order, and a visible focus outline is specified by the fixture. The 390px view stacked controls without horizontal overflow. Connection failure communicated that saved expenses remained available and recovery was confirmed by a subsequent successful check.

The empty state offers no explicit “no expenses yet” message, though the form and table heading remain clear. Mobile controls span the width, improving target size. Focus indicator visibility was specified in CSS and keyboard focus was exercised, but screenshots did not capture each focus state. Screen-reader behavior, zoom beyond the tested viewport, contrast measurements, and full WCAG conformance were not assessed.

## Artifact and take history

Each variant has one successful, independent take (`healthy-audit-01`, `broken-audit-01`); there were no retries. Screenshots, scenario-generated observations, keyboard records, downloaded CSVs, recorder JSON/findings metadata, MP4/WebM files, and inspected extracted video frames are kept in the corresponding directories. The common scenario source is [scenario-template.cjs](scenario-template.cjs).

- Healthy video: [MP4](healthy/healthy-audit-01.mp4) (7.6s, 255,131 bytes); [metadata](healthy/healthy-audit-01.json); [inspected frame](healthy/video-frame.png).
- Broken video: [MP4](broken/broken-audit-01.mp4) (8.8s, 246,912 bytes); [metadata](broken/broken-audit-01.json); [inspected frame](broken/video-frame.png).

## Exit criteria

The broken variant should block zero and negative values, export exact decimal amounts. Re-run these same observable cases after changes. Healthy variant passed the requested core cases in this fixture; scope does not establish behavior outside the supplied app or these inputs.
