#!/usr/bin/env python3
"""Prepare fresh task files for repeating the agent experiment, not replaying its timings."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--workspace', type=Path, required=True, help='New directory for task files and outputs')
parser.add_argument('--playwright-module', type=Path, required=True)
args = parser.parse_args()
bench = Path(__file__).resolve().parent
repo = bench.parents[1]
module = args.playwright_module.resolve()
if not module.is_dir():
    parser.error('Playwright module directory does not exist')
helper = repo / 'plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/scripts/before_after.cjs'
manifest = json.loads((bench / 'environment.json').read_text())
if hashlib.sha256(helper.read_bytes()).hexdigest() != manifest['helper_sha256']:
    parser.error('Helper differs from the measured revision; use the documented commit before repeating')
work = args.workspace.resolve()
work.mkdir(parents=True, exist_ok=False)
for variant in manifest['variants']:
    shutil.copytree(bench / 'variants' / variant, work / variant)
    (work / variant / 'scripts').mkdir()
    shutil.copyfile(helper, work / variant / 'scripts/before_after.cjs')
for item in json.loads((bench / 'run-order.json').read_text()):
    run = item['run']
    (work / 'runs' / run).mkdir(parents=True)
    prompt = (bench / 'prompts' / f'{run}.txt').read_text()
    for key, value in {'<REPO>': str(repo), '<WORK>': str(work), '<PLAYWRIGHT_MODULE>': str(module)}.items():
        prompt = prompt.replace(key, value)
    task = work / f'{run}-prompt.txt'
    task.write_text(prompt)
    print(f'Read {task} and carry out that task exactly. Do the work yourself; no subagents. Do not send coordination messages. The task file contains the full environment, allowed output directory, skill path, acceptance checks and final-answer requirements.')
