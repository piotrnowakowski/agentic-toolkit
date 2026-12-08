"""Produce comparison tables and a figure from the actual completed runs."""
import json
from pathlib import Path
b=Path(__file__).resolve().parent
runs=json.loads((b/'results.json').read_text())['runs'];quality=json.loads((b/'quality.json').read_text());pairs=[]
for skill in ['recorder','walkthrough','audit']:
 for model in ['terra','luna']:
  cells=[r for r in runs if r['skill']==skill and r['model_label']==model]
  old=next((r for r in cells if r['condition']=='baseline2'),next(r for r in cells if r['condition']=='original'))
  new=next((r for condition in ['verified','followup','candidate'] for r in cells if r['condition']==condition and not quality.get(r['run'],{}).get('excluded_from_pairs') and quality.get(r['run'],{}).get('accepted')),None)
  if new:pairs.append({'skill':skill,'model':model,'baseline':old,'final':new})
(b/'pairs.json').write_text(json.dumps(pairs,indent=2)+'\n')
def value(r,k):return r['tokens'].get(k,r.get(k))
def delta(a,c,k):return f'{(value(c,k)/value(a,k)-1)*100:+.1f}%'
lines=['# Observed results','', 'One observation per final pair; four contaminated runs excluded. Final Luna recorder/walkthrough cases include improved isolation and supplied paths, so the comparison measures a workflow change, not skill wording alone. Final variants were selected after observing failures.','', '| Skill / model | Model turns | Total-token Δ | Uncached-input Δ | Output-token Δ | Elapsed Δ | Repairs |','| --- | ---: | ---: | ---: | ---: | ---: | ---: |']
for p in pairs:
 a,c=p['baseline'],p['final'];lines.append(f"| {p['skill']} / {p['model']} | {a['model_turns']} → {c['model_turns']} | {delta(a,c,'total_tokens')} | {delta(a,c,'uncached_input_tokens')} | {delta(a,c,'output_tokens')} | {delta(a,c,'seconds')} | {quality[a['run']]['repairs']} → {quality[c['run']]['repairs']} |")
lines+=['','Total tokens include repeated cached context; they are not billed cost. Elapsed times include model reasoning, holds, retries and shared-host load.','', '## Every run, including excluded and intermediate attempts','', '| Run | Status | Turns | Tool calls | Total tokens | Uncached input | Output | Seconds |','| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |']
for r in runs:
 q=quality.get(r['run'],{});status='excluded: contamination' if q.get('excluded_from_pairs') else 'accepted with noted limits' if q.get('accepted') else 'verification/scope issue'
 lines.append(f"| [{r['run']}](evidence/{r['run']}/usage.json) | {status} | {r['model_turns']} | {r['tool_call_count']} | {r['tokens']['total_tokens']:,} | {r['tokens']['uncached_input_tokens']:,} | {r['tokens']['output_tokens']:,} | {r['seconds']:.1f} |")
lines+=['','See [quality observations](quality.json) for repairs, untested coverage, delivery errors and false verification claims. Source variants and prompts are preserved; later fixes do not rewrite earlier results.']
(b/'RESULTS.md').write_text('\n'.join(lines)+'\n')
print('\n'.join(lines[:13]))
try:
 import matplotlib;matplotlib.use('Agg')
 import matplotlib.pyplot as plt
 import numpy as np
except ImportError:raise SystemExit('Tables written; use the chart environment to generate the figure.')
fig,axs=plt.subplots(1,3,figsize=(14,5.7),sharey=True);fig.patch.set_facecolor('#f8fafc')
labels=[f"{p['skill'].title()} · {p['model'].title()}" for p in pairs]
for ax,key,title in zip(axs,['model_turns','total_tokens','uncached_input_tokens'],['Model turns','Recorded total tokens','Uncached input tokens']):
 values=[100*(value(p['final'],key)/value(p['baseline'],key)-1) for p in pairs];y=np.arange(len(pairs));ax.set_facecolor('#f8fafc');ax.barh(y,values,color=['#0f766e' if v<=0 else '#b45309' for v in values],height=.57);ax.axvline(0,color='#64748b',lw=.8);ax.set_title(title,fontsize=12,weight='bold',pad=14);ax.set_yticks(y,labels);ax.tick_params(axis='y',length=0,labelsize=10);ax.set_xlabel('Change from original (%)',fontsize=9);ax.grid(axis='x',alpha=.15);ax.set_axisbelow(True);ax.spines[['top','right','left']].set_visible(False)
 low=min(-8,min(values,default=0)-18);high=max(10,max(values,default=0)+28);ax.set_xlim(low,high)
 for i,v in enumerate(values):ax.text(v+(2 if v>=0 else -2),i,f'{v:+.0f}%',va='center',ha='right' if v<0 else 'left',fontsize=9,color='#0f172a')
axs[0].invert_yaxis();fig.suptitle('Less repeated work does not always mean fewer uncached tokens',fontsize=16,weight='bold',x=.05,ha='left')
fig.text(.05,.035,'Exploratory: n=1 per final pair. Four contaminated runs excluded; all intermediate results retained.\nFinal Luna recorder/walkthrough comparisons also change isolation and supplied paths. Not a billing or speedup estimate.',fontsize=9,color='#475569');fig.subplots_adjust(left=.18,right=.98,top=.81,bottom=.2,wspace=.3)
assets=b.parents[1]/'docs/assets';fig.savefig(assets/'skill-suite.svg',bbox_inches='tight');fig.savefig(assets/'skill-suite.png',dpi=180,bbox_inches='tight')

p=assets/'skill-suite.svg';p.write_text('\n'.join(line.rstrip() for line in p.read_text().splitlines())+'\n')
