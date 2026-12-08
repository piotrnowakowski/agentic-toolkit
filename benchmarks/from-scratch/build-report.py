"""Generate the comparison report and exportable figures from saved receipts."""
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Patch

bench=Path(__file__).resolve().parent
repo=bench.parents[1]
runs={r['run']:r for r in json.loads((bench/'results.json').read_text())['runs']}
quality=json.loads((bench/'quality.json').read_text())
labels={'recorder':'Browser recorder','walkthrough':'Captioned walkthrough','audit':'Feature audit'}
pairs=[(task,model) for task in labels for model in ['terra','luna']]
def value(r,k): return r['tokens'].get(k,r.get(k))
def pair(task,model): return [runs[f'{task}-{model}-{arm}'] for arm in ['scratch','skill']]
def fmt(v): return f'{v:,.1f}' if isinstance(v,float) else f'{v:,.0f}'

text=['# From scratch versus current skills: results','',
'**These runs do not establish token savings.** The current skill arm used more recorded total tokens in all six pairs. Terra’s recorder generated fewer output tokens (1,765 → 1,485), while its recorded total rose (208,191 → 215,823). All twelve delivered videos decoded, but two baseline runs failed parts of the output/verification contract; other runs have qualifications below. A readable video alone is not a quality pass.','',
'Tested revision: `5734c7f` on the proposed PR branch, Linux, 8 December 2026. Terra = `gpt-6.1-terra` / low; Luna = `gpt-6-luna` / medium. Both approaches use the same model/effort within each pair. One session per cell; no confidence intervals. [Method and limits](README.md) · [Raw receipts](results.json) · [Independent media checks](media-checks.json).','',
'## Direct comparisons','',
'Every cell is **from scratch → current skill**. Totals include cached context and are not cost estimates. Tool counts exclude the orchestration wrapper and count individual image opens. Elapsed time includes model/tool waits and video pacing on a shared host.','',
'| Task / model | Model turns | Tool calls | Recorded total tokens | Uncached input | Output tokens | Seconds |',
'| --- | ---: | ---: | ---: | ---: | ---: | ---: |']
for task,model in pairs:
 a,b=pair(task,model)
 text.append('| '+labels[task]+' / '+model.title()+' | '+' | '.join(fmt(value(a,k))+' → '+fmt(value(b,k)) for k in ['model_turns','tool_call_count','total_tokens','uncached_input_tokens','output_tokens','seconds'])+' |')
text += ['', '## Quality and interpretation','',
'`pass` means the sampled evidence met the task rubric. `qualified` means usable core evidence with the listed coverage, presentation or process caveats. `fail` means a required artifact/verification behavior was absent or the delivered evidence did not match the final work. These are manual reviews of saved traces, source, reports and frames, supported by independent probing/decoding; not blind ratings or full video playback.','',
'- All four recorder runs preserved the expense and accurately recorded the unavailable connection. Baselines delivered WebM; skills delivered MP4 plus raw WebM. Both formats were allowed, so conversion work differs.',
'- All four walkthroughs showed the real CSV discrepancy. Both skill videos were longer. Luna’s baseline lost pointer/highlight behavior after reload; both skill walkthroughs retained it.',
'- All four audits identified both seeded product defects. Luna’s baseline repaired its script but linked its first recording, overwrote other take artifacts, and never opened the extracted video frame. Its lower token count is not a successful equivalent result.',
'- Both Luna non-audit skill runs loaded unrelated audit guidance. The shared skill-arm paragraph unnecessarily advertised the audit dependency even for other tasks. This is a prompt-design confound as well as a routing failure; these rows describe the observed combined workflow, not an isolated causal cost of the skill. No runs were silently removed or rerun.',
'- Both skill audit runs have recorder overlays obscuring part of mobile evidence. The toolkit does not guarantee clean screenshots merely by reusing its recorder.','',
'## Per-run review','']
for task,model in pairs:
 for arm in ['scratch','skill']:
  name=f'{task}-{model}-{arm}';q=quality[name]
  text += [f'### {name}: {q["status"]}', '', f'[Prompt, code, traces and artifacts](evidence/{name}/) · {q["takes"]} capture take(s).','']
  text += ['- '+x for x in q['checks']]
  text += ['- **Caveat:** '+x for x in q['issues']]
  text += ['']
text += ['## What changes in the public README','',
'Lead with this direct baseline comparison; keep original-versus-revised skill studies under an explicitly separate heading. Do not market a general token or time reduction from these data. Describe reusable evidence contracts and show actual artifacts. State Linux execution coverage and Windows execution absence separately from source guidance.','',
'## Next controlled tests','',
'Use several unseen apps and repetitions; randomize arm order and avoid concurrent timing trials. Supply only the dependency path relevant to each skill, while retaining this experiment unchanged. Compare equal video formats/durations when studying pipeline cost. Check pointer survival across navigation, screenshots without recorder overlays, CSV parsing with quoted names, final-take linkage, and pre-submit validity observations. Run the same task matrix on a real Windows host before claiming Windows runtime support.','']
(bench/'RESULTS.md').write_text('\n'.join(text))

plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'axes.spines.top':False,'axes.spines.right':False,'axes.spines.left':False,'axes.edgecolor':'#cbd5e1','axes.labelcolor':'#34465b','xtick.color':'#526174','ytick.color':'#172b42','text.color':'#172b42','svg.fonttype':'none'})
colors=['#546f86','#bc671c']
metrics=[('total_tokens','Recorded total tokens','k tokens',1000),('output_tokens','Generated output','tokens',1),('model_turns','Model turns','turns',1)]
def draw(axes,chosen,metric):
 key,title,unit,scale=metric
 ax=axes;maxv=max(value(r,key)/scale for t,m in chosen for r in pair(t,m))
 for i,(task,model) in enumerate(chosen):
  for j,r in enumerate(pair(task,model)):
   v=value(r,key)/scale;y=i+(-.17 if j==0 else .17)
   ax.barh(y,v,height=.28,color=colors[j])
   ax.text(v+maxv*.018,y,f'{v:,.1f}' if scale>1 else f'{v:,.0f}',va='center',fontsize=9)
 ax.set_yticks(range(len(chosen)),[labels[t]+' · '+m.title() for t,m in chosen])
 ax.invert_yaxis();ax.set_xlim(0,maxv*1.22);ax.set_xlabel(unit);ax.set_title(title,loc='left',pad=18,fontsize=12,weight='normal')
 ax.tick_params(axis='y',length=0,pad=10);ax.grid(axis='x',alpha=.15);ax.set_axisbelow(True)

fig,axes=plt.subplots(1,3,figsize=(14,7),gridspec_kw={'width_ratios':[1.15,1,1]})
for ax,metric in zip(axes,metrics):draw(ax,pairs,metric)
for ax in axes[1:]:ax.set_yticklabels([])
fig.subplots_adjust(left=.18,right=.97,top=.76,bottom=.24,wspace=.3)
fig.suptitle('Current skills vs. agents writing from scratch',x=.025,y=.975,ha='left',fontsize=21,weight='normal')
fig.text(.025,.91,'12 fresh Terra/Luna sessions · same task requirements · Linux · one run per task/model/approach',fontsize=11)
fig.legend(handles=[Patch(color=c,label=l) for c,l in zip(colors,['From scratch: no loaded skill or helper','Current skill and helper'])],loc='upper left',bbox_to_anchor=(.018,.88),ncol=2,frameon=False)
fig.text(.025,.13,'Quality: Luna’s baseline walkthrough loses cursor/highlights after reload; its baseline audit delivers a stale take.',fontsize=10)
fig.text(.025,.095,'Both skill audits have obscured screenshot areas. Luna’s non-audit skill runs load unnecessary audit guidance.',fontsize=10)
fig.text(.025,.06,'Recorded totals include cached input, not billed cost. Prompt/dependency routing and video pacing differ; no savings claim.',fontsize=10)
assets=repo/'docs/assets'
fig.savefig(assets/'from-scratch.svg',facecolor='white');fig.savefig(assets/'from-scratch.png',dpi=150,facecolor='white');plt.close(fig)
p=assets/'from-scratch.svg';p.write_text('\n'.join(x.rstrip() for x in p.read_text().splitlines())+'\n')
# Single-panel images stay readable in the inline comparison at phone widths.
for model in ['terra','luna']:
 fig,ax=plt.subplots(figsize=(5.6,3.8));draw(ax,[(t,model) for t in labels],metrics[0])
 ax.set_yticklabels(['Recorder','Walkthrough','Audit']);ax.tick_params(labelsize=13)
 ax.xaxis.label.set_fontsize(13);ax.title.set_fontsize(15)
 for label in ax.texts:label.set_fontsize(13)
 fig.subplots_adjust(left=.29,right=.96,top=.82,bottom=.29)
 fig.legend(handles=[Patch(color=c,label=l) for c,l in zip(colors,['From scratch','Current skill'])],loc='lower center',ncol=2,frameon=False,fontsize=13)
 fig.savefig(bench/f'{model}-total.png',dpi=150,facecolor='white');plt.close(fig)
print('Built RESULTS.md, README figure (SVG/PNG), and comparison panels')
