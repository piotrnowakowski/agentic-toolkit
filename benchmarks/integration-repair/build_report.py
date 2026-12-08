"""Render the recorded counters and parent quality review, including failures."""
import json
from pathlib import Path

b = Path(__file__).resolve().parent
runs = json.loads((b / 'results.json').read_text())['runs']
quality = {r['run']: r for r in json.loads((b / 'quality.json').read_text())['runs']}
rows = []
data = []
for r in runs:
    q = quality[r['run']]
    t = r['tokens']
    status = 'Accepted' if q['accepted'] else 'Needs follow-up'
    rows.append(f"| [{r['run']}](evidence/{r['run']}/prompt.txt) | {status} | {r['seconds']:.1f} | {r['model_turns']} | {r['tool_call_count']} | {t['total_tokens']:,} | {t['uncached_input_tokens']:,} | {t['output_tokens']:,} |")
    data.append({'name':r['run'], 'accepted':q['accepted'], 'note':q['note'], 'seconds':r['seconds'], 'turns':r['model_turns'], 'tools':r['tool_call_count'], 'total':t['total_tokens'], 'uncached':t['uncached_input_tokens'], 'output':t['output_tokens']})
text = '# All repair sessions\n\nEvery completed session is included, including retries, rejected outputs and prompt ambiguity. Total tokens include cached input; they are not billed cost. Sessions overlapped and outputs differ. This is not a controlled efficiency comparison. [Method and decisions](README.md).\n\n| Session | Quality | Seconds | Turns | Tools | Total tokens | Uncached input | Output |\n| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |\n'+'\n'.join(rows)+'\n\n## Parent quality review\n\n'
text += '\n\n'.join(f"**{r['run']}:** {r['note']}" for r in quality.values())+'\n'
(b / 'RESULTS.md').write_text(text)
template = '''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Evidence repair decisions</title>
<style>
body{margin:0;color:var(--foreground,#192d41);font:14px var(--font-sans,system-ui)}*{box-sizing:border-box}h2{font-size:20px;margin:0 0 12px}p{line-height:1.55}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.card{background:var(--card,#f3f6fa);border:1px solid var(--border,#d6dfe8);border-radius:var(--radius,12px);padding:16px}.stat{font-size:26px;font-weight:700;display:block;margin-bottom:4px}.muted{color:var(--muted-foreground,#586b7c)}.decisions{margin:16px 0}.decision{padding:10px 0;border-bottom:1px solid var(--border,#d6dfe8);line-height:1.5}.decision:last-child{border:0}.decision b{display:block}.controls{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}label{display:flex;flex-direction:column;gap:5px}select{font:inherit;padding:8px;background:var(--card,#f3f6fa);color:inherit;border:1px solid var(--border,#d6dfe8);border-radius:6px}.row{display:grid;grid-template-columns:minmax(140px,1fr) 2fr 72px;gap:10px;align-items:center;margin:12px 0}.name{font-size:12px;overflow-wrap:anywhere}.track{height:13px;border-radius:4px;background:var(--secondary,#e7edf4)}.bar{height:13px;background:var(--chart-1,#3771ba);border-radius:4px}.failed{background:var(--warning,#b58121)}.number{text-align:right;font:12px var(--font-mono,monospace)}details{margin-top:16px}summary{cursor:pointer;font-weight:650}li{margin:10px 0;line-height:1.5}.key{font-size:12px}.chart{min-height:180px}.footer{font-size:12px;margin-bottom:0}@media(max-width:450px){.stats{grid-template-columns:1fr}.stat{font-size:22px}.row{grid-template-columns:120px 1fr 65px;gap:6px}.card{padding:12px}}
</style>
<main><div class="stats"><div class="card"><span class="stat" id="accepted"></span>workflow/model checks accepted</div><div class="card"><span class="stat" id="attempts"></span>fresh sessions retained</div><div class="card"><span class="stat">Windows</span>runtime verification blocked</div></div>
<div class="card decisions"><h2>Decisions and observed impact</h2>
<div class="decision"><b>Keep evidence readable</b>Inset crop outlines; hide recorder overlays only during still captures. Nine Chromium check groups passed.</div>
<div class="decision"><b>Verify real results</b>Parse quoted CSV fields; assert exact input and reload; recheck restored connections. Preserve navigation aids and verify the delivered take.</div>
<div class="decision"><b>Keep failures and respect limits</b>Reject overwritten takes, archive executed scenarios, syntax-check repairs, and count writes across all retries.</div>
<div class="decision"><b>Keep generic skills portable</b>Move four project-specific workflows into the optional CityCatalyst plugin. Isolated installation checks passed.</div>
<div class="decision"><b>Retain the baseline honestly</b>Historical from-scratch measurements are unchanged. This repair round does not establish token savings. Windows CI needs workflow permission.</div></div>
<section class="card"><h2>Measured agent work</h2><div class="controls"><label>Metric<select id="metric"><option value="uncached">Uncached input tokens</option><option value="output">Generated output tokens</option><option value="total">Total tokens, including cached</option><option value="turns">Model turns</option><option value="tools">Tool calls</option><option value="seconds">Elapsed seconds</option></select></label><label>Sessions<select id="scope"><option value="all">All attempts</option><option value="final">Accepted workflows</option></select></label></div><p class="key muted">Blue: accepted · Amber: follow-up needed. Each bar starts at zero.</p><div class="chart" id="chart" role="img" aria-label="Recorded work by session"></div><details><summary>Read the failures and qualifications</summary><ul id="notes"></ul></details><p class="footer muted">Synthetic Linux fixture, warm dependencies, overlapping sessions and uncontrolled cache state. Includes authoring, waits, inspection and repairs. No baseline arm in this repair round. One accepted result per workflow/model does not guarantee future agent behavior.</p></section></main>
<script>const rows=DATA;
document.getElementById('accepted').textContent=rows.filter(r=>r.accepted).length+' / 6';document.getElementById('attempts').textContent=rows.length;
const metric=document.getElementById('metric'),scope=document.getElementById('scope'),chart=document.getElementById('chart');
function render(){const shown=rows.filter(r=>scope.value==='all'||r.accepted),max=Math.max(...shown.map(r=>r[metric.value]));chart.replaceChildren();for(const r of shown){const row=document.createElement('div');row.className='row';row.title=r.note;const name=document.createElement('span');name.className='name';name.textContent=r.name;const track=document.createElement('div');track.className='track';const bar=document.createElement('div');bar.className='bar'+(r.accepted?'':' failed');bar.style.width=(100*r[metric.value]/max)+'%';track.append(bar);const value=document.createElement('span');value.className='number';value.textContent=r[metric.value].toLocaleString(undefined,{maximumFractionDigits:1});row.append(name,track,value);chart.append(row)}}
metric.addEventListener('change',render);scope.addEventListener('change',render);for(const r of rows){const li=document.createElement('li');li.textContent=r.name+': '+r.note;document.getElementById('notes').append(li)}render();</script></html>'''
(b / 'decisions.html').write_text(template.replace('DATA', json.dumps(data).replace('</', '<\\/')))
print(f'Wrote report and widget for {len(runs)} sessions')
