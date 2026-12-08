"""Behavioral checks against a supplied recorder. No production service/data required.
Run with PLAYWRIGHT_MODULE set; target the local fixture server via --url.
"""
import argparse, hashlib, json, os, subprocess
from pathlib import Path

p=argparse.ArgumentParser();p.add_argument('helper');p.add_argument('out');p.add_argument('--url',default='http://127.0.0.1:4179/');p.add_argument('--summary',action='store_true');args=p.parse_args()
out=Path(args.out).resolve();out.mkdir(parents=True,exist_ok=False)
scenario=out/'scenario.cjs'
scenario.write_text("module.exports = async ({page}) => { await page.goto("+json.dumps(args.url)+"); await page.getByRole('button',{name:'Check connection'}).click(); await page.getByText('Connection unavailable; saved expenses remain available',{exact:true}).waitFor(); await page.evaluate(()=>{for(let i=0;i<100;i++) console.warn('Synthetic diagnostic '+i)}); throw new Error('Deliberate scenario stop'); };\n")
base=['node',str(Path(args.helper).resolve()),'--script',str(scenario),'--output-dir',str(out),'--name','take','--headless','--hold-ms','0','--no-mp4']
if args.summary:base+=['--summary']
first=subprocess.run(base,text=True,capture_output=True)
(out/'first.stdout.txt').write_text(first.stdout);(out/'first.stderr.txt').write_text(first.stderr)
metadata=json.loads((out/'take.json').read_text())
def hashes():
 return {str(f.relative_to(out)):hashlib.sha256(f.read_bytes()).hexdigest() for f in out.rglob('*') if f.is_file() and (f.suffix in ['.json','.webm'])}
before=hashes();second=subprocess.run(base,text=True,capture_output=True);after=hashes()
(out/'retry.stdout.txt').write_text(second.stdout);(out/'retry.stderr.txt').write_text(second.stderr)
result={'partial_exit_2':first.returncode==2,'partial_metadata_false':metadata['ok'] is False,'partial_video_nonempty':Path(metadata['video']).stat().st_size>0,'failed_request_captured':any(o['type']=='requestfailed' for o in metadata['observations']),'diagnostics_preserved':sum(o['type']=='console' and 'Synthetic diagnostic' in o.get('message','') for o in metadata['observations'])==100,'retry_refused':second.returncode==1,'prior_evidence_unchanged':before==after,'stdout_bytes':len(first.stdout.encode()),'metadata_bytes':len(json.dumps(metadata).encode()),'first_exit':first.returncode,'retry_exit':second.returncode,'hashes_before':before,'hashes_after':after}
(out/'checks.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
