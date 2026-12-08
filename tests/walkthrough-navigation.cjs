// Run with PLAYWRIGHT_MODULE and FFmpeg on PATH. Tests the shared capture API.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');const assert=require('node:assert/strict');const {spawnSync}=require('node:child_process');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'guide-navigation-'));const scenario=path.join(root,'scenario.cjs');
fs.writeFileSync(scenario,`const assert=require('node:assert/strict');module.exports=async({page,guide,outDir,readCSV})=>{
 const csvPath=require('node:path').join(outDir,'sample.csv');require('node:fs').writeFileSync(csvPath,'Name,Amount\\n\"a,b\",47.35');assert.deepEqual(readCSV(csvPath),[['Name','Amount'],['a,b','47.35']]);
 const html='<button id="go">Continue</button>';
 const listen=()=>page.evaluate(()=>{document.querySelector('#go').onclick=()=>{document.body.dataset.clicked=String(document.querySelectorAll('[data-walkthrough-aid]').length)}});
 await page.goto('data:text/html,'+encodeURIComponent(html));await listen();
 await guide.click(page.locator('#go'));assert.equal(await page.locator('body').getAttribute('data-clicked'),'2');
 await page.reload();await listen();assert.equal(await page.locator('[data-walkthrough-aid]').count(),0);
 await guide.explain(page.locator('#go'),'Continue','Navigation has completed; choose Continue to check the next result.',{ms:0});
 assert.equal(await page.locator('[data-walkthrough-aid="cursor"]').count(),1);
 await guide.click(page.locator('#go'));assert.equal(await page.locator('body').getAttribute('data-clicked'),'2');
 await page.screenshot({path:require('node:path').join(outDir,'after-reload.png')});
};`);
const helper=path.resolve(__dirname,'../plugins/feature-walkthrough/skills/feature-walkthrough/scripts/record.cjs');
const result=spawnSync(process.execPath,[helper,scenario,path.join(root,'take')],{encoding:'utf8'});
assert.equal(result.status,0,result.stderr+'\n'+result.stdout);
const metadata=JSON.parse(fs.readFileSync(path.join(root,'take/events.json'),'utf8'));assert.equal(metadata.ok,true);assert.ok(fs.statSync(metadata.video).size>0);
const retry=spawnSync(process.execPath,[helper,scenario,path.join(root,'take')],{encoding:'utf8'});assert.notEqual(retry.status,0);assert.equal(fs.readFileSync(path.join(root,'take/scenario.cjs'),'utf8'),fs.readFileSync(scenario,'utf8'));
if(process.env.VERIFY_MP4==='1'){
 const render=path.join(path.dirname(helper),'render.cjs');const rendered=spawnSync(process.execPath,[render,path.join(root,'take/events.json')],{encoding:'utf8'});assert.equal(rendered.status,0,rendered.stderr);
 const mp4=path.join(root,'take/walkthrough.mp4');const probe=spawnSync('ffprobe',['-v','error','-show_entries','stream=width,height','-of','json',mp4],{encoding:'utf8'});assert.equal(probe.status,0,probe.stderr);const stream=JSON.parse(probe.stdout).streams[0];assert.equal(stream.width,1440);assert.equal(stream.height,900);assert.equal(spawnSync('ffmpeg',['-v','error','-i',mp4,'-f','null','-']).status,0);
}
console.log(JSON.stringify({ok:true,checks:['cursor and highlight during click','aids recreated after reload','existing take refused; snapshot retained'],output:root}));
