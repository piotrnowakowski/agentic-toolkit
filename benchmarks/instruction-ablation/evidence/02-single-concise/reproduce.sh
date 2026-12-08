#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
out=<WORK>/runs/02-single-concise
shot=<WORK>/concise/scripts/before_after.cjs
url=file://<REPO>/benchmarks/screenshot-pilot/fixture/after.html
rm -f "$out/after.png" "$out/missing.png" "$out/missing-error.txt"
node "$shot" shot --url "$url" --crop '#summary' --mark '#export' --width 1280 --height 800 --out "$out/after.png"
if node "$shot" shot --url "$url" --crop '#summary' --mark '#does-not-exist' --width 1280 --height 800 --timeout 1000 --out "$out/missing.png" 2> >(tee "$out/missing-error.txt" >&2); then
  echo 'Unexpected success for missing selector' >&2
  exit 1
fi
if [[ -e "$out/missing.png" ]]; then
  echo 'Unexpected missing.png artifact' >&2
  exit 1
fi
echo 'Expected missing-selector failure; no missing.png created.'
