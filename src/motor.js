/* ===== Motor: toetsenbord, lessen, voortgang en slim oefenen ===== */

// ---------- toetsenbord (QWERTY, zoals op Chromebooks en de meeste schoolcomputers in Nederland) ----------
// vingers: 0 linkerpink · 1 linkerringvinger · 2 linkermiddelvinger · 3 linkerwijsvinger · 4 rechterwijsvinger · 5 rechtermiddelvinger · 6 rechterringvinger · 7 rechterpink · 8 duim
const VINGERS = ['linkerpink', 'linkerringvinger', 'linkermiddelvinger', 'linkerwijsvinger', 'rechterwijsvinger', 'rechtermiddelvinger', 'rechterringvinger', 'rechterpink', 'duim'];
const RIJEN = [
  { links: 0, keys: [['`', '~', 0], ['1', '!', 0], ['2', '@', 1], ['3', '#', 2], ['4', '$', 3], ['5', '%', 3], ['6', '^', 4], ['7', '&', 4], ['8', '*', 5], ['9', '(', 6], ['0', ')', 7], ['-', '_', 7], ['=', '+', 7]], rechts: ['Backspace', '⌫', 2, 7] },
  { links: ['Tab', 'Tab', 1.5, 0], keys: [['q', 'Q', 0], ['w', 'W', 1], ['e', 'E', 2], ['r', 'R', 3], ['t', 'T', 3], ['y', 'Y', 4], ['u', 'U', 4], ['i', 'I', 5], ['o', 'O', 6], ['p', 'P', 7], ['[', '{', 7], [']', '}', 7], ['\\', '|', 7, 1.5]] },
  { links: ['Caps', 'Caps Lock', 1.75, 0], keys: [['a', 'A', 0], ['s', 'S', 1], ['d', 'D', 2], ['f', 'F', 3], ['g', 'G', 3], ['h', 'H', 4], ['j', 'J', 4], ['k', 'K', 5], ['l', 'L', 6], [';', ':', 7], ["'", '"', 7]], rechts: ['Enter', 'Enter ↵', 2.25, 7] },
  { links: ['ShiftL', 'Shift', 2.25, 0], keys: [['z', 'Z', 0], ['x', 'X', 1], ['c', 'C', 2], ['v', 'V', 3], ['b', 'B', 3], ['n', 'N', 4], ['m', 'M', 4], [',', '<', 5], ['.', '>', 6], ['/', '?', 7]], rechts: ['ShiftR', 'Shift', 2.75, 7] },
];
// welke toets en vinger hoort bij een teken; hoofdletters en tekens bovenop een toets gaan met Shift van de andere hand
const TEKEN = {};
for (const r of RIJEN) for (const [laag, hoog, v] of r.keys) { TEKEN[laag] = { k: laag, v, shift: false }; TEKEN[hoog] = { k: laag, v, shift: true }; }
TEKEN[' '] = { k: ' ', v: 8, shift: false };
TEKEN['\n'] = { k: 'Enter', v: 7, shift: false };
function shiftVoor(t) { const x = TEKEN[t]; return x && x.shift ? (x.v <= 3 ? 'ShiftR' : 'ShiftL') : null; }
function vingerVan(t) { const x = TEKEN[t]; return x ? x.v : 8; }
const THUIS = { a: 0, s: 1, d: 2, f: 3, j: 4, k: 5, l: 6, ';': 7 };
function rijVan(k) { for (let i = 0; i < RIJEN.length; i++) if (RIJEN[i].keys.some(x => x[0] === k)) return i; return 4; }
function uitlegToets(t) {
  const x = TEKEN[t]; if (!x) return '';
  if (x.accent && typeof accentUitleg === 'function') return accentUitleg(t);
  if (t === ' ') return 'De spatiebalk druk je in met je duim.';
  if (t === '\n') return 'Enter druk je in met je rechterpink.';
  const naam = x.shift ? (/[A-Z]/.test(t) ? 'De hoofdletter ' + t : 'Het teken ' + t) : (/[a-z]/.test(t) ? 'De ' + t : 'Het teken ' + t);
  return naam + ' typ je met je ' + VINGERS[x.v] + (x.shift ? ', en met je andere pink houd je Shift ingedrukt' : '') + '.';
}
// uitleg bij een fout: is het dezelfde letter maar groot of klein, dan noemt de uitleg de echte oorzaak (Caps Lock of Shift; kwaliteitscontrole 2-1-2027)
function foutUitleg(verwacht, ch) {
  if (ch && ch !== verwacht && /^[a-zà-ÿ]$/i.test(verwacht) && ch.toLowerCase() === verwacht.toLowerCase()) {
    if (ch === ch.toUpperCase() && verwacht === verwacht.toLowerCase()) return 'Dat was een hoofdletter. Staat Caps Lock aan? Druk er één keer op.';
    return 'Dit moet een hoofdletter zijn. ' + uitlegToets(verwacht);
  }
  return uitlegToets(verwacht);
}

// ---------- lessen ----------
// Elke les leert een paar nieuwe tekens. Doel = aanslagen per minuut (goed getypt) bij de lestoets; nauwkeurigheid minstens 90%.
const NIVEAUS = [
  { nr: 1, naam: 'De thuisrij', groep: 'vanaf groep 5', uitleg: 'Je vingers krijgen een vaste plek: de thuisrij. Vanaf hier gaan ze naar alle andere toetsen.' },
  { nr: 2, naam: 'De bovenste rij', groep: 'groep 5 en 6', uitleg: 'De letters boven de thuisrij. Na elke letter gaat je vinger terug naar huis.' },
  { nr: 3, naam: 'De onderste rij', groep: 'groep 5 en 6', uitleg: 'Hierna ken je alle letters van het alfabet.' },
  { nr: 4, naam: 'Hoofdletters en leestekens', groep: 'groep 6 en 7', uitleg: 'Met Shift maak je hoofdletters en leestekens. Echte zinnen typen!' },
  { nr: 5, naam: 'De cijfers', groep: 'groep 6 en 7', uitleg: 'De bovenste rij met cijfers: voor data, tijden en bedragen.' },
  { nr: 6, naam: 'Vlot typen', groep: 'groep 7 en 8', uitleg: 'Je kent alle toetsen. Nu word je sneller en zekerder, met woorden, zinnen en teksten.' },
  { nr: 7, naam: 'Typen voor school', groep: 'groep 8 en de brugklas', uitleg: 'Speciale tekens, sneltoetsen en nette teksten, zoals je die nodig hebt op de middelbare school.' },
];
const LESSEN = [
  { id: 'l1', nv: 1, naam: 'f en j', nieuw: 'fj ', doel: 20, tip: 'Voel je de streepjes op de f en de j? Daar horen je wijsvingers. Zo vind je de thuisrij zonder te kijken.' },
  { id: 'l2', nv: 1, naam: 'd en k', nieuw: 'dk', doel: 24, tip: 'Je middelvingers liggen naast je wijsvingers, op de d en de k.' },
  { id: 'l3', nv: 1, naam: 's en l', nieuw: 'sl', doel: 26, tip: 'Je ringvingers liggen op de s en de l.' },
  { id: 'l4', nv: 1, naam: 'a en ;', nieuw: 'a;', doel: 28, tip: 'Je pinken liggen op de a en de puntkomma. Nu liggen al je vingers op de thuisrij.' },
  { id: 'l5', nv: 1, naam: 'g en h', nieuw: 'gh', doel: 30, tip: 'Je wijsvingers schuiven een stapje naar het midden. Daar liggen de g en de h. Daarna gaan ze terug naar de f en de j.' },
  { id: 'l6', nv: 1, naam: 'Herhaling thuisrij', nieuw: '', doel: 34, tip: 'Alle letters van de thuisrij door elkaar, en de eerste woorden.' },
  { id: 'l7', nv: 2, naam: 'e en i', nieuw: 'ei', doel: 34, tip: 'De e typ je met je linkermiddelvinger, de i met je rechtermiddelvinger. Een klein stapje omhoog.' },
  { id: 'l8', nv: 2, naam: 'r en u', nieuw: 'ru', doel: 36, tip: 'De r en de u zijn voor je wijsvingers. Ze liggen schuin boven de f en de j.' },
  { id: 'l9', nv: 2, naam: 't en o', nieuw: 'to', doel: 38, tip: 'De t is voor je linkerwijsvinger, de o voor je rechterringvinger.' },
  { id: 'l10', nv: 2, naam: 'w en p', nieuw: 'wp', doel: 40, tip: 'De w typ je met je linkerringvinger, de p met je rechterpink.' },
  { id: 'l11', nv: 2, naam: 'q en y', nieuw: 'qy', doel: 40, tip: 'De q is voor je linkerpink, de y voor je rechterwijsvinger. Ze komen niet zo vaak voor.' },
  { id: 'l12', nv: 2, naam: 'Herhaling bovenste rij', nieuw: '', doel: 45, tip: 'Thuisrij en bovenste rij samen. Zo kun je al heel veel woorden typen.' },
  { id: 'l13', nv: 3, naam: 'n en m', nieuw: 'nm', doel: 45, tip: 'De n en de m zijn voor je rechterwijsvinger. Ze liggen onder de h en de j.' },
  { id: 'l14', nv: 3, naam: 'v en b', nieuw: 'vb', doel: 48, tip: 'De v en de b zijn voor je linkerwijsvinger. Ze liggen onder de f en de g.' },
  { id: 'l15', nv: 3, naam: 'c en de komma', nieuw: 'c,', doel: 50, tip: 'De c typ je met je linkermiddelvinger, de komma met je rechtermiddelvinger. Na een komma komt een spatie.' },
  { id: 'l16', nv: 3, naam: 'x en de punt', nieuw: 'x.', doel: 50, tip: 'De x is voor je linkerringvinger, de punt voor je rechterringvinger.' },
  { id: 'l17', nv: 3, naam: 'z en /', nieuw: 'z/', doel: 52, tip: 'De z is voor je linkerpink, de schuine streep voor je rechterpink.' },
  { id: 'l18', nv: 3, naam: 'Herhaling alle letters', nieuw: '', doel: 60, tip: 'Alle letters van het alfabet. Knap!' },
  { id: 'l19', nv: 4, naam: 'Hoofdletters met de rechterhand', nieuw: 'YUIOPHJKLNM', doel: 55, tip: 'Hoofdletter met je rechterhand? Houd met je linkerpink de linker-Shift ingedrukt.' },
  { id: 'l20', nv: 4, naam: 'Hoofdletters met de linkerhand', nieuw: 'QWERTASDFGZXCVB', doel: 58, tip: 'Hoofdletter met je linkerhand? Houd met je rechterpink de rechter-Shift ingedrukt. Altijd de Shift van de andere hand.' },
  { id: 'l21', nv: 4, naam: 'Vraagteken en uitroepteken', nieuw: '?!', doel: 60, tip: 'Het vraagteken zit boven de schuine streep. Houd met je linkerpink de Shift ingedrukt. Het uitroepteken zit boven de 1. Houd dan met je rechterpink de Shift ingedrukt.' },
  { id: 'l22', nv: 4, naam: 'Aanhalingstekens, dubbele punt en streepje', nieuw: "'\":-", doel: 60, tip: 'Deze tekens zitten allemaal rechts, bij je rechterpink. Zie je na een aanhalingsteken niets verschijnen? Typ dan nog een spatie: sommige toetsenborden wachten even.' },
  { id: 'l23', nv: 4, naam: 'Echte zinnen', nieuw: '', doel: 65, tip: 'Een zin begint met een hoofdletter. Hij eindigt met een punt, vraagteken of uitroepteken.' },
  { id: 'l24', nv: 5, naam: '4, 5, 6 en 7', nieuw: '4567', doel: 45, tip: 'De 4 en 5 typ je met je linkerwijsvinger. De 6 en 7 typ je met je rechterwijsvinger. Een flinke stap omhoog!' },
  { id: 'l25', nv: 5, naam: '3 en 8', nieuw: '38', doel: 48, tip: 'De 3 is voor je linkermiddelvinger, de 8 voor je rechtermiddelvinger.' },
  { id: 'l26', nv: 5, naam: '2 en 9', nieuw: '29', doel: 50, tip: 'De 2 is voor je linkerringvinger, de 9 voor je rechterringvinger.' },
  { id: 'l27', nv: 5, naam: '1 en 0', nieuw: '10', doel: 52, tip: 'De 1 is voor je linkerpink, de 0 voor je rechterpink.' },
  { id: 'l28', nv: 5, naam: 'Cijfers in zinnen', nieuw: '', doel: 60, tip: 'Data, tijden, bedragen en huisnummers.' },
  { id: 'l29', nv: 6, naam: 'Veelgebruikte woorden', nieuw: '', doel: 75, tip: 'Deze woorden typ je zo vaak dat je vingers ze straks vanzelf kennen.' },
  { id: 'l30', nv: 6, naam: 'Lange woorden', nieuw: '', doel: 80, tip: 'Lange woorden: blijf rustig en regelmatig typen.' },
  { id: 'l31', nv: 6, naam: 'Zinnen in een vast ritme', nieuw: '', doel: 85, tip: 'Typ in een rustig, gelijk tempo. Liever goed dan snel: snelheid komt vanzelf.' },
  { id: 'l32', nv: 6, naam: 'Korte teksten', nieuw: '', doel: 90, tip: 'Een hele tekst achter elkaar. Kijk naar het scherm, niet naar je handen.' },
  { id: 'l33', nv: 7, naam: '@, #, & en haakjes', nieuw: '@#&()', doel: 70, tip: 'Het apenstaartje heb je nodig voor e-mailadressen: Shift en de 2.' },
  { id: 'l34', nv: 7, naam: 'Rekentekens', nieuw: '%+=*_', doel: 70, tip: 'Plus en is-gelijk zitten rechtsboven, procent boven de 5 en het sterretje boven de 8.' },
  { id: 'l35', nv: 7, naam: 'Sneltoetsen', nieuw: '', doel: 0, sneltoets: true, tip: 'Met sneltoetsen werk je veel sneller in Word, Google Docs en op je Chromebook. Houd Ctrl ingedrukt (op een Mac: Cmd) en tik de letter.' },
  { id: 'l36', nv: 7, naam: 'Een nette e-mail', nieuw: '\n', doel: 80, tip: 'Een e-mail heeft een aanhef, een paar zinnen en een afsluiting. Met Enter begin je een nieuwe regel.' },
  { id: 'l37', nv: 7, naam: 'Lange teksten', nieuw: '', doel: 110, tip: 'Teksten zoals in een werkstuk of verslag. Houd vol en blijf ontspannen zitten.' },
];
const LES = Object.fromEntries(LESSEN.map((l, i) => [l.id, Object.assign(l, { i })]));
// alle tekens die je kent na een les (inclusief die les)
function bekend(lesId) { const n = LES[lesId].i; let s = ''; for (let i = 0; i <= n; i++) s += LESSEN[i].nieuw; return new Set(s); }
function heeftShift(set) { return [...set].some(c => /[A-Z]/.test(c)); }
const DIPLOMAS = [
  { id: 'A', naam: 'Typdiploma A', na: 'l23', minuten: 2, apm: 75, nk: 90, uitleg: 'Alle letters, hoofdletters en leestekens. Past bij groep 6 en 7.', vo: 'Certificaat A', voUitleg: 'Alle letters, hoofdletters en leestekens, blind getypt.' },
  { id: 'B', naam: 'Typdiploma B', na: 'l32', minuten: 3, apm: 120, nk: 93, uitleg: 'Vlot en blind typen, ook met cijfers. Past bij groep 8.', vo: 'Certificaat B', voUitleg: 'Vlot en blind typen, ook met cijfers.' },
  { id: 'C', naam: 'Typdiploma C', na: 'l37', minuten: 3, apm: 170, nk: 95, uitleg: 'Het eindexamen: snel en nauwkeurig, met alle tekens. Klaar voor de middelbare school.', vo: 'Certificaat C: eindexamen', voUitleg: 'Het eindexamen: snel en nauwkeurig blind typen met alle tekens.' },
];

// ---------- toestand ----------
const SLEUTEL = 'typenopniveau-v1', DAG = 864e5;
function nieuweToestand() { return { v: 1, naam: '', pt: 0, meter: 0, sterren: 0, les: {}, k: {}, best: {}, tests: [], diplomas: {}, dag: {}, tijd: {}, missie: {}, hulp: 'altijd', regen: 0, pin: '', stem: true, doelgroep: '', open: false, nt: {}, medailles: {}, foutloos: 0, haas: 0, herhaald: 0, reeksMax: 0, lp: {}, onderhoud: {} }; }
let S = nieuweToestand();
function laadToestand() { try { const r = localStorage.getItem(SLEUTEL); if (r) { const o = JSON.parse(r); if (o && o.v) S = Object.assign(nieuweToestand(), o); } } catch (e) { } }
function bewaar() { S.upd = Date.now(); gezinVuil(); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { } }
function vandaag(t) { const d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

// ---------- voortgang per les en per toets ----------
// begonnen: het kind koos op het welkomscherm groep of klas (sinds 14-12 zonder bijnaam; oude toestellen hebben nog een bijnaam)
function begonnen() { return !!(S.naam || S.gestart); }
function lesKlaar(id) { return !!(S.les[id] && S.les[id].ok); }
function lesSterren(id) { return (S.les[id] && S.les[id].st) || 0; }
function volgendeLes() { return LESSEN.find(l => !lesKlaar(l.id)) || null; }
function laatsteKlaar() { let x = null; for (const l of LESSEN) if (lesKlaar(l.id)) x = l; return x; }
// tekens die het kind al kent: alles tot en met de laatst gehaalde les (minstens les 1)
function mijnTekens() { const l = laatsteKlaar(); return bekend(l ? l.id : 'l1'); }
function ks(t) { return S.k[t] || (S.k[t] = { g: 0, f: 0, ms: 0, n: 0 }); }
function noteerToets(t, goed, ms) {
  if (t === ' ' || t === '\n') return; const x = ks(t);
  if (goed) { x.g++; if (ms > 0 && ms < 4000) { x.ms += ms; x.n++; x.s = x.s ? x.s * .85 + ms * .15 : ms; } } else x.f++;
  // recente fouten wegen zwaarder dan oude: zo zie je vooruitgang en komt een toets die weer fout gaat snel terug
  x.e = (x.e == null ? (goed ? 0 : .3) : x.e * .9 + (goed ? 0 : .1)); x.t = Date.now();
}
// beheersing van een toets, 0 tot 100: nauwkeurigheid (60) + vlotheid (40), pas volledig na genoeg aanslagen
function beheersing(t) {
  const x = S.k[t]; if (!x || x.g + x.f === 0) return 0;
  const e = x.e == null ? x.f / (x.g + x.f) : x.e;
  const nauw = Math.max(0, 1 - e / .15);
  const ms = x.s || (x.n ? x.ms / x.n : 900);
  const vlot = Math.max(0, Math.min(1, (900 - ms) / 600));
  const zeker = Math.min(1, (x.g + x.f) / 40);
  return Math.round(100 * zeker * (.6 * nauw + .4 * vlot));
}
// herhalen op tijd (gespreide herhaling): hoe beter je een toets kent, hoe langer hij mag rusten (1 tot 8 dagen)
function rustDagen(t) { return 1 + Math.floor(beheersing(t) / 14); }
function moetHerhalen(t) { const x = S.k[t]; return !!(x && x.t && Date.now() - x.t > rustDagen(t) * DAG); }
// hoe lastig is een toets voor dit kind (0 = gaat goed, hoger = meer oefenen)
function lastig(t) { const x = S.k[t]; if (!x || x.g + x.f < 5) return 1; return (100 - beheersing(t)) / 25 + (moetHerhalen(t) ? 1 : 0); }
function zwaksteToetsen(set, n) { return [...set].filter(t => t !== ' ' && t !== '\n').sort((a, b) => lastig(b) - lastig(a)).slice(0, n); }
function lesResultaat(id, r) {
  const l = LES[id]; const o = S.les[id] || (S.les[id] = { ok: false, st: 0, apm: 0, nk: 0, n: 0 });
  o.n++; o.apm = Math.max(o.apm, r.apm); o.nk = Math.max(o.nk, r.nk); o.t = Date.now();
  const gehaald = r.nk >= 90 && r.apm >= apmDoel(l.doel);
  const st = !gehaald ? 0 : (r.nk >= 98 && r.apm >= apmDoel(l.doel) * 1.3) ? 3 : r.nk >= 95 ? 2 : 1;
  const nieuw = gehaald && !o.ok; if (gehaald) { o.ok = true; delete o.instap; } o.st = Math.max(o.st, st);
  gezinEvent({ t: 'les', les: id, apm: r.apm, nk: r.nk, ok: gehaald });
  bewaar(); return { gehaald, st, nieuw };
}

// ---------- punten, sterren, oefendagen ----------
const PER_STER = 100;
let STERWACHT = 0;
function punten(n) { if (n <= 0) return; S.pt += n; S.meter += n; while (S.meter >= PER_STER) { S.meter -= PER_STER; S.sterren++; STERWACHT++; } bewaar(); }
// geen dagmissie meer (groei boven doelen, 11-12); S.dag telt alleen de oefendagen
function rondeKlaar() { const d = vandaag(); S.dag[d] = (S.dag[d] || 0) + 1; bewaar(); sync(); }

// ---------- teksten maken ----------
function schud(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function kies(a) { return a[Math.floor(Math.random() * a.length)]; }
function past(s, set) { for (const c of s) if (!set.has(c)) return false; return true; }
// woorden die je met deze tekens kunt typen (kleine letters)
function woordenMet(set) { return WOORDEN.filter(w => past(w, set)); }
// zinnen aangepast aan wat je kent: zonder Shift alles klein, onbekende leestekens weg
function zinVoor(z, set) {
  // met hoofdletters zijn het echte zinnen: dan alleen zinnen waarvan je alle leestekens al kent (anders "Saras" of een vraag zonder vraagteken; kwaliteitscontrole 1-1-2027)
  if (heeftShift(set) && /[.,?!:;'"\-()]/.test(z) && [...z].some(c => /[.,?!:;'"\-()]/.test(c) && !set.has(c))) return null;
  // ook zonder Shift: een zin met ' " : ; ( ) - of een komma in het midden die het kind nog niet kent, valt weg
  // ("het is saras verjaardag", "hij zei kom je ook"); alleen een punt, vraag- of uitroepteken aan het eind mag ontbreken (kwaliteitscontrole 2-1-2027)
  if ([...z].some(c => /[:;'"\-()]/.test(c) && !set.has(c))) return null;
  if (!set.has(',') && /,\s*\S/.test(z)) return null;
  let s = heeftShift(set) ? z : z.toLowerCase();
  s = s.replace(/[.,?!:;'"\-()]/g, c => set.has(c) ? c : '').replace(/\s+/g, ' ').trim();
  return past(s, set) && s.length > 6 ? s : null;
}
function zinnenMet(set) { return ZINNEN.map(z => zinVoor(z, set)).filter(Boolean); }
// Eén ronde (les, niveautoets, instaptoets, snelheidstest): dezelfde zin of tekst komt hooguit één keer,
// ook niet in een andere vorm (met of zonder hoofdletters en leestekens). Regel van 12-12, check: tools/uniekcheck.js
let RONDE = null;
function zinSleutel(z) { return String(z).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim(); }
function rondeVrij(z) { return !RONDE || !RONDE.has(zinSleutel(z)); }
function rondeNeem(z) { if (RONDE) RONDE.add(zinSleutel(z)); return z; }
function inRonde(f, set) { const oud = RONDE; RONDE = set || RONDE || new Set(); try { return f(); } finally { RONDE = oud; } }
// zinnen zonder tweelingen: twee bronzinnen die na aanpassen gelijk worden, tellen als één
function vrijeZinnen(zs) { const gezien = new Set(); return zs.filter(z => { const k = zinSleutel(z); if (gezien.has(k) || !rondeVrij(z)) return false; gezien.add(k); return true; }); }
// oefenrij met losse letters, zoals "fff jjj fjf jfj"
const SCHELD = /kak|kut|lul|pik|sex|seks|neuk|fuck|shit|hoer|poep|pies/i;
function drill(tekens, lengte) {
  const t = [...tekens].filter(c => c !== ' ' && c !== '\n'); if (!t.length) return '';
  const delen = [];
  for (const c of t) delen.push(c.repeat(3));
  while (delen.join(' ').length < lengte) {
    const n = 2 + Math.floor(Math.random() * 3); let w = '';
    for (let i = 0; i < n; i++) w += kies(t);
    if (SCHELD.test(w)) continue;   // geen scheldwoorden in losse letters
    delen.push(w);
  }
  return delen.join(' ').slice(0, lengte).trim();
}
// rij met letters en woorden waarin de nadruk ligt op bepaalde tekens
function mix(set, nadruk, lengte) {
  const ws = woordenMet(set), met = nadruk.length ? ws.filter(w => [...nadruk].some(c => w.includes(c))) : ws;
  const pool = met.length >= 4 ? met : ws;
  // elk woord hooguit één keer per tekst; zijn de woorden op, dan losse lettercombinaties (oefenrij, geen vraag)
  const uit = [], gebruikt = new Set(); let lengteNu = 0, zak = schud(pool);
  while (lengteNu < lengte) {
    let w = null;
    if (pool.length >= 3 && (pool.length >= 12 || Math.random() < .8)) { while (zak.length && !w) { const x = zak.pop(); if (!gebruikt.has(x)) w = x; } }
    if (!w) { const t = [...(nadruk.length ? nadruk : set)].filter(c => c !== ' ' && c !== '\n'); for (let p = 0; p < 20 && (!w || gebruikt.has(w)); p++) { w = ''; const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) w += kies(t); } }
    gebruikt.add(w); uit.push(w); lengteNu += w.length + 1;
  }
  return uit.join(' ');
}
function zinnenTekst(set, lengte) {
  const zs = schud(vrijeZinnen(zinnenMet(set))); let s = '';
  for (const z of zs) { if (s.length >= lengte) break; s += (s ? ' ' : '') + rondeNeem(z); }
  return s || mix(set, '', lengte);
}
function tekstVoor(nv) { const x = tekstKies(nv); rondeNeem(x.tekst); return x; }
function tekstKies(nv) { const vo = typeof isVO === 'function' && isVO(); let t = TEKSTEN.filter(x => x.nv <= nv && (vo || !x.vo) && rondeVrij(x.tekst)); if (vo) { const a = t.filter(x => x.vo); if (a.length && Math.random() < .6) t = a; } return kies(t.length ? t : TEKSTEN); }
// de stappen van een les; elke stap is een stukje tekst om te typen
// ronde 12: een les duurt hooguit ongeveer 10 minuten (tekens / lesdoel x 1,3); zijn de oefenstappen langer, dan worden ze korter
function lesMinuten(st, l) { return l.doel ? st.reduce((a, s) => a + (s.tekst || '').length, 0) / l.doel * 1.3 : 0; }
function lesStappen(id) {
  const l = LES[id]; let f = 1, st = inRonde(() => lesStappenRonde(id, f));
  for (let i = 0; i < 4 && lesMinuten(st, l) > 9.8; i++) {
    const toets = st.filter(s => s.soort === 'toets').reduce((a, s) => a + (s.tekst || '').length, 0), alles = st.reduce((a, s) => a + (s.tekst || '').length, 0);
    const doel = 9.5 * l.doel / 1.3; f *= Math.max(.4, (doel - toets) / Math.max(1, alles - toets));
    st = inRonde(() => lesStappenRonde(id, f));
  }
  return st;
}
function lesStappenRonde(id, f) {
  const l = LES[id], set = bekend(id), nieuw = [...l.nieuw].filter(c => c !== ' ' && c !== '\n');
  const n = (x, min) => Math.max(min || 25, Math.round(x * (f || 1)));   // eerste stap minstens 40 tekens: genoeg voor de kijkmeter (20 metingen)
  const ws = woordenMet(set), st = [];
  // proefles (ronde 11): kort, ongeveer 6 minuten, zodat een beginner snel een succesmoment heeft
  if (id === 'l1') return [
    { soort: 'typ', titel: 'Nieuwe toetsen', tekst: drill(l.nieuw, 30) },
    { soort: 'typ', titel: 'Nog een keer', tekst: drill(l.nieuw, 40) },
    { soort: 'toets', titel: 'Lestoets', tekst: drill(l.nieuw, 40) }];
  if (l.sneltoets) return [{ soort: 'sneltoets', titel: 'Sneltoetsen', items: schud(SNELTOETSEN) }];
  if (nieuw.length) {
    st.push({ soort: 'typ', titel: 'Nieuwe toetsen', tekst: drill(l.nieuw, Math.max(n(50, 40), nieuw.length * 4)) });   // elke nieuwe toets komt aan bod (kwaliteitscontrole 1-1-2027)
    if (nieuw.length > 2) st.push({ soort: 'typ', titel: 'Nog een keer', tekst: drill(l.nieuw, n(60)) });
  }
  if (l.nv <= 3) {
    st.push({ soort: 'typ', titel: 'Oude en nieuwe toetsen', tekst: drill(nieuw.length ? nieuw.concat([...set].filter(c => /[a-z;,.\/]/.test(c))) : [...set], n(60)) });
    if (ws.length >= 6) st.push({ soort: 'typ', titel: 'Woorden', tekst: mix(set, nieuw, n(70)) });
    if (zinnenMet(set).length >= 3) st.push({ soort: 'typ', titel: 'Zinnen', tekst: zinnenTekst(set, n(90)) });
    // adaptief: oude toetsen die voor dit kind nog lastig zijn komen in elke les terug
    const oud = [...set].filter(c => /[a-z;,.\/]/.test(c) && !nieuw.includes(c) && S.k[c] && S.k[c].g + S.k[c].f >= 5 && lastig(c) > 1.2);
    if (oud.length) { const zw = oud.sort((a, b) => lastig(b) - lastig(a)).slice(0, 3); st.push({ soort: 'typ', titel: 'Jouw lastige toetsen', tekst: ws.length >= 6 ? mix(set, zw, n(60)) : drill(zw, n(50)) }); }
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: vulNieuw(ws.length >= 6 ? mix(set, nieuw, 90) : drill([...set], 80), nieuw, set) });
  } else if (l.nv === 4 || l.nv === 5) {
    if (l.nv === 5 && nieuw.length) st.push({ soort: 'typ', titel: 'Getallen', tekst: getallen(nieuw, n(60)) });
    if (l.id === 'l19' || l.id === 'l20') st.push({ soort: 'typ', titel: 'Namen en woorden', tekst: hoofdWoorden(nieuw, n(70)) });
    st.push({ soort: 'typ', titel: 'Zinnen', tekst: zinnenNadruk(set, nieuw, n(110)) });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: vulNieuw(zinnenNadruk(set, nieuw, 130), nieuw, set) });
  } else if (l.id === 'l29') {
    const v = schud(VAAK);
    st.push({ soort: 'typ', titel: 'Korte woorden', tekst: v.slice(0, 25).join(' ') });
    st.push({ soort: 'typ', titel: 'Nog meer', tekst: v.slice(25, 50).join(' ') });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: v.slice(50, 80).join(' ') });
  } else if (l.id === 'l30') {
    const lang = schud(WOORDEN.filter(w => w.length >= 9));
    st.push({ soort: 'typ', titel: 'Lange woorden', tekst: lang.slice(0, 10).join(' ') });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: lang.slice(10, 22).join(' ') });
  } else if (l.id === 'l33' || l.id === 'l34') {
    const r = l.id === 'l33' ? SPECIAAL_A : SPECIAAL_B;
    st.push({ soort: 'typ', titel: 'Nieuwe tekens', tekst: drill(l.nieuw, n(50)) });
    const rs = schud(r);
    st.push({ soort: 'typ', titel: 'Zo gebruik je ze', tekst: rs.slice(0, 4).join(' ') });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: rs.slice(4, 9).join(' ') });
  } else if (l.id === 'l36') {
    const m = schud(MAILS);
    st.push({ soort: 'typ', titel: 'E-mail', tekst: m[0] });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: m[1] });
  } else {
    const nv = l.id === 'l37' ? 7 : 6;
    if (l.id === 'l31') { st.push({ soort: 'typ', titel: 'Zinnen', tekst: zinnenTekst(set, 160) }); st.push({ soort: 'toets', titel: 'Lestoets', tekst: zinnenTekst(set, 200) }); }
    else { const t = schud(TEKSTEN.filter(x => x.nv <= nv && rondeVrij(x.tekst) && (l.id !== 'l37' || x.nv >= 6) && (!x.vo || (typeof isVO === 'function' && isVO())))); st.push({ soort: 'typ', titel: t[0].titel, tekst: t[0].tekst }); st.push({ soort: 'toets', titel: 'Lestoets: ' + t[1].titel, tekst: t[1].tekst }); }
  }
  for (const s of st) if (s.soort === 'toets' && s.tekst) s.tekst = vulNieuw(s.tekst, nieuw, set);   // elke lestoets toetst de nieuwe toetsen
  return st;
}
function getallen(nieuw, lengte) {
  const uit = []; let n = 0;
  while (n < lengte) { let w = ''; const k = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) w += kies(nieuw); uit.push(w); n += w.length + 1; }
  return uit.join(' ');
}
function hoofdWoorden(nieuw, lengte) {
  const ws = NAMEN.filter(w => nieuw.includes(w[0])); const uit = []; let n = 0;
  for (const w of schud(ws)) { if (n >= lengte) break; uit.push(w); n += w.length + 1; }   // elke naam hooguit één keer
  return uit.join(' ');
}
// lestoets toetst altijd de nieuwe toetsen (kwaliteitscontrole 1-1-2027): ontbreekt een nieuw teken, dan komt er een kort rijtje bij
function vulNieuw(t, nieuw, set) {
  const mist = [...new Set([...(nieuw || '')])].filter(c => c !== ' ' && c !== '\n' && !t.includes(c)); if (!mist.length) return t;
  const al = new Set(t.split(' ')), erbij = [];
  for (const c of mist) {   // liefst echte woorden met die toets, anders het teken drie keer; nooit een woord dubbel
    const ws = set ? schud(woordenMet(set).filter(w => w.includes(c) && !al.has(w))).slice(0, 2) : [];
    for (const w of (ws.length ? ws : [c.repeat(3)])) if (!al.has(w)) { al.add(w); erbij.push(w); }
  }
  return t + ' ' + erbij.join(' ');
}
function zinnenNadruk(set, nieuw, lengte) {
  const zs = zinnenMet(set); const met = zs.filter(z => nieuw.some(c => z.includes(c)));
  const vrij = vrijeZinnen(met.length >= 3 ? met : zs), pool = schud(vrij.length >= 2 ? vrij : vrijeZinnen(zs)); let s = '';
  for (const z of pool) { if (s.length >= lengte) break; s += (s ? ' ' : '') + rondeNeem(z); }
  return s || mix(set, nieuw, lengte);
}
// slim oefenen: de toetsen die nog lastig zijn
function slimTekst(lengte) {
  const set = mijnTekens(), zwak = zwaksteToetsen(set, 4);
  return { zwak, tekst: mix(set, zwak, lengte || 120) };
}
function snelTekst(seconden) {
  const set = mijnTekens(), lengte = Math.max(200, seconden * 6);
  if (heeftShift(set) && set.has('.')) return inRonde(() => { let s = ''; while (s.length < lengte) s += (s ? ' ' : '') + tekstVoor(set.has('1') ? 7 : 6).tekst; return s; });
  return mix(set, '', lengte);
}
// lastige toetsen van één les (ronde 9): de toetsen die het vaakst fout gingen, hoofdletter en kleine letter samen; spatie en Enter niet
function lastigeToetsen(tekst, fout, n) {
  const tel = {};
  for (const i of fout) { const x = TEKEN[tekst[i]]; if (!x || x.k === ' ' || x.k === 'Enter') continue; tel[x.k] = (tel[x.k] || 0) + 1; }
  return Object.keys(tel).sort((a, b) => tel[b] - tel[a] || a.localeCompare(b)).slice(0, n || 3);
}
// ---------- foutenanalyse voor het ouderaccount (wens 13, 1-1-2027) ----------
// Per oefening één event t:'fout' met de soort toets en de soort fout die het vaakst misging. Alleen woorden uit deze vaste
// lijsten, nooit de getypte of de voorgedane tekst. domein: A Toetsen, B Vlot typen, C Voor school (de ringen op het startscherm).
const FOUT_DOMEINEN = { A: 'Toetsen', B: 'Vlot typen', C: 'Voor school' };
const FOUT_TYPES = ['Middelste rij (thuisrij)', 'Bovenrij', 'Onderrij', 'Cijfers', 'Hoofdletters', 'Leestekens', 'Accenten', 'Spatie', 'Enter'];
const FOUT_SOORTEN = ['Shift vergeten', 'Shift gebruikt waar het niet hoefde', 'Goede vinger, verkeerde toets', 'Toets ernaast geraakt', 'Verkeerde vinger'];
function foutType(t, getypt) {
  const x = TEKEN[t]; if (t === ' ') return 'Spatie'; if (t === '\n') return 'Enter'; if (!x) return 'Leestekens';
  if (x.accent) return 'Accenten';
  // een hoofdletter telt alleen als Hoofdletters als het om Shift ging (W in plaats van E is een fout in de bovenrij)
  const y = getypt === undefined ? null : TEKEN[getypt];
  if (/^[A-Z]$/.test(t) && (!y || y.k === x.k)) return 'Hoofdletters';
  if (/^[a-zA-Z]$/.test(t)) return ['Cijfers', 'Bovenrij', 'Middelste rij (thuisrij)', 'Onderrij'][rijVan(x.k)] || 'Middelste rij (thuisrij)';
  if (/^[0-9]$/.test(t)) return 'Cijfers';
  return 'Leestekens';
}
function foutSoort(verwacht, getypt) {
  const x = TEKEN[verwacht], y = TEKEN[getypt]; if (!x || !y || x.accent || y.accent) return null;
  if (x.k === y.k) return x.shift ? 'Shift vergeten' : (y.shift ? 'Shift gebruikt waar het niet hoefde' : null);
  if (x.v === y.v) return 'Goede vinger, verkeerde toets';
  const rx = rijVan(x.k), ry = rijVan(y.k);
  if (rx === ry && rx < 4) { const l = RIJEN[rx].keys.map(k => k[0]); if (Math.abs(l.indexOf(x.k) - l.indexOf(y.k)) === 1) return 'Toets ernaast geraakt'; }
  return 'Verkeerde vinger';
}
// zoals de ringen: A Toetsen (niveau 1-5), B Vlot typen (niveau 6), C Voor school (niveau 7). Echt typen met Backspace en typen in de vakken horen bij school.
const FOUT_DOMEIN_SOORT = { snel: 'B', haas: 'B', echt: 'C', eigen: 'B', vakken: 'C', luister: 'B', onderhoud: 'B', diploma: 'B', proefexamen: 'B' };
function foutDomein(opt) { return opt && /^[ABC]$/.test(opt.domein || '') ? opt.domein : (FOUT_DOMEIN_SOORT[opt && opt.soort] || 'A'); }
const lesDomein = l => l.nv <= 5 ? 'A' : l.nv === 6 ? 'B' : 'C';
const telTopp = o => Object.keys(o).sort((a, b) => o[b] - o[a] || a.localeCompare(b))[0] || null;
// het event zelf: null als er niets misging. ft/fs zijn tellers per type en per foutsoort.
function foutEvent(ft, fs, opt) {
  const type = telTopp(ft); if (!type) return null;
  const e = { t: 'fout', domein: foutDomein(opt), type }, misc = telTopp(fs); if (misc) e.misc = misc; return e;
}
function apmVan(tekens, ms) { return ms > 0 ? Math.round(tekens / (ms / 60000)) : 0; }

// ---------- hulpjes ----------
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
let STEM = null, AC = null;
function kiesStem() { try { const v = speechSynthesis.getVoices(); STEM = v.find(x => /^nl[-_]NL/i.test(x.lang)) || v.find(x => /^nl/i.test(x.lang)) || null; } catch (e) { } }
try { speechSynthesis.onvoiceschanged = kiesStem; kiesStem(); } catch (e) { }
// voorlezen met de stem Aoede (aoede.js, via de server van Op Niveau); lukt dat niet, dan de stem van het apparaat.
// alleenApparaat: tekst met iets persoonlijks (zoals de naam van het kind) gaat nooit naar de server.
// uitspraak voor de stem (Sander 15-12): op het scherm staat de toetsnaam, de stem zegt het hele woord
// Woorden per minuut = aanslagen per minuut / 5 (de gangbare maat). Onder de 10 woorden tonen we het niet.
const wpmZin = apm => { const w = Math.round((+apm || 0) / 5); return w >= 10 ? ' <small class="wpm">ongeveer ' + w + ' woorden per minuut</small>' : ''; };
const uitspraak = t => String(t).replace(/\bCtrl\b/g, 'Control').replace(/\bCmd\b/g, 'Command');
function zeg(t, alleenApparaat) { if (!S.stem) return;
  if (!alleenApparaat && typeof aoedeLees === 'function') { aoedeLees([{ taal: 'nl', t }], { tempo: .92, aoedeTempo: 1, stem: () => STEM }); return; }
  try { aoedeStop(); } catch (e) { } try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'nl-NL'; if (STEM) u.voice = STEM; u.rate = .92; speechSynthesis.speak(u); } catch (e) { } }
function piep(s) { if (!S.stem && s === 'fout') return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, n = s === 'goed' ? [660, 990] : s === 'ster' ? [523, 659, 784, 1047] : s === 'tik' ? [880] : [300, 220]; n.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = s === 'fout' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .08); g.gain.exponentialRampToValueAtTime(s === 'fout' ? .06 : .14, t + i * .08 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .08 + .2); o.connect(g); g.connect(AC.destination); o.start(t + i * .08); o.stop(t + i * .08 + .22); }); } catch (e) { } }
// korte melding voor gedeelde code (aoede.js: "Voorlezen lukt nu even niet"); in Typen is dat een toast
function melding(t) { toast(t); }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
const $ = s => document.querySelector(s);
