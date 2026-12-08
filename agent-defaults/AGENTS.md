# Shared Linux agent defaults

- Codex: use `exec_command` directly with the default shell. Set `workdir` instead of starting a command with `cd`.
- Claude: read files with Read, search with Grep/Glob, change files with Edit/Write. Never use a shell for `cat`, `sed -n`, `head`, `tail` or a plain file listing.
- Do not `cd` into the session's working directory: it is already set. Do not `cd` into a relative path either; it fails whenever the shell is not where you assumed. To run a command in another directory (a worktree, another repo, a scratch folder), `cd <absolute path> && <command>` is fine; for git use `git -C <path>`.
- Combine quick dependent commands into one call (`&&`), and send independent calls in parallel in one turn. Every tool call has a fixed startup cost.
- Never wait in the foreground. Do not use `sleep` or `until`/`while` polling loops. Foreground commands stop at 10 minutes and their output is lost. Run anything that can take over ~1 minute (test suites, builds, scans, servers, CI waits) in the background: Claude `run_in_background`, then `t3_background_wait` (or Monitor outside T3); Codex its native long-running-process support. For PR checks in T3, use `watch_pull_request`.
- Claude in T3: `t3_background_wait` takes `taskIds`, an array (`{"taskIds": ["b3dox2xhh"]}`), not `taskId` or `task_id`. Call it only for a task that is still running; do not call it for a task that has already reported completion.
- Shell profiles may be skipped. For Conda/virtual environments, invoke the environment's interpreter or initialize only the required environment explicitly.
- Discover existing paths before using them, and quote paths with spaces.
- In a shell, search with `rg` and `rg --files`. Pass file filters as `-g '*.py'`, with an existing directory as the search root.
- Interpret native exit codes: `rg` exit 1 means no matches, exit 2 means an error; `git diff --exit-code` exit 1 means differences. Preserve the relevant `$?` when an exact subprocess status is needed; never hide real failures with a blanket success exit.
- Bound output, and avoid launching a process just to read one more line.

# Subagents

- Run at most 4 subagents at the same time, and count workflow fan-outs in that number. Start the next wave only when the previous one has returned. Many agents at once slow every file search down.
- Do not let testers, persona runs, readers and other routine subagents inherit the lead's model. Claude: pass `model: "sonnet"` to `Agent`, or `"haiku"` for plain lookups and fetches. Codex: pass a cheaper `model` to `spawn_agent`. Keep the lead's model only for subagents that make design or review judgments. All subagents share one 5-hour usage limit; a wave on the lead's model can hit it mid-run and lose its work.
- Tell subagents to return their findings as text in the final message. Claude Code blocks subagents from writing report files (`report.md`, `findings.md`); if a file is needed, the lead writes it.

# Git worktrees

- Create worktrees outside the repo (T3 uses `~/.t3/worktrees`), never as `.wt-*` folders inside it. Claude's Glob ignores `.gitignore` and walks every nested copy, which multiplies the file count and causes timeouts.
- Before `git worktree remove`: check `git worktree list --porcelain` and leave a `locked` worktree alone (never `-f -f`).

# Videos and images in GitHub PRs

- With `pre-pr-qa-toolkit` installed, follow its `pr-creation` skill when creating a PR or editing its description.
- Upload with the GitHub CLI's `--attach` flag (gh 2.101+), which works on `gh pr edit` and `gh pr create`. It produces `https://github.com/user-attachments/assets/...` URLs that play inline. Never commit media to the repo or to an "assets" branch, and do not use a browser to upload.
- Write the whole body to `body.md` (outside the repo diff, or git-ignored). Put each `![](./demo.mp4)` alone in its own paragraph, with blank lines before and after. Then run from the folder that holds the files: `gh pr edit <n> --body-file body.md --attach ./demo.mp4 --attach ./other.mp4`. gh uploads each file and rewrites its reference. A reference that shares a line with other text becomes a plain link, not a player.
- Once uploaded, a bare `https://github.com/user-attachments/assets/...` URL on its own line also plays. Reuse it instead of uploading again.
- Verify: `gh api repos/<owner>/<repo>/pulls/<n> -H "Accept: application/vnd.github.html+json" --jq .body_html`. The number of `<video` tags must equal the number of videos.

# Every PR needs before/after evidence

- Every PR body has a `## Before / after` section: a screenshot or video of the state before the change and after it, from the same scenario (same page, input or question), so the difference is visible without reading code.
- Before and after must match: same language (English), same UI element and same view. Never pair a Polish run with an English one. Crop to the changed element, enlarge it, mark the change with a red box, and label the sides "BEFORE: without this PR" and "AFTER: with this PR". A full-page screenshot where the change is hard to find does not count.
- Add one sentence for each: what you see and where it was recorded (environment, date, commit or patch). State honestly if "after" comes from a local stack rather than shared dev, or was not verified after deployment.
- End with **What we can show**: the shortest steps that demonstrate the change live.
- Backend/logic changes: show the user-visible effect (UI, chat answer, API response). If there is no visible effect, show a terminal/test screenshot before and after. Docs- or evidence-only PRs: state that app behavior does not change and show the main finding being documented.
- Reuse existing recordings where they show exactly this change; otherwise record new ones. Upload with `--attach`, following the rules above.
