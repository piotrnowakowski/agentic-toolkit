"""Independently verify selected agent outputs against their saved receipts.

Run with the local plan.json from prepare.py (or the retained experiment plan).
Videos stay outside Git; their sizes/hashes are in results.json and this receipt.
"""
import argparse
import csv
import hashlib
import io
import json
import subprocess
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument('--plan', type=Path, required=True)
p.add_argument('--ffmpeg-dir', type=Path, required=True)
a = p.parse_args()
bench = Path(__file__).resolve().parent
plan = {r['run']: r for r in json.loads(a.plan.read_text())}
selection = json.loads((bench / 'selected.json').read_text())
results = {r['run']: r for r in json.loads((bench / 'results.json').read_text())['runs']}
checks = []

for selected in selection:
    run = selected['run']
    root = Path(plan[run]['output'])
    recorded = {r['path']: r for r in results[run]['artifacts']}
    for relative in selected['videos']:
        video = root / relative
        data = video.read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        assert sha == recorded[relative]['sha256'], (run, relative, 'hash changed')
        result = subprocess.run([str(a.ffmpeg_dir / 'ffprobe'), '-v', 'error', '-show_entries',
                                 'format=duration,size:stream=codec_name,width,height', '-of', 'json', str(video)],
                                check=True, capture_output=True, text=True)
        probe = json.loads(result.stdout)
        assert float(probe['format']['duration']) > 0 and int(probe['format']['size']) == len(data)
        subprocess.run([str(a.ffmpeg_dir / 'ffmpeg'), '-v', 'error', '-i', str(video), '-f', 'null', '-'],
                       check=True, capture_output=True)
        extra = {}
        metadata = video.with_suffix('.json')
        if metadata.exists():
            m = json.loads(metadata.read_text())
            assert m['ok'] is True and Path(m['video']) == video
            assert Path(m['scenarioSnapshot']).is_file()
            extra['metadata_video_matches'] = True
        if video.name == 'walkthrough.mp4':
            m = json.loads((video.parent / 'events.json').read_text())
            assert m['ok'] is True and m['barHeight'] == 108
            s = probe['streams'][0]
            assert (s['width'], s['height']) == (1440, 900)
            captions = json.loads((video.parent / 'timeline.json').read_text())
            assert len(captions) == 4
            assert all(12 <= len(c['text'].split()) <= 28 for c in captions)
            def seconds(t):
                h, minute, sec = map(float, t.split(':'))
                return h * 3600 + minute * 60 + sec
            lines = [line.split(',', 3) for line in (video.parent / 'captions.ass').read_text().splitlines() if line.startswith('Dialogue:')]
            assert len(lines) == 4
            durations = [round(seconds(line[2]) - seconds(line[1]), 2) for line in lines]
            assert min(durations) >= 3.8
            extra.update(captions=4, caption_seconds=durations, strip_height=108)
        checks.append({'run': run, 'path': relative, 'sha256': sha, 'probe': probe,
                       'full_decode': 'passed', **extra})
    for exported in selected.get('csv', []):
        content = (root / exported['path']).read_text(encoding='utf-8-sig')
        rows = list(csv.reader(io.StringIO(content), strict=True))
        assert rows[0] == ['Expense', 'Amount']
        matching = [r for r in rows[1:] if r[0] == 'Paper, "A"']
        assert len(matching) == 1 and matching[0][1] == exported['expected_amount'], (run, rows)
        checks.append({'run': run, 'csv': exported['path'], 'exact_name': 'Paper, "A"',
                       'amount': matching[0][1], 'parsed_field_check': 'passed'})

(bench / 'media-checks.json').write_text(json.dumps({'ok': True, 'checks': checks}, indent=2) + '\n')
print(f'Passed {len(checks)} independent media/CSV checks')
