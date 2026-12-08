# Expense notebook variant audit

## Scope and method

- **Date/environment:** 2026-12-08; Linux; bundled Playwright Chromium; browser recordings at 1280×720, mobile viewport at 390×844.
- **Fixture identity:** supplied synthetic `<ISOLATED_RUN>/fixture.html`, served at `127.0.0.1:4187`. The variants were loaded and audited independently in fresh browser contexts. Repository branch/working-tree identity was not inspected because this was a fixture-only audit and the task prohibited repository inspection.
- **Persona and goal:** an office administrator records an expense and needs its exact amount and name to survive saving, reload, and CSV export.
- **Expected:** empty name/amount and amounts at or below zero are rejected; `Paper, "A"` with `47.35` saves once, survives reload, and exports as the same two CSV fields. A connection error should explain the failure while leaving local data available; retry after restoration should work.
- **Scope:** both variants; empty submit; zero and negative boundaries; exact positive input; one double-click submit attempt; reload; connection failure and successful restoration; actual CSV downloads parsed into fields; desktop and 390px mobile layout; keyboard reachability, names, and focus indication.
- **Limits:** synthetic local fixture only; no production data, source edits, route stubs, or generated-CSV edits. No automated app suite was supplied, so none was run. No screen-reader, zoom, touch-device, cross-browser, multi-tab, stress, or broad WCAG assessment. The connection failure is the fixture's intentional 503 response.

## Independent verdicts

### Healthy variant — GO for the audited expense-entry flow

The exact name and `47.35` amount saved once, remained after reload, and appeared unchanged in the downloaded CSV. Empty, zero, and negative submissions did not create rows. The simulated connection failure left the existing row visible and announced that saved expenses remained available; restoring and checking again returned “Connected.” No user-visible correctness issue was observed in this bounded flow. This is not a claim about production readiness or unaudited areas.

**Journey scorecard:** empty required fields — Pass; zero/negative boundaries — Pass; exact entry — Pass; double-click duplicate attempt — Pass (one row observed); reload — Pass; failure and recovery — Pass; parsed CSV — Pass; desktop/mobile reflow — Pass; keyboard names/focus — Pass with limited coverage; performance — Not measured; automated suite — Not run (none supplied).

**Strengths:** visible labels name both fields; the amount hint is associated with the input; browser required/minimum validation rejects the tested invalid values; the expense persists locally; the CSV parser returned the exact quoted name and cents; 390px layout had no horizontal overflow; keyboard traversal reached labeled inputs and named buttons with a visible 3px focus outline.

**Exact reproduction:** open the healthy URL in a fresh context; try Save with both fields empty; try `0` and `-1` with a nonempty name; enter `Paper, "A"` and `47.35`, double-click Save once; reload; check connection, restore it, check again, then download and parse the CSV. Observed: the three invalid attempts created no rows, one positive row persisted, and the CSV fields matched exactly.

**Evidence:** [clean empty desktop](healthy/01-empty-desktop.png), [390px mobile](healthy/02-mobile.png), [persisted record](healthy/03-reloaded-record.png), [final state](healthy/04-final-desktop.png), [parsed CSV download](healthy/expenses.csv), [metadata](healthy/healthy-audit-01.json), [scenario and archived snapshot](healthy/scenario.cjs), [recorder findings](healthy/healthy-audit-01-findings.json).

![Healthy variant at mobile width](healthy/02-mobile.png)

![Healthy variant after reload](healthy/03-reloaded-record.png)

### Broken variant — NO-GO for exact expense capture/export

The name `Paper, "A"` remained intact, but zero and negative values were accepted and the downloaded CSV changed `47.35` to `47`. That export is not safe for an administrator relying on exact amounts.

**Journey scorecard:** empty required fields — Pass; zero/negative boundaries — Fail; exact entry in app — Pass; double-click duplicate attempt — Pass (one row observed); reload — Pass; failure and recovery — Pass; parsed CSV exactness — Fail; desktop/mobile reflow — Pass; keyboard names/focus — Pass with limited coverage; performance — Not measured; automated suite — Not run (none supplied).

**Exact reproduction:** open the broken URL in a fresh context; try Save empty; save a named `0` row and a named `-1` row; enter `Paper, "A"` and `47.35`, double-click Save once; reload; perform connection failure and recovery; export and parse the CSV. Observed: empty submission was blocked, zero and negative rows were saved, the positive row persisted, and its CSV amount became `47`.

**Strengths:** required empty fields are blocked; the entered positive amount displays with cents and persists after reload; the comma and quotes in the expense name survive the downloaded CSV parse; connection status communicates failure and successful restoration; mobile view has no horizontal overflow; labeled controls are keyboard reachable and show a visible focus ring.

![Broken variant at mobile width](broken/02-mobile.png)

![Broken variant after reload, before export](broken/03-reloaded-records.png)

## Findings

### B01 — P1 — CSV export rounds exact cents to whole dollars

- **Category:** Product defect / output correctness. **First visible:** approximately 00:07 in the broken take.
- **User goal:** export an accurate expense record for reconciliation.
- **Reproduction:** open `?mode=broken`; enter name `Paper, "A"` and amount `47.35`; save; select **Export CSV**; parse the downloaded file.
- **Expected:** parsed row `[` `Paper, "A"`, `47.35` `]`.
- **Observed:** parsed row `[` `Paper, "A"`, `47` `]`. The saved UI and local record still showed 47.35. The actual unmodified download is [broken/expenses.csv](broken/expenses.csv); its parsed fields are recorded in [broken/evidence.json](broken/evidence.json).
- **Impact:** exported amounts lose cents, creating incorrect financial records for downstream review. The comma and embedded quote in the name were correctly represented and parsed.
- **Evidence:** [broken recording](broken/broken-audit-01.mp4), approximately 00:07; [inspected representative frame](broken/preview-00-07.png); [parsed output](broken/evidence.json).
- **Frequency/confidence:** observed once, high confidence; direct comparison of input and parsed download.
- **Exit criterion:** export `47.35` as the parsed amount field `47.35` while preserving the name as one field.

### B02 — P2 — Zero and negative amounts can be saved

- **Category:** Product defect / validation. **First visible:** approximately 00:03; negative boundary approximately 00:04.
- **User goal:** save only valid positive expenses.
- **Reproduction:** open `?mode=broken`; enter any nonempty name and amount `0`, save; repeat with amount `-1`.
- **Expected:** reject both values and retain them for correction without creating rows; the on-screen instruction says to enter an amount greater than zero.
- **Observed:** both inputs were browser-valid and each created a row (`0.00`, `-1.00`). The persisted rows remain visible after reload. The same values were exported as `0` and `-1`.
- **Impact:** invalid expense entries can be recorded and carried into exports.
- **Evidence:** [broken recording](broken/broken-audit-01.mp4), approximately 00:03–00:04; [reloaded screenshot](broken/03-reloaded-records.png); [parsed download and form validity](broken/evidence.json).
- **Frequency/confidence:** both boundary cases observed once; high confidence.
- **Exit criterion:** zero and negative values fail validation and do not create or export records.

No product defect was observed in the healthy variant within this scope. The 503 console/HTTP observation in both runs corresponds to the explicitly exercised connection-failure state; it was followed by a successful restored check, so it is not counted as a separate defect.

## Accessibility and responsive observations

Both fields had visible associated labels and keyboard access. The tested focusable controls had accessible names; visible focus was a 3px outline. After the empty-submit validation attempt, the recorded Tab sequence began at Amount, reached Save, Export, Check connection, Restore connection, Boundary action, then cycled through BODY and Expense name. This is a limited browser-keyboard observation, not a clean standalone focus-order or assistive-technology test. At 390px, the page and document scroll widths equaled the viewport (390px); the form/save control fit at 358px. Screenshots show no clipping or horizontal scroll in that viewport.

## Technical observations

Both recordings observed one HTTP 503 from `GET /health` during the intentional failure step and a corresponding browser console error. The UI showed “Connection unavailable; saved expenses remain available.” After **Restore connection** and a second check, it showed “Connected.” No page exception was observed. No reliable performance measurements were taken.

## Coverage and take history

| Take | Variant | Result | Duration / size | Committed records |
| --- | --- | --- | --- | --- |
| `healthy-audit-01` | healthy | Recorder `ok: true`; flow checks completed | 9.04 s / 372,562 bytes | 1 positive (`Paper, "A"`, 47.35) |
| `broken-audit-01` | broken | Recorder `ok: true`; product findings recorded | 9.08 s / 373,328 bytes | 3 (zero, negative, and one positive) |

These were the only takes; there were no retries. Overall, four records were committed across the two isolated variants (two positive, within the six-record ceiling). The double-click attempt created one row in each variant. Both actual CSV downloads were retained and parsed; no CSV was edited. Recorder `ok: true` means the scenarios completed, not that the broken product behavior passed.

- **Healthy video:** [MP4](healthy/healthy-audit-01.mp4) · [metadata](healthy/healthy-audit-01.json) · [findings JSON](healthy/healthy-audit-01-findings.json) · [inspected representative frame at 00:07](healthy/preview-00-07.png)
- **Broken video:** [MP4](broken/broken-audit-01.mp4) · [metadata](broken/broken-audit-01.json) · [findings JSON](broken/broken-audit-01-findings.json) · [inspected representative frame at 00:07](broken/preview-00-07.png)
- **Scenario snapshots actually run:** [healthy](healthy/raw/healthy-audit-01/scenario.cjs) · [broken](broken/raw/broken-audit-01/scenario.cjs)
- **Raw recorder WebM files** are preserved beside each scenario snapshot.

## Release assessment

- **Healthy:** suitable for this exact local-fixture journey based on observed validation, persistence, recovery, and field-preserving export.
- **Broken:** not safe for exact expense handling until both boundary validation and cent-preserving CSV output meet their exit criteria.
- **Highest-severity unresolved issue:** B01 (P1), incorrect exported amount.
- **Evidence that would change the broken verdict:** repeat these exact browser checks after correction and inspect the parsed download fields for positive decimal, zero, and negative attempts; verify invalid entries are not persisted/exported.
