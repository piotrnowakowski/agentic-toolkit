#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
shot=<WORK>/batched/scripts/before_after.cjs
out=<WORK>/runs/04-bundle-batched
fixture=<REPO>/benchmarks/screenshot-pilot/fixture
node "$shot" shot --url "file://$fixture/before.html" --crop '#summary' --width 1280 --height 800 --out "$out/before.png"
node "$shot" shot --url "file://$fixture/after.html" --crop '#summary' --mark '#export' --width 1280 --height 800 --out "$out/after.png"
node "$shot" pair --before "$out/before.png" --after "$out/after.png" --out "$out/pair.png"
node "$shot" text --file "$fixture/test-output.txt" --out "$out/terminal.png"
if node "$shot" shot --url "file://$fixture/after.html" --crop '#missing-selector' --timeout 1000 --out "$out/missing.png" 2> >(tee "$out/missing-selector-error.txt" >&2); then
  echo 'Expected missing-selector capture to fail' >&2
  exit 1
fi
