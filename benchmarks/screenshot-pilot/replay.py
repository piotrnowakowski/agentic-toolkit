#!/usr/bin/env python3
"""Replay saved implementations; this does NOT rerun the agent-authoring benchmark."""
import argparse
import json
import shlex
import os
from pathlib import Path
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, required=True, help='New output directory')
args = parser.parse_args()
bench = Path(__file__).resolve().parent
repo = bench.parents[1]
module = os.environ.get('PLAYWRIGHT_MODULE')
if not module or not Path(module).is_dir():
    parser.error('Set PLAYWRIGHT_MODULE to the installed Playwright module directory')
module = str(Path(module).resolve())
out = args.output.resolve()
out.mkdir(parents=True, exist_ok=False)
for arm, source in [('baseline', 'capture.js'), ('toolkit', 'run.sh')]:
    arm_out = out / arm
    arm_out.mkdir()
    text = (bench / 'evidence' / f'{arm}-{source}').read_text()
    if arm == 'baseline':
        replacements = {
            "'<PLAYWRIGHT_MODULE>'": json.dumps(module),
            "'<OUTPUT>/baseline'": json.dumps(str(arm_out)),
            "'<REPO>/benchmarks/screenshot-pilot/fixture'": json.dumps(str(bench / 'fixture')),
        }
    else:
        replacements = {
            '<PLAYWRIGHT_MODULE>': shlex.quote(module),
            '<REPO>/plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/scripts/before_after.cjs': shlex.quote(str(repo / 'plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/scripts/before_after.cjs')),
            '<REPO>/benchmarks/screenshot-pilot/fixture': shlex.quote(str(bench / 'fixture')),
            '<OUTPUT>/toolkit': shlex.quote(str(arm_out)),
        }
    for key, value in replacements.items():
        assert key in text, f'Missing replay placeholder: {key}'
        text = text.replace(key, value)
    script = arm_out / source
    script.write_text(text)
    subprocess.run(['node' if arm == 'baseline' else 'bash', str(script)], check=True)
    if arm == 'baseline':
        # The baseline writes after.png on success; preserve its hash across the negative case.
        original = (arm_out / 'after.png').read_bytes()
        failed = subprocess.run(['node', str(script), '--missing'], capture_output=True, text=True)
        assert failed.returncode != 0 and '#does-not-exist' in failed.stderr, failed.stderr
        assert (arm_out / 'after.png').read_bytes() == original
    for name in ['before.png', 'after.png', 'pair.png', 'terminal.png']:
        data = (arm_out / name).read_bytes()
        assert data[:8] == b'\x89PNG\r\n\x1a\n' and len(data) > 200, name
print(f'Replay passed: {out}. Inspect pair.png and terminal.png in each arm.')
