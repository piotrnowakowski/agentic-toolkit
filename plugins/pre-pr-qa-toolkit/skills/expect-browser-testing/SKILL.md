---
name: expect-browser-testing
description: Use when a user asks to run Expect or expect-cli, validate a web app in a real browser, smoke-test UI flows after changes, or do diff-based browser QA. Prefer it for frontend or full-stack changes where live browser behavior matters, and treat it as additive validation rather than a replacement for existing unit or integration tests.
---

# Expect Browser Testing

## Overview

Use `expect-cli` to generate and execute browser test plans against a live app. Prefer ephemeral `npx -y expect-cli@latest` runs unless the user explicitly wants a pinned repo dependency or a global install.

## Inputs

- repo root and app URLs
- a concrete instruction describing what to test
- target scope: `changes`, `branch`, or `unstaged`
- whether live auth, paid API calls, or side effects are acceptable

## Workflow

1. Decide whether browser testing is the right tool.
   - Use it for frontend behavior, navigation, forms, auth, chat flows, citations, and regressions visible only in the browser.
   - Do not substitute it for `pytest`, lint, or repo-specific smoke scripts.
2. Ensure the target app is reachable.
   - Start required local servers or use a deployed URL.
   - Check the existing authorization before paid API calls or external side effects; ask only when the necessary action has not already been authorized.
3. Run Expect with an explicit instruction.
   - Ad hoc run: `npx -y expect-cli@latest tui -a <agent> -m "<instruction>" -t changes -u <url> -y --browser-mode headless`
   - Full branch run: same command with `-t branch`.
   - `<agent>` is the agent running this skill: `codex` in Codex, `claude` in Claude Code.
   - Headless needs no display, so it runs the same on Hyprland/Wayland and in a terminal-only session. Use `--browser-mode headed` only when the user wants to watch.
   - First-time install path if the user wants it: `npx -y expect-cli@latest init`
4. Write good instructions for the agent.
   - Include the exact URL, the user flow, expected results, and any hard assertions.
   - Mention loading states, error banners, citations, modals, and console or network issues when relevant.
5. Summarize results clearly.
   - Report pass or fail, blocking issues, repro steps, and what was not tested.

## Prompt Examples

- `Open <app-url>, create a disposable item with the supplied values, reload, and verify those exact values remain visible. Inspect any downloaded export and report discrepancies.`
- `Open <app-url> at desktop and phone widths, complete the changed flow with keyboard input, and report blocked actions, unexpected errors or clipped controls.`

## Discover the target setup

Read the target repository's instructions and package/task manifests for its actual startup commands, service dependencies and test environment. Reuse healthy services and user-supplied URLs. Do not assume a framework, directory layout, port, environment variable or city/chat workflow. When a command or URL is not established by those sources, inspect the available configuration before asking for the missing detail.

Use existing authorization for live calls and disposable test data. Ask only if the requested flow needs consequential actions not already authorized. Keep provider credentials in the target environment.

## Guardrails

- Keep prompts focused on changed behavior. Do not ask Expect to explore the whole app unless the user wants exploratory testing.
- Prefer `-t changes` during active development.
- Do not add `expect-cli` to repo dependencies or CI by default. Use ephemeral `npx` first unless the user requests adopting it.
- Expect is licensed as `FSL-1.1-MIT`, not plain MIT today. Do not vendor or adopt it as a default repo dependency without explicit approval.
