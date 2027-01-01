// Rooktest in een echte browser (Playwright): start de app, typ alle 37 lessen helemaal door met het toetsenbord,
// doe de snelheidstest, woordenregen, een diploma-examen en open de ouderhoek. Faalt bij elke JavaScript-fout.
// Gebruik: node tests/rook.test.js   (schermafbeeldingen in $TYPEN_SCHERM, standaard /tmp)
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8789, root = path.join(__dirname, '..'), MAP = process.env.TYPEN_SCHERM || '/tmp';
const require_fs_exists = u => require('fs').existsSync(path.join(root, u, 'index.html'));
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
      await p.route(/\/functions\/v1\/stem/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: false, fout: 'test' }) }));   // voorleesstem: in de test de stem van het apparaat
      await p.route(/op-niveau\.nl\/uitleg\//, r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '[]' }));   // uitlegfilmpjes: in deze test geen films
      p.on('pageerror', e => fouten.push(breed + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') fouten.push(breed + ': ' + m.text()); });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      // voorpagina (format A): filmpje en zes schermafbeeldingen, daarna via "Begin gratis" naar het welkomscherm
      if (await p.evaluate(() => SCHERM) !== 'voorpagina') throw new Error(breed + ': start niet op de voorpagina');
      const vp = await p.evaluate(() => ({ film: !!document.querySelector('#filmpje video source[src="media/promo-typen.mp4"]'), n: document.querySelectorAll('.vpschermen img').length, breed: document.documentElement.scrollWidth }));
      if (!vp.film || vp.n !== 6) throw new Error(breed + ': voorpagina mist filmpje of schermen ' + JSON.stringify(vp));
      if (vp.breed > breed) throw new Error(breed + ': voorpagina is breder dan het scherm (' + vp.breed + ')');
      { const meer = await p.evaluate(() => [...document.querySelectorAll('.vpmeer a')].map(a => a.getAttribute('href')));
        if (meer.length !== 8) throw new Error(breed + ': voorpagina mist links naar de infopagina\'s ' + meer.join());
        for (const u of meer) if (!require_fs_exists(u)) throw new Error('link naar niet-bestaande pagina ' + u); }
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-voorpagina.png'), fullPage: true });
      // kop en "Al een account?" zoals de andere apps: Inloggen en Aanmelden op op-niveau.nl, geen ouderportaal
      const kop = await p.evaluate(() => ({ kop: [...document.querySelectorAll('#profiel a')].map(a => a.textContent + '|' + a.getAttribute('href')), tekst: document.body.innerText, koppel: !!document.querySelector('#vpKoppel') }));
      if (kop.kop.join() !== 'Inloggen|https://op-niveau.nl/account.html,Aanmelden|https://op-niveau.nl/account.html?aanmelden=1') throw new Error(breed + ': kop ' + kop.kop.join());
      if (/ouderportaal|inloggen leerling|€/i.test(kop.tekst) || !kop.koppel) throw new Error(breed + ': voorpagina noemt ouderportaal of een bedrag, of mist de koppellink');
      await p.click('#vpBegin'); await wacht(150);
      if (breed === 390) await p.click('[data-doel="vo"]');
      await p.click('#ok'); await wacht(200);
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
      { const t = await p.evaluate(() => TYP.tekst); await p.keyboard.type(t); await wacht(120); }
      { const t = await p.evaluate(() => TYP.tekst); await p.keyboard.type('#'); await wacht(900);
        assert.ok(await p.evaluate(t0 => SCHERM === 'foutloos' && FOUTLOOS_REEKS === 1 && TYP.tekst === t0, t), 'foutloos: een fout kost alleen die regel (kwaliteitscontrole 1-1-2027)'); }
      for (let k = 0; k < 4; k++) { const t = await p.evaluate(() => TYP.tekst); await p.keyboard.type(t); await wacht(120); }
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
      // pauze met Esc: woorden staan stil, Verder gaat door; levens ook als getal voor de schermlezer
      await p.focus('#vang'); await p.keyboard.press('Escape'); await wacht(100);
      const pz = await p.evaluate(() => ({ pauze: !!TYP.G.pauze, zicht: !document.querySelector('#rgPz').hidden, y: TYP.G.woorden.map(x => x.y).join() }));
      await wacht(400); const pz2 = await p.evaluate(() => TYP.G.woorden.map(x => x.y).join());
      assert.ok(pz.pauze && pz.zicht && pz.y === pz2, 'woordenregen: pauze met Esc ' + JSON.stringify(pz));
      await p.click('#rgVerder'); await wacht(100); assert.ok(!(await p.evaluate(() => TYP.G.pauze)), 'woordenregen: verder na pauze');
      assert.ok(await p.evaluate(() => !document.querySelector('#rgL') && /^\d:\d\d$/.test(document.querySelector('#rgT').textContent)), 'woordenregen: geen levens, wel een klok (strenge variant)');
      await p.evaluate(() => { TYP.G.levens = 1; TYP.G.woorden.forEach(x => x.y = 9999); }); await wacht(300);
      if (await p.$('#rgThuis')) await p.click('#rgThuis');
      // letterparen (training + kaart op het overzicht) en eigen tekst
      await p.evaluate(() => go('home')); await wacht(50);
      assert.ok(await p.$('#naarParen') && (breed !== 1280 || await p.$('#naarEigen')), breed + ': letterparen of eigen tekst ontbreekt op het overzicht');
      await p.evaluate(() => go('paren')); await wacht(50); await typAlles(p); await wacht(80);
      assert.ok(await p.$('#tsVerder') && await p.evaluate(() => Object.keys(S.lp).length >= 3), breed + ': letterparen geoefend en gemeten');
      if (breed === 390) await p.evaluate(() => { S.les.l23 = { ok: true, st: 1 }; });
      await p.evaluate(() => go('eigen')); await wacht(50); await p.click('#eigenStart'); assert.ok(await p.$('#eigenMelding .melding'), 'eigen tekst: lege tekst geeft melding');
      await p.fill('#eigenTekst', 'Mijn spreekbeurt gaat over de “walvis”. Hij is één van de grootste dieren – echt waar!'); await p.click('#eigenStart'); await wacht(50);
      { const t = await p.evaluate(() => TYP.tekst); assert.strictEqual(t, 'Mijn spreekbeurt gaat over de "walvis". Hij is één van de grootste dieren - echt waar!'); await p.keyboard.type(t); await wacht(80); }
      assert.ok(await p.$('#tsVerder'), 'eigen tekst klaar');
      assert.ok(!(await p.evaluate(() => JSON.stringify(S) + localStorage.getItem(SLEUTEL))).includes('walvis'), 'eigen tekst wordt niet bewaard');
      if (breed === 1280) {
        // onderhoud na de laatste les: weekronde van vier stukjes
        await p.evaluate(() => go('home')); await wacht(50); await p.click('#naarWeek'); await wacht(50);
        for (let k = 0; k < 3; k++) { await typAlles(p); await wacht(80); await p.keyboard.press('Enter'); await wacht(80); }
        await p.keyboard.type('Het'); await p.evaluate(() => { TYP.start -= 61000; }); await wacht(500);
        assert.ok(await p.$('#wkThuis') && await p.evaluate(() => !!S.onderhoud[weekSleutel()]), 'weekronde klaar en bewaard');
        await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-weekronde.png'), fullPage: true });
        if (await p.$('#fv')) await p.click('#fv');
        // proefexamen A: telt niet mee, het echte examen krijgt daarna een andere tekst
        await p.evaluate(() => go('diploma', 'A')); await p.click('#dpProef'); await wacht(50);
        const pt = await p.evaluate(() => TYP.tekst.slice(0, 400)); await p.keyboard.type(pt); await p.evaluate(() => { TYP.start = Date.now() - 119900; }); await wacht(500);
        assert.ok(await p.evaluate(() => document.querySelector('.einde h1').textContent === 'Je zou geslaagd zijn!' && !S.diplomas.A && !!document.querySelector('#pfEcht')), breed + ': proefexamen telt niet mee');
        await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-proefexamen.png') });
        if (await p.$('#fv')) await p.click('#fv');
        await p.click('#pfEcht'); await wacht(50); await p.click('#dpStart'); await wacht(50);
        assert.ok(await p.evaluate(s => TYP.tekst.slice(0, 60) !== s, pt.slice(0, 60)), breed + ': echt examen met een andere tekst dan het proefexamen');
        await p.evaluate(() => go('home'));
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
      await p.click('[data-kop=ouder]'); for (const k of '1234') await p.click('[data-p="' + k + '"]'); await wacht(200);
      // Voor ouders: "Zo oefende" (week/maand) en "Zo groeit" (aanslagen per minuut), zoals Rekenen en Taal
      { const og = await p.evaluate(() => ({ staaf: document.querySelectorAll('#ogStaaf rect').length, tekst: document.body.textContent }));
        if (og.staaf !== 7 || !og.tekst.includes('Zo oefende') || !og.tekst.includes('Zo groeit')) throw new Error(breed + ': oudergrafiek ' + og.staaf);
        await p.click('.og-knop[data-m="maand"]'); if (await p.evaluate(() => document.querySelectorAll('#ogStaaf rect').length) !== 30) throw new Error(breed + ': maand toont geen 30 dagen');
        const lijn = await p.evaluate(() => { const d = n => vandaag(Date.now() - n * 864e5); S.apmDag = { [d(9)]: 40, [d(5)]: 55, [d(1)]: 70 }; go('ouder'); return document.querySelectorAll('.og-groei circle').length; });
        if (lijn < 3) throw new Error(breed + ': groeilijn heeft ' + lijn + ' punten'); }
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-ouders.png'), fullPage: true });
      await p.evaluate(() => go('houding')); await wacht(100);
      await p.screenshot({ path: path.join(MAP, 'typen-' + breed + '-houding.png'), fullPage: true });
      const breder = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      assert.ok(!breder, breed + ': pagina is breder dan het scherm');
      await p.close();
    }
    // instaptoets: niveau 1 en 2 goed, niveau 3 met veel fouten; daarna verder bij les 13. Kijkmeter geeft een blindronde.
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('instap: ' + e.message));
      await p.route(/op-niveau\.nl\/uitleg\//, r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.click('#vpBegin'); await wacht(100); await p.click('#ok'); await wacht(150);
      assert.ok(await p.$('#naarInstap'), 'instap: kaart op het lege overzicht');
      await p.click('#naarInstap'); await p.click('#inStart'); await wacht(50);
      for (const nv of [1, 2]) { assert.strictEqual(await p.evaluate(() => document.querySelector('.stappen .nu').textContent), 'Niveau ' + nv); await typAlles(p); await wacht(900); }
      { const t = await p.evaluate(() => TYP.tekst); for (const c of t) { await p.keyboard.type(c === 'q' ? 'w' : 'q'); await p.keyboard.type(c); } } await wacht(200);
      const u = await p.evaluate(() => document.querySelector('.einde h1').textContent);
      assert.strictEqual(u, 'Jij begint bij niveau 3', 'instap: uitslag ' + u);
      await p.screenshot({ path: path.join(MAP, 'typen-instap-uitslag.png') });
      await p.click('#inNeem'); await wacht(100);
      assert.ok(await p.evaluate(() => SCHERM === 'les' && lesKlaar('l12') && ntGehaald(2) && !lesKlaar('l13') && S.instap.nv === 2), 'instap: verder bij les 13');
      await p.evaluate(() => go('home')); assert.ok(!(await p.$('#naarInstap')), 'instap: kaart weg na de toets');
      // "Meer over Typen" (?uitleg=1): altijd de uitlegpagina, ook met een bijnaam; de startknop gaat dan naar het overzicht
      await p.evaluate(() => bewaar()); await p.goto('http://127.0.0.1:' + POORT + '/?uitleg=1'); await wacht(300);
      assert.ok(await p.evaluate(() => SCHERM === 'voorpagina' && begonnen() && document.querySelector('#vpBegin').textContent === 'Verder met typen'), 'uitleg: voorpagina ook met bijnaam');
      await p.click('#vpBegin'); await wacht(80); assert.ok(await p.evaluate(() => SCHERM === 'home'), 'uitleg: verder met typen gaat naar het overzicht');
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300); assert.ok(await p.evaluate(() => SCHERM === 'home'), 'zonder uitleg=1: gewoon het overzicht');
      // kwaliteitsadvies 12-12: route naar B, pauze-oefening, dossiergetallen en melding bij een tablet zonder toetsenbord
      await p.evaluate(() => { S.diplomas = Object.assign({}, S.diplomas, { A: { t: Date.now(), apm: 80, nk: 92 } }); delete S.diplomas.B; delete S.diplomas.C; go('home'); }); await wacht(50);
      assert.ok(await p.evaluate(() => /Op weg naar (diploma|certificaat) B/.test(document.querySelector('#app').textContent)), 'route: kaart op weg naar B na diploma A');
      assert.ok(await p.evaluate(() => { const x = (opnDossierVak() || {}).x || {}; return x.dip === 1 && typeof x.apm === 'number' && typeof x.bt === 'number'; }), 'dossier: vakgetallen van Typen');
      await p.evaluate(() => { PAUZE.laatst = Date.now(); PAUZE.start = Date.now() - 21 * 60000; PAUZE.gemeld = false; pauzeCheck(0); }); await wacht(1100);
      assert.ok(await p.evaluate(() => /vuist/.test((document.querySelector('.pauze') || {}).textContent || '')), 'pauze: oefening voor handen en polsen');
      await p.evaluate(() => { document.querySelectorAll('.pauze').forEach(f => f.remove()); delete S.diplomas.A; });
      await p.evaluate(() => { window._mm = window.matchMedia; window.matchMedia = q => ({ matches: /coarse/.test(q) }); S.tbOk = false; go('les', 'l2'); }); await wacht(80);
      if (await p.$('#lesStart')) { await p.click('#lesStart'); await wacht(50); }
      assert.ok(await p.$('.tbmelding'), 'tablet zonder toetsenbord: melding');
      await p.click('.tbmelding button'); assert.ok(await p.evaluate(() => S.tbOk === true && !document.querySelector('.tbmelding')), 'melding weg na "Ik heb een los toetsenbord"');
      // iPad Pro met los toetsenbord: de melding verdwijnt bij de eerste echte toets (dubbelcheck 14-12)
      await p.evaluate(() => { S.tbOk = false; go('home'); go('les', 'l2'); }); await wacht(80); await p.click('#lesStart').catch(() => {}); await wacht(80);
      assert.ok(await p.$('.tbmelding'), 'tablet: melding opnieuw zichtbaar');
      await p.keyboard.press('f'); await wacht(50);
      assert.ok(await p.evaluate(() => S.tbOk === true && !document.querySelector('.tbmelding')), 'los toetsenbord: melding weg na een echte toets');
      await p.evaluate(() => { window.matchMedia = window._mm; go('home'); });
      // ronde 9: lastige toetsen na de les + knop om ze meteen te oefenen
      await p.evaluate(() => lesEinde('l13', { apm: 40, nk: 80, ms: 60000, tekens: 50, misslagen: 10, lengte: 50, kijk: 0, kijkKans: 0, kijkToetsen: [], verbeterd: 0, open: 0, lastig: ['e', 'r'] })); await wacht(50);
      assert.ok(await p.evaluate(() => document.querySelectorAll('.lastig li').length === 2 && /linkermiddelvinger/.test(document.querySelector('.lastig').textContent)), 'lastige toetsen met vinger na de les');
      await p.click('#oefLastig'); await wacht(80);
      assert.ok(await p.evaluate(() => SCHERM === 'oefen' && /e/.test(document.querySelector('h2').textContent) && TYP.tekst.length > 20), 'oefen deze toetsen start');
      await p.evaluate(() => go('home'));
      // los toetsenbord op de iPad: zonder focus in het typvak komen de toetsen toch aan (12-12)
      await p.evaluate(() => { go('les', 'l2'); }); await p.click('#lesStart'); await wacht(50);
      { await p.evaluate(() => { document.querySelector('#vang').blur(); document.body.focus(); }); const t = await p.evaluate(() => TYP.tekst);
        assert.ok(await p.evaluate(() => document.activeElement !== document.querySelector('#vang')), 'ipad: typvak zonder focus');
        await p.keyboard.type(t.slice(0, 3)); await wacht(30);
        assert.ok(await p.evaluate(() => TYP.i === 3 && TYP.mis.size === 0 && document.activeElement === document.querySelector('#vang')), 'ipad: toetsen zonder focus tellen mee en de focus staat daarna goed'); }
      await p.evaluate(() => go('home'));
      // verder waar je bleef (ronde 12): na stap 1 stoppen, dan biedt de les 'Verder bij stap 2' aan
      await p.evaluate(() => { localStorage.removeItem('typen-lesplek'); go('les', 'l3'); }); await p.click('#lesStart'); await wacht(50);
      { const t1 = await p.evaluate(() => LAATSTE_TEKST); await typAlles(p); await wacht(60); await p.click('#stop').catch(() => {}); await p.evaluate(() => go('les', 'l3')); await wacht(50);
        assert.ok(await p.$('#tipVoor'), 'lestip heeft een voorleesknop'); await p.click('#tipVoor'); await wacht(30);
        assert.ok(await p.evaluate(() => /Verder bij stap 2/.test(document.querySelector('#lesStart').textContent) && !!document.querySelector('#lesOpnieuw')), 'plek: verder bij stap 2');
        await p.click('#lesStart'); await wacht(50);
        assert.ok(await p.evaluate(t1 => document.querySelector('.stappen .ok') && LAATSTE_TEKST !== t1, t1), 'plek: les gaat verder bij stap 2');
        await p.evaluate(() => go('les', 'l3')); await p.click('#lesOpnieuw'); await wacht(50);
        assert.ok(await p.evaluate(t1 => !document.querySelector('.stappen .ok'), t1), 'plek: opnieuw beginnen start bij stap 1');
        await p.evaluate(() => { localStorage.removeItem('typen-lesplek'); go('home'); }); }
      // opfrissen na een pauze (ronde 13): na 7+ dagen zonder oefenen een kaart op het overzicht, 2 minuten, overslaan kan
      await p.evaluate(() => { const o = S.tijd; window._tijd = o; const d = new Date(); d.setDate(d.getDate() - 9); S.tijd = { [vandaag(d.getTime())]: 600 }; try { sessionStorage.removeItem('typen-opfris-weg'); } catch (e) { } go('home'); }); await wacht(60);
      assert.ok(await p.$('#opfrisStart'), 'opfris: kaart na 9 dagen pauze');
      await p.click('#opfrisWeg'); await wacht(30); assert.ok(!(await p.$('.opfris')), 'opfris: overslaan haalt de kaart weg');
      await p.evaluate(() => go('home')); await wacht(40); assert.ok(!(await p.$('.opfris')), 'opfris: overgeslagen blijft weg in deze sessie');
      await p.evaluate(() => { sessionStorage.removeItem('typen-opfris-weg'); go('home'); }); await wacht(40); await p.click('#opfrisStart'); await wacht(60);
      assert.ok(await p.evaluate(() => SCHERM === 'opfris' && !!document.querySelector('#tsKlok') && TYP.tekst.length > 100), 'opfris: twee minuten met de klok');
      await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 3); S.tijd = { [vandaag(d.getTime())]: 600 }; go('home'); }); await wacht(40);
      assert.ok(!(await p.$('.opfris')), 'opfris: niet na 3 dagen');
      await p.evaluate(() => { S.tijd = window._tijd; go('home'); });
      // kijkmeter: lange aarzelingen bij bekende toetsen geven na de eerste stap een blindronde
      await p.evaluate(() => { for (const c of 'abcdefghijklmnopqrstuvwxyz;,./') S.k[c] = { g: 30, f: 0, ms: 7500, n: 30, s: 250 }; const o = lesStappen; lesStappen = id => { const st = o(id); st[0].tekst = drill(LES[id].nieuw, 90); return st; }; go('les', 'l13'); }); await p.click('#lesStart'); await wacht(50);
      { const t = await p.evaluate(() => TYP.tekst); for (const c of t) { await p.evaluate(() => { TYP.laatste -= 5000; if (!TYP.start) TYP.start = Date.now() - 1; }); await p.keyboard.type(c); } } await wacht(100);
      assert.ok(await p.$('.kijkmeter') && await p.$('.blindmelding'), 'kijkmeter en blindmelding zichtbaar');
      await p.screenshot({ path: path.join(MAP, 'typen-kijkmeter.png') });
      await p.keyboard.press('Enter'); await wacht(80);
      assert.ok(await p.evaluate(() => document.querySelector('h2').textContent === 'Blindronde' && document.querySelector('#tsHulp').hidden), 'blindronde zonder toetsenbord');
      await p.close();
    }
    // grote ronde 22-12 punt 5: diploma C met zelf verbeteren (Backspace) en netto snelheid
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('diploma C: ' + e.message));
      await p.route(/op-niveau\.nl\/uitleg\//, r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.evaluate(() => go('diploma', 'C'));
      assert.ok(await p.evaluate(() => /Verbeter hem met/.test(document.body.textContent)), 'diploma C: uitleg Backspace');
      await p.click('#dpStart'); await wacht(50);
      const t = await p.evaluate(() => TYP.tekst);
      const fout = t[0] === 'q' ? 'w' : 'q';
      await p.keyboard.type(fout + t.slice(1, 20));
      assert.ok(await p.$('.echtfout'), 'diploma C: foute letter blijft rood staan');
      for (let i = 0; i < 20; i++) await p.keyboard.press('Backspace');
      assert.ok(!(await p.$('.echtfout')), 'diploma C: na Backspace is de fout weg');
      // keuring 16 (T01/T02): rode letter tot het eind, dan nog een toets: geen fout, Backspace werkt, % goed nooit negatief
      await p.keyboard.type(fout + t.slice(1)); await p.keyboard.type('xy');
      assert.ok(await p.evaluate(() => TYP.i === TYP.tekst.length && TYP.mis.size === 1), 'diploma C: na het eind geen spookfout');
      for (let i = 0; i < 40; i++) await p.keyboard.press('Backspace');
      assert.ok(await p.evaluate(() => TYP.i === TYP.tekst.length - 40), 'diploma C: Backspace werkt na het eind');
      const nk = await p.evaluate(() => +document.querySelector('#tsNk').textContent);
      assert.ok(nk >= 0 && nk <= 100, 'diploma C: % goed tussen 0 en 100 (' + nk + ')');
      // netto en dubbel (keuring 16, T10): 1 open fout op 100 tekens telt niet mee voor de snelheid en dubbel bij % goed
      await p.evaluate(() => go('diploma', 'C')); await p.click('#dpStart'); await wacht(50);
      const t2 = await p.evaluate(() => TYP.tekst.slice(0, 100)), f2 = t2[0] === 'q' ? 'w' : 'q';
      await p.keyboard.type(f2 + t2.slice(1));
      const nk2 = await p.evaluate(() => +document.querySelector('#tsNk').textContent);
      assert.strictEqual(nk2, 98, 'diploma C: 1 open fout op 100 tekens geeft 98% goed');
      assert.ok(await p.evaluate(() => TYP.mis.size === 1 && TYP.i === 100), 'diploma C: netto telt 99 goede tekens');
      await p.close();
    }
    // grote ronde 22-12: zelfcheck houding één keer per dag, sneltoetsen op iPad
    {
      const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1' });
      const p = await ctx.newPage(); p.on('pageerror', e => fouten.push('ergo: ' + e.message));
      await p.addInitScript(() => { Object.defineProperty(navigator, 'platform', { get: () => 'iPad' }); });
      await p.route(/op-niveau\.nl\/uitleg\//, r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.evaluate(() => { S.gestart = true; S.naam = 'Test'; S.les = { l1: { ok: true }, l2: { ok: true } }; go('les', 'l2'); }); assert.ok(await p.$('#ergo'), 'ergo: zelfcheck bij les 2 (' + await p.evaluate(() => SCHERM) + ')');
      await p.click('#ergoOk'); assert.ok(!(await p.$('#ergo')), 'ergo: weg na Ik zit goed');
      await p.evaluate(() => go('les', 'l3')); assert.ok(!(await p.$('#ergo')), 'ergo: maar één keer per dag');
      await p.evaluate(() => go('les', 'l1')); assert.ok(!(await p.$('#ergo')), 'ergo: niet in de proefles (die heeft al een houdingstip)');
      await p.evaluate(() => { sneltoetsSessie(document.querySelector('#app'), SNELTOETSEN.slice(0, 2), () => {}); });
      assert.ok((await p.textContent('.snelapparaat')).includes('iPad'), 'sneltoetsen: tip voor de iPad');
      await p.evaluate(() => { sneltoetsSessie(document.querySelector('#app'), [{ k: 'y', wat: 'Opnieuw doen' }], () => { window._snelKlaar = 1; }); });
      assert.ok((await p.textContent('#snV')).includes('Shift + Z'), 'sneltoetsen: op een Mac/iPad is opnieuw doen Cmd Shift Z');
      await ctx.close();
      const ctx2 = await b.newContext({ viewport: { width: 1280, height: 800 }, userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 15917.71.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' });
      const p2 = await ctx2.newPage(); p2.on('pageerror', e => fouten.push('chromebook: ' + e.message));
      await p2.addInitScript(() => { window.GEZIN_URL = ''; });
      await p2.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p2.evaluate(() => { sneltoetsSessie(document.querySelector('#app'), SNELTOETSEN.slice(0, 2), () => {}); });
      assert.ok((await p2.textContent('.snelapparaat')).includes('Chromebook'), 'sneltoetsen: tip voor de Chromebook');
      await p2.evaluate(() => { sneltoetsSessie(document.querySelector('#app'), [{ k: 'y', wat: 'Opnieuw doen' }], () => {}); });
      assert.ok((await p2.textContent('#snV')).includes('Ctrl + Shift + Z'), 'sneltoetsen: op een Chromebook is opnieuw doen Ctrl Shift Z');
      await ctx2.close();
    }
    // grote ronde 22-12: typen in de vakken (vanaf les 23)
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('vakken: ' + e.message));
      await p.route(/op-niveau\.nl\/uitleg\//, r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.evaluate(() => { S.gestart = true; S.naam = 'Test'; S.les = {}; go('home'); });
      assert.ok(!(await p.$('#naarVakken')), 'vakken: dicht voor les 23');
      await p.evaluate(() => { S.les.l23 = { ok: true }; go('home'); });
      await p.click('#naarVakken'); await wacht(50);
      assert.strictEqual(await p.$$eval('.vakkeuze [data-vak]', x => x.length), 8, 'vakken: 8 vakken om uit te kiezen');
      await p.click('.vakkeuze [data-vak="2"]'); await wacht(50);
      const t = await p.evaluate(() => TYP.tekst); assert.ok(/Vaalserberg/.test(t), 'vakken: tekst van topo');
      await p.keyboard.type(t); await wacht(300);
      assert.ok(await p.$('#tsVerder'), 'vakken: uitslag na de tekst');
      await p.close();
    }
    // grote ronde 22-12: geen QWERTY (AZERTY) geeft één melding; na een test staat de snelheid ook in woorden per minuut
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('indeling: ' + e.message));
      await p.route(/op-niveau\.nl\/uitleg\//, r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.evaluate(() => { for (const [c, k] of [['KeyQ', 'a'], ['KeyW', 'z'], ['KeyA', 'q']]) document.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: k, bubbles: true })); });
      await wacht(50);
      assert.ok(await p.$('.indelingmelding'), 'indeling: melding bij AZERTY');
      await p.evaluate(() => { app().innerHTML = '<div id="typ"></div>'; tussenstand({ apm: 100, nk: 96, kijk: 0, kijkKans: 0 }, () => {}, () => {}); }).catch(() => {});
      assert.ok(await p.evaluate(() => /ongeveer 20 woorden per minuut/.test(document.body.textContent)), 'wpm naast apm');
      await p.close();
    }
    // verbeterslag 10-12: "Nee, nog niet" bij de instaptoets, accenten met een dode toets, pauzemelding na 20 minuten
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('accent: ' + e.message));
      await p.route(/op-niveau\.nl\/uitleg\//, r => r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.click('#vpBegin'); await wacht(100); await p.click('#ok'); await wacht(150);
      await p.click('#naarInstap'); await p.click('#inNee'); await wacht(100);
      assert.ok(await p.evaluate(() => SCHERM === 'les' && S.instap && S.instap.nv === 0), 'instap: nee, nog niet gaat naar les 1');
      await p.evaluate(() => { S.les.l23 = { ok: true, st: 1, apm: 0, nk: 0, n: 1 }; go('home'); }); await wacht(50);
      assert.ok(await p.$('#naarAccent'), 'accenten: knop op het overzicht na les 23');
      await p.click('#naarAccent'); await wacht(50);
      await p.evaluate(() => { PAUZE.laatst = Date.now(); PAUZE.start = Date.now() - 21 * 60000; });
      { const t = await p.evaluate(() => TYP.tekst); const acc = await p.evaluate(() => ACCENT);
        for (const c of t) { if (acc[c]) { await p.keyboard.type(acc[c].dood); await p.keyboard.type(acc[c].basis); } else if (c === '\n') await p.keyboard.press('Enter'); else await p.keyboard.type(c); } }
      await wacht(1100);
      assert.ok(await p.evaluate(() => S.accent === 1 && TYP.stats().nk === 100), 'accenten: met dode toets alles goed');
      assert.ok(await p.$('.feest.pauze'), 'pauzemelding na 20 minuten');
      await p.screenshot({ path: path.join(MAP, 'typen-pauze.png') });
      await p.click('#pzOk'); assert.ok(!(await p.$('.feest.pauze')), 'pauzemelding weg');
      // ronde 4: dagdoel-ring, "Echt typen" (fout blijft staan, verbeteren met Backspace) en de aangepaste norm in de dyslexiemodus
      await p.evaluate(() => { S.les.l28 = { ok: true, st: 1, apm: 0, nk: 0, n: 1 }; go('home'); }); await wacht(50);
      assert.ok(await p.evaluate(() => /getypt/.test(document.querySelector('.dagdoel').textContent) && !document.querySelector('.dagdoel svg') && !/op rij|Dagmissie/.test(document.querySelector('#app').textContent)), 'groei: oefentijd van vandaag zonder doel of reeks');
      assert.ok(await p.$('#naarEcht'), 'echt typen: knop na les 28');
      await p.click('#naarEcht'); await wacht(50);
      { const t = await p.evaluate(() => TYP.tekst); const fout = t[1] === 'q' ? 'z' : 'q';
        await p.keyboard.type(t[0]); await p.keyboard.type(fout); await p.keyboard.type(t[2]);
        const tus = await p.evaluate(() => ({ i: TYP.i, mis: TYP.mis.size, rood: document.querySelectorAll('.c.echtfout').length }));
        assert.ok(tus.i === 3 && tus.mis === 1 && tus.rood === 1, 'echt typen: fout blijft rood staan en je typt door ' + JSON.stringify(tus));
        await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace');
        assert.ok(await p.evaluate(() => TYP.i === 1 && TYP.mis.size === 0 && TYP.verbeterd === 1), 'echt typen: Backspace verbetert');
        for (const c of t.slice(1)) { if (c === '\n') await p.keyboard.press('Enter'); else await p.keyboard.type(c); } }
      await wacht(300);
      assert.ok(await p.evaluate(() => S.echt === 1 && /zelf verbeterd/.test(document.querySelector('.tussen p').textContent)), 'echt typen: klaar met 1 verbeterde fout');
      // ronde 2: luistertypen (stem zegt alleen de zin, de zin staat pas na het nakijken op het scherm) en zelf schrijven (niets bewaard)
      await p.evaluate(() => { window.__gezegd = []; aoedeLees = (st) => { window.__gezegd.push(st.map(x => x.t).join('|')); }; go('home'); }); await wacht(50);
      assert.ok(await p.$('#naarLuister') && await p.$('#naarSchrijf'), 'luistertypen en zelf schrijven op het overzicht');
      await p.click('#naarLuister'); await wacht(50);
      for (let k = 0; k < 5; k++) {
        await p.click('#lsLuister'); const zin = await p.evaluate(() => window.__gezegd[window.__gezegd.length - 1]);
        assert.ok(zin && !(await p.evaluate(z => document.querySelector('.wrap').innerText.includes(z), zin)), 'luistertypen: zin niet zichtbaar voor het nakijken');
        await p.keyboard.type(k === 0 ? zin.replace(/\.$/, '') + 'x.' : zin); await p.keyboard.press('Enter'); await wacht(30);
        if (k === 0) assert.ok(await p.$('.lsfout'), 'luistertypen: fout woord rood');
        else assert.ok(!(await p.$('.lsfout')), 'luistertypen: goede zin helemaal groen');
        await p.keyboard.press('Enter'); await wacht(30);
      }
      assert.ok(await p.evaluate(() => S.luister === 1 && !!document.querySelector('#lsNog')), 'luistertypen: ronde klaar');
      // ronde 6: in de dyslexiemodus telt alleen de spelling; hoofdletter en leesteken worden een tip
      assert.ok(await p.evaluate(() => { const s = S.leessteun; S.leessteun = true; const v = luisterVergelijk('De kat slaapt.', 'de kat slaapt', leesSteun()); const w = luisterVergelijk('De kat slaapt.', 'de kat slaapt', false); S.leessteun = s; return v.goed === 3 && v.vorm === 2 && w.goed === 1; }), 'luistertypen: mild in de dyslexiemodus');
      assert.ok(await p.evaluate(() => ['echt5', 'luister5', 'schrijf100'].every(id => MEDAILLES.some(m => m.id === id))), 'medailles voor de nieuwe trainingen');
      assert.ok(await p.evaluate(() => window.__gezegd.every(t => !/\p{Extended_Pictographic}/u.test(t) && !t.includes('|'))), 'luistertypen: stem zegt alleen de zin');
      await p.evaluate(() => go('schrijf')); await wacht(50); await p.click('[data-ond="0"]'); await wacht(50);
      await p.keyboard.type('Geheimzin over mijn dag op het strand.'); await wacht(300);
      assert.ok(/[1-9]/.test(await p.evaluate(() => document.querySelector('#swKlok').textContent)), 'zelf schrijven: klok loopt');
      await p.evaluate(() => TYP.W.einde()); await wacht(50);
      assert.ok(await p.evaluate(() => S.schrijf === 1 && !JSON.stringify(localStorage).includes('Geheimzin') && /woorden/.test(document.body.innerText)), 'zelf schrijven: niets bewaard, wel woorden geteld');
      assert.ok(await p.$('#zc-schrijf .zcvink'), 'zelf schrijven: zelfcheck met checklist');
      await p.evaluate(() => document.querySelector('#zc-schrijf-v0').checked = true); assert.ok(await p.isVisible('#zc-schrijf button.knop'), 'zelfcheck: knop zichtbaar'); await p.evaluate(() => document.querySelector('#zc-schrijf button.knop').click()); await wacht(50);
      assert.ok(await p.evaluate(() => /punt van de lijst|Goed gedaan|Sterk/.test(document.querySelector('#zc-schrijf-a').textContent) && !JSON.stringify(localStorage).includes('Geheimzin')), 'zelfcheck: advies, tekst nergens bewaard');
      await p.evaluate(() => { S.leessteun = true; go('diploma', 'B'); }); await wacht(50);
      assert.ok(/minstens 75 aanslagen per minuut/.test(await p.evaluate(() => document.querySelector('.eisen').textContent)), 'dyslexiemodus: aangepaste norm B 75');
      await p.evaluate(() => { S.diplomas.C = { t: Date.now(), apm: 112, nk: 96, naam: 'Accent', norm: 110 }; go('certificaat', 'C'); }); await wacht(50);
      assert.ok(/Aangepaste norm van Op Niveau: 110/.test(await p.evaluate(() => document.querySelector('.certificaat').textContent)), 'diploma: aangepaste norm vermeld');
      await p.evaluate(() => { S.leessteun = false; go('diploma', 'B'); }); await wacht(50);
      assert.ok(/minstens 120 aanslagen per minuut/.test(await p.evaluate(() => document.querySelector('.eisen').textContent)), 'zonder dyslexiemodus: norm B 120');
      // ronde 7: ouderhoek met volgende stap, blind typen, trainingen en tips
      await p.evaluate(() => { S.kijkRecent = [100, 95, 80]; OUDER_OK = true; go('ouder'); }); await wacht(50);
      { const o = await p.evaluate(() => document.querySelector('.wrap').innerText);
        assert.ok(/Volgende stap: les|Klaar voor/.test(o) && /In 2 van de 3 laatste rondes/.test(o) && /Echt typen: 1 ronde/.test(o) && /Zo helpt u thuis/i.test(o), 'ouderhoek: volgende stap, blind typen, trainingen en tips'); }
      await p.close();
    }
    // op school (staat uit tot de lancering): inloggen met de inlogcode, bijnaam blijft op het apparaat, uitgelogd bij 401
    {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const posts = []; const stand = { uit: false };
      await ctx.addInitScript(() => { window.SCHOOL_AAN = true; });
      await ctx.route('https://pgdnappzbdlukhtjpkhk.supabase.co/**', async r => {
        const u = r.request().url(), d = JSON.parse(r.request().postData() || '{}'); posts.push(Object.assign({ pad: u.includes('/school?app=typen') ? 'school' : 'anders' }, d));
        if (d.actie === 'aanmelden') return r.fulfill({ contentType: 'application/json', body: JSON.stringify(String(d.code).replace(/-/g, '') === 'ABCDEFGHJK' ? { id: 'L1', code: 'tok', naam: '7', nr: 7, klas: 6, klasnaam: '6B', school: 'De Testschool', staat: null, klasinst: {} } : { fout: 'Deze inlogcode klopt niet.' }) });
        if (d.actie === 'toezicht' && d.examencode === 'LIC999') return r.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ fout: 'De schoollicentie is afgelopen. Vraag je leerkracht.' }) });
        if (d.actie === 'toezicht' && 'norm' in (d.examen || {})) return r.fulfill({ status: 400, contentType: 'application/json', body: '{"fout":"norm"}' });
        if (d.actie === 'toezicht' && d.examencode === 'DUBBEL') return r.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ fout: 'Al ingeleverd.' }) });
        if (d.actie === 'toezicht' && d.examencode === 'LEEG00') return r.fulfill({ contentType: 'application/json', body: '{}' });
        if (d.actie === 'toezicht') return d.examencode === 'ABC123' && d.code === 'tok' && d.examen && d.examen.soort === 'A' ? r.fulfill({ contentType: 'application/json', body: JSON.stringify({ gehaald: true, toezicht: { A: { t: Date.now(), apm: d.examen.apm, nk: d.examen.nk } } }) })
          : r.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ fout: 'Deze examencode klopt niet.' }) });
        if (d.actie === 'sync2' && stand.tz) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ staat: { upd: 1, toezicht: stand.tz }, verwerkt: (d.events || []).map(e => e.eid) }) });
        if (d.actie === 'sync2' && stand.uit) return r.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ fout: 'Je bent uitgelogd. Log opnieuw in met je inlogcode.' }) });
        r.fulfill({ contentType: 'application/json', body: JSON.stringify({ staat: null, verwerkt: (d.events || []).map(e => e.eid) }) });
      });
      const p = await ctx.newPage(); p.on('pageerror', e => fouten.push('school: ' + e.message));
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.click('#vpBegin'); await wacht(100); await p.click('#scWelkom'); await wacht(50);
      await p.fill('#scCode', 'abcde fghjk'); await p.click('#scStart'); await wacht(300);
      assert.ok(await p.evaluate(() => SCHERM === 'welkom' && S.school.code === 'tok' && !document.querySelector('#scWelkom') && !document.querySelector('#gzWelkom')), 'school: na inloggen basisschool of middelbare school kiezen');
      await p.click('#ok'); await wacht(100);
      assert.ok(await p.evaluate(() => (go('les', 'l2'), SCHERM) === 'les'), 'school: geen kopen-scherm');
      await p.evaluate(() => { go('home'); return sync(); }); await wacht(100);
      const s2 = posts.filter(x => x.actie === 'sync2').pop();
      assert.ok(s2 && s2.pad === 'school' && s2.code === 'tok' && s2.staat && !('naam' in s2.staat) && !('school' in s2.staat) && s2.samenvatting['Lessen totaal'] === 37 && !('Diploma in de klas' in s2.samenvatting), 'school: opslaan bij de school zonder naam ' + JSON.stringify(s2 && s2.samenvatting));
      await p.evaluate(() => go('account')); assert.ok((await p.textContent('#app')).includes('De Testschool'), 'school: schoolkaart in het account');
      // keuring 16 (P2): op school gaat de bijnaam ook niet via een diploma mee, en de houdingcheck (ergo) blijft op het apparaat
      await p.evaluate(() => { S.naam = 'Bijnaam'; S.diplomas.A = { t: Date.now(), apm: 80, nk: 92, naam: 'Bijnaam' }; S.ergo = vandaag(); return sync(); }); await wacht(100);
      { const s3 = posts.filter(x => x.actie === 'sync2').pop(); assert.ok(s3 && !JSON.stringify(s3).includes('Bijnaam') && !('ergo' in s3.staat), 'school: geen bijnaam en geen ergo naar de school'); }
      // grote ronde 22-12 punt 4: examen in de klas met een examencode; de server schrijft het toezicht, de app neemt het alleen uit het antwoord over
      const examen = async code => {
        await p.evaluate(() => { delete S.diplomas.A; go('diploma', 'A'); }); await p.click('#dpKlas'); await wacht(50);
        await p.fill('#tzCode', code); await p.click('#tzStart'); await wacht(50);
        const t = await p.evaluate(() => TYP.tekst.slice(0, 400)); await p.keyboard.type(t); await p.evaluate(() => { TYP.start = Date.now() - 119900; }); await wacht(700);
      };
      await examen('xyz-999');
      assert.ok(await p.evaluate(() => !!S.diplomas.A && !(S.toezicht && S.toezicht.A) && /klopt niet of is verlopen/.test(document.querySelector('#app').textContent)), 'school: foute examencode geeft diploma zonder toezicht');
      await p.evaluate(() => go('diploma', 'A')); assert.ok(await p.evaluate(() => (document.querySelector('#dpKlas').click(), document.querySelector('#dpStart').hidden)), 'school: maar één startknop als de klaskaart open is');
      await examen('lic999');
      assert.ok(await p.evaluate(() => /schoollicentie is afgelopen/.test(document.querySelector('#app').textContent) && !/klopt niet/.test(document.querySelector('#app').textContent)), 'school: 403 om de licentie zegt dat, niet "code klopt niet"');
      await examen('dubbel');
      assert.ok(await p.evaluate(() => /al ingeleverd\. Vraag je leerkracht om een nieuwe code/.test(document.querySelector('#app').textContent)), 'school: 409 zegt dat het examen al is ingeleverd');
      await examen('leeg00');
      assert.ok(await p.evaluate(() => !(S.toezicht && S.toezicht.A) && /lukte niet om je examen naar school/.test(document.querySelector('#app').textContent) && !/Je leerkracht ziet het/.test(document.querySelector('#app').textContent)), 'school: geen succestekst zonder toezicht van de server');
      await examen('abc-123');
      assert.ok(await p.evaluate(() => S.toezicht && S.toezicht.A && /Je leerkracht ziet het/.test(document.querySelector('#app').textContent)), 'school: examencode geeft toezicht van de server');
      // keuring 16 T1: het certificaat toont bij de klasregel alleen de score van de server, niet een betere score van thuis
      await p.evaluate(() => { S.diplomas.A = { t: Date.now() - 86400000 * 3, apm: 260, nk: 91 }; });
      { const tz = posts.filter(x => x.actie === 'toezicht').pop(); assert.ok(tz && tz.examencode === 'ABC123' && !JSON.stringify(tz).includes('Bijnaam'), 'school: toezicht zonder naam'); }
      await p.evaluate(() => go('certificaat', 'A'));
      { const t = await p.textContent('#app'), k = await p.evaluate(() => S.toezicht.A);
        assert.ok(t.includes('Gemaakt zonder officieel toezicht') && t.includes('In de klas gemaakt met een examencode van de leerkracht: ' + k.apm + ' aanslagen per minuut en ' + k.nk + '% goed') && k.apm !== 260, 'school: certificaat toont de klasscore van de server los van de thuisscore'); }
      // keuring 16 T7: zonder schoolversie geen klasregel, ook niet met een met de hand gezette S.toezicht
      assert.ok(await p.evaluate(() => { const sc = S.school; S.school = null; const r = klasRegel('A'); S.school = sc; return r === '' && klasRegel('A') !== ''; }), 'school: klasregel alleen bij de schoolversie');
      // keuring 16 N1: bij de sync wint de klasscore van de server als geheel (lokaal 220/92 + server 200/100 = 200/100), lokale vervalsing verdwijnt
      stand.tz = { A: { t: Date.now(), apm: 200, nk: 100 } };
      await p.evaluate(() => { S.toezicht = { A: { t: Date.now(), apm: 220, nk: 92 }, B: { t: Date.now(), apm: 300, nk: 99 } }; return sync(); }); await wacht(150);
      assert.ok(await p.evaluate(() => S.toezicht.A.apm === 200 && S.toezicht.A.nk === 100 && !S.toezicht.B), 'school: klasscore van de server wint bij de sync ' + JSON.stringify(await p.evaluate(() => S.toezicht)));
      stand.tz = null;
      await p.evaluate(() => sync()); await wacht(100);
      { const s5 = posts.filter(x => x.actie === 'sync2').pop(); assert.ok(s5 && Object.keys(s5.samenvatting)[0] === 'Diploma in de klas' && s5.samenvatting['Diploma in de klas'] === 1 && s5.samenvatting['Diploma in de klas (apm)'] === 200, 'school: samenvatting voor de leerkracht met het diploma in de klas ' + JSON.stringify(s5 && s5.samenvatting)); }
      await p.evaluate(() => sync()); await wacht(100);
      { const s4 = posts.filter(x => x.actie === 'sync2').pop(); assert.ok(s4 && !('toezicht' in s4.staat), 'school: app stuurt toezicht nooit zelf mee'); }
      stand.uit = true; await p.evaluate(() => sync()); await wacht(200);
      assert.ok(await p.evaluate(() => SCHERM === 'school' && document.querySelector('.melding').textContent.includes('uitgelogd')), 'school: uitgelogd, opnieuw inloggen');
      await p.screenshot({ path: path.join(MAP, 'typen-school.png') });
      assert.ok(await p.evaluate(() => (go('les', 'l2'), SCHERM) === 'kopen'), 'school: uitgelogd betekent niet meer oefenen buiten de proefles');
      await ctx.close();
    }
    // proefles: zonder koppeling (bij de lancering) is alleen les 1 open, de rest toont het kopen-scherm
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('proefles: ' + e.message));
      await p.addInitScript(() => { window.GEZIN_URL = ''; window.TYPEN_SLOT = true; });
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.click('#vpBegin'); await wacht(100); await p.click('#ok'); await wacht(150);
      const r = await p.evaluate(() => { const uit = {}; for (const [s, a] of [['les', 'l1'], ['les', 'l2'], ['haas'], ['snel'], ['niveautoets', 1], ['home']]) { go(s, a); uit[s + (a || '')] = SCHERM; } return uit; });
      const moet = { lesl1: 'les', lesl2: 'kopen', haas: 'kopen', snel: 'kopen', niveautoets1: 'kopen', home: 'home' };
      for (const k in moet) if (r[k] !== moet[k]) throw new Error('proefles: ' + k + ' gaf ' + r[k] + ', verwacht ' + moet[k]);
      await p.evaluate(() => go('kopen')); await p.screenshot({ path: path.join(MAP, 'typen-kopen.png') });
      // geen koopoproep aan het kind en geen kooplink (ACM; kwaliteitscontrole 1-1-2027)
      if (await p.$('a[href*="kopen=typen"]')) throw new Error('proefles: kopen-scherm heeft een kooplink');
      { const tk = await p.textContent('#app'); if (!tk.includes('Laat dit scherm aan je ouder zien')) throw new Error('proefles: zin voor het kind ontbreekt'); if (/Vraag je ouder om de cursus te kopen|vindt je/.test(tk)) throw new Error('proefles: koopoproep aan het kind'); }
      if ((await p.textContent('#app')).includes('€')) throw new Error('proefles: kopen-scherm noemt een bedrag (prijzen alleen op op-niveau.nl)');
      await p.close();
    }
    // uitlegfilmpjes (14-12): eerste les van een blok een grote knop, andere lessen een kleine link, lijst op het overzicht
    {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      p.on('pageerror', e => fouten.push('films: ' + e.message));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      const cors = { 'access-control-allow-origin': '*' };
      await p.route('https://media.op-niveau.nl/uitleg/films/films.json', r => r.fulfill({ headers: cors, contentType: 'application/json', body: JSON.stringify([{ id: 'ty5-thuisrij', vak: 'typen', groep: 5, titel: 'De thuisrij' }, { id: 'ty6-bovenrij', vak: 'typen', groep: 5, titel: 'De bovenste rij' }, { id: 'r3-x', vak: 'rekenen', groep: 3, titel: 'Rekenen' }]) }));
      await p.route('https://media.op-niveau.nl/uitleg/films/koppeling.json', r => r.fulfill({ headers: cors, contentType: 'application/json', body: JSON.stringify({ typen: { 'ty5-thuisrij': ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'], 'ty6-bovenrij': ['l7', 'l8', 'l9', 'l10', 'l11', 'l12'] } }) }));
      await p.route(/op-niveau\.nl\/uitleg\/films\/typen\//, r => r.fulfill({ headers: cors, status: 200, body: '' }));
      await p.goto('http://127.0.0.1:' + POORT + '/'); await wacht(300);
      await p.click('#vpBegin'); await wacht(100); await p.click('#ok'); await wacht(150);
      await p.evaluate(() => { S.open = true; go('les', 'l1'); }); await wacht(400);
      const groot = await p.$('.filmkaart video[data-uitleg="ty5-thuisrij"][poster] source[src="https://media.op-niveau.nl/uitleg/films/typen/ty5-thuisrij.mp4"]');
      if (!groot) throw new Error('films: les 1 mist het filmpje als beeld');
      if (await p.$('.filmkaart button')) throw new Error('films: les 1 hoort geen knop meer te hebben');
      await p.evaluate(() => document.querySelector('.filmkaart video').dispatchEvent(new Event('play'))); await wacht(50);
      if (!(await p.evaluate(() => JSON.parse(localStorage.getItem(FILM_SLEUTEL) || '{}')['ty5-thuisrij'] === 1))) throw new Error('films: bekeken niet lokaal bewaard');
      await p.evaluate(() => go('les', 'l3')); await wacht(80);
      if (await p.$('.filmkaart') || !(await p.$('.filmbeeld video[data-uitleg="ty5-thuisrij"]'))) throw new Error('films: les 3 hoort alleen het filmpje te hebben');
      await p.evaluate(() => go('les', 'l13')); await wacht(80);
      if (await p.$('[data-uitleg]')) throw new Error('films: les 13 hoort geen film te hebben');
      await p.evaluate(() => go('home')); await wacht(80);
      if ((await p.$$('.filmlijst video[data-uitleg]')).length !== 2) throw new Error('films: overzicht toont niet de 2 Typen-films');
      // films die laat binnenkomen mogen een les of de tussenstand nooit vervangen (14-12)
      await p.evaluate(() => { go('les', 'l2'); }); await p.click('#lesStart'); await wacht(50);
      await typAlles(p); await wacht(60);
      await p.evaluate(() => { FILMS = null; filmsLaden(); }); await wacht(300);
      if (!(await p.$('.tussen'))) throw new Error('films: laat laden zette de les terug naar het begin');
      if (await p.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('opn-films') && /Film/.test(localStorage.getItem(k))))) throw new Error('films: bijnaam in filmgeheugen');
      await p.close();
    }
    // koppelen via op-niveau.nl: iPad in Safari eerst naar het beginscherm, elders (en in de beginscherm-app) meteen automatisch
    {
      const IPAD = 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
      const nieuw = async (ua, standalone, antwoord) => {
        const ctx = await b.newContext({ viewport: { width: 1024, height: 900 }, userAgent: ua });
        const posts = []; const stand = { los: false };
        await ctx.route('https://pgdnappzbdlukhtjpkhk.supabase.co/**', async r => {
          const d = JSON.parse(r.request().postData() || '{}'); posts.push(d.actie);
          if (d.actie === 'sync2' && stand.los) return r.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ fout: 'Dit apparaat is niet (meer) gekoppeld.' }) });
          if (d.actie === 'koppel' && antwoord === 'fout') return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ fout: 'Deze koppelcode klopt niet.' }) });
          const tot = new Date(Date.now() + 864e5 * 700).toISOString();
          r.fulfill({ contentType: 'application/json', body: JSON.stringify(d.actie === 'koppel' ? { id: 'k1', code: 'geheim', naam: 'Proef', klas: '', toegang: { ok: true, tot, status: 'gekocht' } } : { toegang: { ok: true, tot }, verwerkt: [] }) });
        });
        await ctx.addInitScript(s => { if (s) Object.defineProperty(navigator, 'standalone', { get: () => true }); }, standalone);
        return { ctx, posts, stand };
      };
      const open = async (ctx, url, label) => { const p = await ctx.newPage(); p.on('pageerror', e => fouten.push(label + ': ' + e.message)); await p.goto('http://127.0.0.1:' + POORT + url); await wacht(400); return p; };
      // codeveld: hoofdletters en streepje vanzelf, plakken met tekst eromheen werkt
      { const { ctx } = await nieuw(undefined, false); const p = await open(ctx, '/', 'codeveld');
        await p.evaluate(() => go('gezinKoppel')); await p.click('#gzCode'); await p.keyboard.type('abcdefgh');
        const getypt = await p.inputValue('#gzCode');
        await p.fill('#gzCode', ''); await p.evaluate(() => { const el = document.querySelector('#gzCode'); el.value = 'Code: wxyz 1234 (7 dagen)'; el.dispatchEvent(new Event('input', { bubbles: true })); });
        const geplakt = await p.inputValue('#gzCode');
        if (getypt !== 'ABCD-EFGH' || geplakt !== 'WXYZ-1234') throw new Error('codeveld: ' + getypt + ' / ' + geplakt);
        await ctx.close(); }
      const koekje = async ctx => ((await ctx.cookies()).find(c => c.name === 'opn-koppel') || {}).value || '';
      // 1. iPad in Safari: niet koppelen, manifest weg, code 7 dagen in het cookie, uitleg beginscherm
      { const { ctx, posts } = await nieuw(IPAD, false);
        const p = await open(ctx, '/?koppel=abcd-efgh', 'ipad-safari');
        const r = await p.evaluate(() => ({ s: SCHERM, ios: !!document.querySelector('#gzIos'), mani: document.querySelectorAll('link[rel="manifest"]').length, code: document.querySelector('#gzIos').innerText.includes('ABCD-EFGH'), url: location.search }));
        await p.screenshot({ path: path.join(MAP, 'typen-koppel-ipad.png') });
        const c = (await ctx.cookies()).find(x => x.name === 'opn-koppel');
        if (r.s !== 'gezinKoppel' || !r.ios || r.mani !== 0 || !r.code || r.url !== '?koppel=abcd-efgh') throw new Error('ipad-safari: ' + JSON.stringify(r));
        if (!c || c.value !== 'ABCD-EFGH' || c.sameSite !== 'Lax' || !c.secure || c.expires - Date.now() / 1000 < 604000) throw new Error('ipad-safari: cookie ' + JSON.stringify(c));
        if (posts.includes('koppel')) throw new Error('ipad-safari: koppelde al in Safari');
        // ook zonder code in de link gebruikt Safari het cookie niet
        const p2 = await open(ctx, '/', 'ipad-safari-2'); if (await p2.evaluate(() => SCHERM) !== 'voorpagina' || posts.includes('koppel')) throw new Error('ipad-safari: cookie gebruikt in Safari');
        await ctx.close(); }
      // 2. iPad vanaf het beginscherm met de code in het startadres: meteen koppelen, cookie en ?koppel weg; daarna code stil negeren
      { const { ctx, posts } = await nieuw(IPAD, true);
        await ctx.addCookies([{ name: 'opn-koppel', value: 'ABCD-EFGH', url: 'http://127.0.0.1:' + POORT }]);
        const p = await open(ctx, '/?koppel=ABCD-EFGH', 'ipad-app'); await wacht(300);
        const r = await p.evaluate(() => ({ s: SCHERM, g: !!S.gezin, url: location.search, mani: document.querySelectorAll('link[rel="manifest"]').length }));
        if (r.s !== 'home' || !r.g || r.url !== '' || r.mani !== 1 || await koekje(ctx)) throw new Error('ipad-app: ' + JSON.stringify(r));
        const n = posts.filter(x => x === 'koppel').length;
        const p2 = await open(ctx, '/?koppel=ABCD-EFGH', 'ipad-app-2');
        const r2 = await p2.evaluate(() => ({ s: SCHERM, url: location.search }));
        if (r2.s === 'gezinKoppel' || r2.url !== '' || posts.filter(x => x === 'koppel').length !== n) throw new Error('ipad-app: al gekoppeld, maar ' + JSON.stringify(r2));
        await ctx.close(); }
      // 3. laptop: code uit het cookie koppelt meteen; bij een foute code gaat het cookie weg
      { const { ctx, posts } = await nieuw(undefined, false);
        await ctx.addCookies([{ name: 'opn-koppel', value: 'ABCD-EFGH', url: 'http://127.0.0.1:' + POORT }]);
        const p = await open(ctx, '/', 'laptop'); await wacht(300);
        if (await p.evaluate(() => SCHERM) !== 'home' || !posts.includes('koppel') || await koekje(ctx)) throw new Error('laptop: cookie koppelde niet');
        await ctx.close(); }
      // 4. ouder ontkoppelt of verwijdert het account: server geeft 401, de app stopt; een nieuwe koppellink werkt weer
      { const { ctx, posts, stand } = await nieuw(undefined, false);
        const p = await open(ctx, '/?koppel=ABCD-EFGH', 'ontkoppeld'); await wacht(300);
        stand.los = true; await p.evaluate(() => sync()); await wacht(200);
        const r = await p.evaluate(() => ({ s: SCHERM, st: S.toegang && S.toegang.status, t: document.querySelector('#app').textContent, les: (go('les', 'l2'), SCHERM) }));
        if (r.s !== 'gezinGesloten' || r.st !== 'ontkoppeld' || !r.t.includes('niet meer gekoppeld') || r.les !== 'gezinGesloten') throw new Error('ontkoppeld: ' + JSON.stringify({ s: r.s, st: r.st, les: r.les }));
        stand.los = false; const n = posts.filter(x => x === 'koppel').length;
        const p2 = await open(ctx, '/?koppel=WXYZ-1234', 'ontkoppeld-2'); await wacht(300);
        const r2 = await p2.evaluate(() => ({ s: SCHERM, ok: gezinToegang() }));
        if (r2.s !== 'home' || !r2.ok || posts.filter(x => x === 'koppel').length !== n + 1) throw new Error('ontkoppeld: nieuwe link koppelt niet ' + JSON.stringify(r2));
        await ctx.close(); }
      { const { ctx } = await nieuw(undefined, false, 'fout');
        const p = await open(ctx, '/?koppel=ABCD-EFGH', 'laptop-fout'); await wacht(300);
        const r = await p.evaluate(() => ({ s: SCHERM, m: document.querySelector('#gzMelding').innerText }));
        if (r.s !== 'gezinKoppel' || !r.m.includes('klopt niet') || await koekje(ctx)) throw new Error('laptop-fout: ' + JSON.stringify(r));
        await ctx.close(); }
    }
  } finally { await b.close(); srv.kill(); }
  assert.deepStrictEqual(fouten, [], fouten.join('\n'));
  console.log('rooktest geslaagd');
})().catch(e => { console.error(e.message); process.exit(1); });
