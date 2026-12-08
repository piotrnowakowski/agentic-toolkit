#!/usr/bin/env python3
"""Plot every exploratory run; requires matplotlib."""
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

bench = Path(__file__).resolve().parent
runs = json.loads((bench / 'results.json').read_text())['runs']
variants = ['original', 'concise', 'batched', 'contract']
labels = ['Original', 'Concise', '+ Batching', '+ API contract']
colors = ['#64748b', '#5383b7', '#b57b36', '#167052']
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 11, 'svg.fonttype': 'none', 'svg.hashsalt': 'instruction-ablation'})
fig, axs = plt.subplots(3, 1, figsize=(10, 8.5))
fig.patch.set_facecolor('#f6f8fa')
for ax, scenario, title in zip(axs, ['single', 'bundle', 'interactive'], ['Single capture · visual checks passed', 'Evidence bundle · visual checks passed', 'Interactive capture · clipped outline in all four variants']):
    ax.set_facecolor('#f6f8fa')
    group = [next(r for r in runs if r['scenario'] == scenario and r['variant'] == v) for v in variants]
    values = [r['tokens']['total_tokens'] for r in group]
    ax.barh([3,2,1,0], values, height=.5, color=colors)
    ax.set_yticks([3,2,1,0], labels)
    ax.set_xlim(0, 270000)
    ax.set_title(title, loc='left', fontweight='bold', fontsize=12, color='#17233b')
    ax.tick_params(left=False, bottom=False, labelbottom=False)
    for spine in ax.spines.values(): spine.set_visible(False)
    for y, r in zip([3,2,1,0], group):
        value = r['tokens']['total_tokens']
        ax.text(value+2500, y, f"{value:,}  /  {r['model_turns']} turns", va='center', color='#17233b', fontsize=10)
fig.suptitle('Total tokens depend on the workflow, not just skill length', x=.035, y=.98, ha='left', fontsize=15, fontweight='bold', color='#17233b')
fig.text(.035,.025,'12 fresh Terra sessions; one per task/variant. Total includes repeated cached input, not dollar cost.\nAPI-contract variant was a later follow-up. Original bundle needed a test-authoring repair. No general savings guarantee.',fontsize=9,color='#475569',linespacing=1.6)
fig.subplots_adjust(left=.18,right=.98,top=.9,bottom=.11,hspace=.55)
out = bench.parents[1] / 'docs/assets/instruction-ablation.svg'
fig.savefig(out, metadata={'Date':None,'Description':'All twelve exploratory runs, including interactive captures with a clipped outline.'})
plt.close(fig)
out.write_text('\n'.join(line.rstrip() for line in out.read_text().splitlines())+'\n')
