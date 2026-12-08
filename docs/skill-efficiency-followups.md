# Skill-efficiency investigations

The three priority investigations below have now been run with Terra and Luna. See the [complete workflow experiment](../benchmarks/skill-suite/README.md), [all measurements](../benchmarks/skill-suite/RESULTS.md), and [interactive decisions widget](../benchmarks/skill-suite/decisions.html).

The original inspection notes below explain why these skills were selected; their proposed tests are historical, not additional completed measurements. The [screenshot experiments](../benchmarks/instruction-ablation/README.md) suggest keeping common commands and the callable API contract inline, using optional references for uncommon detail, and measuring accepted output as well as tokens.

## Direct baseline comparison

A separate [12-session experiment](../benchmarks/from-scratch/README.md) compares agents writing from scratch with skills frozen at commit `5734c7f`, before the subsequent fixes. All six skill runs used more recorded total tokens; quality and output formats differed. This does not support a general savings claim.

The [integration repair report](../benchmarks/integration-repair/README.md) follows up on those findings: task-relevant dependencies, clean mobile screenshots, parsed CSV values, navigation aids, final-take identity, validation before form reset, and observed successful recovery. It also records newly exposed scenario errors and retry-budget accounting. These checks are separate from the frozen baseline comparison. Windows execution remains outstanding: GitHub rejected workflow publication because the connection lacks `workflow` permission; the [CI template](ci/README.md) is retained.

## Tested: browser-demo-recorder

[Current skill](../plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder/SKILL.md) · [Reusable recorder](../plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder/scripts/record_demo.cjs)

The repository already has a reusable recorder and a quick-evidence mode that needs no report file. Older synced copies may still direct the agent to write a new recorder each run. Resolve that version drift before optimizing wording; otherwise agents can continue rebuilding plumbing even when the repository skill is efficient.

Next test: a short PR clip, a multi-step walkthrough and a deliberately blocked flow. Keep the scenario callback, helper invocation, returned `ok`/artifact fields, and minimum video verification inline. Load detailed reporting guidance only when a report is requested. Preserve partial evidence and error capture. Compare fresh custom-code, current-helper and concise-helper runs under the same reporting requirements.

## Tested: feature-walkthrough

[Skill](../plugins/feature-walkthrough/skills/feature-walkthrough/SKILL.md) · [Guide API reference](../plugins/feature-walkthrough/skills/feature-walkthrough/references/style-and-scenario.md)

The entrypoint requires the style/scenario reference before authoring and directs the agent to the browser-demo-recorder skill for shared guidance, even though it has its own record/render pipeline. This can add document loading and duplicate instructions.

Next test: keep the minimal scenario signature and commonly used `guide.say`, `guide.explain`, `guide.click` and `guide.waitFor` contracts inline, with fuller style examples optional. Preserve real-stack boundaries, source-to-final timecodes, caption readability and output verification. Compare a basic captioned guide with a downloaded-artifact walkthrough; measure prerequisite document reads separately from production work.

## Tested: pre-pr-feature-audit

[Skill](../plugins/pre-pr-qa-toolkit/skills/pre-pr-feature-audit/SKILL.md)

It loads browser-demo-recorder and Product Design audit for every full audit and uses a separate report template. It repeats findings, reporting and evidence requirements across that chain. Its instruction to remove failed takes also deserves reconciliation with the recorder's partial-evidence preservation rules.

Next test: a narrowly scoped audit versus a full user journey. Map which contracts each supporting skill owns, preserve the current required UX coverage, and avoid re-reading equivalent reporting instructions. Do not remove supporting skills or evidence requirements merely to make token counts smaller. Measure completed coverage and retained failure evidence, not just output length.

## Lower urgency

[Motion Video](../plugins/motion-video/skills/motion-video/SKILL.md) already exposes its essential `VIDEO`, `renderAt(t)` and readiness contract inline and offers a single full-pipeline command. [Prompt Schema Authoring](../plugins/pre-pr-qa-toolkit/skills/prompt-schema-authoring/SKILL.md) already prioritizes local tests and batched live probes. Review actual traces before restructuring either one solely because of document length.
