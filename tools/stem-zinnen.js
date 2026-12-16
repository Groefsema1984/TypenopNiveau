// Lijst van alle zinnen die Typen op Niveau naar de stem Aoede kan sturen (voor het inlezen van thread 20, Rekenen tools/stem-inlezen.mjs).
// Het inleesscript haalt deze lijst op via https://typenopniveau.nl/stem-zinnen.json, laagste groep eerst. Alleen tekst uit de app, niets over kinderen.
//   node tools/stem-zinnen.js          -> schrijft stem-zinnen.json
//   node tools/stem-zinnen.js --check  -> faalt als stem-zinnen.json niet bij de app past (in de controle)
// Wat naar Aoede gaat: lestips (knop Lees voor), vaste zinnen via zeg() en de zinnen van luistertypen.
// "Hallo!" gaat alleen naar de stem van het apparaat en staat er dus niet in.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const ctx = { console, Math, Date, JSON, Set, Map, Object, Array, String, Number, localStorage: { getItem: () => null, setItem: () => { } }, document: {}, gezinVuil() { }, gezinEvent() { }, sync() { }, toast() { }, piep() { }, setTimeout: () => 0, speechSynthesis: { getVoices: () => [] } };
vm.createContext(ctx);
vm.runInContext(['woorden.js', 'teksten.js', 'examen.js', 'hulpstand.js', 'motor.js', 'reis.js', 'extra.js', 'aoede.js', 'luister.js'].map(src).join('\n') +
  '\n;this.X={LESSEN,NIVEAUS,bekend,ZINNEN,LUISTER_EXTRA,aoedeZinnen,INSTAP_NIVEAUS,luisterHoorbaar,uitspraak};', ctx);
const X = ctx.X;
const groepVan = nv => +((X.NIVEAUS[nv - 1].groep.match(/\d+/) || [8])[0]);
const tel = new Map();
const voeg = (t, niv, groep) => X.aoedeZinnen(t).map(z => z.replace(/\s+/g, ' ').trim()).filter(z => z.length <= 300 && /[A-Za-zÀ-ÿ0-9]/.test(z)).forEach(z => {   // zelfde als aoedeUrl
  const o = tel.get(z); if (o) { o.n++; if (niv < o.niv) o.niv = niv; if (groep < o.groep) o.groep = groep; } else tel.set(z, { n: 1, niv, groep });
});
// 1. lestips (knop Lees voor bij elke les)
for (const l of X.LESSEN) if (l.tip) voeg(X.uitspraak(l.tip), l.nv, groepVan(l.nv));
// 2. vaste zinnen via zeg(); de vo-vorm (tg) telt als groep 9
voeg('Les gehaald. Goed gedaan!', 1, groepVan(1)); voeg('Goed gedaan!', 1, groepVan(1));
for (let nv = 1; nv <= X.NIVEAUS.length; nv++) voeg('Jij begint bij niveau ' + nv + '.', 1, groepVan(1));
for (let nv = 1; nv < X.NIVEAUS.length; nv++) voeg('Gefeliciteerd! Je hebt niveau ' + (nv + 1) + ' vrijgespeeld.', nv, groepVan(nv));
voeg('Super! Vijf regels zonder fouten.', 1, groepVan(1));
voeg('Gefeliciteerd! Je hebt je diploma.', 6, groepVan(6));
for (const z of ['Gehaald.', 'Vijf regels foutloos.']) voeg(z, 1, 9);
// 3. luistertypen: een zin komt pas als alle tekens bekend zijn; groep = eerste les waarin dat zo is
const sets = X.LESSEN.map(l => ({ l, set: X.bekend(l.id) }));
for (const z of X.ZINNEN.concat(X.LUISTER_EXTRA)) {
  if (!X.luisterHoorbaar(z)) continue;
  const eerst = sets.find(s => [...z].every(c => s.set.has(c))); if (!eerst) continue;
  voeg(z, eerst.l.nv, groepVan(eerst.l.nv));
}
const lijst = [...tel].map(([z, o]) => ({ z, niv: o.niv, n: o.n, groep: o.groep }))
  .sort((a, b) => a.groep - b.groep || a.niv - b.niv || b.n - a.n || (a.z < b.z ? -1 : 1));
const uit = JSON.stringify({ vak: 'Typen', taal: 'nl', zinnen: lijst }) + '\n';
const pad = path.join(__dirname, '..', 'stem-zinnen.json');
const som = lijst.length + ' zinnen, ' + lijst.reduce((s, x) => s + x.z.length, 0) + ' tekens';
if (process.argv.includes('--check')) {
  if (!fs.existsSync(pad) || fs.readFileSync(pad, 'utf8') !== uit) { console.error('stem-zinnen.json is niet bijgewerkt: draai node tools/stem-zinnen.js'); process.exit(1); }
  console.log('stem-zinnen: ' + som + ', lijst bijgewerkt');
} else { fs.writeFileSync(pad, uit); console.log('stem-zinnen.json: ' + som); }
