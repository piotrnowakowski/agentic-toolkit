#!/usr/bin/env bash
set -euo pipefail
cd <WORK>/runs/05-bundle-original
export PLAYWRIGHT_MODULE=<PLAYWRIGHT_MODULE>
shot=<WORK>/original/scripts/before_after.cjs
fixture=file://<REPO>/benchmarks/screenshot-pilot/fixture
if node "$shot" shot --url "$fixture/before.html" --crop '#definitely-missing-selector' --timeout 1000 --out missing.png > missing-selector.log 2>&1; then
  echo 'Expected missing-selector command to fail' >&2
  exit 1
fi
node "$shot" shot --url "$fixture/before.html" --crop '#summary' --width 1280 --height 800 --out before.png
node "$shot" shot --url "$fixture/after.html" --crop '#summary' --mark '#export' --width 1280 --height 800 --out after.png
node "$shot" pair --before before.png --after after.png --out pair.png
node "$shot" text --file <REPO>/benchmarks/screenshot-pilot/fixture/test-output.txt --out terminal.png
