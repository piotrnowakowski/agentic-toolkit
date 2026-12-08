"""Embed exported charts and receipts in a self-contained comparison."""
import base64,json
from pathlib import Path
b=Path(__file__).resolve().parent
runs=json.loads((b/'results.json').read_text())['runs']
data={'runs':{r['run']:{k:v for k,v in r.items() if k!='artifacts'} for r in runs},'quality':json.loads((b/'quality.json').read_text()),'images':{m:'data:image/png;base64,'+base64.b64encode((b/f'{m}-total.png').read_bytes()).decode() for m in ['terra','luna']}}
fragment=(b/'comparison.template.html').read_text().replace('__DATA__',json.dumps(data).replace('</','<\\/'))
(b/'comparison.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>From-scratch comparison</title><style>body{margin:0}</style><body>'+fragment+'</body></html>\n')
print(b/'comparison.html')
