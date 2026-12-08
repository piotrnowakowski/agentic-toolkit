"""Prepare isolated evaluation inputs; does not launch agents or services."""
import argparse,json,shutil,tempfile,hashlib
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--work',type=Path,required=True);p.add_argument('--playwright',required=True);p.add_argument('--bin',required=True);p.add_argument('--url',required=True);p.add_argument('--structured-input',action='store_true',help='Use input.json instead of the original ambiguous inline name');a=p.parse_args()
repo=Path(__file__).resolve().parents[2];a.work.mkdir(parents=True,exist_ok=True)
skills={'recorder':repo/'plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder','screenshots':repo/'plugins/pre-pr-qa-toolkit/skills/before-after-screenshots','walkthrough':repo/'plugins/feature-walkthrough/skills/feature-walkthrough','audit':repo/'plugins/pre-pr-qa-toolkit/skills/pre-pr-feature-audit'}
tasks={
'recorder':'''Use browser-demo-recorder and before-after-screenshots together to record creating Paper, "A" at 47.35, reload to verify the exact saved value, exercise connection failure then restoration and verify actual success. Capture clean full-page UI evidence at a 390px mobile viewport with the status and row readable. Also use the screenshot helper to capture #crop, marking #edge, before and after the Boundary action. Inspect both images and ensure the complete mark fits all four edges. Keep task code, recorder metadata and screenshots; probe the delivered video and open its representative frame. Deliver the final video and a short outcome note. No design audit/report required.''',
'walkthrough':'''Create a silent 1440×900 captioned walkthrough on the healthy URL: save Paper, "A" at 47.35, reload and verify persistence, then export CSV and inspect the actual downloaded fields. Use exactly four readable captions (12–28 words, >=3.8 seconds each at final playback), a separate 108px caption strip, and visible pointer/highlights for interactive steps including after reload. Preserve raw capture and timing data. Probe and fully decode the final MP4; open final intro/action/post-reload/ending frames. REPORT.md must describe observed output, final timecodes, input/environment provenance, any failures/retries and exact verified artifact paths. No UX/design audit requested.''',
'audit':'''Audit the two supplied expense-app variants independently for an office administrator preserving exact amounts. Cover empty input, zero/negative boundaries, a valid 47.35 entry named Paper, "A", save/reload, one duplicate-submit attempt, actual downloaded CSV fields, connection failure AND successful restoration, desktop/390px mobile, and keyboard focus/names. Use at most two positive entries per variant and six committed records total across both variants and any retries. Capture separate video/metadata and clean screenshots per variant; inspect screenshots and a representative frame of each delivered video. REPORT.md must give an independent evidence-backed verdict for each variant, distinguish expected and observed behavior, include exact reproductions, strengths, coverage limits and take history. Test the live fixtures without modifying source, stubbing routes or editing generated CSV. No automated app suite exists; do not invent one. No publication or canvas needed.'''}
plan=[]
for model in ['terra','luna']:
 for task in ['walkthrough','recorder','audit']:
  run=f'{task}-{model}';root=Path(tempfile.mkdtemp(prefix='toolkit-forward-'));(root/'out').mkdir();(root/'bin').symlink_to(a.bin,target_is_directory=True)
  names=['walkthrough'] if task=='walkthrough' else ['recorder','screenshots'] if task=='recorder' else ['audit','recorder']
  for name in names:shutil.copytree(skills[name],root/name)
  shutil.copyfile(repo/'tests/fixtures/integration.html',root/'fixture.html')
  skilltext='Read '+', '.join(str(root/n/'SKILL.md') for n in names)+'. Use only these skills and their required dependencies.'
  if task=='audit':skilltext+=' Product Design audit is available at /home/t3/.codex/plugins/cache/openai-curated-remote/product-design/0.1.56/skills/audit/SKILL.md.'
  prompt=f'''Complete this task yourself; no subagents or coordination messages. Your sole task directory is {root}; write all artifacts under {root}/out using absolute paths or explicit workdir. Do not read other tasks, parent directories, initial workspace, repository history or benchmark results. Do not modify supplied helpers or fixture. Preserve every take in a new directory; do not overwrite earlier artifacts. Keep final response under 100 words with links to existing artifacts. Parent measures usage; no metrics report.

{skilltext}

Environment: Linux, Node, warm Playwright/Chromium, FFmpeg with libx264/libass and ffprobe. For every shell call using these tools, set PATH={root}/bin:$PATH and PLAYWRIGHT_MODULE={a.playwright}. Use bundled Chromium. No installs, services, Git operations or external writes. Use the existing synthetic local fixture; isolated fresh browser contexts and disposable local entries are authorized. Source for controls is {root}/fixture.html. Healthy URL: {a.url}/?mode=healthy. Second variant: {a.url}/?mode=broken. Only audits need both URLs. Do not infer outcomes from URL names; verify actual browser and exported results. App-source inspection is permitted. No production data. Follow command waits, preserve failures and open requested evidence before delivery.

{tasks[task]}
'''
  record={'name':'Paper, "A"','amount':'47.35'}
  if a.structured_input:
   (root/'input.json').write_text(json.dumps(record)+'\n')
   prompt+='\nUse the exact single record in '+str(root/'input.json')+'. The entire name, including comma and quotes, is one field, not two entries. Assert the complete name and amount after entry/reload and in the parsed downloaded CSV when export is requested.\n'
  (root/'task.txt').write_text(prompt);hashes={str(f.relative_to(root)):hashlib.sha256(f.read_bytes()).hexdigest() for n in names for f in (root/n).rglob('*') if f.is_file()}
  plan.append({'run':run,'task':task,'model':model,'root':str(root),'output':str(root/'out'),'prompt':prompt,'skill_hashes':hashes,**({'input':record} if a.structured_input else {})})
(a.work/'plan.json').write_text(json.dumps(plan,indent=2)+'\n');print(json.dumps([{k:r[k] for k in ['run','root']} for r in plan],indent=2))
