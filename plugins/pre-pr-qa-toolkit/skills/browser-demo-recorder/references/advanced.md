# Recorder setup and detailed guidance

Optional reference: read only the section needed. The current SKILL.md is authoritative when an older example differs.


The recorder resolves Playwright in this order: the workspace where it runs, `PLAYWRIGHT_MODULE` (path to a `playwright` module directory), then a shared cached tools directory `${XDG_CACHE_HOME:-$HOME/.cache}/agent-tools/playwright`. If none exists, install once into the shared cache instead of the product repository:

```bash
tools="${XDG_CACHE_HOME:-$HOME/.cache}/agent-tools/playwright"
# Skip the bundled browser download when a system Chromium exists.
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i --prefix "$tools" playwright
# Only without a system Chromium:
# npx --prefix "$tools" playwright install chromium
```

The recorder launches a system Chromium when available: `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, then `CHROME_PATH`, then `/usr/bin/chromium` (Omarchy/Arch), `/usr/bin/chromium-browser` (Fedora), `/usr/bin/google-chrome-stable`, `/usr/bin/google-chrome`; otherwise Playwright's bundled browser.

Do not modify repository dependencies automatically when an existing Playwright installation or the shared tools directory can be used.

Missing system packages:

- Omarchy/Arch: `sudo pacman -S --needed ffmpeg chromium nodejs npm` (Node via `mise use -g node@lts` is the Omarchy default).
- Fedora: `sudo dnf install chromium nodejs`, and FFmpeg from RPM Fusion with `sudo dnf swap ffmpeg-free ffmpeg --allowerasing` (`ffmpeg-free` lacks libx264).

Use FFmpeg when available to produce MP4 (`libx264 -preset veryfast -crf 20`; override the preset with `FFMPEG_X264_PRESET`). If FFmpeg is unavailable or conversion fails, verify and return the WebM.


## Public websites

Automated browsers may encounter CAPTCHA, Cloudflare, Google verification, or other anti-automation controls. Do not bypass or solve verification challenges.

When blocked, preserve the blocker when useful, verify the intended destination through an appropriate public source, continue directly to a verified URL only when that still satisfies the requested demo, and state the limitation.

Use headed mode by default for public websites. Use headless mode for local or CI-style recordings when it behaves reliably.


## Windows (PowerShell)

Install Node, Playwright/Chromium and an FFmpeg build with libx264 if absent. Prefer existing tools. Set an existing module explicitly with `$env:PLAYWRIGHT_MODULE = 'C:\path\to\node_modules\playwright'`. Otherwise use a shared cache, e.g. `$toolsDir = Join-Path $env:LOCALAPPDATA 'agent-tools\playwright'`; run `npm install --prefix "$toolsDir" playwright`, check `$LASTEXITCODE`, then point `PLAYWRIGHT_MODULE` to its `node_modules\playwright`. Install Chromium only if no usable browser exists. Put FFmpeg/ffprobe on PATH. The recorder needs no Bash shell; use the quoted, single-line commands in SKILL.md. Windows PowerShell 5.1 needs explicit native exit-code checks. Windows runtime validation must be reported separately from Linux checks.

## Clean screenshots during a recording

Use the scenario API's `await screenshot({ path: "...", fullPage: true })` for audit stills. It accepts Playwright page screenshot options, temporarily hides only recorder-owned banners/highlights, and restores them even if capture fails. App dialogs, alerts and other app content remain visible. Use `page.screenshot(...)` only when the recording annotations themselves are the evidence you need. Finish a highlight before capturing a still; keep scenario interactions sequential.
