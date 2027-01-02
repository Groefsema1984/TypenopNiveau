// Offlinetest (kwaliteitscontrole 2-1-2027, expert-ict): de service worker bewaart alleen goede antwoorden.
// Geeft de host één keer een storing (503), dan opent de bewaarde app, ook daarna zonder internet. Draai: node tools/offlinetest.js
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), POORT = +(process.env.POORT || 8799);
let storing = false;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((req, res) => {
  if (storing) { res.writeHead(503, { 'Content-Type': 'text/html' }); return res.end('503 storing bij de host'); }
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('niet gevonden'); }
  res.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(POORT, '127.0.0.1');
let fouten = 0; const ok = (v, t) => { if (!v) { fouten++; console.log('✗ ' + t); } else console.log('✓ ' + t); };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext();
  await c.route(/supabase|google|op-niveau\.nl|unsplash/, r => r.abort());
  const p = await c.newPage(); const URL = `http://127.0.0.1:${POORT}/`;
  await p.goto(URL); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(800);
  ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'service worker actief');
  const app = async () => { const t = await p.evaluate(() => document.body.innerText); return !/503 storing/.test(t) && !!(await p.$('#app')); };
  storing = true; await p.reload(); await p.waitForTimeout(800);
  ok(await app(), 'storing (503): de bewaarde app opent, niet de foutpagina');
  const inCache = await p.evaluate(async () => { for (const k of await caches.keys()) { const r = await (await caches.open(k)).match('index.html'); if (r) return { status: r.status, tekst: (await r.text()).slice(0, 200) }; } return null; });
  ok(inCache && inCache.status === 200 && !/503/.test(inCache.tekst), 'in de cache staat nog de goede index.html');
  await c.setOffline(true); await p.reload().catch(() => {}); await p.waitForTimeout(800);
  ok(await app(), 'daarna zonder internet: de app opent');
  await c.setOffline(false); storing = false;
  // een bestand dat tijdens een storing 503 gaf, wordt niet bewaard
  storing = true; await p.evaluate(() => fetch('uitleg/home.jpg').catch(() => null)); storing = false; await p.waitForTimeout(300);
  const st = await p.evaluate(async () => (await fetch('uitleg/home.jpg')).status);
  ok(st === 200, 'een bestand dat eerst 503 gaf, werkt na de storing weer (' + st + ')');
  await b.close(); srv.close(); console.log(fouten ? `\n${fouten} offlinetest(s) mislukt` : '\nOffline werkt'); process.exit(fouten ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
