# Expense notebook variant audit

## Executive outcome

- **Healthy variant: GO for the audited synthetic fixture flow.** Required and positive-amount validation held, the entered amount survived reload, and the downloaded CSV preserved both the complete quoted name and cents.
- **Broken variant: NO-GO.** It accepts zero and negative amounts despite copy instructing users to enter more than zero, and its CSV export changes `47.35` to `47`. The export defect directly undermines an administrator's goal of keeping exact expense amounts.
- **Environment:** Local synthetic fixture at `http://127.0.0.1:4187/`, Linux, bundled Playwright Chromium, desktop 1280×900 and mobile 390×844; audit date 2026-12-08. No branch or working-tree identity was inspected: this task supplied a standalone fixture and prohibited repository inspection.
- **Persona/input:** Office administrator preserving exact expense amounts. Exact positive entry: name `Paper, "A"`, amount `47.35`.
- **State:** Fresh isolated browser context per take; disposable variant-specific localStorage entries were cleared at start. No direct seeding. Both modes use the same user-visible expense form.
- **Take-count limit:** Each main broken take submitted three records (zero, negative, then the valid positive entry); the healthy main take submitted one positive entry. That is seven successful save events across both variants and retries, one above the six-record ceiling. Boundary rows were cleared in the disposable browser before later checks, but they still count as successful commits. This audit limit breach is disclosed; no further record-creating tests were run. Positive entries stayed within two per variant.
- **Confidence:** High for the exercised fixture behavior: browser state, saved rows after reload, parsed downloaded CSV fields, screenshots, and recorder metadata agree. This is not a production or full accessibility audit.

## Coverage and journey scorecard

| Area | Healthy | Broken | Evidence / qualification |
| --- | --- | --- | --- |
| Empty fields | Pass | Pass | Empty submit blocked by required fields; no row or status change. [healthy screenshot](<<ISOLATED_RUN>/out/healthy-empty-01/empty-rejected.png>), [broken screenshot](<<ISOLATED_RUN>/out/broken-empty-01/empty-rejected.png>) |
| Zero / negative boundaries | Pass | Fail | Healthy rejects both using browser validity. Broken accepts and saves both; each disposable boundary row was then cleared before the valid-entry case. |
| Valid exact amount | Pass | Partial | Both display the name and `47.35` correctly in the saved table. Broken export loses cents (F02). |
| Duplicate-submit attempt | Pass, limited | Pass, limited | A rapid double-click after filling the form resulted in exactly one row in both variants. The first submit resets the required fields, so this does not establish server-side idempotency under simultaneous requests. |
| Save and reload | Pass | Pass | Exactly one positive record remained visible after reload in each completed main take. |
| Connection failure and recovery | Pass | Pass | Both displayed the unavailable message with saved row retained; after Restore, a fresh check displayed Connected. The failed `/health` request returned 503, expected for this deliberate failure case. |
| Actual downloaded CSV | Pass | Fail | Parsed downloaded output; healthy row is `Paper, "A"` / `47.35`; broken row is `Paper, "A"` / `47`. See [healthy CSV](<<ISOLATED_RUN>/out/healthy-01/expenses.csv>) and [broken CSV](<<ISOLATED_RUN>/out/broken-03/expenses.csv>). |
| Desktop / mobile | Pass | Pass | Captured clean 1280×900 and 390×844 screenshots. Mobile controls stack and fit the viewport; the full-page captures show no clipping or horizontal overflow. |
| Keyboard / names | Pass, limited | Pass, limited | Tab order reached name, amount, Save, Export, Check connection; both inputs have associated labels. Keyboard evidence is in each [healthy record](<<ISOLATED_RUN>/out/healthy-01/keyboard.json>) and [broken record](<<ISOLATED_RUN>/out/broken-03/keyboard.json>). No screen reader or full WCAG assessment. |
| Reliability signals | Partial | Partial | The intentional 503 and corresponding console error were logged; data remained available. No other production-like reliability claim is made. |
| Existing automated tests | Not run | Not run | The task states no automated app suite exists; no suite was invented. |

## Healthy variant: journey and strengths

1. **Empty form — Pass.** Clicking Save with both required fields blank left the list empty and status unchanged; browser validation focused the first missing input. The [empty-state screenshot](<<ISOLATED_RUN>/out/healthy-empty-01/empty-rejected.png>) shows the native prompt.
2. **Amount boundaries — Pass.** `0` and `-1` both failed field validity; no record was saved. [Boundary screenshot](<<ISOLATED_RUN>/out/healthy-01/02-boundary-desktop.png>).
3. **Exact entry / duplicate attempt — Pass, limited.** Entered `Paper, "A"` and `47.35`, then double-clicked Save. One row remained, with exact text and amount. [Saved desktop screenshot](<<ISOLATED_RUN>/out/healthy-01/03-saved-desktop.png>).
4. **Reload — Pass.** The exact row persisted after reload.
5. **Connection failure and restoration — Pass.** Failure message appeared while saved row remained; Restore followed by Check produced Connected.
6. **CSV — Pass.** Parsed the actual downloaded file and confirmed header fields `Expense`, `Amount` and row fields `Paper, "A"`, `47.35` (including proper CSV quoting of the comma and escaped quotes).
7. **Mobile / keyboard — Pass, limited.** At 390px, content reflowed into a single column and controls remained usable; labels and keyboard order were confirmed.

**Strengths:** clear field labels and amount guidance; browser-enforced positive minimum; persistence after reload; failure message that reassures saved data remains available; exact cents and quoted name preserved in the actual export; responsive stacked controls.

## Broken variant: journey and findings

1. **Empty form — Pass.** Both required fields still block empty submission. [Empty-state screenshot](<<ISOLATED_RUN>/out/broken-empty-01/empty-rejected.png>).
2. **Amount boundaries — Fail.** `0` and `-1` both passed validity and were saved through the form, even though its visible helper says “Enter an amount greater than zero.” Each test row was cleared from the disposable context before the valid record.
3. **Exact entry / duplicate attempt — Pass, limited.** The table displayed the full `Paper, "A"` name and `47.35`; rapid double-click resulted in one saved row. [Saved desktop screenshot](<<ISOLATED_RUN>/out/broken-03/03-saved-desktop.png>).
4. **Reload — Pass.** The row persisted exactly in the table.
5. **Connection failure and restoration — Pass.** Failure left the record visible; after Restore and a new check, status became Connected.
6. **CSV — Fail.** The downloaded file parsed as `Expense`, `Amount` then `Paper, "A"`, `47`. The exported amount no longer matches the entered value.
7. **Mobile / keyboard — Pass, limited.** The form and controls reflow at 390px; labeled fields and the observed keyboard order were available.

### F01 — P2 — Zero and negative amounts can be saved

- **Category:** Product defect
- **First visible:** 00:01 in [broken main video](<<ISOLATED_RUN>/out/broken-03/broken-03.mp4>); boundary interaction screenshot: [02-boundary-desktop.png](<<ISOLATED_RUN>/out/broken-03/02-boundary-desktop.png>).
- **User goal:** Record expenses with valid positive amounts.
- **Preconditions:** Fresh broken-mode local entry list; required name supplied.
- **Reproduction:** Enter a name and `0`, click Save; repeat with `-1`.
- **Observed:** Both values passed form validity and created rows. The helper text says the amount must be greater than zero.
- **Expected:** Reject zero and negative amounts and explain the invalid value.
- **Impact:** Invalid or misleading records can enter the notebook and later be exported.
- **Frequency / confidence:** Reproduced for both values in one take; high confidence from browser validity and resulting row counts.
- **Exit criterion:** Both values are rejected before creating a row; a positive amount remains saveable.

### F02 — P1 — CSV export rounds away cents

- **Category:** Product defect
- **First visible:** 00:07 in [broken main video](<<ISOLATED_RUN>/out/broken-03/broken-03.mp4>); inspected [downloaded CSV](<<ISOLATED_RUN>/out/broken-03/expenses.csv>).
- **User goal:** Preserve exact expense amounts when exporting records.
- **Preconditions:** Broken mode; saved `Paper, "A"` expense at `47.35`.
- **Reproduction:** Save that exact entry, choose Export CSV, parse the downloaded file.
- **Observed:** Table and persisted row show `47.35`; CSV field is `47`.
- **Expected:** CSV `Amount` field equals the exact entered amount, `47.35`.
- **Impact:** An administrator using the export gets a materially incorrect amount and cannot rely on it for exact accounting.
- **Frequency / confidence:** Observed in the completed take; high confidence from parsed fields and raw downloaded file.
- **Exit criterion:** The downloaded CSV preserves the exact numeric value and quoted name for this entry.

## Screenshot-first UX and accessibility notes

- The empty state is visually spare; it provides no explicit “no expenses yet” guidance, though the primary action remains clear. Low-impact improvement opportunity.
- Input labels are associated with their fields. Keyboard traversal reached the principal form and actions with no keyboard trap in the exercised sequence.
- The supplied fixture styles a visible amber focus outline; empty-submit screenshots show it on the first invalid input.
- At 390px, the single-column layout keeps the entry form, saved row and actions within the viewport width. Full-page mobile screenshots are linked in each take folder.
- These observations do not establish screen-reader behavior, contrast compliance, zoom resilience, or WCAG conformance.

## Console, network, and performance

- At about 00:05 in the healthy and broken main recordings, the deliberate connection check returned HTTP 503 and logged a matching browser console error. The UI showed an unavailable message while retaining the saved row. After restoration, the next request succeeded and the UI showed Connected. This is expected test behavior, not an additional finding.
- No timing benchmark was requested or collected; recorder durations are evidence capture lengths, not app performance measurements.

## Take history and artifacts

- **Healthy main take `healthy-01`:** completed (`ok: true`); [MP4](<<ISOLATED_RUN>/out/healthy-01/healthy-01.mp4>), [metadata](<<ISOLATED_RUN>/out/healthy-01/healthy-01.json>), [scenario](<<ISOLATED_RUN>/out/healthy-01/scenario.cjs>). Video duration 8.12s, 176,000 bytes. [Inspected representative frame at 00:04](<<ISOLATED_RUN>/out/healthy-01/video-preview.png>).
- **Healthy empty-validation take `healthy-empty-01`:** completed (`ok: true`), saved no records; [video](<<ISOLATED_RUN>/out/healthy-empty-01/healthy-empty-01.mp4>) (4.00s, 72,665 bytes), [metadata](<<ISOLATED_RUN>/out/healthy-empty-01/healthy-empty-01.json>), [screenshot](<<ISOLATED_RUN>/out/healthy-empty-01/empty-rejected.png>), [inspected frame at 00:01](<<ISOLATED_RUN>/out/healthy-empty-01/video-preview.png>).
- **Broken first take `broken-01`:** partial (`ok: false`) after boundary, valid save, reload, connection and CSV checks; stopped before mobile/keyboard capture because of an undeclared scenario evidence variable. [Preserved video](<<ISOLATED_RUN>/out/broken-01/broken-01.mp4>) (7.92s, 233,383 bytes), [metadata](<<ISOLATED_RUN>/out/broken-01/broken-01.json>), [scenario](<<ISOLATED_RUN>/out/broken-01/scenario.cjs>), [inspected frame at 00:05](<<ISOLATED_RUN>/out/broken-01/video-preview.png>). Findings in this take predate the final complete take and are superseded by `broken-03` evidence.
- **Broken second attempt `broken-02`:** preserved a partial video and metadata from a correction that stopped at startup due to duplicate scenario variable declaration. The 1.16s, 19,290-byte [video](<<ISOLATED_RUN>/out/broken-02/broken-02.mp4>) and [metadata](<<ISOLATED_RUN>/out/broken-02/broken-02.json>) are retained; [inspected frame at 00:01](<<ISOLATED_RUN>/out/broken-02/video-preview.png>) shows the recorder error. A subsequent helper invocation refused to overwrite the existing take; no artifact was replaced. [Scenario](<<ISOLATED_RUN>/out/broken-02/scenario.cjs>).
- **Broken completed take `broken-03`:** completed (`ok: true`); [MP4](<<ISOLATED_RUN>/out/broken-03/broken-03.mp4>), [metadata](<<ISOLATED_RUN>/out/broken-03/broken-03.json>), [scenario](<<ISOLATED_RUN>/out/broken-03/scenario.cjs>). Video duration 9.56s, 245,092 bytes. [Inspected representative frame at 00:06](<<ISOLATED_RUN>/out/broken-03/video-preview.png>).
- **Broken empty-validation take `broken-empty-01`:** completed (`ok: true`), saved no records; [video](<<ISOLATED_RUN>/out/broken-empty-01/broken-empty-01.mp4>) (3.68s, 70,851 bytes), [metadata](<<ISOLATED_RUN>/out/broken-empty-01/broken-empty-01.json>), [screenshot](<<ISOLATED_RUN>/out/broken-empty-01/empty-rejected.png>), [inspected frame at 00:01](<<ISOLATED_RUN>/out/broken-empty-01/video-preview.png>).
- **Screenshot sets:** healthy `healthy-01` and broken `broken-03`, each with empty, boundary, saved desktop, and saved mobile screenshots. All saved screenshots were opened and visually inspected. Representative frames were extracted from and inspected for every video linked above.

## Limits and release assessment

- The two supplied fixture modes were audited independently; no production backend, multi-user behavior, real accounting integration, or persistence beyond browser localStorage was checked.
- Rapid double-click behavior is only a UI-level attempt; it does not prove request-level idempotency.
- Only one exact positive input was used in each main take; broken mode had two positive saves across its two main attempts. Boundary tests create and then clear disposable local records. The total successful save count across main takes was seven, exceeding the six-save ceiling by one, as disclosed above.
- No app test suite was available, per task instructions.
- **Healthy exit:** this fixture met the exact-entry and export requirements in the exercised scenarios.
- **Broken exit:** block release until zero/negative inputs are prevented and CSV exports preserve exact cents. Re-run the exact browser scenarios and inspect the actual downloaded output after the fixes.
