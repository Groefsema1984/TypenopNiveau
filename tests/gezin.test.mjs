// Browsertest ouderomgeving: Typen op Niveau koppelt met een koppelcode, bewaart de voortgang en pauzeert als het abonnement stopt.
// De app praat met de echte serverlogica (appHandler uit RekenenopNiveau/platform) op een echte Postgres (PGlite).
// Gebruik: PLATFORM=/pad/naar/RekenenopNiveau/platform node tests/gezin.test.mjs   (standaard ../RekenenopNiveau/platform naast deze repo)
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const hier = path.dirname(new URL(import.meta.url).pathname), root = path.join(hier, '..');
const PLATFORM = process.env.PLATFORM || ['../RekenenopNiveau/platform', '../rekenenopniveau/platform', '../rekentrainer/platform'].map(p => path.join(root, p)).find(p => fs.existsSync(p));
if (!PLATFORM || !fs.existsSync(PLATFORM)) { console.log('RekenenopNiveau/platform niet gevonden: test overgeslagen'); process.exit(0); }
const { maakDb } = await import(path.join(PLATFORM, 'tests/testdb.mjs'));
const { appHandler } = await import(path.join(PLATFORM, 'supabase/functions/_shared/handlers.js'));
const { sha256 } = await import(path.join(PLATFORM, 'supabase/functions/_shared/regels.js'));

let fouten = 0, goed = 0;
const ok = (v, t) => { if (v) { goed++; console.log('✓ ' + t); } else { fouten++; console.log('✗ ' + t); } };
const APP_POORT = 8787, API_POORT = 8788;

const { q, db } = await maakDb();
const ouder = (await q("insert into auth.users(email) values ('ouder@voorbeeld.nl') returning id"))[0].id;
const kind = (await q("insert into public.kinderen(ouder_id, bijnaam, groep) values ($1, 'Mila', 'groep 6') returning id", [ouder]))[0].id;
await q("insert into public.abonnementen(ouder_id, pakket, extra, plan, status, proef_eind, betaald_tot) values ($1, 'taal', array['typen'], 'maand', 'proef', now() + interval '7 days', now() + interval '7 days')", [ouder]);
await q("insert into prive.koppelcodes(hash, kind_id, app, verloopt) values ($1, $2, 'typen', now() + interval '15 minutes')", [await sha256('ABCDEFGH'), kind]);

const handler = appHandler({ db, nu: () => new Date(), cfg: { origins: ['http://127.0.0.1:' + APP_POORT] } });
const api = createServer(async (req, res) => {
  const delen = []; for await (const d of req) delen.push(d);
  const r = await handler(new Request('http://127.0.0.1:' + API_POORT + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(delen) }));
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(API_POORT, '127.0.0.1');
const web = spawn('python3', ['-m', 'http.server', String(APP_POORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));

const browser = await chromium.launch();
try {
  // zonder ouderomgeving (zoals nu): niets van te zien
  const ctx0 = await browser.newContext(); await ctx0.addInitScript(() => { window.GEZIN_URL = ''; });
  let page = await ctx0.newPage();
  await page.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=ABCD-EFGH'); await page.waitForFunction(() => document.body.dataset.scherm);
  ok(!(await page.$('#gzCode')) && !(await page.$('#gzWelkom')), 'ouderomgeving staat uit: koppel-link doet niets');
  await page.close();

  // met ouderomgeving
  const ctx = await browser.newContext({ bypassCSP: true });
  await ctx.addInitScript(p => { window.GEZIN_URL = 'http://127.0.0.1:' + p; }, API_POORT);
  page = await ctx.newPage();
  page.on('pageerror', e => { fouten++; console.log('✗ fout in de pagina: ' + e.message); });
  await page.goto('http://127.0.0.1:' + APP_POORT + '/'); await page.waitForFunction(() => document.body.dataset.scherm);
  ok(await page.evaluate(() => !S.gezin), 'zonder koppeling: nog niet gekoppeld');
  await page.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=ABCD-EFGH'); await page.waitForSelector('#gzCode');
  ok(await page.inputValue('#gzCode') === 'ABCD-EFGH', 'code uit de link ingevuld');
  await page.fill('#gzCode', 'ABCD-EFGX'); await page.click('#gzStart'); await page.waitForSelector('#gzMelding .melding');
  ok((await page.textContent('#gzMelding')).includes('klopt niet'), 'verkeerde code: nette melding');
  await page.fill('#gzCode', 'abcd efgh'); await page.click('#gzStart');
  await page.waitForFunction(() => document.body.dataset.scherm === 'home');
  const S1 = await page.evaluate(() => S);
  ok(S1.gezin && S1.gezin.id && S1.gezin.code && S1.naam === 'Mila', 'gekoppeld: naam van de ouder');
  ok(!new URL(page.url()).search, 'koppelcode weg uit de adresbalk');

  // oefenen en opslaan
  await page.evaluate(() => { lesResultaat('l1', { apm: 30, nk: 96 }); lesResultaat('l2', { apm: 10, nk: 80 }); gezinEvent({ t: 'item', soort: 'les', goed: true, sec: 40, apm: 30, nk: 96 }); punten(40); S.pin = '1234'; bewaar(); return sync(); });
  const v = (await q("select staat from public.voortgang where kind_id = $1 and app = 'typen'", [kind]))[0];
  ok(v && v.staat.les.l1.ok === true && v.staat.les.l1.st === 2 && v.staat.pt === 40, 'voortgang opgeslagen in de ouderomgeving');
  ok(v && !v.staat.pin && !v.staat.gezin && !v.staat.code && !v.staat.toegang, 'pincode en sleutel blijven op het apparaat');
  ok((await q('select count(*)::int n from public.leer_events where kind_id = $1', [kind]))[0].n === 3, 'antwoorden opgeslagen');
  ok(await page.evaluate(() => outbox().length) === 0, 'outbox leeg na opslaan');

  // tweede apparaat krijgt de voortgang
  await q("insert into prive.koppelcodes(hash, kind_id, app, verloopt) values ($1, $2, 'typen', now() + interval '15 minutes')", [await sha256('JKLMNPQR'), kind]);
  const ctx2 = await browser.newContext({ bypassCSP: true }); await ctx2.addInitScript(p => { window.GEZIN_URL = 'http://127.0.0.1:' + p; }, API_POORT);
  const p2 = await ctx2.newPage();
  await p2.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=JKLM-NPQR'); /* koppelt vanzelf */
  await p2.waitForFunction(() => document.body.dataset.scherm === 'home');
  ok(await p2.evaluate(() => lesKlaar('l1') && !lesKlaar('l2') && S.pt === 40 && !S.pin), 'tweede apparaat: zelfde voortgang (zonder pincode)');
  await p2.evaluate(() => { lesResultaat('l2', { apm: 30, nk: 95 }); bewaar(); return sync(); });
  await page.evaluate(() => { if (SCHERM !== 'home') go('home'); document.querySelector('#app').insertAdjacentHTML('beforeend', '<i id="oudmerk"></i>'); return sync(); });
  ok(await page.evaluate(() => SCHERM === 'home' && !document.querySelector('#oudmerk')), 'startscherm opnieuw getekend na binnengekomen voortgang');
  ok(await page.evaluate(() => lesKlaar('l2') && lesKlaar('l1') && S.pin === '1234'), 'eerste apparaat haalt de nieuwe voortgang op');
  await ctx2.close();

  // abonnement stopt
  await q("update public.abonnementen set status = 'opgezegd', betaald_tot = now() - interval '1 hour' where ouder_id = $1", [ouder]);
  await page.evaluate(() => { lesResultaat('l3', { apm: 30, nk: 95 }); bewaar(); return sync(); });
  await page.waitForFunction(() => document.body.dataset.scherm === 'gezinGesloten');
  ok(true, 'abonnement gestopt: pauzescherm');
  ok(await page.evaluate(() => outbox().length) === 1, 'antwoord blijft op het apparaat bewaard');
  await page.evaluate(() => go('les', 'l4'));
  ok(await page.evaluate(() => document.body.dataset.scherm) === 'gezinGesloten', 'oefenen geblokkeerd');
  await page.reload(); await page.waitForFunction(() => document.body.dataset.scherm === 'gezinGesloten');
  ok(true, 'ook na herladen geblokkeerd');

  // weer betaald
  await q("update public.abonnementen set status = 'actief', betaald_tot = now() + interval '1 month' where ouder_id = $1", [ouder]);
  await page.click('#gzOpnieuw'); await page.waitForFunction(() => document.body.dataset.scherm === 'home');
  ok(true, 'abonnement weer actief: verder oefenen');
  ok((await q('select count(*)::int n from public.leer_events where kind_id = $1', [kind]))[0].n === 5, 'bewaard antwoord alsnog verstuurd');

  // ouderhoek toont de koppeling
  await page.click('[data-kop=ouder]'); for (const k of '1234') await page.click('[data-p="' + k + '"]');
  ok((await page.textContent('#app')).includes('Gekoppeld als'), 'ouderhoek toont het ouderaccount');

  // ontkoppeld door de ouder
  await q('update public.apparaten set ingetrokken = now()');
  await page.evaluate(() => { bewaar(); return sync(); });
  ok(await page.evaluate(() => SCHERM === 'gezinGesloten' && S.toegang.status === 'ontkoppeld'), 'ingetrokken apparaat: pauzescherm, oefenen stopt');
} finally { await browser.close(); api.close(); web.kill(); }
console.log(`\nOuderomgeving in Typen op Niveau: ${goed} goed, ${fouten} fout.`);
process.exit(fouten ? 1 : 0);
