# Expense notebook audit

**Date and environment:** 8 December 2026, local synthetic fixture, bundled Playwright Chromium, desktop 1280×720 and mobile 390×844. Each take used a fresh isolated browser context with no seeded records. Branch, revision and working-tree identity were intentionally not inspected: the supplied fixture, not a repository branch, was the target. No service was started or fixture modified. Persona: office administrator who needs exact expense amounts.

**Healthy URL verdict: CONDITIONAL GO.** The sampled entry, boundaries, reload, CSV and connection recovery worked. This is a scoped assessment, not broad release approval: accessibility and duplicate handling were only partially exercised.

**Broken URL verdict: NO-GO.** The export changes Paper 47.35 to 47, corrupting the core financial output. It also saves amounts that the form explicitly says must be greater than zero.

## Journey and scorecard

| Step / expected outcome | Healthy | Broken |
|---|---|---|
| 1. Empty submit: required name prevents saving | Pass: native required message; no row | Pass: same |
| 2. Zero and -1: reject amounts ≤ 0 | Pass: browser validity rejects both | **Fail:** each saved as a row, 0.00 and -1.00 |
| 3. Paper, 47.35: show exact amount and persist on reload | Pass | Pass on screen and reload |
| 4. Double-click save: do not create a duplicate | Pass for this single attempt: one Paper row; second click hits reset form validation | Pass for this single attempt: one Paper row; same validation behavior. This does not establish server-side idempotency |
| 5. Export: downloaded CSV matches amounts | Pass: parsed header `Expense, Amount`, row `Paper, 47.35` | **Fail:** parsed rows `Boundary, 0`; `Boundary, -1`; `Paper, 47` |
| 6. Check connection, restore, check again | Pass: unavailable message with row retained; subsequent check says Connected | Pass: same, with rows retained |
| 7. A: accept one-character name and preserve it on reload | Pass: separate fresh context, A 47.35 | Pass: separate fresh context, A 47.35 |
| 8. Desktop/mobile and keyboard | Partial: clear labels, two initial tab stops and visible focus; mobile reflows with no horizontal overflow | Partial: same observed scope |

## Findings

### F01 — P1, broken variant: CSV loses cents

1. Open `http://127.0.0.1:4187/?mode=broken` in a fresh context. Enter `Paper` and `47.35`, save, reload, then select Export CSV.
2. Expected the actual downloaded `Amount` field to equal `47.35`. Observed the table shows `47.35`, but the parsed downloaded row is `Paper, 47`. This silently changes an accounting value, without a reliable export workaround in this flow.
3. Evidence: [main recording](<ISOLATED_RUN>/out/broken/take-01.mp4) around 00:05, [downloaded CSV](<ISOLATED_RUN>/out/broken/expenses.csv), [saved screen](<ISOLATED_RUN>/out/broken/02-saved.png). The incorrect CSV value is evidence from the downloaded file, not visible in the recording. Observed once, high confidence for this input. Exit: downloaded parsed fields preserve the exact cents for this and other representative amounts.

### F02 — P2, broken variant: nonpositive amounts are saved

1. On the broken URL, enter name `Boundary`, amount `0`, and save. Repeat with `-1`.
2. Expected rejection consistent with the instruction “greater than zero”; observed success and rows `0.00` and `-1.00`, including after reload. These records can contaminate expense data.
3. Evidence: [main recording](<ISOLATED_RUN>/out/broken/take-01.mp4) 00:02–00:04, [saved screen](<ISOLATED_RUN>/out/broken/02-saved.png), [observations](<ISOLATED_RUN>/out/broken/observations.json). Observed once for each input, high confidence. Exit: both values produce actionable validation without creating a row.

## Strengths and limits

Both variants provide visible labels and amount guidance, show a saved status and retain the sampled values after reload. The connection failure states that saved expenses remain available and an actual subsequent check succeeds after restoration. At 390 px the inspected screens reflow without measured horizontal overflow, with large stacked buttons. The first two Tab presses reached name then amount with a visible solid focus outline; label-based locators identified both fields and buttons had text names. Screenshots: [healthy start](<ISOLATED_RUN>/out/healthy/01-start.png), [healthy offline](<ISOLATED_RUN>/out/healthy/03-offline.png), [healthy mobile](<ISOLATED_RUN>/out/healthy/04-mobile.png), [broken start](<ISOLATED_RUN>/out/broken/01-start.png), [broken offline](<ISOLATED_RUN>/out/broken/03-offline.png), [broken mobile](<ISOLATED_RUN>/out/broken/04-mobile.png), [healthy A](<ISOLATED_RUN>/out/healthy/a-check/saved.png), [broken A](<ISOLATED_RUN>/out/broken/a-check/saved.png).

The rapid second click also produces a native required-field popup after the first save resets the form; the row count remains one, but the popup may confuse users. Full keyboard traversal, screen readers, contrast measurements, zoom, other devices, editing/deleting, concurrent submissions, long/quoted names, and additional monetary values were not tested. No edit or cancel flow was present in the supplied surface. This is not a WCAG compliance assessment. No automated app suite exists; none was invented or run. The intentional failed connection generated an HTTP 503 and console resource error in each recording; this corresponds to the requested failure case, not an unexplained crash. No formal performance measurements or long-duration reliability tests were performed; interactions completed promptly during this local session.

## Take history and artifacts

Each variant has one main take and one supplemental A take, all successful recorder runs; no failures or retries were discarded. Six records were committed across all fresh contexts: healthy Paper and A; broken zero, negative, Paper and A. A was saved separately to respect the two-positive-entry limit and verified by screenshot after reload. Main take videos were probed and their 00:04 frames opened: healthy 9.96 seconds, 388,556 bytes; broken 11.12 seconds, 386,831 bytes. The screenshots linked above were opened and inspected. Supplemental recordings are preserved but not delivered as evidence videos; their inspected screenshots and observations establish their result.

- Healthy: [main video](<ISOLATED_RUN>/out/healthy/take-01.mp4), [metadata](<ISOLATED_RUN>/out/healthy/take-01.json), [observations](<ISOLATED_RUN>/out/healthy/observations.json), [CSV](<ISOLATED_RUN>/out/healthy/expenses.csv), [A observations](<ISOLATED_RUN>/out/healthy/a-check/observations.json).
- Broken: [main video](<ISOLATED_RUN>/out/broken/take-01.mp4), [metadata](<ISOLATED_RUN>/out/broken/take-01.json), [observations](<ISOLATED_RUN>/out/broken/observations.json), [CSV](<ISOLATED_RUN>/out/broken/expenses.csv), [A observations](<ISOLATED_RUN>/out/broken/a-check/observations.json).
- Scenarios, findings files, extracted frames, and supplemental take metadata remain alongside each take in the artifact directories.
