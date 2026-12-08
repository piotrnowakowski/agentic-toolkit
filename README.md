<p align="center">
  <img src="docs/assets/hero.svg" alt="Agentic Toolkit — reusable workflows for browser evidence, QA and video" width="960">
</p>

# Agentic Toolkit

**Give your coding agent a workflow it can reuse—and an output you can inspect.**

Skills, scripts and report templates for **Codex** and **Claude Code**. Capture a UI change, record a real user journey, audit a feature, or render a motion film. Start with the shared tooling; write only the steps specific to your app.

[Quick start](#install) · [See the output](#see-the-output) · [Choose a plugin](#choose-a-plugin) · [Measurements](#what-we-have-measured) · [Setup](docs/setup.md)

## See the output

A screenshot should point to the change. The bundled helper crops both states, marks the changed control, and creates a labelled comparison:

![Before and after evidence produced by the screenshot helper: an unavailable export becomes an Export CSV button highlighted in red](docs/assets/screenshot-example.png)

*Actual helper output from our synthetic benchmark fixture. This illustrates the evidence format; it is not a live CityCatalyst feature or a claim that an export was tested.*

```text
“Use before-after-screenshots to show the change in this PR.”
“Use browser-demo-recorder to record the checkout flow and report failures.”
“Use feature-walkthrough to make a captioned guide to the new export.”
“Use motion-video to make a short product animation.”
```

## Why reusable workflows?

Browser evidence often needs the same plumbing: find Playwright, launch a browser, wait for the page, capture the right area, handle missing elements, save artifacts, and verify the result. Rebuilding it for each task adds code to write and review.

The toolkit packages that plumbing alongside instructions and output contracts. App-specific navigation and assertions still belong in your scenario.

```mermaid
flowchart LR
    A[Your task] --> B[Skill and output contract]
    B --> C[App-specific scenario]
    C --> D[Reusable helper]
    D --> E[Screenshots or video]
    D --> F[Metadata and findings]
    E --> G[Inspect the evidence]
    F --> G
```

## Install

Choose your agent, add the marketplace, and install the QA plugin:

**Codex**

```bash
codex plugin marketplace add piotrnowakowski/agentic-toolkit
codex plugin add pre-pr-qa-toolkit@agentic-toolkit
```

**Claude Code**

```bash
claude plugin marketplace add piotrnowakowski/agentic-toolkit
claude plugin install pre-pr-qa-toolkit@agentic-toolkit
```

Start a new conversation, then ask for one of the workflows above. To install another plugin, replace `pre-pr-qa-toolkit` with a name in the table below.

**Linux first:** browser workflows need Node.js, Playwright and Chromium. The screenshot skill includes Linux/Bash and Windows/PowerShell instructions for the same Node helper; other plugins have their own platform requirements. Video workflows also need FFmpeg; requirements vary by plugin. [Setup and troubleshooting](docs/setup.md) includes shared dependency setup, agent defaults, updates and migration from the old `piotr-codex-toolkit` name. If your Codex CLI has no `plugin` command, update it or use the app's Plugins Directory.

### Platform validation

| Platform | Source guidance | Execution evidence |
| --- | --- | --- |
| Linux | Updated shared skills and Bash examples | Screenshot, recorder, walkthrough and audit trials; synthetic fixtures and bundled helpers |
| Windows | Updated shared screenshot/recorder/walkthrough commands and PowerShell exit handling; audit uses the recorder guidance | Windows 11 (Git Bash + PowerShell 7) run on 2026-12-08: motion-video full render, video-studio preflight and contact sheet, CityCatalyst launcher app start/stop and packaging check, stacked-PR verifier and test-audit queue. Screenshot/recorder/walkthrough helpers **not yet runtime-tested on Windows**. The Linux/Windows [CI template](docs/ci/README.md) is ready; publishing it was blocked by the GitHub connection's missing `workflow` permission. |

These statements concern repository source. Installed skill copies on other machines have not been verified or synchronized. Global agent defaults ship in Linux and Windows variants. See [setup and updates](docs/setup.md).

## Choose a plugin

| Plugin | Use it for | What you get |
| --- | --- | --- |
| [`pre-pr-qa-toolkit`](plugins/pre-pr-qa-toolkit/skills) | Browser QA and PR evidence | Before/after images, recordings, structured findings, review triage |
| [`feature-walkthrough`](plugins/feature-walkthrough/skills/feature-walkthrough/SKILL.md) | Explain a real application flow | Captioned 1440 × 900 MP4, visible cursor, highlighted controls, evidence report |
| [`motion-video`](plugins/motion-video/skills/motion-video/SKILL.md) | Product films and motion graphics | Editable Three.js/HTML composition, deterministic frame rendering, verified MP4 |
| [`video-studio`](plugins/video-studio/README.md) | A creative video from idea to final cut | Scenario, storyboard, scene production and review with p5.brush, HyperFrames or a hybrid |
| [`citycatalyst-toolkit`](plugins/citycatalyst-toolkit/README.md) | Optional CityCatalyst/Climate Advisor/OEF workflows | Project demos and checks; install alongside the QA plugin |
| [`get-rid-off-tests`](plugins/get-rid-off-tests/skills/get-rid-off-tests/SKILL.md) | Audit a test suite case by case | A resumable queue and evidence for each keep, removal candidate, or investigation verdict |
| [`repo-maintenance`](plugins/repo-maintenance/skills) | Check docs and Python scripts after a change | Focused checks for documented contracts and runnable CLI entrypoints |

**Start small:** install `pre-pr-qa-toolkit` for screenshots and browser recordings. Add the video plugins when you need their production workflows.

<details>
<summary><strong>Browse all QA skills</strong></summary>

| Skill | Purpose |
| --- | --- |
| [`before-after-screenshots`](plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/SKILL.md) | Cropped, marked comparisons; terminal output as an image |
| [`browser-demo-recorder`](plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder/SKILL.md) | Recorded walkthroughs with metadata, logs and timecoded findings |
| [`pre-pr-feature-audit`](plugins/pre-pr-qa-toolkit/skills/pre-pr-feature-audit/SKILL.md) | User-centered audit with a GO/NO-GO report; requires a design-review skill (Codex Product Design or Claude Design) |
| [`record-break`](plugins/pre-pr-qa-toolkit/skills/record-break/SKILL.md) | Adversarial browser testing with a recording |
| [`expect-browser-testing`](plugins/pre-pr-qa-toolkit/skills/expect-browser-testing/SKILL.md) | Optional independent Expect browser pass |
| [`pr-creation`](plugins/pre-pr-qa-toolkit/skills/pr-creation/SKILL.md) | Concise, feature-first PRs with inline before/after screenshots and videos |
| [`show-gh-comments`](plugins/pre-pr-qa-toolkit/skills/show-gh-comments/SKILL.md) | Read and classify GitHub comments and review threads |
| [`github-comments`](plugins/pre-pr-qa-toolkit/skills/github-comments/SKILL.md) | Post or edit GitHub comments and manage selected review threads |
| [`gh-split-stacked-pr`](plugins/pre-pr-qa-toolkit/skills/gh-split-stacked-pr/SKILL.md) | Split a large PR into a recoverable stack |
| [`frontend-skill`](plugins/pre-pr-qa-toolkit/skills/frontend-skill/SKILL.md) | Composition guidance for frontend work |
| [`modern-web-guidance`](plugins/pre-pr-qa-toolkit/skills/modern-web-guidance/SKILL.md) | Look up current web-platform guidance and browser compatibility using the upstream CLI |
| [`ui-ux-pro-max`](plugins/pre-pr-qa-toolkit/skills/ui-ux-pro-max/SKILL.md) | Searchable UI/UX guidance and design data |
| [`prompt-schema-authoring`](plugins/pre-pr-qa-toolkit/skills/prompt-schema-authoring/SKILL.md) | Structured prompts with explicit output contracts |

**Project-specific workflows are a separate opt-in plugin:** [CityCatalyst inventory demo](plugins/citycatalyst-toolkit/skills/record-citycatalyst-inventory-demo/SKILL.md), [deployed feature test](plugins/citycatalyst-toolkit/skills/citycatalyst-deployed-feature-test-demo/SKILL.md), [Climate Advisor dependency checks](plugins/citycatalyst-toolkit/skills/dependabot-check/SKILL.md), and [OEF MCP](plugins/citycatalyst-toolkit/skills/oef-mcp/SKILL.md) live in `citycatalyst-toolkit`. Installing the generic QA plugin does not install these skills. See [project plugin setup](plugins/citycatalyst-toolkit/README.md).

</details>

## What we have measured

We compared **agents writing Playwright/FFmpeg code from scratch, without loading skills or toolkit helpers**, against agents using the toolkit at commit `5734c7f` (QA 0.5.3, Walkthrough 1.2.0). Twelve fresh sessions cover three workflows, each with **Terra and Luna** and identical task requirements within each pair. These are historical measurements from before the subsequent repairs; they do not measure the latest release.

![Toolkit at commit 5734c7f versus agents writing from scratch: recorded total tokens, generated output tokens and model turns for six paired workflow/model comparisons](docs/assets/from-scratch.svg)

**These runs do not establish token savings.** The skill arm used more recorded total tokens in all six pairs. Terra’s recorder generated fewer output tokens (1,765 → 1,485), while its recorded total rose (208,191 → 215,823). Recorded totals include cached input and are not billed cost; the report also shows uncached input, tool calls and elapsed time.

Quality differed too. Luna’s baseline walkthrough lost its cursor/highlights after reload; its baseline audit linked an older recording after repairs. Both skill audits had captions obscuring parts of mobile screenshots. Luna’s non-audit skill runs unnecessarily loaded audit guidance, partly cued by the shared dependency paragraph. All runs and those limitations remain in the comparison.

**Scope:** one run per task/model/approach, one synthetic app, warm dependencies, overlapping Linux sessions. The tested skills were already developed on this fixture. Different video pacing/formats and uncontrolled cache state limit timing/cost conclusions. Windows was not executed.

[Read the direct baseline results, exact prompts, quality checks and receipts →](benchmarks/from-scratch/README.md)

**Repairs and integration checks:** six final Terra/Luna workflow checks passed on Linux after twelve sessions, with all attempts retained. Eight final videos passed independent probe/decode checks. The current helpers keep screenshot outlines inside crop edges, hide recorder overlays in clean stills, parse quoted CSV fields, and retain navigation aids and take identity. The [repair report](benchmarks/integration-repair/README.md) records regression checks, failed attempts and remaining limitations. This is a separate Linux validation exercise, not a new token-savings comparison. The original baseline evidence above remains unchanged.

<details>
<summary><strong>Internal skill-revision experiments — not comparisons against writing from scratch</strong></summary>

For the recorder, captioned walkthrough and feature-audit skills, we ran **18 fresh Terra/Luna sessions**, including repair loops. Four runs were excluded from comparisons after cross-run reads were found; their evidence remains available. The final Luna recorder/walkthrough runs also improve workspace isolation and supplied paths.

![Observed changes in model turns, recorded total tokens and uncached input across six final workflow comparisons](docs/assets/skill-suite.svg)

These are one-run observations on a synthetic app with two seeded defects. Total tokens include cached context; uncached input sometimes increased. The report includes regressions, retries, incomplete verification, setup changes, and why we kept automatic FFmpeg threading. Recorder fixes preserve earlier takes, capture failed requests, archive scenario entrypoints and offer compact output without dropping saved diagnostics.

[Read the workflow results, decisions, failures and reproducible evidence →](benchmarks/skill-suite/README.md)


We tested **12 fresh Terra sessions** across three synthetic tasks and four instruction variants. The concise skill with an inline navigation API contract used five model turns in each of its three follow-up runs. The concise-only version used fewer total tokens on simple tasks but more on the interactive task than the original instructions.

![Instruction variants compared across all three tasks, including visual failures](docs/assets/instruction-ablation.svg)

This compares **helper instructions**, not the helper against custom code. There is only one run per task/variant. The original bundle run needed a test-script repair, and all four interactive captures exposed the same clipped-outline defect. These are exploratory findings, not a token-savings guarantee.

[Read all measurements, failures, prompts and reproducible setup →](benchmarks/instruction-ablation/README.md)

[Completed investigations and remaining candidates →](docs/skill-efficiency-followups.md)

</details>

<details>
<summary><strong>Original custom-Playwright versus helper pilot</strong></summary>

We ran **two fresh Terra subagents**, one per approach, on the same local screenshot task. Both produced the required images and rejected a missing selector. The toolkit run reused the helper instead of authoring a new Playwright implementation.

![Screenshot pilot comparison: custom code versus bundled helper, including elapsed time, output tokens, total tokens and tool calls](docs/assets/pilot.svg)

**This pilot does not establish token savings.** The helper run generated fewer output tokens but used more total tokens and more execution/inspection tool calls. The small timing difference is not a reliable speedup estimate. Both runs used warm dependencies and a synthetic page; neither tested a real application journey.

[Read the method, exact counts, limitations and next experiments →](benchmarks/screenshot-pilot/README.md)

</details>

## Use the scripts directly

From a clone, with Playwright and Chromium available:

```bash
shot=plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/scripts/before_after.cjs
node "$shot" shot --url http://localhost:3000 \
  --crop main --mark '#export' --out /tmp/after.png
```

See the [screenshot skill](plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/SKILL.md) for before/after pairing, login scenarios and terminal captures. See the [recorder skill](plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder/SKILL.md) for video and structured evidence. A SKILL.md-compatible agent can also use a complete skill folder: keep its `scripts/`, `references/` and assets together.

## Scope and dependencies

- Browser credentials, application data and running services come from your environment.
- A design-review skill is required for `pre-pr-feature-audit` (Codex: Product Design; Claude Code: Design); document skills are needed when auditing PDF or DOCX exports.
- `motion-video` needs Node 20+, FFmpeg and ffprobe. `video-studio` needs Node 22+; its HyperFrames engine also needs the HyperFrames plugin. See each plugin for optional services.
- Real-flow recordings should exercise the real app and report blockers. Synthetic examples are explicitly labelled.
- Licensing is per component. `feature-walkthrough` and `motion-video` include MIT license files; check the relevant component before redistribution.

## Contribute

Useful contributions include reproducible failure cases, tighter workflow instructions, and benchmark runs with both successes and failures included. Attach the command, runtime versions and expected output. Keep secrets and private application data out of examples.
