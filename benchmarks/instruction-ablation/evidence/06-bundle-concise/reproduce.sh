#!/usr/bin/env bash
set -euo pipefail
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
shot=<WORK>/concise/scripts/before_after.cjs
out=<WORK>/runs/06-bundle-concise
fixture=<REPO>/benchmarks/screenshot-pilot/fixture
node "$shot" shot --url "file://$fixture/before.html" --crop '#summary' --width 1280 --height 800 --out "$out/before.png"
node "$shot" shot --url "file://$fixture/after.html" --crop '#summary' --mark '#export' --width 1280 --height 800 --out "$out/after.png"
node "$shot" pair --before "$out/before.png" --after "$out/after.png" --out "$out/pair.png"
node "$shot" text --file "$fixture/test-output.txt" --out "$out/terminal.png"
if node "$shot" shot --url "file://$fixture/before.html" --crop '#missing-selector' --timeout 1000 --out "$out/missing.png" > "$out/missing-selector.log" 2>&1; then
  echo 'Expected missing-selector capture to fail' >&2
  exit 1
fi
cat "$out/missing-selector.log" >&2
