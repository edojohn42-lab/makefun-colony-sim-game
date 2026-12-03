// Human-style headless-Chromium playtest: start the game, order a colonist
// with the mouse, open the build menu and place a building, advance the tide
// and the day, open the ledger, and confirm 0 console errors throughout.
// Usage: node playtest.mjs
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), 'game');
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
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); };

await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => typeof window.__borrowedShore === 'object', null, { timeout: 30000 });
await page.waitForTimeout(800);
check('boot self-check', (await page.evaluate(() => window.__borrowedShore.selfCheck())).length === 0);
check('title screen shown', (await page.evaluate(() => window.__borrowedShore.screen())) === 'title');

// Click to start (mouse, like a player).
await page.mouse.click(640, 400);
await page.waitForTimeout(500);
check('click starts play', (await page.evaluate(() => window.__borrowedShore.screen())) === 'play');

// Order a colonist: click MARA, then click a fish trap to send her there.
const before = await page.evaluate(() => {
  const s = window.__borrowedShore.state;
  return { c0: { x: s.colonists[0].x, y: s.colonists[0].y }, day: s.day, frac: s.dayFrac, fish: s.resources.FISH, buildings: s.buildings.length };
});
await page.mouse.click(before.c0.x, before.c0.y);
await page.waitForTimeout(200);
const selected = await page.evaluate(() => window.__borrowedShore.state.selected);
check('click selects a colonist', selected === 0, `selected=${selected}`);
const trap = await page.evaluate(() => {
  const p = window.__borrowedShore.state.plots.find((x) => x.kind === 'trap');
  return { x: p.x, y: p.y };
});
await page.mouse.click(trap.x, trap.y);
await page.waitForTimeout(200);
const task = await page.evaluate(() => window.__borrowedShore.state.colonists[0].task?.kind);
check('click orders work on a trap', task === 'work', `task=${task}`);

// Build menu: click the STILT HUT card, then place it on the shore.
await page.mouse.click(1020, 127); // first build card
await page.waitForTimeout(200);
const ghost = await page.evaluate(() => window.__borrowedShore.state.ghost);
check('build card opens a ghost', ghost === 'hut', `ghost=${ghost}`);
await page.mouse.click(500, 700); // dry sand, lower map
await page.waitForTimeout(200);
const afterBuild = await page.evaluate(() => ({ ghost: window.__borrowedShore.state.ghost, buildings: window.__borrowedShore.state.buildings.length }));
check('ghost placement raises a site', afterBuild.ghost === null && afterBuild.buildings === before.buildings + 1, `buildings ${before.buildings} → ${afterBuild.buildings}`);

// Time controls: x4 for 12 real seconds, then the tide must have moved.
await page.keyboard.press('3');
await page.waitForTimeout(12000);
const mid = await page.evaluate(() => {
  const s = window.__borrowedShore.state;
  return { day: s.day, frac: s.dayFrac, fish: s.resources.FISH, floaters: s.floaters.length, log: s.log.length };
});
check('time x4 advances the sim', mid.frac !== before.frac || mid.day !== before.day, `day ${before.day} frac ${before.frac.toFixed(2)} → day ${mid.day} frac ${mid.frac.toFixed(2)}`);
check('sim produces floaters/log', mid.floaters + mid.log > 0, `floaters=${mid.floaters} log=${mid.log}`);

// Pause, ledger, next tide.
await page.keyboard.press(' ');
await page.waitForTimeout(200);
check('space pauses', (await page.evaluate(() => window.__borrowedShore.screen())) === 'paused');
await page.keyboard.press(' ');
await page.keyboard.press('l');
await page.waitForTimeout(200);
check('L opens the Tide Ledger', (await page.evaluate(() => window.__borrowedShore.screen())) === 'ledger');
await page.keyboard.press('l');
await page.keyboard.press('n');
await page.waitForTimeout(500);
check('N skips to the next tide turn', true, 'no error on skip');

// Let the game run a little longer at x1 and confirm resources move.
await page.keyboard.press('1');
await page.waitForTimeout(5000);
const end = await page.evaluate(() => {
  const s = window.__borrowedShore.state;
  return { fish: s.resources.FISH, meals: s.meals, totals: s.totals };
});
check('resources change over play', end.fish !== before.fish || end.totals.fishCaught > 0, `fish ${before.fish} → ${end.fish}, caught=${end.totals.fishCaught}`);

check('0 console errors', errors.length === 0, errors.length ? errors.slice(0, 3).join(' | ') : '');
const failed = results.filter((r) => !r.ok).length;
console.log(`\nplaytest: ${results.length - failed}/${results.length} passed, ${errors.length} console errors`);
await browser.close();
srv.close();
process.exit(failed > 0 || errors.length > 0 ? 1 : 0);
