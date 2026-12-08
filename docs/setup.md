# Setup and agent defaults

Run the commands below from a clone of this repository.

## Linux setup (Omarchy and Fedora)

Browser helpers prefer a system Chromium when one is installed. If none is found, Playwright can use its installed browser. They look at `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, then `CHROME_PATH`, then `/usr/bin/chromium` (Omarchy), `/usr/bin/chromium-browser` (Fedora) and Google Chrome. The screenshot and recording helpers look for Playwright in the workspace, `PLAYWRIGHT_MODULE`, or the shared cache. If it is missing, install it once with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i --prefix "${XDG_CACHE_HOME:-$HOME/.cache}/agent-tools/playwright" playwright` (omit the skip variable and run Playwright’s browser installer if you do not have system Chromium). Recording runs headless, so it needs no display and does not touch the Hyprland desktop.

FFmpeg encodes with `libx264 -preset veryfast` by default; set `FFMPEG_X264_PRESET` (for example `medium`) for smaller final files.

```bash
# Omarchy / Arch
sudo pacman -S --needed chromium ffmpeg python github-cli jq git
mise use -g node@lts

# Fedora (FFmpeg with libx264 comes from RPM Fusion; ffmpeg-free lacks it)
sudo dnf install https://mirrors.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm
sudo dnf swap ffmpeg-free ffmpeg --allowerasing
sudo dnf install chromium nodejs python3 gh jq git
```

## Browser workflows on Windows

The screenshot helper uses the same Node implementation on Windows and Linux. Follow the [shared skill](../plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/SKILL.md) for portable command templates and its [platform setup reference](../plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/references/advanced.md#linux-and-windows-dependencies) for Playwright/browser paths and PowerShell exit handling. Keep the complete skill folder together when copying it into another agent's skills directory.

The [recorder](../plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder/SKILL.md) and [captioned walkthrough](../plugins/feature-walkthrough/skills/feature-walkthrough/SKILL.md) also include shared Bash/PowerShell commands and native-command exit handling. The feature audit uses the recorder’s platform setup. These source updates have been executed on Linux only; Windows runtime behavior and installed Windows copies remain unverified.

Windows has its own agent defaults: [`agent-defaults/AGENTS.windows.md`](../agent-defaults/AGENTS.windows.md) (PowerShell 7 vs Git Bash, junction-safe worktree removal, console code pages). Install it the same way as below, copying that file to `~/.codex/AGENTS.md` instead. Windows execution was not available during the Linux-hosted benchmark.

## Global agent defaults

[`agent-defaults/AGENTS.md`](../agent-defaults/AGENTS.md) holds the working rules for Codex and Claude Code on Linux: shell use, subagents, git worktrees, PR media and before/after evidence. It is the Linux version of the rules used on the Windows workstation, without the Windows-only parts (PowerShell, junctions, console code pages). A plugin cannot install global instructions, so copy the file once from a clone of this repository:

```bash
mkdir -p ~/.codex ~/.claude
[ -e ~/.codex/AGENTS.md ] || cp agent-defaults/AGENTS.md ~/.codex/AGENTS.md
grep -qxF '@../.codex/AGENTS.md' ~/.claude/CLAUDE.md 2>/dev/null || echo '@../.codex/AGENTS.md' >> ~/.claude/CLAUDE.md
```

Codex reads `~/.codex/AGENTS.md`; the second line makes Claude Code import the same file. If `~/.codex/AGENTS.md` already exists, the copy is skipped: merge the sections by hand.

## Prerequisites

- Install a design-review plugin. `pre-pr-feature-audit` needs one on every run: Codex `product-design:audit` (Product Design plugin); Claude Code `design:design-critique` and `design:accessibility-review` (Design plugin).
- PDF and Documents skills are required when the tested feature exports PDF or DOCX files.
- Playwright comes from the target workspace or the shared cache above. FFmpeg is optional for `browser-demo-recorder` but required for MP4 output in the video plugins.
- Browser logins, credentials, application data, and local services are not included in this repository.
- The optional `citycatalyst-toolkit` plugin contains the CityCatalyst, Climate Advisor and OEF workflows. Its browser flows need `pre-pr-qa-toolkit`; its `oef-mcp` skill needs the account-scoped OEF connector. Neither is required by the generic QA workflows. See [project plugin setup](../plugins/citycatalyst-toolkit/README.md).
- `github-comments` requires an authenticated `gh` CLI with access to the target repository. `modern-web-guidance` uses Node.js 22+ and the upstream npm CLI.

## Updating

```bash
codex plugin marketplace upgrade agentic-toolkit
codex plugin add pre-pr-qa-toolkit@agentic-toolkit

claude plugin marketplace update agentic-toolkit
claude plugin update pre-pr-qa-toolkit@agentic-toolkit
```

Repeat the plugin command for each plugin you use, then start a new conversation.

## PR creation skill

Starting with QA plugin 0.5.5, `pr-creation` ships in `pre-pr-qa-toolkit`. If you kept a personal copy (for example `~/.codex/skills/pr-creation` or `~/.claude/skills/pr-creation`), remove it after updating so the agent does not load two skills with the same name.

## Project-specific skills moved out of the QA plugin

Starting with QA plugin 0.5.4, CityCatalyst demos, Climate Advisor dependency checks and OEF workflows are in the separate `citycatalyst-toolkit` plugin. Install it only if you use those projects. Update the QA plugin and restart the agent to stop loading its older bundled copies; skill names inside the new project plugin are unchanged. The inventory launcher accepts `--recorder` for the installed QA recorder path, since plugin cache directories may differ.

## Migrating from Piotr Codex Toolkit

The repository and marketplace identifier are now `agentic-toolkit`; skill and plugin names are unchanged. Remove the old marketplace registration, then follow the [installation steps](../README.md#install). Reinstall your chosen plugins under `@agentic-toolkit`. If the old plugin entries remain, remove those entries in your client to avoid loading duplicate skills.

```bash
codex plugin marketplace remove piotr-codex-toolkit
# Or, for Claude Code:
claude plugin marketplace remove piotr-codex-toolkit
```
