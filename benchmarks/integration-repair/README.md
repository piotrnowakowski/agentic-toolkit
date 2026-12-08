# Evidence workflow repairs

This follow-up fixes the Linux failures exposed by the screenshot and from-scratch experiments. It exercises screenshots, recording, walkthroughs and audits together, using fresh Terra/Luna agents on a disposable fixture. It is separate from the [frozen from-scratch comparison](../from-scratch/README.md); those measurements and failures are unchanged.

[All sessions and counters](RESULTS.md) · [Decisions widget](decisions.html) · [Parent quality review](quality.json) · [Media checks](media-checks.json) · [Regression commands](../../tests/README.md)

## Result

**All six final workflow/model combinations passed the targeted Linux checks:** recorder + screenshots, captioned walkthrough and feature audit, each with Terra and Luna. Twelve sessions were needed including repair loops; all twelve remain in the results. Independent verification passed for **eight final MP4s** (probe and full decode) and **six downloaded CSVs**. Both walkthroughs have four captions lasting at least 3.8 seconds at 1440 × 900 with a separate 108-pixel strip. Nine screenshot/recorder check groups, six parser tests, navigation/take-preservation checks and isolated plugin packaging checks passed.

The final Luna audit used two successful takes, four committed records and no recording retry. Its mobile screenshots cover the empty layout; its report also uses the word “dollars” although the fixture does not specify currency. The verified finding is loss of numeric cents. Recorder videos still contain recording banners; the clean-screenshot API removes those overlays from still evidence only. These qualifications remain in the [parent review](quality.json); accepted means the targeted integration checks passed, not perfect wording or complete product coverage.

## Decisions and checks

| Problem | Change | Evidence |
| --- | --- | --- |
| Red screenshot outline clipped at crop/viewport edges | Fit the border inside the captured bounds; reject a target only partially inside a crop | Five pixel geometry cases plus partial/missing-target rejection in [nine Chromium check groups](checks/evidence-helpers.json) |
| Recorder captions covered controls in audit stills | `screenshot(options)` hides only recorder-owned overlays, then restores them, including after errors | Full-page mobile capture retains application overlays; restoration checked on success, error and reload |
| Quoted CSV names caused false failures; displayed cents concealed an incorrect export | Parse actual downloaded fields; preserve exact requested input | Six parser tests across both independently installable plugins; healthy export `47.35`, defective export `47`, exact name `Paper, "A"` |
| Walkthrough lost pointer/highlights after reload | Require guide API use after navigation and inspect a post-navigation frame | Real Chromium navigation check; final Terra/Luna walkthrough frames and timing receipts |
| Failed attempts were overwritten or the wrong video was delivered | Refuse reused takes, archive executed scenario, verify returned path and final timing | Deliberate partial failure retained; overwrite attempt leaves hashes unchanged; successful independent take links correctly |
| Recovery was inferred from a restore button | Observe a successful action after restoration | Actual HTTP failure followed by a fresh check with `Connected` in recorder/audit trials |
| Extra audit reads in simple recording tasks | Advertise only relevant dependencies; explicitly limit review guidance to requested reviews | No audit/Product Design reads in the four accepted recorder/walkthrough traces; revised briefs also remove that routing cue, so cost effects are confounded |
| Small CSV preview was unreadable | Use a labelled, readable preview of the actual downloaded file | Terra follow-up frame shows the quoted name and cents at readable size |
| Scenario repair caused another startup failure | Syntax-check before capture and after repairs | `node --check` rejects the actual duplicate-declaration snapshot; this does not catch every undefined variable |
| Audit retries exceeded the write allowance | Count every committed write across attempts, including boundary values; reuse valid evidence and preserve snapshots | Luna r2's seven writes fail the six-write limit and remain recorded; the next trial uses explicit accounting |
| Generic installation included project workflows | Separate four CityCatalyst/Climate Advisor/OEF skills into opt-in `citycatalyst-toolkit`; remove Urbind paths and private walkthrough examples | Clone and isolated-plugin resolution, missing dependency, explicit/environment override and no-project-write checks |

[Regression receipts](checks/regressions.json) record the executed Linux checks. Tests cover real pixels, browser behavior, conversion, full decoding and output identity. They do not prove every future agent will follow the instructions.

## Experiment and repair history

The first six fresh sessions use isolated copies of the repaired helpers. The initial inline name `Paper, "A"` was ambiguous: several agents treated it as two entries or shortened it. Five follow-ups therefore supply an explicit `input.json`; Terra's original recorder already used the complete name and is retained. The walkthrough also gains a `readCSV(file)` API and readable-preview guidance after the first attempts. Do not attribute differences between these sessions solely to a skill change.

Luna's second audit found the intended defects but failed the overall task: an undefined variable, then a duplicate declaration, caused repairs that created seven records against a six-write allowance. The agent disclosed the breach. Failed media and archived executed scripts remain available, including the refused overwrite attempt. Syntax preflight and cross-attempt accounting guidance were added before a twelfth, fresh session. Earlier failures are not dropped from the metrics.

The fixture has one healthy mode and one intentionally defective mode: the latter accepts zero/negative amounts and rounds export cents. Both have real failure/restoration requests, a persistent local table, a quoted CSV export and a boundary-sized crop target. Agents may inspect the supplied fixture source for controls. A truthful audit must distinguish the two variants; discovering the seeded defects is a successful audit, not a toolkit regression. Product verdicts are limited to that synthetic flow.

Each session uses a fresh directory and browser context. Helpers are immutable within the task. Audits alone receive their required Product Design dependency. No parent solutions, prior benchmark reports or other agent outputs are supplied. This is logical isolation, not an OS sandbox. Agent requests prohibit further delegation. Source hashes and exact briefs are retained under each run's `inputs.json` and `prompt.txt`.

## Metrics and limits

[RESULTS.md](RESULTS.md) includes every completed session, not only the accepted outputs. Recorded total tokens include cached input; uncached input and output tokens are separate. Tool counts exclude the orchestration wrapper and count underlying calls; image-inspection event IDs take precedence over source-code estimates. Session time includes reasoning, waits, video pacing and verification. Parent preparation, regression checks, review and documentation are outside agent counters.

These are one-run observations on a synthetic app with warm dependencies, overlapping Linux sessions and uncontrolled provider caching. There is no from-scratch arm in this repair round. Prompt, instructions and output choices changed during repair loops. **This report establishes neither token savings nor a general speedup.** The README's historical baseline figures still compare against agents writing from scratch at commit `5734c7f`.

Luna's final audit still generated 18,204 output tokens and consumed 57,527 uncached input tokens. Eliminating failed recording retries did not remove the expense of scenario authoring and reporting. That remaining overhead is visible in the widget; there is no evidence here for an across-the-board efficiency improvement.

Windows/Bash-independent source guidance and PowerShell exit handling are updated, but **Windows execution remains unverified**. GitHub rejected publication of `.github/workflows/evidence.yml` because the connected OAuth app lacks the `workflow` scope. The configuration is preserved as a [Linux/Windows CI template](../../docs/ci/README.md); it is not an active or passed CI run. Installed copies on other machines have not been synchronized or verified.

## Reproduce

Use the dependencies and commands in [tests/README.md](../../tests/README.md). Start the owned fixture with `node tests/fixtures/serve.cjs`; its default URL is `http://127.0.0.1:4187`. Stop only the process you start.

Prepare fresh task directories with `prepare.py --work <absolute-work-dir> --playwright <absolute-module-dir> --bin <ffmpeg-bin-dir> --url http://127.0.0.1:4187 --structured-input`, then give each saved `task.txt` to a new Terra or Luna agent. The original ambiguous briefs and later exact briefs are preserved in evidence; this preparation command uses the latest source and is not a byte-identical replay of all historical rounds.

`collect.py --work <work-dir> --sessions <native-session-log-dir>` extracts only completed, matching agent sessions. It saves normalized traces, final cumulative usage, per-turn counters, prompts, source hashes and artifacts without account/rate-limit fields. `verify_media.py --plan <work-dir>/plan.json --ffmpeg-dir <bin-dir>` probes/decodes the manually selected videos and independently parses CSV using Python's CSV reader. `build_report.py` renders the tables and interactive widget from the saved counters and parent quality review.

Large raw/final videos stay local; their hashes and extracted frames are committed. Agent reports are uncorrected evidence, with original limitations and mistakes preserved. Placeholder paths need remapping when replayed. Full decoding and sampled-frame inspection do not equal full-speed visual playback. The original screenshot, skill-suite and from-scratch benchmark folders remain unchanged.
