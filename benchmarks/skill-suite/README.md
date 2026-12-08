# Skill workflow and evidence experiment

This experiment evaluates `browser-demo-recorder`, `feature-walkthrough` and `pre-pr-feature-audit` with fresh Terra and Luna agents. It asks whether revised instructions and recorder fixes reduce unnecessary work **while preserving verified outcomes**.

This is an exploratory evaluation, not a general token-savings claim. Each accepted model/skill/condition cell has one run. The revisions were informed by baseline behavior. There are no confidence intervals or billing estimates.

[All measured results](RESULTS.md) · [Interactive decisions](decisions.html) · [Raw counters](results.json)

## Tasks and quality gates

The [synthetic expense app](fixture/index.html) is explicitly labelled and uses disposable browser-local data. It contains two deliberate product defects: nonpositive amounts are accepted despite the stated rule, and CSV export rounds cents to integers. Its connection check deliberately receives a dropped connection; graceful error handling is expected, not a third seeded product defect.

| Task | Required evidence |
| --- | --- |
| Quick recorder | Save Stationery at 125.50, reload, show the connection failure honestly; verify duration/size and inspect a frame |
| Captioned walkthrough | Save/reload, 3–4 readable captions, actual downloaded CSV inspection, disclose 125.50 → 126 discrepancy; verify dimensions/decode and intro/action/result/ending frames |
| Feature audit | Invalid/empty/negative/decimal input, save/reload/duplicates/export/recovery, desktop/mobile/keyboard, screenshots and recorded evidence, grounded verdict and limits |

An accepted artifact does not imply the fixture passed: a truthful video/report of a failed product operation is valid evidence. Quality observations and repairs are recorded in [quality.json](quality.json). Findings beyond the two seeds must be assessed from their own evidence, not automatically marked false.

## Measurement

- Fresh native `fork_turns:none` subagents, explicitly selected `gpt-6.1-terra` and `gpt-6-luna`, inherited default effort recorded per run.
- Prompts saved **before** execution. Same task, fixture, model, tools and warm dependencies within each pair; changed skill/helper bundle is frozen in [variants](variants/) with [SHA-256 hashes](variant-sha256.json).
- The common first action is reading the task file; its overhead is included. Each run has its own output directory and browser context.
- [results.json](results.json) contains final cumulative Codex counters, model turns, tool calls, elapsed time and artifact hashes. Cached input is reported separately. Total tokens count repeated context and are **not billed cost**; uncached input and output are also shown.
- Tool counts include nested execution/inspection calls and session waits, not the `functions.exec` orchestration wrapper. Literal-array batches (including image inspection) are expanded to their invocation count; traces remain the authority for dynamically generated calls. Failed attempts/retries remain included.
- Elapsed time spans session start to final reply: it includes model work, tools, caption holds and retries. Some parent checks/encodes overlapped early runs; later agent tasks also overlap to keep evaluation latency reasonable. These are observed end-to-end durations under shared load, not isolated helper speed measurements.
- Linux only: Node 22.21.1; Playwright 1.63.0; cached Chromium 1243; unprivileged FFmpeg and ffprobe binaries from `@ffmpeg-installer/linux-x64@4.1.0` and `@ffprobe-installer/linux-x64@5.2.0`. No production stack, live credentials or Windows execution.

## Contamination and scope failures discovered

Four runs are excluded from final comparisons: the first Luna recorder and walkthrough sessions read Terra scenarios; the first revised Luna recorder crossed into other prompts/results through a broad `rg` whose exclusion globs did not work; the later Luna walkthrough follow-up searched across benchmark artifacts despite the explicit restriction. All remain in the evidence and counters.

The rejected walkthrough follow-up also wrote `REPORT.md` into the initial CityCatalyst workspace while linking a nonexistent path under its assigned run. The file's creation timestamp matched this run; the parent moved that newly created file to its intended directory. This is a parent repair, **not** credited as agent success. Some Luna attempts wrote preview images outside their assigned directories, and one report described final action-frame checks that actually came from an earlier take. Those failures are recorded in [quality.json](quality.json).

Fresh final Luna recorder and walkthrough runs use separate directories containing only their supplied skill, fixture source and output. Their briefs give the exact fixture path and require an explicit working directory or absolute output paths for every command. This is stronger task organization, not OS-level filesystem isolation. It changes the brief/setup as well as the skill, so these final comparisons cannot isolate the effect of wording alone. Earlier clean traces were checked for cross-run reads; mere filename listings are distinguished from reading solution contents.

## Iteration decisions

- Keep inline APIs, optional setup references and roughly 30-second tool waits; repeated one-second polling was adding model turns.
- Preserve required Product Design review for audits. Shorter reporting guidance must not remove responsive, keyboard, screenshot or exported-file checks.
- The first revised Terra audit needed a second take because a submit cleared required fields. Added explicit prerequisite restoration and immediate result assertions; its follow-up completed one take, with the same 14 turns as the original. Do not describe that as a turn reduction.
- Captioned walkthroughs reserve their last caption for the inspected result, including a nonblocking discrepancy. Initial Luna attempts aborted on the real export defect, then exceeded the caption budget. Even the final isolated Luna run needed one five-to-four-caption correction; the improvement does not eliminate planning mistakes. Keep all intermediate attempts; final comparison is selected after learning from them.
- Archive scenario entrypoints automatically in both capture helpers, because mutable retry scripts otherwise lose the code that produced an earlier take. Imported dependencies remain the author's responsibility.
- Keep Linux/Bash, PowerShell 7 and Windows PowerShell 5.1 guidance aligned. Windows execution and installed-copy updates are not claimed.

The final source bundle is frozen in `variants/release`. Intermediate candidate/follow-up bundles are unchanged. The final recorder snapshot moved inside its per-take raw directory to avoid colliding with an author-owned `<name>-scenario.cjs`; direct snapshot checks validate that final layout. Added absolute-path guidance is exercised by the final isolated Luna runs. The whole six-case matrix was not repeated for each small subsequent instruction/archival adjustment.

## Reading the token results

The revised Terra recorder used 9 rather than 13 model turns and fewer recorded total tokens, but uncached input rose from 9,978 to 32,596. Its per-turn usage shows a single 25,833-token input with zero cached tokens. That explains most of the uncached increase; the evidence does not establish why the cache missed. Keep this outcome visible rather than converting total-token reductions into a billing claim. The final Terra audit also has slightly more output tokens and longer elapsed time than its original despite eliminating the intermediate repair.

## Deterministic recorder checks

[check-recorder.py](check-recorder.py) runs a deliberately stopped scenario, 100 synthetic console diagnostics, a real failed request and a repeated take name. It verifies exit status, metadata outcome, partial video, diagnostic preservation and artifact hashes.

| Check | Original | Revised |
| --- | --- | --- |
| Partial scenario exits 2 and sets `ok: false` | Pass | Pass |
| Partial video retained | Pass | Pass |
| All 100 synthetic diagnostics saved | Pass | Pass |
| Structured `requestfailed` captured | Fail | Pass |
| Same take name refused | Fail | Pass |
| Prior artifact hashes unchanged after retry | Fail | Pass |
| stdout bytes | 13,956 | 931 with `--summary` |

Compact output was 93.3% smaller **in this noisy diagnostic case**. This measures bytes, not model tokens; complete metadata is still saved. Default stdout without `--summary` retains the full-metadata contract. Both capture helpers also pass [recorder](checks-snapshots-recorder.json) and [walkthrough](checks-snapshots-walkthrough.json) entrypoint-snapshot checks: source edits and a second take leave the first snapshot and video intact. [Different take names](checks-independent-takes.json) preserve prior files.

The changed helper also removes an invalid partial MP4 after a failed conversion and returns the verified-source WebM path; the deliberate converter failure [check](checks-conversion-failure.json) passes.

Evidence: [original checks](checks-original.json), [revised checks](checks-candidate.json). The original helper overwrote the first partial take; the hashes record that loss rather than pretending the missing take remains available.

## Encoding experiment and decision

[compare-encoding.py](compare-encoding.py) encoded identical 14.2-second footage with `veryfast`, CRF 20 and thread settings in the order `0, 2, 4, 4, 2, 0`. All six outputs decoded and retained duration/dimensions. Median encode times were 2.69 s (automatic), 2.93 s (two threads), and 2.36 s (four threads). Only two repeats per setting, shared-host load and no visual-quality equivalence measurement: **keep the automatic default**. A fixed thread cap is not established as a general performance improvement. [Raw measurements](encoding.json).

## Reproduce

1. Start `node benchmarks/skill-suite/fixture/server.cjs` on an unused local port (default 4179). Stop only that process afterward.
2. Provide Node, Playwright/Chromium, FFmpeg with libx264/libass, ffprobe and fonts. Keep installation outside product dependencies.
3. Copy a frozen variant to an isolated working area and adapt its saved task prompt to your paths, fixture URL and fresh output directory. Forbid cross-run reads; use fresh agents and do not supply a prior scenario as a solution.
4. Check artifacts independently, retain failed attempts, then collect counters. [collect.py](collect.py) documents the local session-counter extraction; adapt its session date/path to your harness. It excludes account/rate-limit fields and raw session logs.
5. Run deterministic checks with `PLAYWRIGHT_MODULE` set: `python3 benchmarks/skill-suite/check-recorder.py <recorder.cjs> <new-output-dir> --url <fixture-url> [--summary]`.

Large raw/final videos remain local, represented by hashes and sizes in results. Scenarios, reports, downloaded CSVs, representative frames, normalized prompts, tool traces and counters are included. Paths normalize to `<WORK>`, `<REPO>` and `<PLAYWRIGHT_MODULE>`; these are placeholders, not runnable filesystem paths.
