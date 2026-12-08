#!/usr/bin/env python3
"""Generate the README figure from results.json (requires matplotlib)."""
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

bench = Path(__file__).resolve().parent
runs = json.loads((bench / 'results.json').read_text())['runs']
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 11, 'svg.fonttype': 'none'})
fig, axs = plt.subplots(2, 2, figsize=(10, 5.3))
fig.patch.set_facecolor('#f6f8fa')
metrics = [
    ('Full session · seconds', [r['session_elapsed_seconds'] for r in runs], lambda x: f'{x:.1f} s'),
    ('Generated output · tokens', [r['tokens']['output_tokens'] for r in runs], lambda x: f'{x:,}'),
    ('Total input + output · tokens¹', [r['tokens']['total_tokens'] for r in runs], lambda x: f'{x:,}'),
    ('Execution / inspection · tool calls²', [r['execution_and_inspection_call_count'] for r in runs], lambda x: str(x)),
]
colors = ['#64748b', '#167052']
for ax, (title, values, fmt) in zip(axs.flat, metrics):
    ax.set_facecolor('#f6f8fa')
    ax.barh([1, 0], values, height=.42, color=colors)
    ax.set_yticks([1, 0], ['Custom', 'Helper'])
    ax.set_xlim(0, max(values)*1.4)
    ax.set_ylim(-.5, 1.65)
    ax.set_title(title, loc='left', fontsize=12, fontweight='bold', color='#17233b')
    for y, value in zip([1, 0], values):
        ax.text(value+max(values)*.025, y, fmt(value), va='center', color='#17233b', fontsize=11)
    ax.tick_params(left=False, bottom=False, labelbottom=False)
    for spine in ax.spines.values(): spine.set_visible(False)
fig.suptitle('Screenshot pilot · one fresh Terra run per approach', x=.04, ha='left', y=.98, fontsize=16, fontweight='bold', color='#17233b')
fig.text(.04,.04,'Both passed the four output checks. Synthetic fixture; warm dependencies. No general speedup claim.\n¹ Includes cached input counted repeatedly across turns. Not a cost estimate.  ² Excludes wrappers and coordination.',fontsize=9,color='#475569',linespacing=1.6)
fig.subplots_adjust(left=.12,right=.98,top=.83,bottom=.19,hspace=.6,wspace=.32)
fig.savefig(bench.parents[1]/'docs/assets/pilot.svg',metadata={'Date':None,'Description':'Measured single-pair screenshot pilot. Total tokens and tool calls increased for the helper.'})
plt.close(fig)

# Keep generated SVG diffs whitespace-clean.
svg = bench.parents[1] / 'docs/assets/pilot.svg'
svg.write_text('\n'.join(line.rstrip() for line in svg.read_text().splitlines()) + '\n')
