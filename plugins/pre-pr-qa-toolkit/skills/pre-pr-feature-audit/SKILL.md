---
name: pre-pr-feature-audit
description: Audit a branch's user-facing feature in a real browser before a PR, test success/failure/persistence/responsive/export scenarios, record reproducible evidence, and deliver an evidence-backed GO/NO-GO report. Not for code-only review or security audits.
metadata:
  version: "1.1.2"
---

# Pre-PR Feature Audit

Judge observable user outcomes. Code establishes scope/setup; it does not prove a feature works. Do not fix product code, create a PR, mutate production data or send messages unless separately authorized. Preserve existing changes and services; use disposable local data and an isolated ignored artifact directory.

Use one explicit absolute artifact root for every command and file; a command’s working directory does not persist to later calls. Inspect the known target URL or supplied source path before searching unrelated workspaces. Before delivery, check every linked file exists inside that artifact root.

## Load once and scope

An explicit real-browser audit request authorizes local browser testing. Use the user's chosen browser; otherwise use `browser-demo-recorder`'s Playwright Chromium workflow. Load that skill for the final recorded journey and a design-review skill for screenshot-first UX, design, interaction, responsive and accessibility review: in Codex `product-design:audit` (Product Design plugin); in Claude Code `design:design-critique` plus `design:accessibility-review` (Design plugin). If no design-review skill is available, state the missing required dependency; do not silently downgrade the audit. Announce selected supporting skills. Reuse their captured observations in **one** report; do not repeat the same browser journey solely to satisfy multiple templates.

`expect-browser-testing` is optional only when an independent pass is useful/available; bound it so a failed attempt does not block the primary audit. Load PDF/DOCX skills only for those actual exports. Inspect downloaded files, not just download events.

Establish branch/base/working-tree identity and repository instructions, changed surface, persona, goal and minimum data state. Reuse healthy services; record any process you start. Disclose direct seeding. Ask only for consequential missing choices. Environment, credentials or test-tool failures are audit limits unless there is evidence of an end-user defect.

## Plan coverage before interacting

Adapt this matrix to the feature. Mark irrelevant categories with a reason; do not silently omit relevant ones:

| Area | Check |
| --- | --- |
| Completion | Entry → meaningful result; missing prerequisites/empty state |
| Recovery | Invalid/boundary/conflicting data; backend failure; cancel/close/retry |
| State | Duplicate submit/idempotency; reload/resume; stale state after edits |
| Usability | Desktop and phone; keyboard focus/navigation/names; visible clarity |
| Reliability | Console/network errors, polling, redirects, observed latency |
| Outputs | Actual exported files or terminal results, including exact values |
| Supporting tests | Focused existing automated checks; never substitute for browser evidence |

Use real, production-like inputs. For AI outputs prefer checkable facts (counts, arithmetic, missing fields, revisions); preserve prompts and observed results, and repeat identical inputs when claiming variability. Do not add a finding quota. Report only distinct supported defects/improvements, even if fewer than requested.

Observe input validity **before** submission; checking a field after a successful submit resets it describes the cleared field, not the submitted value. Restore prerequisites before **each** case: a successful submit may clear required fields. Use small scenario functions that fill all required inputs and assert the resulting row/count/exact values immediately. Do not label an action passed from its step text or a click alone. Confirm what actually changed before moving on; distinguish a broken test precondition from a product defect.

For CSV exports, compare parsed fields rather than raw line substrings; quoted names, escaped quotes, commas and newlines are valid CSV. The bundled `scripts/csv.cjs` exports `parseCSV(text)` → rows (header included):

```js
const { parseCSV } = require('<audit-skill-dir>/scripts/csv.cjs');
const rows = parseCSV(require('node:fs').readFileSync(downloadPath, 'utf8'));
// Locate the intended row/column and compare its observed value to the input.
```

A failure message verifies failure handling only. Mark recovery passed only after restoring the condition and observing the action succeed; otherwise mark restoration not tested. Missing `aria-label` alone is not a missing accessible name: check associated labels/text and real keyboard navigation.

## Capture and verify

Use one deterministic recorder scenario under the chosen artifact directory (default `output/browser-demo-recording/<audit-take>/scenario.cjs`). Give every retry its own subdirectory for screenshots, downloads and video so earlier evidence cannot be overwritten. Include entry, action, important failure/decision and terminal state. Use accurate concise step labels, real state waits and no secret data. A failure is useful evidence; do not retry merely to hide it. Preserve all partial takes and keep product failure separate from recorder failure.

Track committed writes across all variants and attempts, including boundary values and partial takes. Deleting test data or opening a new context does not reset a task's write allowance. Before a retry, calculate the remaining allowance and reuse already valid evidence; report a coverage gap if finishing would exceed it. Capture the observed state before clearing or resetting it. Link failed takes to their archived scenario snapshots, which preserve the code that actually ran.

Capture UI evidence with the recorder’s `screenshot({path, fullPage:true})` helper so recording captions/highlights do not obscure controls or values; **open representative screenshots** for the design review. Verify the final video outcome, nonzero duration/size and **open** an extracted representative frame from the exact video being delivered. Match the report, screenshots, downloads and video to one identified take; disclose earlier attempts instead of silently linking the first recording. Use MP4 when available, otherwise verified WebM. Reuse recorder output/metadata; fetch full technical details only as needed. Batch independent artifact checks. Time-link every recorded issue, identifying any issue outside the clip as screenshot-only evidence. Do not infer root causes from technical logs alone.

## One report and verdict

Write `REPORT.md` containing:

- environment/date, branch/working-tree identity, persona/input and tested scope;
- GO / CONDITIONAL GO / NO-GO with the main reason;
- coverage and journey scorecard (pass/partial/fail/not tested), including strengths;
- distinct findings: severity P0–P3, user goal/step, exact reproduction, observed vs expected, impact, evidence path and recorded timecode, confidence/limits;
- observed accessibility and performance risks, supporting test results, inspected output checks;
- concrete exit criteria, artifact paths and verification, skipped work and environment/tool limits.

Separate product defects, usability/accessibility, performance/reliability, broken regression coverage and audit blockers. Never inflate severity or duplicate a root problem to meet a count. An unresolved core P1/P0, corrupt/incomplete terminal output or materially unreliable readiness decision normally means NO-GO. A passed recording alone cannot establish GO.

This schema is sufficient for a focused audit. Read [report-template.md](references/report-template.md) when a fuller report structure helps; it is not a second deliverable. Deliver the linked report and embedded verified video. Stop only your own services; remove only disposable temporaries you created. Preserve the final report, screenshots, scenarios, downloaded outputs and failed/partial evidence.
