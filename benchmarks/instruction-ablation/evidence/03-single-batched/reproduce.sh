#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
shot=<WORK>/batched/scripts/before_after.cjs
out=<WORK>/runs/03-single-batched
url=file://<REPO>/benchmarks/screenshot-pilot/fixture/after.html
rm -f "$out/after.png" "$out/missing.png" "$out/missing-error.txt"
node "$shot" shot --url "$url" --crop '#summary' --mark '#export' --width 1280 --height 800 --out "$out/after.png"
if node "$shot" shot --url "$url" --crop '#summary' --mark '#does-not-exist' --width 1280 --height 800 --timeout 1000 --out "$out/missing.png" 2> >(tee "$out/missing-error.txt" >&2); then
  echo 'ERROR: missing selector unexpectedly succeeded' >&2
  exit 1
else
  echo 'Missing selector failed as expected.'
fi
test ! -e "$out/missing.png"
