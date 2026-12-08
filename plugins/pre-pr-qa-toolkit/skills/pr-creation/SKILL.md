---
name: pr-creation
description: Use for every GitHub PR creation or title/description update, including draft PRs, stacked PRs and PRs created within an authorized implementation task, with or without a demo. Uses the gh CLI, keeps descriptions short and feature-first, embeds screenshots and videos as inline attachments and never commits recordings to Git.
metadata:
  version: "1.0.0"
---

# PR Creation

Create or update the requested PR with the **GitHub CLI (`gh`)**. Keep the description short and put implemented features first. Upload screenshots and videos as attachments that render directly in the **PR description**.

## When to use

Apply this skill whenever you create, open or submit a GitHub PR, or edit its title or description. This includes draft PRs, individual PRs in a stack (see `gh-split-stacked-pr`) and PR creation within an already authorized implementation task. The user does not need to name the skill or request a recording.

Read-only reviews, checking CI and merging an existing PR do not trigger this workflow. This skill does not authorize creating a PR when the task does not call for one, and creating a PR does not authorize merging, deployment or reviewer notifications.

## Write a short, feature-first description

- Start with the implemented features or resulting user-visible behavior, usually one to three concrete bullets. Describe what the final patch delivers.
- Follow with a short validation line and any material limitation. Report failures honestly; do not present a skipped or withheld check as passing.
- Aim for 80–150 words, excluding the `## Before / after` section and attachment URLs. Expand only when the change or a required repository template needs it. Put extensive evidence in a separate report.
- Omit conversational history, work logs, abandoned approaches, repeated summaries and long implementation inventories. Use an outcome-focused title.
- Describe the complete final diff, including scope changes. Use English unless the user requests another language.
- Follow the repository's PR template when one exists; keep the feature-first summary at the top.

## Add before/after evidence

Add a `## Before / after` section after the validation line. Show the state before and after the change from the same scenario (same page, input or question), so a reviewer sees the difference without reading code.

- Match both sides: same language, element and view. Crop to the changed element, mark it, and label the sides "BEFORE: without this PR" and "AFTER: with this PR". Use `before-after-screenshots` for stills and `browser-demo-recorder` for video.
- Add one sentence per side: what it shows and where it was recorded (environment, date, commit). Say so if "after" comes from a local stack or was not verified after deployment.
- Backend or logic changes: show the user-visible effect (UI, chat answer, API response), or a terminal/test capture before and after if there is none. Docs-only PRs: state that app behavior does not change.
- Reuse an existing recording when it shows exactly this change.

## Keep demo media out of Git

**Recordings and screenshots are review evidence, not repository assets. Never stage, commit, force-add or copy them into tracked paths**, including `docs/`, `assets/`, `public/`, test fixtures, Git LFS or a separate "assets" branch.

- Save recordings, raw takes and the PR body file in an existing ignored output directory (for example `output/browser-demo-recording/`) or outside the worktree. Confirm an in-repository destination is ignored before using it.
- Inspect staged files before committing and the complete base-to-head diff before pushing. Look for recordings by purpose as well as extension (`.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`, `.gif`, `.png`).
- If evidence was accidentally staged or tracked, remove it from the index while keeping the local file and unrelated changes. Do not rewrite published history without authorization.
- Never substitute a repository blob/raw URL, release asset, Actions artifact, external file link or separate comment for the inline attachment.

This rule concerns evidence; media the product itself needs is a separate implementation request.

## Create or edit the PR

Review the intended diff, run the checks appropriate to the change, commit the authorized changes and push the branch. Confirm the repository, base, head and whether a PR already exists. `--attach` needs gh 2.101 or newer; check `gh pr create --help`. If it is missing, update gh within the authorized environment or report the prerequisite; do not fall back to committing media.

Write the exact body to a file with real newlines. Put each attachment reference, with no alt text, **alone in its own paragraph**; a reference that shares a line with text becomes a plain link instead of a player:

```markdown
- Added <implemented behavior>.
- Improved <resulting behavior>.

Validation: <checks actually performed and their results>.
Known limitation: <material limitation, if any; otherwise omit this line>.

## Before / after

BEFORE: without this PR. <what it shows; environment, date, commit>.

![](./before.png)

AFTER: with this PR. <what it shows; environment, date, commit>.

![](./after.png)

Demo:

![](./app-demo.mp4)
```

Create a new PR:

```bash
gh pr create --repo OWNER/REPO --base BASE --head BRANCH \
  --title 'Add <implemented feature>' \
  --body-file output/browser-demo-recording/pr-body.md \
  --attach output/browser-demo-recording/before.png \
  --attach output/browser-demo-recording/after.png \
  --attach output/browser-demo-recording/app-demo.mp4
```

Update an existing PR instead of creating a duplicate:

```bash
gh pr edit PR_NUMBER --repo OWNER/REPO \
  --body-file output/browser-demo-recording/pr-body.md \
  --attach output/browser-demo-recording/app-demo.mp4
```

Paths inside the body file resolve relative to that file's directory, then the working directory. gh uploads each file and replaces the reference with a `https://github.com/user-attachments/assets/...` URL. A bare attachment URL on its own line also renders; reuse it instead of uploading again.

When editing, fetch the current description first and keep relevant content and existing attachment URLs. If a command exits nonzero, inspect the PR before retrying: it may already exist or contain partial uploads. Retry only the missing operation and report any unresolved failure.

If T3 PR-linking tools are available, link the PR immediately after creating it, or when you start working on an existing one.

## Verify before reporting completion

- Read the saved description back with `gh pr view`. Each attachment is a GitHub attachment URL in its own paragraph; no local path or repository media link remains.
- Check the rendered HTML: `gh api repos/OWNER/REPO/pulls/PR_NUMBER -H "Accept: application/vnd.github.html+json" --jq .body_html`. The number of `<video` tags must equal the number of videos. An uploaded URL alone does not prove it renders.
- List the PR files with `gh pr diff PR_NUMBER --repo OWNER/REPO --name-only` and confirm no evidence file is included and the intended head commit was pushed.
- Return the PR URL and a brief completion note. Say a video is embedded only after checking the rendered player.

Reference: [GitHub CLI attachment documentation](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli).
