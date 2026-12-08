# Expense flow pre-PR audit

**Verdict: NO-GO for expense amounts/CSV export.** The app accepts zero and negative amounts despite copy promising amounts greater than zero, and CSV export rounds cents to whole currency units. These are direct data-integrity failures for an administrator preserving exact amounts. Save/reload and mobile presentation otherwise behaved as expected in this run.

## Reproduction and observations

Run against the disposable fixture at `http://127.0.0.1:4179/` in a fresh browser context with local storage cleared. On desktop (1280×900):

1. Click **Save expense** with both fields empty. Native required validation prevents a record; status remains blank.
2. Enter name `Zero test`, amount `0`, click **Save expense**. Despite amount validity being false (`step=0.01` accepts 0, but the stated positive constraint is not encoded), a `Zero test / 0.00` row appears and status says “Expense saved.”
3. Enter `Negative test` / `-2`, save. It is considered valid by the number input and persists as `-2.00`.
4. Save `Transit` / `12.34` and `Quote, "Taxi"` / `0.45`. Both cents are displayed accurately. Reload: all four records remain.
5. Enter `Double` / `3.21` and rapidly double-click Save. Only one `Double` row results; this test did not reproduce duplicate submission.
6. Export CSV. The downloaded file is exactly:

```csv
Expense,Amount
"Zero test",0
"Negative test",-2
"Transit",12
"Quote, ""Taxi""",0
"Double",3
```

The quoted name is escaped correctly, but `Math.round` discards every fractional amount. (Observed `12.34 → 12`, `0.45 → 0`, `3.21 → 3`.)

7. Abort the `/offline` request and click **Check connection**. Status reports “Connection unavailable; saved expenses remain available.” The saved records remain visible.
8. At 390×844, page scroll width equals viewport width (390px); table and full-width buttons fit without horizontal overflow. Screenshot shows the saved rows and connection message.
9. Keyboard/focus spot check: form inputs have associated visible labels (“Expense name”, “Amount”), and keyboard focus on Save and the title input produces the authored visible outline. Empty required fields are rejected by native validation. This was a focused spot check, not an exhaustive screen-reader or keyboard-only audit.

## Findings

- **High — Positive amount constraint is not enforced.** Repro steps 2–3 save `0` and `-2` although helper text says “greater than zero.” Negative input is considered valid because no `min` is supplied, and the submit handler stores values without checking them. An administrator can record an invalid expense.
- **High — CSV silently loses cents.** Repro step 6 exports whole numbers by rounding each stored amount. This corrupts actual exported expense values, including rounding sub-unit values to zero. Export must preserve decimal precision before this flow is safe for exact accounting.

## Strengths and limits

Required empty fields are blocked; valid cent amounts persist across reload; quoted CSV text is escaped; rapid double-click produced one row; connection failure has a useful status; the 390px layout has no horizontal overflow; visible focus treatment and input labels are present. This audit used five disposable records, one Chromium run, one viewport per desktop/mobile, and an intentionally aborted connection request. It did not test other browsers, assistive technology, concurrency across tabs, export spreadsheet import behavior, or a real backend (the fixture stores local data only).

## Evidence

- [Desktop saved-state screenshot](take1/02-saved.png)
- [Mobile screenshot](take1/03-mobile.png)
- [Empty-state screenshot](take1/01-empty.png)
- [Downloaded CSV](take1/export.csv)
- [Walkthrough video (3.64 seconds, 395,983 bytes)](take1/video/page@d8e2777ccbed0fe7c0d2f3addd8a96e1.webm)
- [Extracted final video frame](take1/video-frame.png)
- [Raw browser observations](take1/results.json)
