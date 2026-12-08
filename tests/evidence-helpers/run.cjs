#!/usr/bin/env node
// Linux/Windows: set PLAYWRIGHT_MODULE to an installed Playwright module when
// it is not resolvable locally. No product server, FFmpeg or fixture files needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { promisify } = require('node:util');
const { execFile } = require('node:child_process');
const run = promisify(execFile);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const repo = path.resolve(__dirname, '../..');
const shot = path.join(repo, 'plugins/pre-pr-qa-toolkit/skills/before-after-screenshots/scripts/before_after.cjs');
const recorder = path.join(repo, 'plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder/scripts/record_demo.cjs');
const out = process.env.EVIDENCE_TEST_OUTPUT_DIR ? path.resolve(process.env.EVIDENCE_TEST_OUTPUT_DIR) : fs.mkdtempSync(path.join(os.tmpdir(), 'evidence-helpers-'));
fs.mkdirSync(out, { recursive: true });
const checks = [];
let browser, server;
const cases = {
  'crop-edge': { crop: 'left:50px;top:50px;width:300px;height:180px', target: 'left:0;bottom:0;width:100px;height:50px', size: [600,360], ring: [1,125,105,179] },
  'all-crop-edges': { crop: 'left:50px;top:50px;width:300px;height:180px', target: 'inset:0', size: [600,360], ring: [1,1,299,179] },
  'viewport-edges': { crop: 'left:0;top:0;width:400px;height:300px', target: 'inset:0', size: [800,600], ring: [1,1,399,299] },
  'center': { crop: 'left:50px;top:50px;width:300px;height:180px', target: 'left:50px;top:50px;width:100px;height:50px', size: [600,360], ring: [45,45,155,105] },
  'scrolled': { crop: 'left:50px;top:900px;width:300px;height:180px', target: 'left:0;bottom:0;width:100px;height:50px', size: [600,360], ring: [1,125,105,179] },
  'partial': { crop: 'left:50px;top:50px;width:300px;height:180px', target: 'left:-10px;bottom:0;width:100px;height:50px' },
};
function fixture(which) {
  const item = cases[which];
  if (!item) return '<!doctype html><body style="margin:0;background:white;min-height:1000px"><button id="action" style="position:absolute;top:850px;left:20px">Action</button><div id="app-overlay" style="position:fixed;left:0;top:0;width:24px;height:24px;background:rgb(255,0,255);z-index:100"> </div></body>';
  return `<!doctype html><body style="margin:0;background:white;min-height:1200px"><main id="crop" style="position:absolute;${item.crop};background:#fff"><div id="target" style="position:absolute;${item.target};background:#f8f8f8"></div></main></body>`;
}
async function pixels(file, points) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(async ({data, points}) => {
      const image = new Image(); image.src=data; await image.decode();
      const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
      const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
      return { width:image.width,height:image.height,colors:points.map(([x,y])=>Array.from(ctx.getImageData(Math.floor(x),Math.floor(y),1,1).data)) };
    }, {data:'data:image/png;base64,'+fs.readFileSync(file).toString('base64'),points});
  } finally { await page.close(); }
}
async function main() {
  server=http.createServer((req,res)=>{res.setHeader('content-type','text/html');res.end(fixture(req.url.slice(1)));});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=`http://127.0.0.1:${server.address().port}`;
  browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || process.env.CHROME_PATH});
  for (const [name, item] of Object.entries(cases)) {
    const output=path.join(out,name+'.png');
    const args=[shot,'shot','--url',url+'/'+name,'--crop','#crop','--mark','#target','--out',output,'--width','400','--height','300'];
    if (name==='partial') {
      await assert.rejects(run(process.execPath,args),e=>e.code===1 && /fully inside/.test(e.stderr));
      assert(!fs.existsSync(output));checks.push('Partially cropped target rejected');continue;
    }
    await run(process.execPath,args);
    const [l,t,r,b]=item.ring;
    const points=[[l+1,(t+b)/2],[r-2,(t+b)/2],[(l+r)/2,t+1],[(l+r)/2,b-2]].map(p=>p.map(x=>x*2));
    const image=await pixels(output,points);
    assert.deepEqual([image.width,image.height],item.size,name+' preserves crop size');
    for (const color of image.colors) assert.deepEqual(color,[229,0,28,255],name+' includes every side of red border');
    checks.push(name+': all four red edges present and crop dimensions retained');
  }
  await assert.rejects(run(process.execPath,[shot,'shot','--url',url+'/center','--mark','#missing','--timeout','100','--out',path.join(out,'missing.png')]),e=>e.code===1 && /not visible/.test(e.stderr));
  checks.push('Missing target rejected');

  const scenario=path.join(out,'scenario.cjs');
  fs.writeFileSync(scenario,`const assert=require('node:assert/strict');const fs=require('node:fs');
module.exports=async({page,step,highlight,screenshot})=>{
 await page.goto(${JSON.stringify(url+'/record')});
 await step('Recorder banner stays on the video');
 await highlight(page.locator('#action'),{holdMs:0});
 const decorated=await page.locator('[data-demo-recorder-overlay]').count();assert.equal(decorated,2);
 const originalStyle=await page.locator('[data-demo-recorder-banner]').getAttribute('style');
 await screenshot({path:${JSON.stringify(path.join(out,'clean-mobile.png'))},fullPage:true});
 assert.equal(await page.locator('[data-demo-recorder-banner]').evaluate(n=>getComputedStyle(n).visibility),'visible');
 assert.equal(await page.locator('[data-demo-recorder-banner]').getAttribute('style'),originalStyle);
 await assert.rejects(screenshot({path:${JSON.stringify(path.join(out,'bad.png'))},type:'invalid'}));
 assert.equal(await page.locator('[data-demo-recorder-banner]').evaluate(n=>getComputedStyle(n).visibility),'visible');
 await page.screenshot({path:${JSON.stringify(path.join(out,'annotated-mobile.png'))},fullPage:true});
 const missingStyles=await page.locator('style').evaluateAll(nodes=>nodes.every(n=>!n.textContent.includes('[data-demo-recorder-overlay]')));assert(missingStyles);
 await page.reload();await step('Reloaded caption');
 await screenshot({path:${JSON.stringify(path.join(out,'clean-after-reload.png'))},fullPage:true});
 assert.equal(await page.locator('[data-demo-recorder-banner]').evaluate(n=>getComputedStyle(n).visibility),'visible');
 fs.writeFileSync(${JSON.stringify(path.join(out,'scenario-checks.json'))},JSON.stringify({decorated,successRestored:true,failureRestored:true,styleUnchanged:true,reloadRestored:true,temporaryStylesRemoved:missingStyles}));
};`);
  await run(process.execPath,[recorder,'--script',scenario,'--output-dir',out,'--name','clean-stills','--width','390','--height','300','--headless','--hold-ms','0','--no-mp4','--summary']);
  const metadata=JSON.parse(fs.readFileSync(path.join(out,'clean-stills.json')));
  assert.equal(metadata.ok,true);assert(fs.statSync(metadata.video).size>0);
  const clean=await pixels(path.join(out,'clean-mobile.png'),[[12,12],[30,850]]);
  assert.deepEqual([clean.width,clean.height],[390,1000]);
  // Full-page capture keeps fixed elements at the current scroll position.
  // Compare all pixels rather than assuming a screen-to-document offset.
  const page=await browser.newPage();
  const counts=await page.evaluate(async(images)=>{
    const totals=[];
    for(const src of images){const image=new Image();image.src=src;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const x=c.getContext('2d');x.drawImage(image,0,0);const p=x.getImageData(0,0,image.width,image.height).data;let dark=0,magenta=0;for(let i=0;i<p.length;i+=4){if(p[i]<80&&p[i+1]<80&&p[i+2]<80)dark++;if(p[i]===255&&p[i+1]===0&&p[i+2]===255)magenta++;}totals.push({dark,magenta});}return totals;
  },['clean-mobile.png','annotated-mobile.png'].map(f=>'data:image/png;base64,'+fs.readFileSync(path.join(out,f)).toString('base64')));
  await page.close();
  assert(counts[1].dark>counts[0].dark+3000,'clean still removes the caption while ordinary screenshot retains it');
  assert(counts[0].magenta>400 && counts[1].magenta>400,'app-owned overlay remains visible in both captures');
  checks.push('Clean full-page mobile screenshot preserves app overlay, hides recorder overlays, restores after success/failure/reload');
  checks.push('Scenario completes with nonempty WebM and unmodified overlay styles');
  const result={ok:true,checks,output:out};fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));});
