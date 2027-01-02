// Test van de lessen en de tekstmaker: elke oefentekst bevat alleen tekens die het kind in die les al kent,
// en alle tekens bestaan op het toetsenbord. Gebruik: node tests/motor.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
// vaste seed (keuring 16, 22-12): de teksten zijn willekeurig; met een vaste reeks is de uitkomst elke keer gelijk (geen toevallig rood in CI)
const zaad = (() => { let a = 20261222; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
const MathVast = Object.assign(Object.create(Math), { random: zaad });
const ctx = { console, Math: MathVast, Date, JSON, Set, Object, Array, String, Number, localStorage: { getItem: () => null, setItem: () => { } }, document: {}, gezinVuil() { }, gezinEvent() { }, sync() { }, toast() { }, piep() { }, setTimeout: () => 0, speechSynthesis: { getVoices: () => [] } };
vm.createContext(ctx);
vm.runInContext(src('woorden.js') + '\n' + src('teksten.js') + '\n' + src('examen.js') + '\n' + src('hulpstand.js') + '\n' + src('motor.js') + '\n' + src('reis.js') + '\n' + src('extra.js') + '\n;this.X={foutUitleg,drill,zinnenMet,bekend,lastigeToetsen,lesStappen,LESSEN,ntTekst,lessenVan,vulNieuw,foutType,foutSoort,foutEvent,FOUT_TYPES,FOUT_SOORTEN,FOUT_DOMEINEN,TEKEN,LUISTER_EXTRA,SCHRIJF_ONDERWERPEN,EXAMENTEKSTEN,zwaarte,examenTekst,ACCENT_WOORDEN,ACCENT_ZINNEN,ACCENT_NAMEN,LETTERPAREN,accentTekst,ACCENT,kijkBewaar,kijkGrens,instapNorm,lpMeet,lpBeheersing,lpTekst,lpBekend,eigenSchoon,instapToepassen,instapTekst,INSTAP_NIVEAUS,blindRondeTekst,weekSleutel,kijkMeet,kijkVeel,lesOpen,niveauOpen,NIVEAUTOETS,ntTekst,ntResultaat,ntOpen,herhaalTekst,foutloosRegel,haasTekst,haasTempo,checkMedailles,MEDAILLES,beheersing,noteerToets,moetHerhalen,teHerhalen,mijnTekens,setS:o=>{S=o},nieuweToestand,LESSEN,LES,NIVEAUS,DIPLOMAS,TEKEN,bekend,lesStappen,woordenMet,zinnenMet,lesResultaat,slimTekst,snelTekst,uitspraak,S:()=>S,TEKSTEN,ZINNEN,WOORDEN,VAAK,MAILS,SPECIAAL_A,SPECIAAL_B,NAMEN};', ctx);
const X = ctx.X; let n = 0;
// uitspraak (Sander 15-12): de stem zegt Control en Command, het scherm houdt Ctrl en Cmd
assert.strictEqual(X.uitspraak('Houd Ctrl ingedrukt (op een Mac: Cmd).'), 'Houd Control ingedrukt (op een Mac: Command).');
const ok = (v, t) => { assert.ok(v, t); n++; };
// alle tekens in de teksten staan op het toetsenbord
for (const [naam, lijst] of Object.entries({ TEKSTEN: X.TEKSTEN.map(t => t.tekst), ZINNEN: X.ZINNEN, WOORDEN: X.WOORDEN, VAAK: X.VAAK, MAILS: X.MAILS, SPECIAAL_A: X.SPECIAAL_A, SPECIAAL_B: X.SPECIAAL_B, NAMEN: X.NAMEN }))
  for (const s of lijst) for (const c of s) ok(X.TEKEN[c], naam + ': teken "' + c + '" staat niet op het toetsenbord (in "' + s + '")');
ok(X.WOORDEN.every(w => w === w.toLowerCase()), 'woordenlijst is in kleine letters');
// typen in de vakken (grote ronde 22-12): alle tekens op het toetsenbord, 150-250 tekens, zinnen van hooguit 15 woorden, niet in lessen
{ const V = vm.runInNewContext(src('vakteksten.js') + ';VAKTEKSTEN');
  ok(V.length === 8 && new Set(V.map(v => v.vak)).size === 8, 'vakteksten: 8 vakken');
  for (const v of V) { for (const c of v.tekst) ok(X.TEKEN[c], 'vaktekst ' + v.vak + ': teken "' + c + '" staat niet op het toetsenbord');
    ok(/^[\x20-\x7e]+$/.test(v.tekst), 'vaktekst ' + v.vak + ': alleen tekens zonder accent (geen é, ë)');
    ok(v.tekst.length >= 150 && v.tekst.length <= 250, 'vaktekst ' + v.vak + ': ' + v.tekst.length + ' tekens');
    for (const z of v.tekst.split(/(?<=[.?!])\s+/)) ok(z.split(/\s+/).length <= 15, 'vaktekst ' + v.vak + ': zin te lang: ' + z);
    ok(!/hang/i.test(v.tekst), 'vaktekst ' + v.vak + ': verboden woord'); } }
// alle letters a-z, cijfers en leestekens komen in de lessen voor
const alles = X.bekend('l37');
for (const c of 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ.,;:?!\'"-/@#&()%+=*_ \n') ok(alles.has(c), 'teken ' + JSON.stringify(c) + ' wordt in geen enkele les geleerd');
// ronde 11: de proefles duurt hooguit ongeveer 8 minuten (tekens / lesdoel x 1,3 voor opnieuw beginnen en lezen)
{ const st = X.lesStappen('l1'), t = st.reduce((a, s) => a + (s.tekst || '').length, 0), min = t / X.LESSEN[0].doel * 1.3;
  ok(min <= 8, 'proefles te lang: ongeveer ' + min.toFixed(1) + ' minuten'); }
// ronde 12: elke les duurt hooguit ongeveer 10 minuten
for (const l of X.LESSEN) for (let k = 0; k < 5; k++) { const st = X.lesStappen(l.id), t = st.reduce((a, s) => a + (s.tekst || '').length, 0), min = l.doel ? t / l.doel * 1.3 : 0;
  ok(min <= 10, l.id + ' te lang: ongeveer ' + min.toFixed(1) + ' minuten'); }
// elke les: alle oefenteksten gebruiken alleen bekende tekens en zijn niet leeg
for (const l of X.LESSEN) {
  const set = X.bekend(l.id);
  for (let k = 0; k < 15; k++) {
    const st = X.lesStappen(l.id);
    ok(st.length >= 1 && st[st.length - 1].soort !== 'typ', l.id + ': les eindigt met een lestoets');
    for (const s of st) {
      if (s.soort === 'sneltoets') { ok(s.items.length >= 10, l.id + ': genoeg sneltoetsen'); continue; }
      ok(s.tekst && s.tekst.length >= 20, l.id + ' ' + s.titel + ': tekst te kort: ' + JSON.stringify(s.tekst));
      for (const c of s.tekst) ok(set.has(c), l.id + ' ' + s.titel + ': teken ' + JSON.stringify(c) + ' is nog niet geleerd in "' + s.tekst + '"');
    }
  }
  if (l.nv >= 2 && l.nv <= 3) ok(X.woordenMet(set).length >= 8, l.id + ': te weinig woorden (' + X.woordenMet(set).length + ')');
}
ok(X.woordenMet(X.bekend('l4')).length >= 5, 'l4 heeft al een paar echte woorden');
// lesresultaat: gehaald bij doel en 90% goed, sterren
let r = X.lesResultaat('l1', { apm: 10, nk: 99 }); ok(!r.gehaald, 'te langzaam is niet gehaald');
r = X.lesResultaat('l1', { apm: 40, nk: 85 }); ok(!r.gehaald, 'te veel fouten is niet gehaald');
{ // dyslexiemodus: geen snelheidsdoel, wel 90% goed
  const s0 = X.S(); const kopie = JSON.parse(JSON.stringify(s0)); s0.leessteun = true;
  let d = X.lesResultaat('l2', { apm: 5, nk: 95 }); ok(d.gehaald && d.st === 2, 'dyslexiemodus: langzaam maar nauwkeurig is gehaald');
  d = X.lesResultaat('l3', { apm: 5, nk: 85 }); ok(!d.gehaald, 'dyslexiemodus: te veel fouten is nog steeds niet gehaald');
  X.setS(kopie); }
r = X.lesResultaat('l1', { apm: 22, nk: 92 }); ok(r.gehaald && r.st === 1 && r.nieuw, 'gehaald met 1 ster');
r = X.lesResultaat('l1', { apm: 40, nk: 99 }); ok(r.gehaald && r.st === 3 && !r.nieuw, 'drie sterren');
ok(X.S().les.l1.ok && X.S().les.l1.st === 3, 'voortgang bewaard');
// slim oefenen gebruikt alleen bekende tekens
const sl = X.slimTekst(120); for (const c of sl.tekst) ok(X.bekend('l1').has(c), 'slim oefenen: onbekend teken ' + c);
ok(X.DIPLOMAS.every(d => X.LES[d.na]), 'diploma\'s horen bij een les');
// ---- typreis: vrijspelen, niveautoetsen, trainingen ----
X.setS(X.nieuweToestand()); let St = X.S();
ok(X.lesOpen('l1') && !X.lesOpen('l2'), 'alleen les 1 is open bij de start');
X.lesResultaat('l1', { apm: 30, nk: 95 }); ok(X.lesOpen('l2') && !X.lesOpen('l3'), 'les 2 gaat open na les 1');
for (const l of X.LESSEN.filter(l => l.nv === 1)) X.lesResultaat(l.id, { apm: 200, nk: 99 });
ok(!X.lesOpen('l7') && X.ntOpen(1), 'niveau 2 blijft dicht tot niveautoets 1; de toets is open');
ok(!X.ntResultaat(1, { apm: 10, nk: 99 }).ok, 'niveautoets te langzaam');
ok(X.ntResultaat(1, { apm: 60, nk: 95 }).ok && X.lesOpen('l7'), 'niveautoets 1 gehaald: niveau 2 open');
St.open = true; ok(X.lesOpen('l37'), 'ouderhoek: alles open'); St.open = false;
ok(!X.NIVEAUTOETS[7] && Object.keys(X.NIVEAUTOETS).length === 6, 'zes niveautoetsen, niveau 7 eindigt met het eindexamen');
for (const nv of Object.keys(X.NIVEAUTOETS)) { const set = X.bekend(X.NIVEAUTOETS[nv].na); for (let k = 0; k < 10; k++) { const t = X.ntTekst(+nv); ok(t.length >= 60, 'niveautoets ' + nv + ' tekst te kort'); for (const c of t) ok(set.has(c), 'niveautoets ' + nv + ': teken ' + JSON.stringify(c) + ' nog niet geleerd'); } }
// beheersing: fouten verlagen, goed en vlot verhogen
for (let i = 0; i < 40; i++) X.noteerToets('f', true, 250);
for (let i = 0; i < 40; i++) X.noteerToets('j', i % 3 !== 0, 700);
ok(X.beheersing('f') > 80 && X.beheersing('j') < 40, 'beheersing: f vlot en goed (' + X.beheersing('f') + '), j vaak fout (' + X.beheersing('j') + ')');
St.k.d = { g: 30, f: 0, ms: 9000, n: 30, s: 300, e: 0, t: Date.now() - 20 * 864e5 };
ok(X.moetHerhalen('d') && !X.moetHerhalen('f'), 'gespreide herhaling: lang niet geoefend = herhalen');
const ken = X.mijnTekens();
for (let k = 0; k < 20; k++) for (const t of [X.herhaalTekst().tekst, X.foutloosRegel(), X.haasTekst()]) for (const c of t) ok(ken.has(c), 'training: teken ' + JSON.stringify(c) + ' nog niet geleerd');
ok(X.haasTempo() >= 20, 'haas heeft een tempo');
const med = X.checkMedailles().map(m => m.id); ok(med.includes('start') && med.includes('thuis'), 'medailles: eerste les en niveautoets 1');
ok(X.checkMedailles().length === 0, 'medailles komen maar één keer');
// adaptief in de les: lastige oude toetsen krijgen een eigen stap
const st3 = X.lesStappen('l8'); ok(st3.some(s => s.titel === 'Jouw lastige toetsen'), 'les 8 oefent de lastige toets j');
// ---------- extra's 10-12: letterparen, kijkmeter, instaptoets, onderhoud, eigen tekst ----------
{ const bewaard = JSON.parse(JSON.stringify(X.S())); X.setS(X.nieuweToestand());
  const T = { i: 0, fout: new Set(), dt: [0, 200, 220, 240] };
  X.lpMeet('huis', 2, T.dt, T.fout); ok(X.S().lp.ui && X.S().lp.ui.g === 1 && X.S().lp.ui.s === 220, 'letterpaar ui gemeten');
  T.fout.add(1); X.lpMeet('huis', 2, T.dt, T.fout); ok(X.S().lp.ui.f === 1, 'letterpaar met fout telt als fout');
  X.lpMeet('schip', 2, [0, 150, 150], new Set()); ok(X.S().lp.sch && X.S().lp.ch, 'sch en ch allebei gemeten');
  ok(X.lpBeheersing('oe') === 0, 'onbekend letterpaar is 0');
  // kijkmeter: alleen bekende toetsen (15 keer getypt), lange aarzeling telt
  X.S().k.f = { g: 20, f: 0, ms: 0, n: 0 }; const K = { i: 3, fout: new Set(), kijk: 0, kijkKans: 0, kijkT: [] };
  X.kijkMeet(K, 'f', 1500); X.kijkMeet(K, 'f', 300); X.kijkMeet(K, 'q', 3000); X.kijkMeet(K, ' ', 3000);
  ok(K.kijk === 1 && K.kijkKans === 2 && K.kijkT[0] === 'f', 'kijkmeter telt alleen bekende toetsen');
  ok(X.kijkVeel({ kijk: 4, kijkKans: 30 }) && !X.kijkVeel({ kijk: 1, kijkKans: 30 }) && !X.kijkVeel({ kijk: 5, kijkKans: 10 }), 'blindronde alleen bij veel aarzelingen');
  // instaptoets: teksten met alleen bekende tekens, en toepassen zet lessen en niveautoetsen op gehaald
  for (const nv of X.INSTAP_NIVEAUS) for (let k = 0; k < 10; k++) { const t = X.instapTekst(nv), set = X.bekend(X.NIVEAUTOETS[nv].na); ok(t.length >= 30, 'instaptekst ' + nv + ' te kort: ' + t); for (const c of t) ok(set.has(c), 'instaptekst ' + nv + ': ' + JSON.stringify(c) + ' nog niet geleerd'); }
  X.instapToepassen(2); ok(X.LESSEN.filter(l => l.nv <= 2).every(l => X.S().les[l.id].ok && X.S().les[l.id].st === 1), 'instap: niveau 1 en 2 gehaald');
  ok(X.S().nt[1].ok && X.S().nt[2].ok && !X.S().nt[3] && X.lesOpen('l13') && !X.lesOpen('l14'), 'instap: verder bij niveau 3');
  // letterparen en blindronde: alleen bekende tekens
  for (let k = 0; k < 20; k++) { const ps = X.lpBekend(), t = X.lpTekst(ps.slice(0, 3), 120), set = X.mijnTekens(); ok(ps.length >= 3, 'letterparen na niveau 2'); for (const c of t) ok(set.has(c), 'letterparentekst: ' + JSON.stringify(c)); }
  for (const id of ['l9', 'l16', 'l23', 'l28']) for (let k = 0; k < 10; k++) { const t = X.blindRondeTekst(id, ['e', 'r', 'k', 'Q']), set = X.bekend(id); ok(t.length >= 20, 'blindronde te kort ' + id); for (const c of t) ok(set.has(c), 'blindronde ' + id + ': ' + JSON.stringify(c)); }
  // eigen tekst: alleen geleerde tekens, accenten en slimme aanhalingstekens omgezet
  ok(X.eigenSchoon('Één “mooie” dag – oké…\nDag!', X.bekend('l23')) === 'Een "mooie" dag - oke... Dag!', 'eigen tekst schoongemaakt: ' + X.eigenSchoon('Één “mooie” dag – oké…\nDag!', X.bekend('l23')));
  ok(X.eigenSchoon('Regel 1\n\nRegel 2', X.bekend('l37')) === 'Regel 1\nRegel 2', 'eigen tekst houdt Enter na les 36');
  ok(X.eigenSchoon('a'.repeat(5000), X.bekend('l23')).length === 1200, 'eigen tekst hoogstens 1200 tekens');
  ok(X.weekSleutel(new Date(2026, 11, 10)) === '2026-w50' && X.weekSleutel(new Date(2027, 0, 1)) === '2026-w53', 'weeknummer klopt');
  // verbeterslag 10-12: medailles niet voor overgeslagen niveaus, wel 'Ingestapt'; strengere instapnorm
  X.S().instap = { nv: 2 }; const m2 = X.checkMedailles().map(m => m.id);
  ok(m2.includes('instap') && !m2.includes('thuis') && !m2.includes('start'), 'instap geeft Ingestapt, geen medailles voor overgeslagen lessen: ' + m2);
  X.ntResultaat(1, { apm: 999, nk: 100 }); ok(!X.S().nt[1].instap && X.checkMedailles().some(m => m.id === 'thuis'), 'echte niveautoets na instap telt wel');
  for (const nv of X.INSTAP_NIVEAUS) ok(X.instapNorm(nv).nk >= 95 && X.instapNorm(nv).apm === X.NIVEAUTOETS[nv].apm, 'instapnorm ' + nv);
  X.S().k.f.s = 600; const g6 = X.kijkGrens('f'); X.S().k.f.s = 100; ok(g6 === 1800 && X.kijkGrens('f') === 800, 'kijkmetergrens persoonlijk, met ondergrens');
  X.kijkBewaar({ kijk: 3, kijkKans: 30, apm: 30 }); ok(!X.S().kijkRecent, 'kijkmeter telt niet onder 60 aanslagen per minuut'); X.kijkBewaar({ kijk: 3, kijkKans: 30, apm: 80 }); ok(X.S().kijkRecent.length === 1 && X.S().kijkRecent[0] === 90, 'kijkmeter bewaard: ' + X.S().kijkRecent);
  // accenten: alle tekens bestaan, en eigen tekst houdt accenten na les 23
  for (let k = 0; k < 10; k++) for (const c of X.accentTekst(150)) ok(X.TEKEN[c], 'accenttekst: ' + JSON.stringify(c));
  for (const [c, a] of Object.entries(X.ACCENT)) ok(X.TEKEN[c].accent === a, 'accent ' + c);
  ok(X.eigenSchoon('Één idee in België', X.bekend('l23'), true) === 'Eén idee in België', 'eigen tekst met accenten: ' + X.eigenSchoon('Één idee in België', X.bekend('l23'), true));
  X.setS(bewaard); }
// ---------- verbeterronde 3: examenteksten, typbaarheid, verboden woorden ----------
{ const lesTeksten = new Set(X.TEKSTEN.map(t => t.tekst)), med = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  const mediaan = {};
  for (const d of X.DIPLOMAS) {
    const pool = X.EXAMENTEKSTEN[d.id], set = X.bekend(d.na); ok(pool.length >= 8, 'genoeg examenteksten voor ' + d.id);
    for (const t of pool) { ok(!lesTeksten.has(t.tekst), 'examentekst komt ook in een les voor: ' + t.titel); for (const c of t.tekst) ok(set.has(c), 'examen ' + d.id + ' ' + t.titel + ': teken ' + JSON.stringify(c) + ' is dan nog niet geleerd'); ok(t.tekst.length >= 220 && t.tekst.length <= 300, 'examentekst lengte ' + t.titel); }
    if (d.id === 'A') ok(pool.every(t => !/[0-9]/.test(t.tekst)), 'diploma A zonder cijfers');
    const z = pool.map(t => X.zwaarte(t.tekst)); mediaan[d.id] = med(z);
    for (const t of pool) { const v = X.zwaarte(t.tekst) / mediaan[d.id]; ok(v >= .85 && v <= 1.15, 'examen ' + d.id + ' ' + t.titel + ' wijkt te veel af in zwaarte (' + v.toFixed(2) + ')'); }
    // een examen is minstens twee keer de norm lang; een volgend (proef)examen begint met andere teksten
    const bewaard = JSON.parse(JSON.stringify(X.S())); X.setS(X.nieuweToestand());
    const e1 = X.examenTekst(d.id, d.minuten * d.apm * 2), e2 = X.examenTekst(d.id, d.minuten * d.apm * 2);
    ok(e1.length > d.minuten * d.apm * 2 && e2.length > d.minuten * d.apm * 2, 'examen ' + d.id + ' lang genoeg');
    ok(e1.slice(0, 60) !== e2.slice(0, 60), 'volgend examen ' + d.id + ' begint met een andere tekst');
    X.setS(bewaard);
  }
  ok(mediaan.A < mediaan.B && mediaan.B < mediaan.C, 'examens A, B, C worden zwaarder: ' + JSON.stringify(mediaan));
  const gem = nv => { const z = X.TEKSTEN.filter(t => t.nv === nv).map(t => X.zwaarte(t.tekst)); return z.reduce((a, b) => a + b, 0) / z.length; };
  ok(gem(7) >= gem(6), 'lesteksten niveau 7 zijn gemiddeld zwaarder dan niveau 6');
  // woorden die niet in een typcursus voor kinderen horen (en Sanders regel: nooit "hangen", altijd "onthouden")
  const VERBODEN = ['lijk', 'dood', 'doden', 'moord', 'bloed', 'sterven', 'kanker', 'seks', 'drugs', 'alcohol', 'bier', 'wijn', 'sigaret', 'roken', 'wapen', 'pistool', 'geweer', 'bom', 'oorlog', 'dom', 'stom', 'lelijk', 'idioot', 'hangen', 'hangt', 'hing', 'hingen', 'opgehangen', 'afhangen'];
  const bronnen = { WOORDEN: X.WOORDEN, VAAK: X.VAAK, ZINNEN: X.ZINNEN, TEKSTEN: X.TEKSTEN.map(t => t.tekst), LUISTER: X.LUISTER_EXTRA, SCHRIJF: X.SCHRIJF_ONDERWERPEN.map(o => o.t + ' ' + o.hulp), MAILS: X.MAILS, EXAMEN: Object.values(X.EXAMENTEKSTEN).flat().map(t => t.tekst), ACCENT: X.ACCENT_WOORDEN.concat(X.ACCENT_ZINNEN) };
  for (const [naam, lijst] of Object.entries(bronnen)) for (const t of lijst) for (const w of t.toLowerCase().split(/[^a-zà-ÿ]+/)) ok(!VERBODEN.includes(w), naam + ': woord "' + w + '" hoort niet in de cursus (' + t.slice(0, 40) + ')');
  // namen met een trema in de accenttraining
  for (const n of X.ACCENT_NAMEN) { ok(X.ACCENT_ZINNEN.some(z => z.includes(n)), 'accentnaam ' + n + ' komt in een zin voor'); for (const c of n) ok(X.TEKEN[c], 'accentnaam ' + n + ': teken ' + c); }
}
// ronde 2: genoeg teksten, geen dubbele titels, geen examentekst in de lessen; luisterzinnen volgens de voorleesstandaard
{
  ok(X.TEKSTEN.length >= 60, 'tekstenbank: minstens 60 teksten (' + X.TEKSTEN.length + ')');
  const titels = X.TEKSTEN.map(t => t.titel); ok(new Set(titels).size === titels.length, 'tekstenbank: geen dubbele titels');
  const ex = new Set(Object.values(X.EXAMENTEKSTEN).flat().map(t => t.titel)); for (const t of titels) ok(!ex.has(t), 'tekst ' + t + ' is ook een examentekst');
  for (const t of X.TEKSTEN) ok(t.tekst.length >= 150 && t.tekst.length <= 320, 'tekst ' + t.titel + ': lengte ' + t.tekst.length);
  for (const z of X.LUISTER_EXTRA.concat(X.ZINNEN)) {
    ok(!/\p{Extended_Pictographic}/u.test(z), 'luisterzin zonder plaatje: ' + z);
    ok(/^[A-Z0-9].*[.?!]"?$/.test(z) && z.length <= 80, 'luisterzin begint met een hoofdletter, eindigt met een leesteken en is kort: ' + z);
    for (const c of z) ok(X.TEKEN[c], 'luisterzin: teken ' + c + ' staat op het toetsenbord');
  }
  const lz = X.LUISTER_EXTRA; ok(new Set(lz).size === lz.length && lz.length >= 30, 'genoeg verschillende luisterzinnen');
  ok(X.SCHRIJF_ONDERWERPEN.length >= 12 && X.SCHRIJF_ONDERWERPEN.every(o => !/naam|adres|woon|school heet/i.test(o.hulp)), 'schrijfonderwerpen vragen geen persoonsgegevens');
}
// vaste regel Sander (7-12): het woord "hangen" in geen enkele vorm, ook niet in schermteksten en zoekpagina's
{
  const map = path.join(__dirname, '..', 'src'), bestanden = fs.readdirSync(map).filter(f => /\.(js|html|css)$/.test(f)).map(f => path.join(map, f)).concat([path.join(__dirname, '..', 'tools', 'zoekpaginas', 'inhoud.mjs')]);
  for (const f of bestanden) { const m = fs.readFileSync(f, 'utf8').match(/[a-zà-ÿ]*(hang|hing)[a-zà-ÿ]*/gi) || []; ok(!m.some(w => /^(af|op|samen|onderuit|neer|vast|aan|uit|rond|bij)?(hangen|hangt|hang|hing|hingen|gehangen|hanger)$/i.test(w)), path.basename(f) + ': vorm van "hangen" gevonden: ' + m.join(', ')); }
}
// ronde 8: vingerkleuren ook bij kleurenblindheid uit elkaar te houden (Machado e.a. 2009, ΔE in CIELAB), en letters leesbaar
{
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.css'), 'utf8');
  const kl = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const m = css.match(new RegExp('\\.v' + i + '\\{background:#([0-9A-Fa-f]{6})\\}')); ok(m, 'vingerkleur v' + i + ' gevonden'); return [0, 2, 4].map(k => parseInt(m[1].slice(k, k + 2), 16) / 255); });
  const lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4, tos = c => { c = Math.max(0, Math.min(1, c)); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
  const M = { deut: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]], prot: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]], trit: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]] };
  const sim = (c, m) => { const l = c.map(lin); return m.map(r => tos(r[0] * l[0] + r[1] * l[1] + r[2] * l[2])); };
  const lab = c => { const [r, g, b] = c.map(lin), f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883; return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; };
  const paren = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7], [3, 4], [0, 7]];
  for (const [naam, m] of [['normaal', null], ['deuteranopie', M.deut], ['protanopie', M.prot], ['tritanopie', M.trit]]) {
    const L = kl.map(c => lab(m ? sim(c, m) : c));
    for (const [i, j] of paren) { const d = Math.hypot(L[i][0] - L[j][0], L[i][1] - L[j][1], L[i][2] - L[j][2]); ok(d >= 10, 'vingerkleuren v' + i + ' en v' + j + ' lijken te veel op elkaar bij ' + naam + ' (ΔE ' + d.toFixed(1) + ')'); }
  }
  const Ylum = c => { const [r, g, b] = c.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, tekst = Ylum([0x3b / 255, 0x42 / 255, 0x57 / 255]);   // letterkleur van .toets
  for (const c of kl) ok((Ylum(c) + 0.05) / (tekst + 0.05) >= 4.5, 'letter op vingerkleur leesbaar (contrast)');
}
{ const l = X.lastigeToetsen('Eet een ei. ', new Set([0, 1, 4, 5, 3, 11])); ok(l[0] === 'e' && !l.includes(' ') && l.length <= 3, 'lastige toetsen: hoofdletter en kleine letter samen, geen spatie'); }
// foutenanalyse ouderaccount (wens 13, voorwaarden 19): alleen vaste woorden, nooit tekst; domein A/B/C
{
  ok(X.foutType('f') === 'Middelste rij (thuisrij)' && X.foutType('e') === 'Bovenrij' && X.foutType('v') === 'Onderrij' && X.foutType('4') === 'Cijfers', 'fouttype per rij');
  ok(X.foutType('E') === 'Hoofdletters' && X.foutType('E', 'e') === 'Hoofdletters' && X.foutType('E', 'W') === 'Bovenrij' && X.foutType(',') === 'Leestekens' && X.foutType(' ') === 'Spatie' && X.foutType('\n') === 'Enter' && X.foutType('é') === 'Accenten', 'fouttype hoofdletter, leesteken, spatie, enter, accent');
  ok(X.foutSoort('E', 'e') === 'Shift vergeten' && X.foutSoort('e', 'E') === 'Shift gebruikt waar het niet hoefde', 'foutsoort Shift');
  ok(X.foutSoort('f', 'g') === 'Goede vinger, verkeerde toets' && X.foutSoort('f', 'd') === 'Toets ernaast geraakt' && X.foutSoort('f', 'k') === 'Verkeerde vinger', 'foutsoort vinger en buur');
  ok(X.foutSoort('e', 'e') === null && X.foutSoort('é', 'e') === null, 'geen foutsoort zonder echte andere toets of bij accent');
  ok(X.foutEvent({}, {}, { soort: 'les', domein: 'A' }) === null, 'geen fouten: geen event');
  const e = X.foutEvent({ 'Middelste rij (thuisrij)': 2, Bovenrij: 5 }, { 'Toets ernaast geraakt': 3, 'Verkeerde vinger': 1 }, { soort: 'snel' });
  ok(e.t === 'fout' && e.domein === 'B' && e.type === 'Bovenrij' && e.misc === 'Toets ernaast geraakt' && Object.keys(e).sort().join() === 'domein,misc,t,type', 'fout-event: meest gemaakte fout, alleen vaste velden');
  ok(X.foutEvent({ Bovenrij: 1 }, {}, { soort: 'les', domein: 'C' }).domein === 'C' && X.foutEvent({ Bovenrij: 1 }, {}, { soort: 'les', domein: 'x<b>' }).domein === 'A', 'domein alleen A, B of C');
  ok(X.foutEvent({ Bovenrij: 1 }, {}, { soort: 'vakken' }).domein === 'C' && X.foutEvent({ Bovenrij: 1 }, {}, { soort: 'echt' }).domein === 'C' && X.foutEvent({ Bovenrij: 1 }, {}, { soort: 'snel' }).domein === 'B', 'vakken en echt typen bij Voor school, snelheid bij Vlot typen');
  // elk teken dat een kind kan typen geeft een woord uit de vaste lijst (datamin: nooit de getypte tekst zelf)
  for (const a of Object.keys(X.TEKEN)) { ok(X.FOUT_TYPES.includes(X.foutType(a)), 'fouttype uit vaste lijst'); for (const b of Object.keys(X.TEKEN)) { ok(X.FOUT_TYPES.includes(X.foutType(a, b)), 'fouttype met getypt teken uit vaste lijst'); const f = X.foutSoort(a, b); ok(f === null || X.FOUT_SOORTEN.includes(f), 'foutsoort uit vaste lijst'); } }
  ok(Object.keys(X.FOUT_DOMEINEN).join() === 'A,B,C', 'drie domeinen zoals de ringen');
}
// kwaliteitscontrole 1-1-2027: de lestoets toetst elke nieuwe toets, de niveautoets de nieuwe tekens van het niveau
{
  for (const l of X.LESSEN) { if (l.sneltoets) continue; const nw = [...l.nieuw].filter(c => c !== ' ' && c !== '\n');
    for (let i = 0; i < 40; i++) { const st = X.lesStappen(l.id), t = st.filter(s => s.soort === 'toets').map(s => s.tekst).join(' ');
      if (!t) continue; ok(nw.every(c => t.includes(c)), 'lestoets ' + l.id + ' bevat alle nieuwe toetsen (' + nw.filter(c => !t.includes(c)).join('') + ')'); } }
  for (let i = 0; i < 200; i++) ok(/[0-9]/.test(X.ntTekst(5)), 'niveautoets 5 bevat cijfers');
  for (let i = 0; i < 3000; i++) { const t = X.drill([...'kaulpinehKAULPINEH'], 80); ok(!/kak|kut|lul|pik|neuk|hoer|pies/i.test(t.replace(/(.)\1\1/g, ' ')), 'geen scheldwoord in een letterrij: ' + t); }
  for (const id of ['l19', 'l20']) for (let i = 0; i < 40; i++) { const st = X.lesStappen(id);
    const nm = st.find(s => s.titel === 'Namen en woorden'); if (nm) { const w = nm.tekst.split(' '); ok(new Set(w).size === w.length, 'namen in ' + id + ' hooguit één keer'); }
    const nt = st.find(s => s.titel === 'Nieuwe toetsen'), nw = [...X.LESSEN.find(l => l.id === id).nieuw].filter(c => c.trim()); ok(nt && nw.every(c => nt.tekst.includes(c)), 'eerste stap ' + id + ' heeft alle nieuwe toetsen'); }
  for (const l of X.LESSEN) { const set = X.bekend(l.id); for (const z of X.zinnenMet(set)) if (/[A-Z]/.test(z)) ok(!/\b\w+s (verjaardag|fiets|huis)\b/.test(z) || set.has("'"), 'geen zin met weggehaalde leestekens in ' + l.id + ': ' + z); }
}
// kwaliteitscontrole 2-1-2027: ook zonder Shift (les 13-18) geen zin waarin een onbekend leesteken is weggevallen ("het is saras verjaardag", "hij zei kom je ook")
{
  const sl = z => String(z).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim();
  for (const l of X.LESSEN) { const set = X.bekend(l.id); const zs = X.zinnenMet(set); if (!zs.length) continue;
    const slecht = X.ZINNEN.filter(z => [...z].some(c => /[:;'"\-()]/.test(c) && !set.has(c)) || (!set.has(',') && /,\s*\S/.test(z))).map(sl);
    const fout = zs.filter(z => slecht.includes(sl(z)));
    ok(!fout.length, l.id + ': geen zin met weggevallen leesteken (' + fout.slice(0, 2).join(' | ') + ')'); }
  for (const id of ['l13', 'l14', 'l15', 'l16', 'l17', 'l18']) ok(X.zinnenMet(X.bekend(id)).length >= 15, id + ': genoeg zinnen over (' + X.zinnenMet(X.bekend(id)).length + ')');
}
// Caps Lock: HHH bij h noemt Caps Lock, h bij H noemt de hoofdletter (kwaliteitscontrole 2-1-2027)
ok(/Caps Lock/.test(X.foutUitleg('h', 'H')) && !/Caps Lock/.test(X.foutUitleg('h', 'g')), 'uitleg noemt Caps Lock bij een hoofdletter in plaats van een kleine letter');
ok(/hoofdletter/.test(X.foutUitleg('H', 'h')) && /Shift/.test(X.foutUitleg('H', 'h')), 'uitleg noemt de hoofdletter en Shift bij een kleine letter in plaats van een hoofdletter');
console.log('motortest geslaagd (' + n + ' controles)');
