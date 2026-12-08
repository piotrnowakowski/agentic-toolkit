#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
shot=<REPO>/plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/scripts/before_after.cjs
fixture=<REPO>/benchmarks/screenshot-pilot/fixture
out=<OUTPUT>/toolkit
exec > >(tee "$out/commands.log") 2>&1
set -x
node "$shot" shot --url "file://$fixture/before.html" --crop '#summary' --width 1280 --height 800 --out "$out/before.png"
node "$shot" shot --url "file://$fixture/after.html" --crop '#summary' --mark '#export' --width 1280 --height 800 --out "$out/after.png"
node "$shot" pair --before "$out/before.png" --after "$out/after.png" --out "$out/pair.png"
node "$shot" text --file "$fixture/test-output.txt" --out "$out/terminal.png"
rm -f "$out/missing.png"
if node "$shot" shot --url "file://$fixture/after.html" --crop '#summary' --mark '#does-not-exist' --timeout 1000 --out "$out/missing.png"; then
  echo 'ERROR: missing selector unexpectedly succeeded' >&2
  exit 1
else
  test ! -e "$out/missing.png"
  echo 'PASS: missing selector failed and produced no image'
fi
