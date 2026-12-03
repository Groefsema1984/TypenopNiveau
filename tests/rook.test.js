// Rooktest in een echte browser (Playwright): start de app, typ alle 37 lessen helemaal door met het toetsenbord,
// doe de snelheidstest, woordenregen, een diploma-examen en open de ouderhoek. Faalt bij elke JavaScript-fout.
// Gebruik: node tests/rook.test.js   (schermafbeeldingen in $TYPEN_SCHERM, standaard /tmp)
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8789, root = path.join(__dirname, '..'), MAP = process.env.TYPEN_SCHERM || '/tmp';
const wacht = ms => new Promise(r => setTimeout(r, ms));
async function typAlles(p) {
  // typt de huidige oefentekst helemaal, met af en toe een tikfout
  const tekst = await p.evaluate(() => TYP && TYP.tekst);
  for (let i = 0; i < tekst.length; i++) {
    if (i === 3) await p.keyboard.type('#'.charCodeAt(0) === tekst.charCodeAt(i) ? '$' : '#');
    const c = tekst[i]; if (c === '\n') await p.keyboard.press('Enter'); else await p.keyboard.type(c);
  }
}
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await wacht(800);
  const b = await chromium.launch(); const fouten = [];
  try {
    for (const breed of [1280, 390]) {
      const p = await b.newPage({ viewport: { width: breed, height: 900 } });
      await p.addInitScript(() => { window.GEZIN_URL = ''; });   // zonder ouderomgeving: alles open
      p.on('pageerror', e => fouten.push(breed + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') fouten.push(breed + ': ' + m.text()); });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      // voorpagina (format A): filmpje en zes schermafbeeldingen, daarna via "Begin gratis" naar het welkomscherm
      if (await p.evaluate(() => SCHERM) !== 'voorpagina') throw new Error(breed + ': start niet op de voorpagina');
      const vp = await p.evaluate(() => ({ film: !!document.querySelector('#filmpje video source[src="media/promo-typen.mp4"]'), n: document.querySelectorAll('.vpschermen img').length, breed: document.documentElement.scrollWidth }));
      if (!vp.film || vp.n !== 6) throw new Error(breed + ': voorpagina mist filmpje of schermen ' + JSON.stringify(vp));
      if (vp.breed > breed) throw new Error(breed + ': voorpagina is breder dan het scherm (' + vp.breed + ')');
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-voorpagina.png'), fullPage: true });
      await p.click('#vpBegin'); await wacht(150);
      if (breed === 390) await p.click('[data-doel="vo"]');
      await p.fill('#nm', 'Test'); await p.click('#ok'); await wacht(200);
      if (breed === 390) await p.evaluate(() => { S.open = true; bewaar(); });
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-home-leeg.png'), fullPage: true });
      const lessen = await p.evaluate(() => LESSEN.map(l => l.id));
      for (const id of (breed === 1280 ? lessen : ['l1', 'l19', 'l35', 'l36'])) {
        // nieuw niveau op slot: eerst de niveautoets van het vorige niveau
        if (!(await p.evaluate(id => lesOpen(id), id))) {
          const nv = await p.evaluate(id => LES[id].nv - 1, id);
          await p.evaluate(nv => go('niveautoets', nv), nv); await wacht(50);
          if (nv === 1) await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-niveautoets.png'), fullPage: true });
          await p.click('#ntStart'); await wacht(50); await typAlles(p); await wacht(100);
          if (!(await p.$('#ntVolg'))) fouten.push(breed + ': niveautoets ' + nv + ' niet gehaald: ' + await p.evaluate(() => document.querySelector('.einde') && document.querySelector('.einde').innerText.replace(/\n/g, ' ')));
          if (await p.$('#fv')) await p.click('#fv');
        }
        await p.evaluate(id => go('les', id), id); await wacht(50);
        if (id === 'l1' || id === 'l19') await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-intro-' + id + '.png'), fullPage: true });
        await p.click('#lesStart'); await wacht(50);
        for (let stap = 0; stap < 8; stap++) {
          if (await p.$('.einde')) break;
          if (await p.$('.snelvraag')) {
            for (let k = 0; k < 20 && !(await p.$('.einde')); k++) { const t = await p.evaluate(() => document.querySelector('.snelvraag span').textContent.slice(-1).toLowerCase()); await p.keyboard.press('Control+' + t); await wacht(10); }
            break;
          }
          if (stap === 0 && (id === 'l1' || id === 'l36')) { await p.keyboard.type('f'); await wacht(30); await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-typen-' + id + '.png') }); }
          await typAlles(p); await wacht(60);
          if (await p.$('#tsVerder')) { await p.keyboard.press('Enter'); await wacht(60); }
        }
        await wacht(60);
        const ok = await p.evaluate(id => lesKlaar(id), id);
        if (!ok) fouten.push(breed + ': les ' + id + ' niet gehaald: ' + await p.evaluate(() => document.querySelector('.einde') && document.querySelector('.einde').innerText.replace(/\n/g, ' ')));
        if (await p.$('#fv')) await p.click('#fv');
      }
      // trainingen: herhalingsronde, foutloos (5 regels, en een fout = opnieuw), snelheidstrainer
      await p.evaluate(() => go('herhaal')); await wacht(50); await typAlles(p); await wacht(80);
      assert.ok(await p.$('#tsVerder'), 'herhalingsronde klaar');
      await p.evaluate(() => go('foutloos')); await wacht(50); await p.keyboard.type('#'); await wacht(900);
      assert.ok(await p.evaluate(() => SCHERM === 'foutloos' && FOUTLOOS_REEKS === 0 && TYP && TYP.i === 0), 'foutloos: na een fout opnieuw');
      for (let k = 0; k < 5; k++) { const t = await p.evaluate(() => TYP.tekst); await p.keyboard.type(t); await wacht(120); }
      assert.ok(await p.$('#flNog'), 'foutloos: vijf regels gehaald');
      if (await p.$('#fv')) await p.click('#fv');
      await p.evaluate(() => go('haas')); await wacht(50); { const t = await p.evaluate(() => TYP.tekst); await p.keyboard.type(t.slice(0, 20)); await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-haas.png') }); await p.keyboard.type(t.slice(20)); } await wacht(100);
      assert.ok(await p.$('#tsVerder'), 'snelheidstrainer klaar');
      await p.evaluate(() => go('medailles')); await wacht(50); await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-medailles.png'), fullPage: true });
      // snelheidstest (60 s) versneld: klok vooruit zetten
      await p.evaluate(() => go('snel')); await wacht(50); await p.keyboard.type('Het'); await wacht(50);
      await p.evaluate(() => { TYP.start -= 61000; }); await wacht(400);
      assert.ok(await p.$('#tsVerder'), 'snelheidstest stopt na een minuut');
      // woordenregen
      await p.evaluate(() => go('regen')); await wacht(1500);
      const w = await p.evaluate(() => TYP.G.woorden[0] && TYP.G.woorden[0].w); if (w) await p.keyboard.type(w); await wacht(100);
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-regen.png') });
      assert.ok(await p.evaluate(() => TYP.G.raak) >= (w ? 1 : 0), 'woordenregen: woord weggetypt');
      await p.evaluate(() => { TYP.G.levens = 1; TYP.G.woorden.forEach(x => x.y = 9999); }); await wacht(300);
      if (await p.$('#rgThuis')) await p.click('#rgThuis');
      if (breed === 1280) {
        // diploma A: tekst helemaal typen, klok op het eind
        await p.evaluate(() => go('diploma', 'A')); await p.click('#dpStart'); await wacht(50);
        const t = await p.evaluate(() => TYP.tekst.slice(0, 400)); await p.keyboard.type(t); await p.evaluate(() => { TYP.start = Date.now() - 119900; }); await wacht(500);
        await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-diploma-uitslag.png') });
        if (await p.$('#fv')) await p.click('#fv');
        if (await p.$('#dpCert2')) { await p.click('#dpCert2'); await wacht(200); await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-certificaat.png'), fullPage: true }); }
        else fouten.push('diploma A niet gehaald');
      }
      await p.evaluate(() => go('home')); await wacht(100);
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-home.png'), fullPage: true });
      await p.click('#ouderknop'); for (const k of '1234') await p.click('[data-p="' + k + '"]'); await wacht(200);
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-ouders.png'), fullPage: true });
      await p.evaluate(() => go('houding')); await wacht(100);
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-houding.png'), fullPage: true });
      const breder = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      assert.ok(!breder, breed + ': pagina is breder dan het scherm');
      await p.close();
    }
    // proefles: zonder koppeling (bij de lancering) is alleen les 1 open, de rest toont het kopen-scherm
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('proefles: ' + e.message));
      await p.addInitScript(() => { window.GEZIN_URL = ''; window.TYPEN_SLOT = true; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.click('#vpBegin'); await wacht(100); await p.fill('#nm', 'Proef'); await p.click('#ok'); await wacht(150);
      const r = await p.evaluate(() => { const uit = {}; for (const [s, a] of [['les', 'l1'], ['les', 'l2'], ['haas'], ['snel'], ['niveautoets', 1], ['home']]) { go(s, a); uit[s + (a || '')] = SCHERM; } return uit; });
      const moet = { lesl1: 'les', lesl2: 'kopen', haas: 'kopen', snel: 'kopen', niveautoets1: 'kopen', home: 'home' };
      for (const k in moet) if (r[k] !== moet[k]) throw new Error('proefles: ' + k + ' gaf ' + r[k] + ', verwacht ' + moet[k]);
      await p.evaluate(() => go('kopen')); await p.screenshot({ path: path.join(MAP, 'typen-kopen.png') });
      if (!(await p.$('a[href="https://op-niveau.nl/account.html?kopen=typen"]'))) throw new Error('proefles: kopen-link ontbreekt');
      await p.close();
    }
  } finally { await b.close(); srv.kill(); }
  assert.deepStrictEqual(fouten, [], fouten.join('\n'));
  console.log('rooktest geslaagd');
})().catch(e => { console.error(e.message); process.exit(1); });
