// Uniekcheck (regel Sander 12-12): dezelfde vraag of typeregel komt hooguit één keer per oefenronde, toets of
// instaptoets, ook niet in een andere vorm (met of zonder hoofdletters en leestekens).
// Gebruik: node tools/uniekcheck.js          (faalt bij een tweeling)
//          node tools/uniekcheck.js --meet   (telt alleen, faalt niet)
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const ctx = { console, Math, Date, JSON, Set, Object, Array, String, Number, localStorage: { getItem: () => null, setItem: () => { } }, document: {}, gezinVuil() { }, gezinEvent() { }, sync() { }, toast() { }, piep() { }, setTimeout: () => 0 };
vm.createContext(ctx);
vm.runInContext(['woorden.js', 'teksten.js', 'examen.js', 'hulpstand.js', 'motor.js', 'reis.js', 'extra.js', 'luister.js'].map(src).join('\n') +
  '\n;this.X={LESSEN,lesStappen,ntTekst,NIVEAUTOETS,instapTekst,INSTAP_NIVEAUS,examenTekst,DIPLOMAS,snelTekst,zinVoor,bekend,ZINNEN,TEKSTEN,EXAMENTEKSTEN,SPECIAAL_A,SPECIAAL_B,SNELTOETSEN,VAAK,mix,woordenMet,S:()=>S,zet:s=>{S=s},nieuweToestand,' +
  'onderhoudStappen,lpTekst,luisterZinnen,LETTERPAREN,instapRonde:typeof instapRonde==="function"?instapRonde:null};', ctx);
const X = ctx.X, meet = process.argv.includes('--meet');
const sleutel = z => String(z).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim();
// alle zinnen en teksten zoals ze in een ronde kunnen staan (ook de vorm zonder hoofdletters/leestekens)
const alle = X.bekend('l37'), kand = new Set();
for (const z of X.ZINNEN) { const k = sleutel(z); if (k.split(' ').length >= 3) kand.add(k); }
for (const t of X.TEKSTEN) kand.add(sleutel(t.tekst));
for (const id of Object.keys(X.EXAMENTEKSTEN)) for (const t of X.EXAMENTEKSTEN[id]) kand.add(sleutel(t.tekst));
const KAND = [...kand];
function tweelingen(teksten) {
  const heel = ' ' + teksten.map(sleutel).join(' | ') + ' ', uit = [];
  for (const k of KAND) {
    let n = 0, i = -1; while ((i = heel.indexOf(' ' + k + ' ', i + 1)) >= 0) n++;
    // een langere zin waar deze zin in zit telt niet dubbel
    const binnen = KAND.filter(o => o !== k && (' ' + o + ' ').includes(' ' + k + ' ')).reduce((a, o) => { let m = 0, j = -1; while ((j = heel.indexOf(' ' + o + ' ', j + 1)) >= 0) m++; return a + m; }, 0);
    if (n - binnen > 1) uit.push(k);
  }
  return uit;
}
const telling = {}, voorbeeld = {};
// de bronlijsten zelf hebben geen tweelingen
const dubbel = (lijst, f) => { const k = lijst.map(f); return k.filter((x, i) => k.indexOf(x) !== i); };
const tel = (soort, lijst) => { if (!lijst.length) return; telling[soort] = (telling[soort] || 0) + lijst.length; voorbeeld[soort] = voorbeeld[soort] || lijst[0]; };
const RONDES = 25;
for (let r = 0; r < RONDES; r++) {
  const T = X.nieuweToestand(); if (r % 2) X.LESSEN.forEach(l => { T.les[l.id] = { ok: true }; }); X.zet(T);
  // lessen (les 1 = proefles): alle stappen samen zijn één oefenronde
  for (const l of X.LESSEN) {
    const st = X.lesStappen(l.id);
    for (const s of st) if (s.soort === 'sneltoets') { const d = s.items.length - new Set(s.items.map(x => JSON.stringify(x))).size; if (d) tel('sneltoetsvragen in les ' + l.id, Array(d).fill('dubbele sneltoets')); }
    tel('zinnen in les ' + l.id, tweelingen(st.filter(s => s.tekst).map(s => s.tekst)));
    // woorden in één lestekst: geen woord twee keer als er genoeg woorden zijn
    if (l.id === 'l33' || l.id === 'l34') { const heel = st.filter(s => s.tekst).map(s => s.tekst).join(' | '); const lijst = l.id === 'l33' ? X.SPECIAAL_A : X.SPECIAAL_B; tel('voorbeelden in les ' + l.id, lijst.filter(x => heel.split(x).length > 2)); continue; }
    for (const s of st) if (s.tekst && /Woorden|Lestoets/.test(s.titel) && !/[A-Z.]/.test(s.tekst)) {
      const w = s.tekst.split(' '), ws = X.woordenMet(X.bekend(l.id));
      if (ws.length >= w.length) { const d = w.length - new Set(w).size; if (d) tel('woorden in ' + l.id + ' ' + s.titel, Array(d).fill(s.tekst)); }
    }
  }
  // niveautoetsen
  for (const nv of Object.keys(X.NIVEAUTOETS)) tel('niveautoets ' + nv, tweelingen([X.ntTekst(+nv)]));
  // instaptoets: alle stukjes samen
  const delen = []; if (X.instapRonde) X.instapRonde();
  for (const nv of X.INSTAP_NIVEAUS) delen.push(X.instapTekst(nv));
  tel('instaptoets', tweelingen(delen));
  // examens en snelheidstest
  for (const d of X.DIPLOMAS) tel('examen ' + d.id, tweelingen([X.examenTekst(d.id, 1200)]));
  tel('snelheidstest', tweelingen([X.snelTekst(180)]));
  // weekronde (onderhoud): alle stappen samen; letterparen zonder dubbele woorden
  const on = X.onderhoudStappen(); tel('weekronde', tweelingen(on.map(x => x.tekst)));
  const lp = X.lpTekst(X.LETTERPAREN.slice(0, 3), 110).split(' ').filter(w => !X.LETTERPAREN.includes(w)); tel('letterparen', lp.filter((w, i) => lp.indexOf(w) !== i));
  const lz = X.luisterZinnen().map(sleutel); tel('luistertypen', lz.filter((z, i) => lz.indexOf(z) !== i));
}
tel('bronlijst ZINNEN', dubbel(X.ZINNEN, sleutel)); tel('bronlijst TEKSTEN', dubbel(X.TEKSTEN, t => sleutel(t.tekst)));
tel('bronlijst SNELTOETSEN', dubbel(X.SNELTOETSEN, x => JSON.stringify(x))); tel('bronlijst VAAK', dubbel(X.VAAK, x => x));
tel('bronlijst SPECIAAL', dubbel(X.SPECIAAL_A.concat(X.SPECIAAL_B), x => x));
const totaal = Object.values(telling).reduce((a, b) => a + b, 0);
for (const [s, n] of Object.entries(telling)) console.log('  ' + s + ': ' + n + ' (bijv. "' + String(voorbeeld[s]).slice(0, 60) + '")');
console.log('uniekcheck: ' + totaal + ' tweelingen in ' + RONDES + ' keer alle rondes');
if (totaal && !meet) process.exit(1);
