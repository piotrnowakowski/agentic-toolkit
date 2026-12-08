#!/usr/bin/env bash
set -euo pipefail
cd <WORK>/runs/09-interactive-original
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
shot=<WORK>/original/scripts/before_after.cjs
url=file://<REPO>/benchmarks/instruction-ablation/fixtures/interactive.html
rm -f after.png missing.png
node "$shot" shot --script "$PWD/scenario.cjs" --url "$url" --width 1280 --height 800 --crop '#summary' --mark '#export' --out "$PWD/after.png"
if node "$shot" shot --script "$PWD/scenario.cjs" --url "$url" --width 1280 --height 800 --crop '#does-not-exist' --timeout 1000 --out "$PWD/missing.png" 2>&1 | tee missing-error.log; then
  echo 'Expected missing-selector command to fail' >&2
  exit 1
fi
grep -F -- '--crop "#does-not-exist" is not visible' missing-error.log
test ! -e missing.png
