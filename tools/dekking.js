// Typen op Niveau © 2026 Op Niveau. Maakt DEKKING.md: niveaus, lessen met nieuwe tekens en doel, hoeveel oefenwoorden
// en -zinnen er per les zijn (alleen met tekens die het kind al kent) en de typdiploma's. Gebruik: node tools/dekking.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const ctx = { console, Math, Date, JSON, Set, Object, Array, String, Number, localStorage: { getItem: () => null, setItem: () => { } }, document: {}, gezinVuil() { }, gezinEvent() { }, sync() { }, toast() { }, speechSynthesis: { getVoices: () => [] } };
vm.createContext(ctx);
vm.runInContext(src('woorden.js') + '\n' + src('motor.js') + '\n;this.X={LESSEN,NIVEAUS,DIPLOMAS,bekend,woordenMet,zinnenMet,TEKSTEN,WOORDEN,ZINNEN};', ctx);
const X = ctx.X, DUN = 15;
const teken = s => [...s].map(c => c === ' ' ? 'spatie' : c === '\n' ? 'Enter' : c).join(' ');
let o = `# Dekking: lessen, tekens en oefenstof\n\nAutomatisch gemaakt met \`node tools/dekking.js\`. **${X.LESSEN.length} lessen** in ${X.NIVEAUS.length} niveaus, ${X.WOORDEN.length} oefenwoorden, ${X.ZINNEN.length} zinnen en ${X.TEKSTEN.length} teksten. Elke oefening gebruikt alleen tekens die het kind al geleerd heeft (gecontroleerd in \`tests/motor.test.js\`).\n\n`;
o += `Didactiek: eerst de thuisrij en blind typen (vaste vinger per toets), daarna rij voor rij nieuwe tekens, dan hoofdletters, leestekens en cijfers, en pas daarna snelheid. Nauwkeurigheid gaat voor snelheid (lestoets: minstens 90% goed).\n\n`;
o += `## Niveaus\n\n| Niveau | Voor | Lessen | Nieuwe tekens |\n|---|---|---|---|\n`;
for (const N of X.NIVEAUS) { const l = X.LESSEN.filter(x => x.nv === N.nr); o += `| ${N.nr}. ${N.naam} | ${N.groep} | ${l.length} | ${teken(l.map(x => x.nieuw).join('')) || '–'} |\n`; }
const info = X.LESSEN.map(l => { const set = X.bekend(l.id); return { l, w: X.woordenMet(set).length, z: X.zinnenMet(set).length }; });
const dun = info.filter(x => !x.l.sneltoets && x.w < DUN);
o += `\n## Lessen met weinig oefenwoorden\n\nLessen met minder dan ${DUN} echte woorden (de app vult aan met letteroefeningen zoals "fff jjj fjf"): **${dun.length}**.${dun.length ? '\n\n' + dun.map(x => `- ${x.l.id} ${x.l.naam}: ${x.w} woorden`).join('\n') : ''}\n`;
for (const N of X.NIVEAUS) {
  o += `\n## Niveau ${N.nr} · ${N.naam} (${N.groep})\n\n${N.uitleg}\n\n| Les | Nieuwe tekens | Doel (aanslagen/min) | Woorden | Zinnen |\n|---|---|---|---|---|\n`;
  for (const x of info.filter(x => x.l.nv === N.nr)) o += `| ${x.l.naam} | ${teken(x.l.nieuw) || 'herhaling'} | ${x.l.doel || '–'} | ${x.w} | ${x.z} |\n`;
}
o += `\n## Typdiploma's\n\n| Diploma | Na les | Duur | Aanslagen/min | Nauwkeurigheid |\n|---|---|---|---|---|\n` + X.DIPLOMAS.map(d => `| ${d.naam} | ${X.LESSEN.find(l => l.id === d.na).naam} | ${d.minuten} min | ${d.apm} | ${d.nk}% |`).join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, '..', 'DEKKING.md'), o); console.log('DEKKING.md:', X.LESSEN.length, 'lessen,', dun.length, 'dun');
