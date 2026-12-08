# Current skills versus agents writing from scratch

This experiment compares **no loaded skill/no toolkit helper** with the current skill and helper on the tested PR branch. It does not compare old and revised skill instructions.

The toolkit version is frozen from commit `5734c7f4f1112ae0db95c3bae4f0b6365e9a693f`: QA plugin 0.5.3, Feature Walkthrough 1.2.0. [Frozen files](frozen-skills/) and [hashes](skill-sha256.json) are retained.

## Design

Twelve fresh agents: three tasks × Terra/Luna × from-scratch/current-skill. Each pair has identical environment, fixture source, target URL, path guidance and acceptance requirements. Only the approach paragraph differs. The scratch arm explicitly forbids reading skills, toolkit helpers, prior solutions or benchmark results, and authors its own Playwright/FFmpeg code. The skill arm reads its supplied skill and uses its bundled helper; the audit retains its required Product Design dependency.

Both arms still receive the same harness/system/tool catalog (including skill names/descriptions). “Without skills” means no skill instructions or reusable toolkit implementation are loaded, not an empty system prompt. General-purpose Playwright and FFmpeg are preinstalled equally in both arms. Dependency installation and parent fixture preparation are outside the measured sessions; skill/helper reading and all authoring, tool waits, verification and repair work are included.

Each agent gets a fresh browser context and a separate randomly named task directory containing only its own prompt, fixture source, optional skill copy and output. Agents may inspect the supplied fixture source for controls. They may not read other tasks or the initial workspace. Traces are checked for compliance. This is logical separation, not OS-level filesystem sandboxing.

Tasks use a clearly labelled, disposable local expense app. It accepts nonpositive amounts despite its instructions and rounds exported cents to integers. Its connection check intentionally fails. Recorder/walkthrough inputs are Paper supplies at 47.35, different from the earlier optimization experiment. The fixture itself is [here](../skill-suite/fixture/index.html).

| Task | Shared quality requirements |
| --- | --- |
| Recorder | Save and reload exact amount; honestly show connection failure; video, reproduction code, structured outcome and timestamped console/page/network evidence; ffprobe and inspected representative frame |
| Walkthrough | Same save/reload plus actual downloaded CSV inspection; exactly four readable captions, separate strip, 1440×900 MP4, cursor/highlights, raw evidence and timing data; full decode, inspected final intro/action/result/ending frames, truthful report |
| Audit | Invalid/empty/negative/decimal input, save/reload/duplicates/export/recovery, desktop/mobile/keyboard, inspected screenshots and video, evidence-backed verdict, no invented findings or automated tests |

## Interpretation limits

- One run per cell, synthetic app, warm dependencies, one Linux host. No confidence intervals, Windows execution or production-app coverage.
- Agents overlap in small batches. Session duration includes model reasoning, waits, video pacing and contention; differences are not isolated speed measurements.
- Arm ordering alternates by task/model, but is not randomized. Provider cache state is not controlled.
- Same output requirements do not imply identical videos or audit depth. Quality gates and any failures are reported alongside metrics; a cheaper failed run is not a successful saving.
- Recorded total tokens include repeatedly cached input and are not billed cost. Uncached input and generated output are separate measures.
- The current skills were developed using earlier experiments on this fixture, so this is not an unseen-app generalization test. Neither arm receives previous agents' solutions.
- No skill/helper edits or selective reruns occur during this comparison. All runs, failures and repairs remain included. Agent-initiated repairs are counted; Luna’s baseline audit violated take preservation and linked stale evidence, as recorded in the quality review.
- The common skill-arm paragraph mentioned the audit dependency even for recorder/walkthrough tasks. Luna loaded it unnecessarily in both; these costs include that routing/prompt interaction. Avoid treating them as pure skill-overhead estimates.

## Evidence and reproduction

[Results](RESULTS.md), [raw counters](results.json), [quality review](quality.json), [run plan](run-plan.json). Every run's evidence folder includes its saved prompt, authored code/report, normalized tool trace, per-turn/final token receipts and artifact hashes. Large videos remain local, represented by hashes and representative frames. Agent-generated reports remain uncorrected evidence: read the parent quality review before relying on their claims. Paths normalize to placeholders; adapt them when replaying.

Start the fixture server, provide the shared dependencies, and use fresh agents with the saved task briefs and separate directories. Replay of saved code does not reproduce authoring tokens or time. [collect.py](collect.py) documents extraction from native Codex session logs, excluding account/rate-limit fields.

The earlier [screenshot from-scratch pilot](../screenshot-pilot/README.md) is a separate two-run experiment with an older toolkit revision and reconstructed prompts. It is not pooled into these results.
