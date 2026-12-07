// Test van de lessen en de tekstmaker: elke oefentekst bevat alleen tekens die het kind in die les al kent,
// en alle tekens bestaan op het toetsenbord. Gebruik: node tests/motor.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const ctx = { console, Math, Date, JSON, Set, Object, Array, String, Number, localStorage: { getItem: () => null, setItem: () => { } }, document: {}, gezinVuil() { }, gezinEvent() { }, sync() { }, toast() { }, piep() { }, setTimeout: () => 0, speechSynthesis: { getVoices: () => [] } };
vm.createContext(ctx);
vm.runInContext(src('woorden.js') + '\n' + src('hulpstand.js') + '\n' + src('motor.js') + '\n' + src('reis.js') + '\n;this.X={lesOpen,niveauOpen,NIVEAUTOETS,ntTekst,ntResultaat,ntOpen,herhaalTekst,foutloosRegel,haasTekst,haasTempo,checkMedailles,MEDAILLES,beheersing,noteerToets,moetHerhalen,teHerhalen,mijnTekens,setS:o=>{S=o},nieuweToestand,LESSEN,LES,NIVEAUS,DIPLOMAS,TEKEN,bekend,lesStappen,woordenMet,zinnenMet,lesResultaat,slimTekst,snelTekst,S:()=>S,TEKSTEN,ZINNEN,WOORDEN,VAAK,MAILS,SPECIAAL_A,SPECIAAL_B,NAMEN};', ctx);
const X = ctx.X; let n = 0;
const ok = (v, t) => { assert.ok(v, t); n++; };
// alle tekens in de teksten staan op het toetsenbord
for (const [naam, lijst] of Object.entries({ TEKSTEN: X.TEKSTEN.map(t => t.tekst), ZINNEN: X.ZINNEN, WOORDEN: X.WOORDEN, VAAK: X.VAAK, MAILS: X.MAILS, SPECIAAL_A: X.SPECIAAL_A, SPECIAAL_B: X.SPECIAAL_B, NAMEN: X.NAMEN }))
  for (const s of lijst) for (const c of s) ok(X.TEKEN[c], naam + ': teken "' + c + '" staat niet op het toetsenbord (in "' + s + '")');
ok(X.WOORDEN.every(w => w === w.toLowerCase()), 'woordenlijst is in kleine letters');
// alle letters a-z, cijfers en leestekens komen in de lessen voor
const alles = X.bekend('l37');
for (const c of 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ.,;:?!\'"-/@#&()%+=*_ \n') ok(alles.has(c), 'teken ' + JSON.stringify(c) + ' wordt in geen enkele les geleerd');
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
console.log('motortest geslaagd (' + n + ' controles)');
