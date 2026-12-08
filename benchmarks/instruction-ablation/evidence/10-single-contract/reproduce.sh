#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
shot=<WORK>/contract/scripts/before_after.cjs
out=<WORK>/runs/10-single-contract
url=file://<REPO>/benchmarks/screenshot-pilot/fixture/after.html
rm -f "$out/missing.png"
node "$shot" shot --url "$url" --crop '#summary' --mark '#export' --width 1280 --height 800 --out "$out/after.png"
if node "$shot" shot --url "$url" --crop '#summary' --mark '#does-not-exist' --timeout 1000 --width 1280 --height 800 --out "$out/missing.png" 2> >(tee "$out/missing-error.txt" >&2); then
  echo 'ERROR: missing selector unexpectedly succeeded' >&2
  exit 1
fi
test ! -e "$out/missing.png"
echo 'Expected missing-selector failure observed; missing.png was not created.'
