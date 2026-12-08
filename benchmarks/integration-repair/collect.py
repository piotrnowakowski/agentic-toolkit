"""Collect only this experiment's completed native subagent sessions.
Excludes account/rate-limit fields and raw session logs. Run after final replies.
"""
import argparse,ast,hashlib,json,re,shutil
from datetime import datetime
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--work',type=Path,required=True);p.add_argument('--sessions',type=Path,required=True);a=p.parse_args()
repo=Path(__file__).resolve().parents[2];bench=Path(__file__).resolve().parent;work=a.work
locations={r['run']:r for r in json.loads((work/'plan.json').read_text())}
active_root=None
def norm(s):
 if active_root:s=s.replace(active_root,'<ISOLATED_RUN>')
 return s.replace('/home/t3/projects/CityCatalyst/app/node_modules/playwright','<PLAYWRIGHT_MODULE>').replace(str(repo),'<REPO>').replace(str(work),'<WORK>').replace('/home/t3/projects/CityCatalyst','<INITIAL_CWD>')
def invocation_names(code):
 names=re.findall(r'\btools\.(\w+)\s*\(',code)
 # Expand the literal arrays used by agents for batched image inspection.
 arrays={}
 for name,literal in re.findall(r'\b(?:const|let)\s+(\w+)\s*=\s*(\[[^\[\]]*\])',code):
  try: arrays[name]=len(ast.literal_eval(literal))
  except (ValueError,SyntaxError): pass
 for source,tool in re.findall(r'(\[[^\[\]]*\]|\b\w+)\.map\(\s*\w+\s*=>\s*tools\.(\w+)\s*\(',code):
  try: n=len(ast.literal_eval(source)) if source.startswith('[') else arrays.get(source,1)
  except (ValueError,SyntaxError): n=1
  names += [tool]*max(0,n-1)
 return names
results=[]
for file in a.sessions.glob('*.jsonl'):
 with file.open() as stream:
  first=json.loads(next(stream));source=first.get('payload',{}).get('source',{})
  if not isinstance(source,dict):continue
  agent=source.get('subagent',{}).get('thread_spawn',{}).get('agent_path','')
  match=re.fullmatch(r'/root/repair_(recorder|walkthrough|audit)_(terra|luna)(?:_(r[0-9]+))?',agent)
  if not match:continue
  rows=[first]+[json.loads(line) for line in stream]
 finals=[r for r in rows if r['type']=='response_item' and r.get('payload',{}).get('phase')=='final_answer']
 if not finals:continue
 skill,model,round_id=match.groups();condition=round_id or 'r1';run='-'.join([skill,model]+([round_id] if round_id else []));final=finals[-1]
 active_root=locations.get(run,{}).get('root')
 # Agent names can recur in other threads; require this trial's unique task path.
 if not active_root or not any(active_root+'/task.txt' in r.get('payload',{}).get('input','') for r in rows if r['type']=='response_item' and r.get('payload',{}).get('type')=='custom_tool_call'):continue
 context=next(r['payload'] for r in rows if r['type']=='turn_context')
 usage=next(r for r in reversed(rows) if r['type']=='event_msg' and r['payload'].get('type')=='token_count' and r['payload'].get('info'))
 tokens=usage['payload']['info']['total_token_usage'].copy();tokens['uncached_input_tokens']=tokens['input_tokens']-tokens['cached_input_tokens']
 calls={};trace=[];turns=0;turn_usage=[];image_ids=set()
 for r in rows:
  v=r.get('payload',{})
  if r['type']=='event_msg' and v.get('type')=='item_completed' and v.get('item',{}).get('type')=='ImageView':
   image_ids.add(v['item']['id'])
  if r['type']=='event_msg' and v.get('type')=='token_count' and v.get('info'):
   turns+=1;turn_usage.append({'at':r['timestamp'],**v['info'].get('last_token_usage',{})})
  if r['type']=='response_item' and v.get('type') in ['custom_tool_call','function_call']:
   code=v.get('input',v.get('arguments',''));name=v.get('name')
   trace.append({'at':r['timestamp'],'tool':name,'input':norm(code)})
   names=invocation_names(code) if name=='exec' else [name]
   for n in names:calls[n]=calls.get(n,0)+1
 if image_ids:calls['view_image']=len(image_ids)
 elapsed=(datetime.fromisoformat(final['timestamp'].replace('Z','+00:00'))-datetime.fromisoformat(first['timestamp'].replace('Z','+00:00'))).total_seconds()
 dest=bench/'evidence'/run;dest.mkdir(parents=True,exist_ok=True);output=Path(locations[run]['output']) if run in locations else work/'runs'/run
 artifacts=[]
 for f in sorted(output.rglob('*')):
  if not f.is_file():continue
  data=f.read_bytes();artifacts.append({'path':str(f.relative_to(output)),'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
  target=dest/f.relative_to(output)
  if f.suffix.lower() in ['.md','.json','.txt','.cjs','.js','.csv','.log','.ass','.srt','.vtt']:
   target.parent.mkdir(parents=True,exist_ok=True);target.write_text(norm(data.decode('utf-8')).rstrip('\n')+'\n' if f.suffix.lower()=='.md' else norm(data.decode('utf-8')))
  elif f.suffix.lower() in ['.png','.jpg','.jpeg']:
   target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,target)
 (dest/'tool-calls.json').write_text(json.dumps(trace,indent=2)+'\n')
 (dest/'usage.json').write_text(json.dumps({'source':'final cumulative Codex token_count','at':usage['timestamp'],'model':context['model'],'effort':context['effort'],'usage':tokens,'turn_usage':turn_usage},indent=2)+'\n')
 (dest/'prompt.txt').write_text(norm(locations[run]['prompt']))
 (dest/'inputs.json').write_text(json.dumps({k:locations[run][k] for k in ['input','skill_hashes'] if k in locations[run]},indent=2)+'\n')
 (dest/'final.json').write_text(norm(json.dumps(final['payload'],indent=2))+'\n')
 results.append({'run':run,'skill':skill,'model':context['model'],'model_label':model,'condition':condition,'effort':context['effort'],'started_at':first['timestamp'],'finished_at':final['timestamp'],'seconds':round(elapsed,3),'model_turns':turns,'tool_call_count':sum(calls.values()),'tool_calls':calls,'tokens':tokens,'artifacts':artifacts})
results.sort(key=lambda r:r['started_at'])
if not results:raise RuntimeError('No matching completed sessions; leaving saved results unchanged')
if len({r['run'] for r in results})!=len(results):raise RuntimeError('Duplicate trial sessions; review before publishing')
(bench/'results.json').write_text(json.dumps({'kind':'Forward integration repair; fresh Terra/Luna agents; all attempts retained; not a baseline comparison','runs':results},indent=2)+'\n')
print(json.dumps([{k:r[k] for k in ['run','seconds','model_turns','tool_call_count']}|{'tokens':r['tokens']['total_tokens'],'uncached':r['tokens']['uncached_input_tokens'],'output':r['tokens']['output_tokens']} for r in results],indent=2))
