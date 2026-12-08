# Evidence contract checks

Requirements: Node 22, Playwright with its bundled Chromium, and FFmpeg/ffprobe with libx264/libass when `VERIFY_MP4=1`. Use an existing installation or the pinned dependency setup in [the CI template](../docs/ci/evidence.yml). Tests create disposable outputs in the OS temporary directory and close their own browser/server processes.

Set `PLAYWRIGHT_MODULE` to the absolute installed Playwright module directory when it is not locally resolvable. Put FFmpeg and ffprobe on PATH. Set `VERIFY_MP4=1` to exercise MP4 conversion and captioned rendering; without it capture tests use WebM.

```text
node --test tests/audit-csv.test.cjs
node tests/evidence-helpers/run.cjs
node tests/walkthrough-navigation.cjs
node tests/recording-contracts.cjs
```

Run the commands sequentially and check each exit status. Bash can use `set -e`; PowerShell 5.1 needs `if ($LASTEXITCODE -ne 0) { throw 'Check failed' }` after each native command. Environment syntax is `export VERIFY_MP4=1` in Bash or `$env:VERIFY_MP4='1'` in PowerShell.

Also run `python3 tests/packaging/check_install_layout.py` for isolated plugin resolution (needs Bash: Linux, or Git Bash on Windows) and `python3 tests/split-verifier.test.py` for the stacked-PR preservation gate. On Windows use `python` if `python3` is the Store stub.

These regression checks use synthetic pages and deliberately failed captures. They verify output geometry, real pixel visibility, cleanup/restoration, exported values, navigation aid recreation, and take identity/preservation. They do not prove agents always follow instructions. Fresh Terra/Luna runs and their limitations are retained under [integration-repair](../benchmarks/integration-repair/).
