#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
out=<WORK>/runs/12-interactive-contract
shot=<WORK>/contract/scripts/before_after.cjs
url=file://<REPO>/benchmarks/instruction-ablation/fixtures/interactive.html
rm -f "$out/after.png" "$out/missing.png" "$out/missing-error.log"
node "$shot" shot --script "$out/scenario.cjs" --url "$url" --crop '#summary' --mark '#export' --width 1280 --height 800 --out "$out/after.png"
if node "$shot" shot --script "$out/scenario.cjs" --url "$url" --crop '#does-not-exist' --timeout 1000 --width 1280 --height 800 --out "$out/missing.png" 2> >(tee "$out/missing-error.log" >&2); then
  echo 'ERROR: missing selector unexpectedly succeeded' >&2
  exit 1
fi
test ! -e "$out/missing.png"
echo 'Expected missing-selector failure confirmed; missing.png was not created.'
