// Opens the built site with JavaScript off, at desktop, tablet and phone width, and
// fails on anything that overflows, is clipped by its panel, or on a control that
// changes nothing. Run after `npm run build`:
//
//   npm run check:pages                 # every page
//   npm run check:pages -- pocket       # one page; `index` is the landing page
//   SHOTS=<dir> npm run check:pages     # also writes full-page screenshots there
//
// Needs a Chromium: set CHROMIUM_PATH, or `npx playwright-core install chromium-headless-shell`.
import { createServer } from 'node:http';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const DIST = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../dist',
);
const TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const files = new Map(
  readdirSync(DIST, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => {
      const full = path.join(e.parentPath, e.name);
      return [`/${path.relative(DIST, full)}`, full];
    }),
);
const server = createServer((req, res) => {
  const url = req.url.split('?')[0].replace(/\/$/, '');
  const hit = [url, `${url}/index.html`].find((u) => files.has(u));
  if (!hit) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.extname(hit)] ?? '' });
  res.end(readFileSync(files.get(hit)));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;

const all = [...files.keys()]
  .filter((f) => f.endsWith('/index.html'))
  .map((f) => f.slice(1, -'/index.html'.length) || 'index');
const pages = process.argv.length > 2 ? process.argv.slice(2) : all;
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
let bad = 0;

async function check(context, name, width) {
  const problems = [];
  const page = await context.newPage();
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
  });
  const url = `${base}/${name === 'index' ? '' : name}`;
  await page.goto(url);
  if (shots)
    await page.screenshot({
      path: path.join(shots, `${name}-${width}.png`),
      fullPage: true,
    });

  problems.push(
    ...(await page.evaluate((w) => {
      const out = [];
      const label = (e) => `"${e.textContent.trim().slice(0, 30)}"`;
      const text =
        'h1,h2,h4,p,li,dd,label,b,small,.nv,.dv,.pill,.btn,.panel,.graph,.case';
      for (const e of document.querySelectorAll(text)) {
        const r = e.getBoundingClientRect();
        if (!r.width || e.closest('.tilt')) continue;
        if (r.left < -1 || r.right > w + 1) out.push(`off screen ${label(e)}`);
        const box = e.parentElement.closest('.nv,.dv');
        if (!box || e.closest('.pill')) continue;
        const b = box.getBoundingClientRect();
        if (r.right > b.right + 1 || r.bottom > b.bottom + 1)
          out.push(`outside its panel ${label(e)}`);
      }
      if (document.documentElement.scrollWidth > w)
        out.push(`page is ${document.documentElement.scrollWidth}px wide`);
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i)))
        out.push(`duplicate id ${id}`);
      for (const a of document.querySelectorAll('a[href^="#"],label[for]')) {
        const id = a.htmlFor ?? a.getAttribute('href').slice(1);
        if (!document.getElementById(id)) out.push(`nothing has id ${id}`);
      }
      return out;
    }, width)),
  );

  // Every control must change what its section looks like. Animations are off, so a
  // screenshot is stable once transitions (0.01s here) are over.
  const controls = await page.$$eval('input.st', (els) => els.map((e) => e.id));
  for (const id of controls) {
    const input = page.locator(`[id="${id}"]`);
    if (await input.evaluate((e) => e.type === 'radio' && e.checked)) continue;
    const label = page.locator(`label[for="${id}"]:visible`).first();
    if (!(await label.count())) continue; // reachable only from another state
    const section = page.locator('section', { has: input }).last();
    const before = await section.screenshot();
    await label.click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(120);
    if (before.equals(await section.screenshot()))
      problems.push(`control ${id} changes nothing`);
  }
  bad += problems.length;
  console.log(
    `${name} @${width}: ${controls.length} controls, ${problems.length ? `\n  - ${problems.join('\n  - ')}` : 'clean'}`,
  );
  await page.close();
}

await Promise.all(
  [
    [1440, 900],
    [900, 1100],
    [390, 844],
  ].map(async ([width, height]) => {
    const context = await browser.newContext({
      viewport: { width, height },
      javaScriptEnabled: false,
      reducedMotion: 'reduce',
    });
    await Promise.all(pages.map((name) => check(context, name, width)));
  }),
);
await browser.close();
server.close();
if (bad) {
  console.error(`${bad} problems`);
  process.exit(1);
}
