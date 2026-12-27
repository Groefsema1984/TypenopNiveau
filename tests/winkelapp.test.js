// De Op Niveau-app uit de App Store en Google Play (user-agent "OpNiveauApp"): na het koppelen terug naar op-niveau.nl,
// geen voorpagina met prijzen, knop "Alle vakken" op het beginscherm. Gebruik: node tests/winkelapp.test.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8798, root = path.join(__dirname, '..');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = [];
  try {
    const ctx = await b.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 OpNiveauApp', viewport: { width: 390, height: 844 } });
    // op-niveau.nl en de server nabootsen
    await ctx.route('https://op-niveau.nl/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>op-niveau</title>' }));
    await ctx.route('https://pgdnappzbdlukhtjpkhk.supabase.co/**', r => r.fulfill({ status: 200, contentType: 'application/json',
      body: JSON.stringify({ id: 'k1', code: 'X', naam: 'Kim', klas: 6, staat: null, toegang: { ok: true, tot: Date.now() + 864e5 } }) }));
    const p = await ctx.newPage();
    p.on('pageerror', e => fouten.push(e.message));
    // 1. zonder koppeling: de voorpagina (met prijzen) wordt overgeslagen, terug naar alle vakken
    await p.goto('http://localhost:' + POORT + '/');
    await p.waitForURL(/op-niveau\.nl\/app\//); assert(p.url().includes('winkel=1'));
    // 1b. knop 'Ik heb een koppelcode' in de app: ?koppelen=1 opent het koppelscherm, na koppelen terug
    await p.goto('http://localhost:' + POORT + '/?koppelen=1&terug=' + encodeURIComponent('https://op-niveau.nl/app/?winkel=1&gekoppeld=x'));
    await p.waitForSelector('#gzCode');
    assert(await p.evaluate(() => ![...document.querySelectorAll('a[href]')].some(a => a.offsetParent && /prijzen|account\.html|aanmelden|kopen/.test(a.getAttribute('href')))), 'koppelscherm: geen links naar prijzen, portaal of aanmelden');
    await p.fill('#gzCode', 'ABCD-EFGH'); await p.click('#gzStart');
    await p.waitForURL(/op-niveau\.nl\/app\/\?winkel=1&gekoppeld=x/, { timeout: 10000 });
    await ctx.clearCookies(); await p.goto('http://localhost:' + POORT + '/'); await p.evaluate(() => localStorage.clear()); await p.evaluate(() => sessionStorage.clear());
    // 2. koppellink met terug-adres: koppelen en daarna terug naar de koppelpagina
    const terug = 'https://op-niveau.nl/koppel.html#n=Kim&volgende=1';
    await p.goto('http://localhost:' + POORT + '/?koppel=ABCD-EFGH&terug=' + encodeURIComponent(terug));
    await p.waitForURL(u => String(u).startsWith('https://op-niveau.nl/koppel.html'), { timeout: 10000 });
    // 3. nu gekoppeld: beginscherm met de knop "Alle vakken", geen beginscherm-uitleg
    await p.goto('http://localhost:' + POORT + '/'); await p.waitForTimeout(800);
    assert.equal(await p.evaluate(() => document.body.dataset.scherm), 'home');
    assert(await p.isVisible('#opnAlle'), 'knop Alle vakken zichtbaar');
    assert.match(await p.getAttribute('#opnAlle', 'href'), /^https:\/\/op-niveau\.nl\/app\/\?winkel=1&vg=[a-z]+~\d+~\d+~[\d.]+~\d+$/, 'knop Alle vakken neemt de voortgang mee');
    assert(await p.evaluate(() => inStoreApp() && alsApp()), 'winkel-app telt als app zonder betaalscherm');
    // 3b. Slimme Start (?slim=15): meteen Slim oefenen, knopje met de minuten
    await p.goto('http://localhost:' + POORT + '/?slim=15'); await p.waitForTimeout(1500);
    assert(await p.evaluate(() => SCHERM === 'oefen'), 'Slimme Start begint meteen met Slim oefenen');
    assert.match(await p.textContent('#opnSlim'), /Nog 15 minuten voor een ster/, 'Slimme Start: knopje met de minuten');
    await p.evaluate(() => sessionStorage.removeItem('opn-slim-tot'));
    // 3c. Slimme Start voor alle vakken: deel 1 herhalen (10 min), daarna door naar deel 2 in een ander vak
    await p.goto('http://localhost:' + POORT + '/?slim=10&deel=herhaal&volgend=Rekenen'); await p.waitForTimeout(1500);
    assert(await p.evaluate(() => SCHERM === 'oefen' || SCHERM === 'herhaal'), 'deel 1 (herhalen) begint meteen');
    assert.match(await p.textContent('#opnSlim'), /Deel 1 · herhalen · nog 10 min/, 'deel 1: knopje met de minuten');
    await p.evaluate(() => { sessionStorage.setItem('opn-slim-tot', String(Date.now() - 1000)); opnSchermNu = 'spel'; opnSlimBalk(); });
    assert.match(await p.textContent('#opnSlim'), /Tijd is om/, 'tijd om midden in een ronde: eerst afmaken (keuring 16 SR18)');
    await p.evaluate(() => { opnSchermNu = 'home'; opnSlimBalk(); });
    assert.match(await p.textContent('#opnSlim'), /Klaar! Naar deel 2/, 'na deel 1: door naar deel 2');
    assert.match(await p.getAttribute('#opnSlim', 'href') || '', /verder=1/, 'deel 2 gaat via het startscherm');
    assert(await p.evaluate(() => typeof OPN_VAK.voortgang().h === 'number'), 'voortgang telt wat klaarstaat om te herhalen');
    await p.evaluate(() => ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)));
    // 4. al gekoppeld en weer een koppellink in de keten: meteen door naar het terug-adres
    await p.goto('http://localhost:' + POORT + '/?koppel=ABCD-EFGH&terug=' + encodeURIComponent(terug));
    await p.waitForURL(u => String(u).startsWith('https://op-niveau.nl/koppel.html'), { timeout: 10000 });
    // 5. een vreemd terug-adres wordt genegeerd
    const p2 = await ctx.newPage();
    await p2.goto('http://localhost:' + POORT + '/?terug=' + encodeURIComponent('https://boos.example/'));
    await p2.waitForTimeout(600); assert.equal(await p2.evaluate(() => OPN_TERUG), '');
    // 5b. gratis proefles (?test=1): zonder account één keer, daarna dicht zonder kooplinks
    const tc = await b.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 OpNiveauApp', viewport: { width: 390, height: 844 } });
    await tc.route('https://op-niveau.nl/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>op-niveau</title>' }));
    await tc.route(/supabase/, r => r.abort());
    const q = await tc.newPage(); q.on('pageerror', e => fouten.push(e.message));
    await q.goto('http://localhost:' + POORT + '/?test=1'); await q.waitForTimeout(2000);
    assert(await q.evaluate(() => S.opnTest && S.gestart && !S.naam && SCHERM === 'les'), 'test begint meteen, anoniem');
    await q.evaluate(() => { S.les.l1 = Object.assign({}, S.les.l1, { ok: true }); bewaar(); opnKnop('les'); }); await q.waitForTimeout(300);
    assert(await q.evaluate(() => !!localStorage.getItem('opn-test-typen')), 'uitslag bewaard op het apparaat');
    await q.evaluate(() => go('home')); await q.waitForTimeout(300);
    assert(await q.isVisible('#opnTestKoppel'), 'daarna dicht met koppelcode-knop');
    assert(!(await q.evaluate(() => [...document.querySelectorAll('a[href]')].some(a => a.offsetParent && /prijzen|account\.html|aanmelden|kopen/.test(a.getAttribute('href'))))), 'dicht: geen kooplinks');
    await q.goto('http://localhost:' + POORT + '/?test=1'); await q.waitForTimeout(1500);
    assert(await q.isVisible('#opnTestKoppel'), 'maar één keer per apparaat');
    await tc.close();
    // 6. gewone browser: niets anders
    const p3 = await b.newPage(); await p3.goto('http://localhost:' + POORT + '/'); await p3.waitForTimeout(800);
    assert.equal(await p3.$('#opnAlle'), null);
    assert.deepEqual(fouten, []);
    console.log('winkel-app: alles in orde');
  } catch (e) { console.error(e); process.exitCode = 1; }
  await b.close(); srv.kill();
})();
