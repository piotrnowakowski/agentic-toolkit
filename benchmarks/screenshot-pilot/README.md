# Screenshot authoring pilot

**The bundled helper avoided new Playwright code. It did not reduce total tokens or tool calls in this run.** Both approaches passed the requested output checks. This is a feasibility pilot, not a statistically reliable performance comparison.

![Measured pilot results](../../docs/assets/pilot.svg)

## Task and method

On 2026-12-08, two fresh `gpt-6.1-terra` subagents (harness-reported effort: `low`) received the same synthetic HTML fixtures and acceptance criteria:

1. Capture the same `#summary` card in two states at a 1280 × 800 viewport and 2× pixel density. Mark only the after-state `#export` button in red.
2. Produce a side-by-side image with readable BEFORE and AFTER labels and no clipping.
3. Render terminal output into an image with ANSI escapes removed.
4. Reject a missing selector visibly within a 1,000 ms locator timeout, without producing a new misleading image.

The **custom** arm wrote and ran its own Playwright implementation. The **helper** arm read `before-after-screenshots/SKILL.md` and used the shipped `before_after.cjs` script. Both inspected their output images. A parent agent also inspected both comparison images, checked the logs, and replayed both implementations. Fixture preparation and dependency setup were outside both trials.

- Toolkit revision: [`ef135f2`](https://github.com/piotrnowakowski/agentic-toolkit/tree/ef135f237e019109f82ccb707e0e64b86b083a32).
- Linux x64; Node v22.21.1; Playwright 1.63.0; installed Chromium; no network or application server required.
- One run per arm, overlapping on the same host. No repeated trials, randomization, blind scoring, or confidence intervals.
- Fresh agent contexts received no parent conversation history. Both still received harness/system/tool instructions. The helper arm additionally read the skill and helper usage.
- Both succeeded on their first workflow attempt. The missing-selector error was deliberate and is not counted as a failed workflow.

## Results

| Measure | Custom Playwright | Bundled helper |
| --- | ---: | ---: |
| Full agent session, seconds | 50.462 | 47.703 |
| Execution / inspection tool calls | 6 | 8 |
| Additional coordination calls | 0 | 1 |
| Generated output tokens | 2,082 | 1,646 |
| Input tokens, including cached input | 157,710 | 268,208 |
| Cached input tokens (subset of input) | 121,600 | 226,688 |
| Uncached input tokens | 36,110 | 41,520 |
| Total input + output tokens | 159,792 | 269,854 |
| Newly authored source | 36 nonempty JavaScript lines | 20 nonempty shell lines |
| Output checks met | 4 / 4 | 4 / 4 |

**Interpretation:** reuse removed the need to author a screenshot implementation. It did not remove the need to read instructions, run commands, wait for tools, and inspect outputs. In this small task, those costs outweighed the reduction in generated output tokens. The ~2.8-second session difference is too small and uncontrolled to establish a speed benefit.

### Metric definitions

**Time** spans the harness session start through the final answer timestamp, including reasoning, reads, tool execution, image inspection and reporting. The agents' own timers reported 43 and 35 seconds; those narrower intervals omit startup/final reporting, so the headline comparison uses full-session timestamps instead.

**Tool calls** count nested execution/inspection invocations: custom = four `exec_command` + two `view_image`; helper = four `exec_command` + two `write_stdin` + two `view_image`. `functions.exec` wrappers are excluded to avoid counting the same operation twice. The helper also sent one coordination message, reported separately. These are agent tool calls, not individual Playwright operations or shell subprocesses. Polling behavior is harness-dependent.

**Tokens** come from the final cumulative `token_count` event in each Codex harness session. Input includes repeated context, tool results and cached input across turns; cached tokens are a subset, not an additional amount. Reasoning tokens are reported by the harness within output usage and are not added again. Total tokens are not a dollar-cost estimate, and generated output tokens are not a measure of total expense. System/tool catalogs, image inputs, cache behavior, and the extra coordination turn affect the comparison.

**Source lines** count nonempty lines in the authored implementation/command script, excluding logs and result reports. They do not measure complexity or tokens. The helper's existing JavaScript implementation is reused, not free to create or maintain. No claim is made about whole-session generated code savings beyond the saved source artifacts.

## Evidence

[Machine-readable results](results.json) · [Custom prompt](evidence/baseline-prompt.txt) · [Helper prompt](evidence/toolkit-prompt.txt)

| Artifact | Custom | Helper |
| --- | --- | --- |
| Source / commands | [capture.js](evidence/baseline-capture.js) | [run.sh](evidence/toolkit-run.sh) |
| Execution log | [commands.log](evidence/baseline-commands.log) | [commands.log](evidence/toolkit-commands.log) |
| Harness usage receipt | [usage.json](evidence/baseline-usage.json) | [usage.json](evidence/toolkit-usage.json) |
| Agent's own report | [result.json](evidence/baseline-result.json) | [result.json](evidence/toolkit-result.json) |
| Comparison image | [pair.png](evidence/baseline-pair.png) | [pair.png](evidence/toolkit-pair.png) |
| Terminal image | [terminal.png](evidence/baseline-terminal.png) | [terminal.png](evidence/toolkit-terminal.png) |

The original prompt exports were encrypted transcript payloads and have been replaced with explicitly labelled reconstructed task briefs. Usage counters and execution artifacts are unchanged. Paths in briefs, source and logs are replaced with `<REPO>`, `<OUTPUT>` and `<PLAYWRIGHT_MODULE>`. Minimal usage receipts preserve the measured counters; full private harness transcripts are not published. Results are reported by the project maintainer, not an independent evaluator.

## Replay the artifacts

Install Playwright and its Chromium runtime if you do not already have them. From the repository root, set `PLAYWRIGHT_MODULE` to the absolute path of the installed `playwright` module directory, then run:

```bash
export PLAYWRIGHT_MODULE=/absolute/path/to/node_modules/playwright
python3 benchmarks/screenshot-pilot/replay.py --output /tmp/toolkit-pilot-replay
```

Choose a new output directory each time. This runs the saved custom implementation and helper commands, checks the PNG files and the expected missing-selector failures, and leaves images for inspection. It does **not** reproduce the agent's authoring time or token usage; those require new model sessions using the reconstructed task briefs.

To regenerate the chart, install Matplotlib in a virtual environment and run `python benchmarks/screenshot-pilot/plot.py`. The chart reads `results.json`.

## Figures worth measuring next

Before publishing a savings badge, run a balanced experiment with **at least 10 fresh sessions per arm per task**, a fixed model and effort, randomized arm order, and equivalent output checks. Report every run, including failed attempts. Separate first-use setup from warm reuse. Avoid overlapping runs when measuring latency.

| Proposed figure | Test | What to publish |
| --- | --- | --- |
| Time to accepted evidence | Repeat this screenshot task plus a multi-step authenticated UI | Individual times, median and spread; failures shown alongside timing |
| Token usage per accepted task | Custom code vs skill + helper for each task | Input, cached input, output and total separately; never output-only savings |
| Tool calls and recovery work | Missing element, delayed page readiness, dependency unavailable | Calls by type, retries, clear failures and false-success count |
| Recording completeness | Same browser journey with an assertion, console error, failed request and download | Playable video, duration, required metadata and correctly reported findings |
| Reuse over several tasks | First-use task followed by five distinct tasks | Cumulative time/tokens, including skill-reading and setup cost |

The screenshot pilot above has been run. **The additional multi-step, recording and repeated-session experiments are proposals, not measured results.** They can test whether reuse pays off as tasks become more complex; this pilot cannot answer that.
