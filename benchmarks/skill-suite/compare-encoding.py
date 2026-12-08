"""Encode identical footage with auto/limited threads, alternating order.
Uses local ffmpeg/ffprobe on PATH. Output quality/decodability checked separately.
"""
import argparse, json, statistics, subprocess, time
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('out');args=p.parse_args()
out=Path(args.out);out.mkdir(parents=True,exist_ok=False);runs=[]
for i,threads in enumerate([0,2,4,4,2,0]):
 target=out/f'{i}-{threads}.mp4';start=time.perf_counter()
 r=subprocess.run(['ffmpeg','-v','error','-n','-i',args.source,'-c:v','libx264','-preset','veryfast','-crf','20','-threads',str(threads),'-pix_fmt','yuv420p','-movflags','+faststart',str(target)],capture_output=True,text=True)
 elapsed=time.perf_counter()-start
 decode=subprocess.run(['ffmpeg','-v','error','-i',str(target),'-f','null','-'],capture_output=True,text=True)
 probe=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size:stream=width,height','-of','json',str(target)],capture_output=True,text=True)
 runs.append({'threads':threads,'seconds':round(elapsed,4),'encode_exit':r.returncode,'decode_exit':decode.returncode,'probe':json.loads(probe.stdout) if probe.returncode==0 else None,'error':r.stderr+decode.stderr})
result={'source':args.source,'order':[0,2,4,4,2,0],'runs':runs,'median_seconds':{str(t):statistics.median(r['seconds'] for r in runs if r['threads']==t) for t in [0,2,4]}}
(out/'results.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result['median_seconds']))
