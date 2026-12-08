# Expense recording outcome

**Passed.** In a fresh headless bundled Chromium context at 390 × 844, the synthetic fixture saved `Paper, "A"` at `47.35`, retained that exact value after reload, showed connection unavailable, and showed `Connected` after restoration and a fresh check. The initial check returned HTTP 503 as part of the exercised failure state. The clean full-page mobile screenshot shows the final status and saved row. Boundary screenshots were captured before and after the action; the complete red mark is visible on all four edges. The crop itself does not include the status text, which the after scenario verified separately.

Video: `demo-01.mp4` (10.88 seconds, 241,094 bytes); recorder metadata: `demo-01.json` (`ok: true`); findings: `demo-01-findings.json`; representative frame: `preview.png` at 00:09. No retries. Scope is the local synthetic fixture only.
