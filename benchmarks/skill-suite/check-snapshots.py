"""Verify retry edits cannot change the prior take's scenario entrypoint."""
import argparse,json,os,subprocess
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('kind',choices=['recorder','walkthrough']);p.add_argument('helper');p.add_argument('out');args=p.parse_args()
out=Path(args.out).resolve();out.mkdir(parents=True,exist_ok=False)
# This name must not collide with a generic recorder's archival naming scheme.
scenario=out/'take-scenario.cjs'
source="module.exports = async ({page}) => { await page.goto('http://127.0.0.1:4179/'); throw new Error('Deliberate snapshot test stop'); };\n"
scenario.write_text(source)
def run(name):
 cmd=['node',str(Path(args.helper).resolve())]
 if args.kind=='recorder':
  cmd+=['--script',str(scenario),'--output-dir',str(out),'--name',name,'--headless','--no-mp4','--summary'];metadata=out/(name+'.json')
 else:cmd += [str(scenario),str(out/name)];metadata=out/name/'events.json'
 r=subprocess.run(cmd,capture_output=True,text=True);m=json.loads(metadata.read_text());return r.returncode,m
first_code,first=run('take');snapshot=Path(first['scenarioSnapshot']);before=snapshot.read_text()
scenario.write_text(source+'// Edited only for the next take.\n');second_code,second=run('next-take')
result={'kind':args.kind,'first_partial_exit_2':first_code==2,'second_partial_exit_2':second_code==2,'entrypoint_snapshot_exact':before==source,'first_snapshot_unchanged_after_edit_and_retry':snapshot.read_text()==source,'second_snapshot_matches_edited_source':Path(second['scenarioSnapshot']).read_text()==scenario.read_text(),'both_videos_preserved':Path(first.get('video','')).is_file() and Path(second.get('video','')).is_file()}
(out/'checks.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
