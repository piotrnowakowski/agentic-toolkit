#!/usr/bin/env bash
set -euo pipefail
out=<WORK>/runs/08-interactive-batched
shot=<WORK>/batched/scripts/before_after.cjs
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
url=file://<REPO>/benchmarks/instruction-ablation/fixtures/interactive.html
rm -f "$out/after.png" "$out/missing.png" "$out/missing-error.log"
node "$shot" shot --script "$out/scenario.cjs" --url "$url" --width 1280 --height 800 --crop '#summary' --mark '#export' --out "$out/after.png"
if node "$shot" shot --script "$out/scenario.cjs" --url "$url" --width 1280 --height 800 --crop '#does-not-exist' --timeout 1000 --out "$out/missing.png" 2>&1 | tee "$out/missing-error.log"; then
  echo 'ERROR: missing selector unexpectedly succeeded' >&2
  exit 1
fi
test ! -e "$out/missing.png"
echo 'Expected missing-selector failure observed; missing.png was not created.'
