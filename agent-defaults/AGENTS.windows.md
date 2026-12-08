# Shared Windows agent defaults

- Use PowerShell 7 (`pwsh.exe`) as the Windows shell for Windows-specific work: registry, services, processes, .NET, ACLs, `winget`, Windows paths. Use Bash for an existing POSIX script or an explicitly Bash-dependent task. Do not translate Bash syntax by guessing.
- Codex: use `exec_command` directly with the default shell and non-login mode. Do not request `login:true`. Set `workdir` instead of starting a command with `cd`/`Set-Location`.
- Claude: read files with Read, search with Grep/Glob, change files with Edit/Write. Never use a shell for `cat`, `Get-Content`, `type`, `sed -n`, `head`, `tail` or a plain file listing. A shell call costs ~0.3–0.8 s; Read costs ~0.03 s.
- Claude: run plain CLI commands (`git`, `gh`, `rg`, `python`, `uv`, `node`, `npm`, `pnpm`, `docker`) in the Bash tool. In this setup it starts ~3× faster than the PowerShell tool and fails less often on quoting. Use the PowerShell tool only for the Windows-specific work above. Avoid launching another shell inside either tool for ordinary commands.
- Do not `cd`/`Set-Location`/`Push-Location` into the session's working directory: it is already set. Do not `cd` into a relative path either; it fails whenever the shell is not where you assumed. To run a command in another directory (a worktree, another repo, a scratch folder), `cd <absolute path> && <command>` is fine; for git use `git -C <path>`.
- Combine quick dependent commands into one call (`&&`), and send independent calls in parallel in one turn. Every tool call has a fixed startup cost.
- Never wait in the foreground. Do not use `Start-Sleep`, `sleep`, or `until`/`while` polling loops. Foreground commands stop at 10 minutes and their output is lost. Run anything that can take over ~1 minute (test suites, builds, scans, servers, CI waits) in the background: Claude `run_in_background`, then `t3_background_wait` (or Monitor outside T3); Codex its native long-running-process support. For PR checks in T3, use `watch_pull_request`.
- Claude in T3: `t3_background_wait` takes `taskIds`, an array (`{"taskIds": ["b3dox2xhh"]}`), not `taskId` or `task_id`. Call it only for a task that is still running; do not call it for a task that has already reported completion.
- After shell setup changes, verify the actual shell once through the agent tool with `$PSVersionTable.PSVersion` and `(Get-Process -Id $PID).Path`. Installation and terminal settings alone are not verification.
- Profiles are skipped. For Conda/virtual environments, invoke the environment's interpreter or initialize only the required environment explicitly.
- Discover existing paths before using them. Use `-LiteralPath` for literal PowerShell filesystem paths and quote paths with spaces.
- In a shell, search with `rg` and `rg --files`. Pass file filters as `-g '*.py'`, with an existing directory as the search root; do not use Bash brace expansion or assume native executables expand PowerShell wildcards.
- Interpret native exit codes: `rg` exit 1 means no matches, exit 2 means an error; `git diff --exit-code` exit 1 means differences. Preserve the relevant `$LASTEXITCODE` when an exact subprocess status is needed; never hide real failures with a blanket success exit.
- Use explicit UTF-8 when producing text artifacts; use `python -X utf8` for Python scripts that print non-ASCII text.
- Bound output, and avoid launching a process just to read one more line.

# Subagents

- Run at most 4 subagents at the same time, and count workflow fan-outs in that number. Start the next wave only when the previous one has returned. Many agents at once slow every file search down.
- Do not let testers, persona runs, readers and other routine subagents inherit the lead's model. Claude: pass `model: "sonnet"` to `Agent`, or `"haiku"` for plain lookups and fetches. Codex: pass a cheaper `model` to `spawn_agent`. Keep the lead's model only for subagents that make design or review judgments. All subagents share one 5-hour usage limit; a wave on the lead's model can hit it mid-run and lose its work.
- Tell subagents to return their findings as text in the final message. Claude Code blocks subagents from writing report files (`report.md`, `findings.md`); if a file is needed, the lead writes it.

# Git worktrees

- Create worktrees outside the repo (T3 uses `~/.t3/worktrees`), never as `.wt-*` folders inside it. Claude's Glob ignores `.gitignore` and walks every nested copy, which multiplies the file count and causes timeouts.
- Before `git worktree remove`: check `git worktree list --porcelain` and leave a `locked` worktree alone (never `-f -f`). Then remove every junction inside the worktree with `cmd /c rmdir <link>` on the link itself, most often `app/node_modules`. Git 2.43 on Windows follows a junction and deletes the target's contents, i.e. the main repo's `node_modules`. Git 2.56 leaves the target alone but then leaves the folder with the junction behind.
- To share `node_modules` with a new worktree, prefer a directory symlink (`cmd /c mklink /D <link> <target>`) over a junction: both Git versions remove a symlink without touching its target.

# Videos and images in GitHub PRs

- Upload with the GitHub CLI's `--attach` flag (gh 2.101+), which works on `gh pr edit` and `gh pr create`. It produces `https://github.com/user-attachments/assets/...` URLs that play inline. Never commit media to the repo or to an "assets" branch, and do not use a browser to upload.
- Write the whole body to `body.md` (outside the repo diff, or git-ignored). Put each `![](./demo.mp4)` alone in its own paragraph, with blank lines before and after. Then run from the folder that holds the files: `gh pr edit <n> --body-file body.md --attach ./demo.mp4 --attach ./other.mp4`. gh uploads each file and rewrites its reference. A reference that shares a line with other text becomes a plain link, not a player.
- PowerShell: `gh pr view <n> --json body -q .body` returns an array of lines. Join it with ``-join "`n"`` before editing; regex methods and string interpolation join with spaces and flatten the body. Use `(gh pr view <n> --json body | ConvertFrom-Json).body` instead.
- Once uploaded, a bare `https://github.com/user-attachments/assets/...` URL on its own line also plays. Reuse it instead of uploading again.
- Verify: `gh api repos/<owner>/<repo>/pulls/<n> -H "Accept: application/vnd.github.html+json" --jq .body_html`. The number of `<video` tags must equal the number of videos.
- Encoding: the Windows console may use an OEM code page (e.g. 852), which makes PowerShell decode `gh` output wrongly; writing that text back corrupts non-ASCII characters (`São` → `S├úo`). Set `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)` before reading `gh` output, or save `gh api ... --jq .body` to a file and read it as UTF-8. After editing, check the body for box-drawing characters (U+2500–U+257F) or `Ã`.

# Every PR needs before/after evidence

- Every PR body has a `## Before / after` section: a screenshot or video of the state before the change and after it, from the same scenario (same page, input or question), so the difference is visible without reading code.
- Before and after must match: same language (English), same UI element and same view. Never pair a Polish run with an English one. Crop to the changed element, enlarge it, mark the change with a red box, and label the sides "BEFORE: without this PR" and "AFTER: with this PR". A full-page screenshot where the change is hard to find does not count.
- Add one sentence for each: what you see and where it was recorded (environment, date, commit or patch). State honestly if "after" comes from a local stack rather than shared dev, or was not verified after deployment.
- End with **What we can show**: the shortest steps that demonstrate the change live.
- Backend/logic changes: show the user-visible effect (UI, chat answer, API response). If there is no visible effect, show a terminal/test screenshot before and after. Docs- or evidence-only PRs: state that app behavior does not change and show the main finding being documented.
- Reuse existing recordings where they show exactly this change; otherwise record new ones. Upload with `--attach`, following the rules above.
