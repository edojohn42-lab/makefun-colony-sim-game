// Capture the 4 director shots (shots.json) as real renders of the game's own
// code in headless Chromium, 1280x800, JPEG. Usage: node capture.mjs
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { statSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), 'game');
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'screenshots');
const SHOTS = JSON.parse(await readFile(join(dirname(fileURLToPath(import.meta.url)), 'shots.json'), 'utf8'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const srv = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/index.html';
    const data = await readFile(join(ROOT, p));
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end('nf'); }
});
await new Promise((r) => srv.listen(0, r));
const port = srv.address().port;
const exe = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });

for (const shot of SHOTS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/index.html${shot.query}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 120000 });
  await page.waitForTimeout(300);
  const path = join(OUT, shot.name);
  await page.screenshot({ path, type: 'jpeg', quality: 82 });
  const st = statSync(path);
  const check = await page.evaluate(() => window.__borrowedShore.selfCheck());
  console.log(`${shot.name}: ${st.size} bytes (max 262144: ${st.size <= 262144 ? 'OK' : 'OVER'}), console errors: ${errors.length}, selfCheck: ${JSON.stringify(check)}`);
  if (errors.length) console.log('  errors:', errors.slice(0, 5));
  await page.close();
}
await browser.close();
srv.close();
console.log('capture done');
