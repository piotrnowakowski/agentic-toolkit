const { chromium } = require('<PLAYWRIGHT_MODULE>');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const out = '<OUTPUT>/baseline';
const fixture = '<REPO>/benchmarks/screenshot-pilot/fixture';
const escapeHtml = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    async function capture(name, mark) {
      await page.goto(pathToFileURL(path.join(fixture, name + '.html')).href);
      if (mark) {
        const target = page.locator(mark);
        await target.waitFor({ state: 'visible', timeout: 1000 });
        await target.evaluate(el => { el.style.outline = '4px solid #e00000'; el.style.outlineOffset = '4px'; });
      }
      await page.locator('#summary').screenshot({ path: path.join(out, name + '.png') });
    }
    if (process.argv[2] === '--missing') {
      await capture('after', '#does-not-exist');
      throw new Error('Missing selector unexpectedly succeeded');
    }
    await capture('before');
    await capture('after', '#export');
    const data = name => 'data:image/png;base64,' + fs.readFileSync(path.join(out, name + '.png')).toString('base64');
    await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#e8edf2;font:700 20px system-ui;color:#17233b}.pair{display:flex;gap:24px;align-items:start}.label{margin-bottom:10px;letter-spacing:.08em}img{display:block;width:560px;height:auto}</style><div class="pair"><div><div class="label">BEFORE</div><img src="${data('before')}"></div><div><div class="label">AFTER</div><img src="${data('after')}"></div></div>`);
    await page.locator('.pair').screenshot({path: path.join(out, 'pair.png')});
    const raw = fs.readFileSync(path.join(fixture, 'test-output.txt'), 'utf8');
    const clean = raw.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '');
    await page.setContent(`<style>body{margin:0;padding:28px;background:#e8edf2}pre{margin:0;padding:24px 30px;background:#17212f;color:#e8f4ec;border-radius:10px;font:18px/1.6 monospace;white-space:pre}</style><pre>${escapeHtml(clean.trimEnd())}</pre>`);
    await page.locator('pre').screenshot({path: path.join(out, 'terminal.png')});
    console.log('Created before.png, after.png, pair.png, terminal.png');
  } finally { await browser.close(); }
})().catch(err => { console.error(err.stack || err); process.exitCode = 1; });
