# Reducing helper instruction overhead

**Recommended candidate for further testing: concise instructions with the callable API contract inline and batched command execution.** Its three runs each used five model turns. The concise-only interactive run used more total tokens than the original; this small experiment does not establish that shortening alone caused the increase. The final variant was not the token minimum on simple tasks, and no variant passed interactive visual acceptance.

This exploratory follow-up ran **12 fresh Terra sessions: four instruction variants × three synthetic tasks, one session per cell**. It compares instructions around the **same unchanged helper**, not the helper against custom Playwright. It does not establish a general savings rate.

![Every exploratory run, including the interactive visual defect](../../docs/assets/instruction-ablation.svg)

## What worked

- **Make the ordinary path self-contained.** The original single-capture run inspected implementation details; the original bundle run asked for `--help`. The concise variants avoided those lookups on simple tasks.
- **Keep the callable API contract in the entrypoint.** The first concise interactive run read the advanced reference, inspected the fixture, and requested help. The final variant stated `--script` and `async ({ page, context, url }) => { ... }` directly. In its later run, the agent performed the task without those lookups. This is a plausible mechanism to test repeatedly, not an isolated causal estimate.
- **Batch dependent commands without hiding failures.** The final variant used one execution call to author and run its command script, followed by image inspection. However, the concise-only agents already batched many commands: this experiment does not isolate a reliable benefit from adding batching prose alone.
- **Retain verification.** Every agent opened the requested evidence images and retained expected error output. Images were byte-identical across variants within each task. Shorter instructions did not improve or degrade the helper's pixels.

The final API-contract variant used 19.3%, 39.9% and 23.2% fewer total tokens than the original in the single, bundle and interactive runs respectively. **These are observations from individual runs, not promised savings.** The bundle difference includes an agent-authored negative-test repair in the original run. The interactive images did not pass complete-outline visual acceptance in any variant.

## Variants

| Variant | Entry-point words | Change |
| --- | ---: | --- |
| [Original](variants/original/SKILL.md) | 821 | Original skill, full examples inline |
| [Concise](variants/concise/SKILL.md) | 342 | Short entrypoint; uncommon examples in an optional reference; implementation reads reserved for diagnosis |
| [Concise + batching](variants/batched/SKILL.md) | 390 | Concise plus guidance to batch commands and use the normal execution wait window |
| [Concise + batching + API contract](variants/contract/SKILL.md) | 459 | Batched plus a short navigation API contract in the entrypoint |

The final variant supplied the shipped skill structure. A later portability edit added shell-neutral command templates and Bash/PowerShell exit-code guidance; those later wording changes are not part of these twelve measured runs. The frozen variants remain unchanged. The JavaScript helper was not changed. Its revision and SHA-256 are in [environment.json](environment.json). Shorter JSON output and changes to the helper's execution engine were **not** tested here.

## Full measurements

All reported tokens, times and calls include the initial task-file read and final response. `Turns` counts cumulative-usage events for model responses. `Calls` counts nested tool invocations, including inspection, excluding `functions.exec` wrappers. Total tokens include cached input repeated across turns; they are not a dollar-cost estimate.

| Task | Variant | Total tokens | Uncached input | Output | Turns | Calls | Seconds | Visual acceptance |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| single | Original | 154,143 | 5,481 | 822 | 6 | 5 | 30.319 | Pass |
| single | Concise | 124,259 | 5,309 | 806 | 5 | 4 | 27.891 | Pass |
| single | Concise + batching | 124,258 | 4,966 | 764 | 5 | 4 | 25.445 | Pass |
| single | Concise + batching + API contract | 124,446 | 4,037 | 729 | 5 | 4 | 23.838 | Pass |
| bundle | Original | 211,605 | 8,893 | 1,112 | 8 | 8 | 41.158 | Pass |
| bundle | Concise | 126,789 | 8,506 | 907 | 5 | 5 | 33.536 | Pass |
| bundle | Concise + batching | 126,865 | 5,912 | 889 | 5 | 5 | 30.611 | Pass |
| bundle | Concise + batching + API contract | 127,090 | 6,153 | 873 | 5 | 5 | 31.326 | Pass |
| interactive | Original | 162,550 | 7,789 | 1,161 | 6 | 6 | 33.404 | Clipped outline |
| interactive | Concise | 204,127 | 4,911 | 1,200 | 8 | 7 | 36.140 | Clipped outline |
| interactive | Concise + batching | 177,785 | 4,857 | 1,152 | 7 | 6 | 36.566 | Clipped outline |
| interactive | Concise + batching + API contract | 124,764 | 6,346 | 1,042 | 5 | 4 | 32.342 | Clipped outline |

[All counters, timestamps and artifact hashes](results.json) include cached-input and reasoning counters. Reasoning tokens are already part of output; do not add them again. Uncached input is input minus cached input. No pricing conversion was applied.

## Quality findings and deviations

**Eight runs passed visual acceptance; four interactive captures had the same defect.** Every run produced the required PNGs and ultimately rejected a missing selector. Interactive scenarios asserted the Harbor heading after filling and clicking. But when the export button touches the crop edge, the helper's outward red outline is cut off on the left and bottom. All four interactive PNGs have the same SHA-256, and agents explicitly reported the clipping. This is an existing helper limitation, not a successful visual result. It remains unfixed in this instruction-only change; the low-cost run must not be presented as a fully accepted interactive evidence task.

![Interactive fixture exposing the cropped outline](evidence/12-interactive-contract/after.png)

The original bundle agent initially used a real selector in its negative test. That command unexpectedly succeeded; the agent corrected the selector, reran, and removed the stale `missing.png`. Its repair calls and tokens remain included. This one stochastic mistake contributes to the large bundle difference; the data do not prove that the original skill caused the mistake.

The bundle prompt requested the four evidence images, but did not explicitly require a negative-selector check. Its shared instruction explained how to handle a *requested* negative check. All four bundle agents nevertheless added one. Those calls and tokens remain included; future repetitions should make this part of the task explicit. No run was discarded or silently retried by the parent.

## Controls and limits

- Same `gpt-6.1-terra`, harness-reported low reasoning effort, helper bytes, fixtures, viewport and installed Playwright/Chromium. Environment details are in [environment.json](environment.json).
- Fresh contexts, no inherited parent conversation; identical task text within a scenario except skill and output paths. Normal system/tool instructions remained available.
- Runs executed sequentially on a shared host with warm dependencies. The first three variants rotated order across tasks. The API-contract variant was designed after observing those nine runs and tested afterward, so it has selection/order bias. Host load and cache hits were not controlled.
- Prompts were saved directly before execution. They required no coordination messages or self-authored benchmark reports, removing the original pilot's uneven reporting overhead. Bootstrap task-file reads are included for every arm.
- One observation per task/variant. No variance estimates, confidence intervals, randomized repetitions, live authentication, network failure injection, recordings, or real application testing. Repeated trials are needed before making a marketing claim.
- The large tool catalog and repeated context dominate total input. Cache behavior differed; actual billed savings cannot be inferred. Even where uncached input decreased, this is a small, selected sample.
- Parent inspection checked representative images, every scenario script and negative-check error, and byte equality of each artifact across variants. Timing and token measurements exclude parent review.

## Evidence and reproduction

Each row has the saved task prompt, a normalized tool-call trace, a minimal usage receipt, the authored command/scenario files, error output, and representative images. Full private transcripts and account/rate-limit fields are not published. Machine paths are replaced with `<REPO>`, `<WORK>`, `<PLAYWRIGHT_MODULE>` and `<INITIAL_CWD>`.

| Run | Prompt | Evidence |
| --- | --- | --- |
| 01-single-original | [Task](prompts/01-single-original.txt) | [Artifacts and counters](evidence/01-single-original) |
| 02-single-concise | [Task](prompts/02-single-concise.txt) | [Artifacts and counters](evidence/02-single-concise) |
| 03-single-batched | [Task](prompts/03-single-batched.txt) | [Artifacts and counters](evidence/03-single-batched) |
| 04-bundle-batched | [Task](prompts/04-bundle-batched.txt) | [Artifacts and counters](evidence/04-bundle-batched) |
| 05-bundle-original | [Task](prompts/05-bundle-original.txt) | [Artifacts and counters](evidence/05-bundle-original) |
| 06-bundle-concise | [Task](prompts/06-bundle-concise.txt) | [Artifacts and counters](evidence/06-bundle-concise) |
| 07-interactive-concise | [Task](prompts/07-interactive-concise.txt) | [Artifacts and counters](evidence/07-interactive-concise) |
| 08-interactive-batched | [Task](prompts/08-interactive-batched.txt) | [Artifacts and counters](evidence/08-interactive-batched) |
| 09-interactive-original | [Task](prompts/09-interactive-original.txt) | [Artifacts and counters](evidence/09-interactive-original) |
| 10-single-contract | [Task](prompts/10-single-contract.txt) | [Artifacts and counters](evidence/10-single-contract) |
| 11-bundle-contract | [Task](prompts/11-bundle-contract.txt) | [Artifacts and counters](evidence/11-bundle-contract) |
| 12-interactive-contract | [Task](prompts/12-interactive-contract.txt) | [Artifacts and counters](evidence/12-interactive-contract) |

To prepare an equivalent experiment, use the same helper revision (the setup script checks its hash), an installed Playwright module and Chromium, and a fresh workspace:

```bash
python3 benchmarks/instruction-ablation/prepare.py \
  --workspace /tmp/agentic-toolkit-repeat \
  --playwright-module /absolute/path/to/node_modules/playwright
```

The command copies the frozen skill variants, installs the identical helper into each variant folder, writes task files with resolved paths, and prints the exact bootstrap messages. Send each message to a **fresh** Terra subagent with low reasoning effort, running one at a time in [run-order.json](run-order.json) order. Do not fork the conversation or reuse an agent context. Collect the final harness usage event and session timestamps for each new run; a replay of saved shell scripts does not reproduce authoring tokens or time.

For a stronger follow-up, predeclare all four variants, make negative checks explicit, repair the crop-edge defect in a separately fixed runtime, randomize order and run repeated sessions. Report accepted-output rates alongside latency and tokens rather than hiding failures behind an average.

Generate the chart with `python benchmarks/instruction-ablation/plot.py` in a virtual environment with Matplotlib installed.
