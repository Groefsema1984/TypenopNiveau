// Typen op Niveau. Leesnorm (kwaliteitsronde 14-12): elke zin in een lestip of medaille-uitleg is kort genoeg voor de groep.
// Groep 3-4 hooguit 8 woorden, groep 5-6 hooguit 12, groep 7-8 en vo hooguit 15. Gebruik: node tools/leesnorm.js
// Test van de lessen en de tekstmaker: elke oefentekst bevat alleen tekens die het kind in die les al kent,
// en alle tekens bestaan op het toetsenbord. Gebruik: node tests/motor.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const ctx = { console, Math, Date, JSON, Set, Object, Array, String, Number, localStorage: { getItem: () => null, setItem: () => { } }, document: {}, gezinVuil() { }, gezinEvent() { }, sync() { }, toast() { }, piep() { }, setTimeout: () => 0, speechSynthesis: { getVoices: () => [] } };
vm.createContext(ctx);
vm.runInContext(src('woorden.js') + '\n' + src('teksten.js') + '\n' + src('examen.js') + '\n' + src('hulpstand.js') + '\n' + src('motor.js') + '\n' + src('reis.js') + '\n' + src('extra.js') + '\n;this.X={lastigeToetsen,LUISTER_EXTRA,SCHRIJF_ONDERWERPEN,EXAMENTEKSTEN,zwaarte,examenTekst,ACCENT_WOORDEN,ACCENT_ZINNEN,ACCENT_NAMEN,LETTERPAREN,accentTekst,ACCENT,kijkBewaar,kijkGrens,instapNorm,lpMeet,lpBeheersing,lpTekst,lpBekend,eigenSchoon,instapToepassen,instapTekst,INSTAP_NIVEAUS,blindRondeTekst,weekSleutel,kijkMeet,kijkVeel,lesOpen,niveauOpen,NIVEAUTOETS,ntTekst,ntResultaat,ntOpen,herhaalTekst,foutloosRegel,haasTekst,haasTempo,checkMedailles,MEDAILLES,beheersing,noteerToets,moetHerhalen,teHerhalen,mijnTekens,setS:o=>{S=o},nieuweToestand,LESSEN,LES,NIVEAUS,DIPLOMAS,TEKEN,bekend,lesStappen,woordenMet,zinnenMet,lesResultaat,slimTekst,snelTekst,S:()=>S,TEKSTEN,ZINNEN,WOORDEN,VAAK,MAILS,SPECIAAL_A,SPECIAAL_B,NAMEN};', ctx);
const X = ctx.X; let n = 0;
const zinnen = t => String(t).replace(/<[^>]+>/g,' ').split(/(?<=[.!?])\s+/).map(z=>z.trim()).filter(Boolean);
const wc = z => z.split(/\s+/).filter(w=>/[A-Za-zÀ-ÿ0-9]/.test(w)).length;
let nz=0, te=[];
for (const l of X.LESSEN) { const N = X.NIVEAUS[l.nv-1]; const norm = /3|4/.test(N.groep) && !/5/.test(N.groep) ? 8 : /7|8|klas|brug|vo/i.test(N.groep) && !/5|6/.test(N.groep) ? 15 : 12;
  for (const z of zinnen(l.tip||'')) { nz++; if (wc(z) > norm) te.push(l.id+' ('+N.groep+', max '+norm+') '+wc(z)+': '+z); } }
for (const m of X.MEDAILLES) for (const z of zinnen((m.uitleg||m.tekst||m.omschrijving||''))) { nz++; if (wc(z) > 12) te.push('medaille '+m.id+' '+wc(z)+': '+z); }
if (te.length) { console.error('leesnorm: ' + te.length + ' zinnen te lang\n' + te.join('\n')); process.exit(1); }
console.log('leesnorm: ' + nz + ' zinnen in tips en medailles, alle binnen de norm (groep 3-4: 8, 5-6: 12, 7-8: 15 woorden)');

