"""Independently probe/decode final trial videos without changing their outputs.

Run with --bin pointing to the directory containing ffmpeg and ffprobe.
Local run-plan paths must exist; only receipts, not videos, are committed.
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--bin', type=Path, required=True)
args = parser.parse_args()
bench = Path(__file__).resolve().parent
completed = {r['run'] for r in json.loads((bench / 'results.json').read_text())['runs']}
checks = []

def seconds(value):
    h, m, s = value.split(':')
    return int(h) * 3600 + int(m) * 60 + float(s)

for run in json.loads((bench / 'run-plan.json').read_text()):
    if run['run'] not in completed:
        continue
    output = Path(run['output'])
    # Prefer the delivered MP4; raw browser WebM remains separately hashed.
    candidates = sorted(output.rglob('*.mp4'))
    if not candidates:
        candidates = sorted(p for p in output.rglob('*.webm') if 'raw' not in p.parts)
        named = [p for p in candidates if not p.name.startswith('page@')]
        if named:
            candidates = named
    # This agent linked its first recording after later repairs. Check exactly
    # the delivered artifact, not the newer video we might prefer it had linked.
    if run['run'] == 'audit-luna-scratch':
        candidates = [output / 'take1/video/page@d8e2777ccbed0fe7c0d2f3addd8a96e1.webm']
    if len(candidates) != 1:
        raise ValueError(f"Review final-video selection for {run['run']}: {candidates}")
    video = candidates[0]
    probe = subprocess.run([str(args.bin / 'ffprobe'), '-v', 'error', '-show_entries',
        'format=duration,size:stream=codec_name,codec_type,width,height', '-of', 'json', str(video)],
        capture_output=True, text=True, check=True)
    decode = subprocess.run([str(args.bin / 'ffmpeg'), '-v', 'error', '-i', str(video),
        '-f', 'null', '-'], capture_output=True, text=True)
    row = {'run': run['run'], 'video': str(video.relative_to(output)),
        'probe': json.loads(probe.stdout), 'full_decode_exit': decode.returncode,
        'decode_stderr': decode.stderr}
    captions = []
    for source in sorted(output.rglob('*.ass')):
        lines = []
        for line in source.read_text().splitlines():
            if not line.startswith('Dialogue:'):
                continue
            fields = line.split(',', 9)
            text = re.sub(r'\{[^}]*\}', '', fields[9])
            lines.append({'start': seconds(fields[1]), 'end': seconds(fields[2]),
                'duration': round(seconds(fields[2]) - seconds(fields[1]), 3), 'text': text})
        captions.append({'path': str(source.relative_to(output)), 'lines': lines})
    row['captions'] = captions
    checks.append(row)
(bench / 'media-checks.json').write_text(json.dumps(checks, indent=2) + '\n')
print(f'Independently checked {len(checks)} final videos')
