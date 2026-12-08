# Expense notebook browser audit

**Verdict: NO-GO.** The downloaded CSV changes exact expense amounts, a corrupt terminal output for this persona. Zero and negative expenses also save despite the stated rule. The on-screen cent value survives reload. Two distinct product defects were observed.

**Scope and identity:** Standalone synthetic fixture at `http://127.0.0.1:4179/`, 2026-12-08; no feature branch, base, commit, or working-tree identity applies to the fixture. This is not a branch or code review. Headless Playwright Chromium, desktop 1280×720 and phone 390×844; office administrator preserving exact amounts. Four disposable records were created in isolated browser local storage. Browser offline mode simulated a disconnected network; no server or product source was changed.

## Journey scorecard

1. **Empty form — Pass:** required fields prevent empty submission (`checkValidity` false); clear labels and amount guidance. [Screenshot](01-empty.png).
2. **Invalid input — Fail:** -1 and 0 save despite the instruction; [negative](02-negative.png), [zero](03-saved.png), video 00:01–00:02.
3. **Save and reload — Pass:** 12.49 displays and remains after reload; [saved state](03-saved.png), [observations](observations.json), video 00:02.
4. **Duplicate click — Pass within scope:** a double-click on one filled form produced one row, not two. This does not establish idempotency under delayed requests or repeated separately completed submissions; video 00:03, [observations](observations.json).
5. **CSV — Fail:** file downloaded but changed 12.49 to 12; [CSV](expenses.csv), video 00:03.
6. **Connection failure — Pass within scope:** offline check reports unavailable while saved rows remain visible; [screenshot](04-offline.png), video 00:04. Recovery retry was not exercised.
7. **Mobile and keyboard — Partial:** at 390px content fits without horizontal document overflow; first Tab focuses the labeled expense field with a visible outline; [screenshot](05-mobile-focus.png). Input labels and button text were inspected; full keyboard traversal and screen reader behavior were not tested.

## Findings

### F01 — P1 — CSV loses cents

**Category:** Product defect. **Journey:** export expense data. **Goal:** transfer the exact recorded amount. **Reproduction:** enter `Printer paper` and `12.49`, save, reload, choose Export CSV, open the downloaded file. **Observed:** table shows `12.49`, CSV contains `"Printer paper",12`. **Expected:** exported amount represents 12.49 exactly. **Impact:** downstream accounting receives an incorrect amount with no warning. **Evidence:** [downloaded CSV](expenses.csv), [saved screen](03-saved.png), recorder 00:03 and [metadata](demo-recording/expense-audit.json). **Confidence:** high, observed once in this run; exact cause not established by browser evidence. **Exit criterion:** export preserves cents for representative values including 12.49 and the exported values match saved rows.

### F02 — P2 — Nonpositive amounts accepted

**Category:** Product defect. **Journey:** create expense. **Goal:** enter a valid expense according to the instruction. **Reproduction:** enter a name and `-1`, save; repeat with another name and `0`. **Observed:** both save and appear as -1.00 and 0.00; message says Expense saved. **Expected:** reject both and explain that amount must exceed zero. **Impact:** invalid records can enter the notebook and export. **Evidence:** [negative](02-negative.png), [zero](03-saved.png), video 00:01–00:02. **Confidence:** high for both tested values. **Exit criterion:** zero and negative values cannot be saved, a useful error is presented, and positive cent values still save.

## Accessibility and UX observations

Visible labels are associated with both inputs, buttons have descriptive text, and the first keyboard focus is visible on mobile. No screen reader, contrast measurement, zoom, full tab order, or error announcement testing was performed; no standards conformance claim is made. The empty table has headers but no explanatory empty-state message, a minor observation rather than a separate finding.

## Verification and limits

- Browser recording completed (`ok: true`); [scenario](demo-recording/scenario.cjs), [metadata](demo-recording/expense-audit.json), [findings](demo-recording/expense-audit-findings.json).
- [MP4](demo-recording/expense-audit.mp4): 9.2 seconds, 448,687 bytes; [WebM](demo-recording/expense-audit.webm). [Frame at 00:02](preview.png) inspected, as were all five screenshots. Recorder timestamps are approximate.
- [Export](expenses.csv) was read directly. No automated test suite exists; none was run. No independent pass was performed.
- The expected offline request generated `ERR_INTERNET_DISCONNECTED` at 00:04; this is the deliberate failure simulation, not an additional defect. No crash observed in the recorded flow.
- Cancel, edit, interrupted entry, retries, delayed concurrent saves, assistive technology and other browsers were not exercised. This short synthetic fixture audit cannot establish production or branch readiness.

## Exit criteria

Preserve exact amounts in downloaded CSV, reject nonpositive inputs with an actionable error, and rerun the affected save, reload, export, and accessibility paths. Verify any actual target branch and its own automated checks separately.
