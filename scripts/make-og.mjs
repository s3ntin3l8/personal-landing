// Renders public/og.png (1200x630), the picture shown when the site is shared:
// the headline over the rack, from the built landing page. Run after `npm run build`:
//   node scripts/make-og.mjs
// Needs a Chromium: set CHROMIUM_PATH, or install one with
// `npx playwright-core install chromium-headless-shell`.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const DIST = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../dist',
);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  const file = url.pathname === '/' ? '/index.html' : url.pathname;
  const ext = path.extname(file);
  return route.fulfill({
    body: readFileSync(path.join(DIST, file)),
    contentType:
      { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' }[
        ext
      ] ?? 'application/octet-stream',
  });
});
await page.goto('http://site.local/');
await page.addStyleTag({
  content:
    '.nav,.hero .lede,main>:not(.hero){display:none}.hero{padding:3.4rem 1.5rem;min-height:630px}.hero h1{font-size:5.4rem}.rack{margin-top:2.8rem;zoom:1.08}',
});
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
