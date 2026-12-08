#!/usr/bin/env bash
set -euo pipefail
out=<WORK>/runs/07-interactive-concise
shot=<WORK>/concise/scripts/before_after.cjs
url=file://<REPO>/benchmarks/instruction-ablation/fixtures/interactive.html
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
node "$shot" shot --script "$out/scenario.cjs" --url "$url" --width 1280 --height 800 --crop '#summary' --mark '#export' --out "$out/after.png"
rm -f "$out/missing.png"
if node "$shot" shot --script "$out/scenario.cjs" --url "$url" --width 1280 --height 800 --crop '#does-not-exist' --timeout 1000 --out "$out/missing.png" 2>&1 | tee "$out/missing-error.log"; then
  echo 'ERROR: missing selector unexpectedly succeeded' >&2
  exit 1
fi
test ! -e "$out/missing.png"
grep -q 'does-not-exist' "$out/missing-error.log"
echo 'Expected missing-selector failure confirmed; missing.png was not created.'
