# CityCatalyst Toolkit

Optional workflows for CityCatalyst, Climate Advisor and the connected OEF knowledge service. These project-specific skills are separate from the generic QA plugin.

## Install

Add the Agentic Toolkit marketplace first, then install both plugins for recorded browser workflows:

```bash
codex plugin add pre-pr-qa-toolkit@agentic-toolkit
codex plugin add citycatalyst-toolkit@agentic-toolkit
```

For Claude Code:

```bash
claude plugin install pre-pr-qa-toolkit@agentic-toolkit
claude plugin install citycatalyst-toolkit@agentic-toolkit
```

Start a new conversation after installing. The OEF workflow also requires the connected, account-scoped OEF MCP app; this repository supplies no endpoint, credentials or organizational data.

## Included workflows

| Skill | Required project or service |
| --- | --- |
| [Inventory demo](skills/record-citycatalyst-inventory-demo/SKILL.md) | CityCatalyst checkout, demo profile, running application and QA recorder |
| [Deployed feature test](skills/citycatalyst-deployed-feature-test-demo/SKILL.md) | Deployed CityCatalyst environment and QA recorder |
| [Dependency verification](skills/dependabot-check/SKILL.md) | CityCatalyst Climate Advisor branch and QA recorder |
| [OEF MCP](skills/oef-mcp/SKILL.md) | Connected OEF MCP app |

The inventory launcher is a Bash workflow: Linux, or Git Bash on Windows. Locate `browser-demo-recorder` in the installed QA plugin and pass its script path explicitly:

```bash
bash "<inventory-skill-dir>/scripts/run_demo.sh" --repo-root "<CityCatalyst-checkout>" --recorder "<browser-demo-recorder-dir>/scripts/record_demo.cjs"
```

`BROWSER_DEMO_RECORDER_SCRIPT` is an alternative to `--recorder`. In a repository clone the launcher can resolve the recorder in the sibling `pre-pr-qa-toolkit` plugin. It does not assume separately installed plugin caches are adjacent and does not bundle a second recorder copy.

## Migration

These skill names were previously included in `pre-pr-qa-toolkit`. Update that plugin to 0.5.4 or later and install this one only if you use these projects. Restart the agent to avoid continuing with cached older skill descriptions. Existing installed copies are not automatically synchronized by changes to this repository.
