#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
out=<WORK>/runs/01-single-original
shot=<WORK>/original/scripts/before_after.cjs
url=file://<REPO>/benchmarks/screenshot-pilot/fixture/after.html
rm -f "$out/missing.png"
node "$shot" shot --url "$url" --width 1280 --height 800 --crop '#summary' --mark '#export' --out "$out/after.png"
if node "$shot" shot --url "$url" --width 1280 --height 800 --crop '#summary' --mark '#does-not-exist' --timeout 1000 --out "$out/missing.png" 2> >(tee "$out/missing-error.txt" >&2); then
  echo 'ERROR: missing selector unexpectedly succeeded' >&2
  exit 1
fi
if [[ -e "$out/missing.png" ]]; then
  echo 'ERROR: missing.png exists' >&2
  exit 1
fi
echo 'Expected missing-selector failure occurred; missing.png was not created.'
