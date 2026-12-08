#!/usr/bin/env node
// Before/after evidence images: `shot` (cropped, red-boxed page area), `text` (terminal output as an image),
// `pair` (two images side by side with BEFORE/AFTER labels). Run `selftest` to check the setup.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert");
const { createRequire } = require("node:module");

const DEFAULTS = { width: 1280, height: 800, pad: 60, timeout: 15000, lines: 50, locale: "en-US" };
const OPTIONS = new Set(["url", "script", "mark", "crop", "out", "file", "before", "after", ...Object.keys(DEFAULTS)]);
const USAGE = `
Usage:
  node before_after.cjs shot --url <url> [--script scenario.cjs] [--mark <selector>] [--crop <selector>] --out before.png
  node before_after.cjs text --file test-output.txt --out before.png
  node before_after.cjs pair --before before.png --after after.png --out before-after.png
  node before_after.cjs selftest

shot   --mark   the changed element; gets a red box. Leave it out on the side where the element does not exist.
       --crop   the area to cut out (a card, a form, a table). Without it: the marked element plus --pad pixels.
       --script CommonJS module: async ({ page, context, url }) => {} that opens the view (login, clicks). Without it: goto --url.
       --width/--height viewport, default 1280x800 (captured at 2x). --pad default 60. --timeout ms, default 15000. --locale default en-US.
text   --lines  keep the last N lines, default 50.
`;

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const args = { command, ...DEFAULTS };
  for (let i = 0; i < rest.length; i += 2) {
    const name = rest[i].replace(/^--/, "");
    if (!rest[i].startsWith("--") || !OPTIONS.has(name)) throw new Error(`Unknown option: ${rest[i]}`);
    if (i + 1 >= rest.length) throw new Error(`Missing value for ${rest[i]}`);
    args[name] = typeof DEFAULTS[name] === "number" ? Number(rest[i + 1]) : rest[i + 1];
  }
  return args;
}

function need(args, ...names) {
  for (const name of names) if (!args[name]) throw new Error(`--${name} is required for ${args.command}`);
}

// Same lookup order as browser-demo-recorder, so both skills share one Playwright install.
function loadPlaywright() {
  const tools = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "agent-tools", "playwright");
  const packageJson = path.join(process.cwd(), "package.json");
  const attempts = [
    () => createRequire(fs.existsSync(packageJson) ? packageJson : path.join(process.cwd(), "noop.js"))("playwright"),
    () => (process.env.PLAYWRIGHT_MODULE ? require(path.resolve(process.env.PLAYWRIGHT_MODULE)) : null),
    () => createRequire(path.join(tools, "package.json"))("playwright"),
    () => require("playwright"),
  ];
  for (const attempt of attempts) {
    try {
      const mod = attempt();
      if (mod) return mod;
    } catch {}
  }
  throw new Error(
    `Cannot load Playwright. Install it once into the shared tools cache:\n  npm i --prefix "${tools}" playwright\n` +
      `or set PLAYWRIGHT_MODULE to an existing playwright module directory.`,
  );
}

function chromiumExecutable() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    process.env.CHROME_PATH,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
  ];
  return candidates.find((file) => file && fs.existsSync(file)) || undefined;
}

async function withPage(args, viewport, run) {
  const browser = await loadPlaywright().chromium.launch({ headless: true, executablePath: chromiumExecutable() });
  try {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: args.locale });
    const page = await context.newPage();
    page.setDefaultTimeout(args.timeout);
    return await run(page, context);
  } finally {
    await browser.close().catch(() => {});
  }
}

function result(out, extra = {}) {
  const png = fs.readFileSync(out);
  assert(png.subarray(1, 4).toString() === "PNG" && png.length > 200, `${out} is not a usable PNG`);
  return { ok: true, out: path.resolve(out), width: png.readUInt32BE(16), height: png.readUInt32BE(20), bytes: png.length, ...extra };
}

const escapeHtml = (text) => text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

async function shot(args) {
  need(args, "out");
  if (!args.url && !args.script) throw new Error("shot needs --url or --script");
  if (!args.mark && !args.crop) {
    throw new Error("Give --mark (the changed element) and/or --crop (the area around it). A full-page screenshot is not evidence.");
  }
  return withPage(args, { width: args.width, height: args.height }, async (page, context) => {
    if (args.script) await require(path.resolve(args.script))({ page, context, url: args.url });
    else await page.goto(args.url, { waitUntil: "load" });

    const find = async (option) => {
      if (!args[option]) return null;
      const locator = page.locator(args[option]).first();
      await locator.waitFor({ state: "visible" }).catch(() => {
        throw new Error(
          `--${option} "${args[option]}" is not visible at ${page.url().split("?")[0]}.` +
            (option === "mark" ? " If the element does not exist on this side, leave --mark out and use --crop." : ""),
        );
      });
      await locator.scrollIntoViewIfNeeded();
      return locator;
    };
    const cropLocator = await find("crop");
    const markLocator = await find("mark"); // scrolled last, so the change is in view
    const crop = cropLocator && (await cropLocator.boundingBox());
    const mark = markLocator && (await markLocator.boundingBox());

    const area = crop || { x: mark.x - args.pad, y: mark.y - args.pad, width: mark.width + 2 * args.pad, height: mark.height + 2 * args.pad };
    const x = Math.max(0, area.x);
    const y = Math.max(0, area.y);
    const clip = { x, y, width: Math.min(args.width, area.x + area.width) - x, height: Math.min(args.height, area.y + area.height) - y };
    if (clip.width < 1 || clip.height < 1) throw new Error("The area to capture is outside the viewport.");
    const inside = !mark || (mark.x >= x && mark.y >= y && mark.x + mark.width <= x + clip.width && mark.y + mark.height <= y + clip.height);
    if (!inside) throw new Error("The --mark element must be fully inside the visible --crop area. Use a larger --crop or viewport so the complete target can be shown.");

    if (mark) {
      // Keep the requested crop identical on both sides. Fit the annotation
      // inside its visible edges instead of cutting off the outward border.
      const left = Math.max(mark.x - 5, x + 1);
      const top = Math.max(mark.y - 5, y + 1);
      const right = Math.min(mark.x + mark.width + 5, x + clip.width - 1);
      const bottom = Math.min(mark.y + mark.height + 5, y + clip.height - 1);
      if (right <= left || bottom <= top) throw new Error("The marked area is too small to annotate. Use a larger crop or target.");
      await page.evaluate(({ left, top, right, bottom }) => {
        const box = document.createElement("div");
        Object.assign(box.style, {
          position: "fixed",
          left: `${left}px`,
          top: `${top}px`,
          width: `${right - left}px`,
          height: `${bottom - top}px`,
          border: "3px solid #e5001c",
          borderRadius: "4px",
          boxSizing: "border-box",
          zIndex: "2147483647",
          pointerEvents: "none",
        });
        document.documentElement.appendChild(box);
      }, { left, top, right, bottom });
    }

    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    await page.screenshot({ path: args.out, clip });
    return result(args.out, { url: page.url().split("?")[0], marked: Boolean(mark) });
  });
}

async function text(args) {
  need(args, "file", "out");
  const all = fs.readFileSync(args.file, "utf8").replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "").replace(/\r/g, "").trimEnd().split("\n");
  const lines = all.length > args.lines ? [`... ${all.length - args.lines} earlier lines not shown`, ...all.slice(-args.lines)] : all;
  return withPage(args, { width: 1280, height: 800 }, async (page) => {
    await page.setContent(
      `<body style="margin:0"><pre id="t" style="display:inline-block;margin:0;min-width:640px;max-width:1160px;padding:16px 20px;` +
        `background:#0d1117;color:#e6edf3;font:14px/1.45 Consolas,Menlo,monospace;white-space:pre-wrap;word-break:break-word">` +
        `${escapeHtml(lines.join("\n"))}</pre></body>`,
    );
    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    await page.locator("#t").screenshot({ path: args.out });
    return result(args.out, { lines: lines.length });
  });
}

async function pair(args) {
  need(args, "before", "after", "out");
  const side = (file, label, color) =>
    `<figure style="margin:0"><figcaption style="background:${color};color:#fff;padding:8px 12px;font:700 16px system-ui,Segoe UI,sans-serif">` +
    `${label}</figcaption><img style="display:block;border:1px solid #d0d7de" src="data:image/png;base64,${fs.readFileSync(file).toString("base64")}"></figure>`;
  return withPage(args, { width: 1900, height: 1000 }, async (page) => {
    await page.setContent(
      `<body style="margin:0"><div id="pair" style="display:inline-flex;gap:16px;padding:16px;background:#fff;align-items:flex-start">` +
        side(args.before, "BEFORE: without this PR", "#57606a") +
        side(args.after, "AFTER: with this PR", "#1a7f37") +
        `</div></body>`,
    );
    // Sources are 2x captures: show them at their original size, at most 900px wide each.
    await page.evaluate(() => {
      for (const img of document.images) img.style.width = `${Math.min(900, img.naturalWidth / 2)}px`;
    });
    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    await page.locator("#pair").screenshot({ path: args.out });
    return result(args.out);
  });
}

async function selftest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "before-after-"));
  const file = (name) => path.join(dir, name);
  const demo = (label) => `data:text/html,<main style="padding:80px"><h1>Demo</h1><button id="b">${label}</button></main>`;
  try {
    const before = await shot({ ...DEFAULTS, command: "shot", url: demo("Save"), crop: "main", out: file("before.png") });
    const after = await shot({ ...DEFAULTS, command: "shot", url: demo("Save draft"), crop: "main", mark: "#b", out: file("after.png") });
    assert(!before.marked && after.marked);
    fs.writeFileSync(file("t.txt"), "\x1b[32mPASS\x1b[0m 3 tests\n");
    const term = await text({ ...DEFAULTS, command: "text", file: file("t.txt"), out: file("text.png") });
    assert(term.lines === 1);
    const both = await pair({ ...DEFAULTS, command: "pair", before: file("before.png"), after: file("after.png"), out: file("pair.png") });
    assert(both.width > before.width && both.height > before.height / 2, "pair must hold both images");
    await assert.rejects(shot({ ...DEFAULTS, command: "shot", timeout: 1000, url: demo("x"), mark: "#missing", out: file("x.png") }), /not visible/);
    return { ok: true, selftest: "passed" };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const command = { shot, text, pair, selftest }[args.command];
  if (!command) {
    console.log(USAGE);
    process.exitCode = args.command && !/^(-h|--help|help)$/.test(args.command) ? 1 : 0;
    return;
  }
  console.log(JSON.stringify(await command(args), null, 2));
}

main().catch((error) => {
  console.error(String(error?.message || error));
  process.exitCode = 1;
});
