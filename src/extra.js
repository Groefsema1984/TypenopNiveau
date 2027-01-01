/* ===== Vier extra's (10-12): instaptoets, Nederlandse letterparen, kijkmeter en onderhoud na het diploma =====
   Didactiek (zie VERANTWOORDING.md):
   - Instaptoets "Wat kun je al?": wie al een beetje typt, begint op het juiste niveau en hoeft niet opnieuw de thuisrij te doen.
   - Letterparen: snelheid zit in vaste letterreeksen (ij, ui, oe, sch, ng ...), niet alleen in losse toetsen.
   - Kijkmeter: een aarzeling van meer dan een seconde bij een toets die je al kent, is waarschijnlijk even kijken.
     Lessen met veel aarzelingen krijgen een blindronde zonder toetsenbord op het scherm.
   - Onderhoud: na de laatste les een korte weekronde, en oefenen met een eigen tekst van school.
   Alles blijft op het apparaat; een eigen tekst wordt nergens bewaard of verstuurd. */

// ---------- Nederlandse letterparen ----------
const LETTERPAREN = ['ij', 'ui', 'oe', 'eu', 'ou', 'au', 'ie', 'ei', 'aa', 'ee', 'oo', 'ch', 'sch', 'ng', 'nk', 'st'];
const lpS = () => S.lp || (S.lp = {});
// na elke goed getypte letter: eindigt hier een letterpaar? Dan meten we de tijd tussen de letters van dat paar.
function lpMeet(tekst, i, dt, fout) {
  for (const p of LETTERPAREN) {
    const b = i - p.length + 1; if (b < 0 || tekst.slice(b, i + 1) !== p) continue;
    let ms = 0, goed = true, telt = true;
    for (let j = b; j <= i; j++) { if (fout.has(j)) goed = false; if (j > b) { if (!(dt[j] > 0 && dt[j] < 4000)) telt = false; ms += dt[j] || 0; } }
    const x = lpS()[p] || (lpS()[p] = { g: 0, f: 0 });
    if (goed) { x.g++; if (telt) { const per = ms / (p.length - 1); x.s = x.s ? x.s * .8 + per * .2 : per; } } else x.f++;
    x.e = x.e == null ? (goed ? 0 : .3) : x.e * .9 + (goed ? 0 : .1); x.t = Date.now();
  }
}
// beheersing van een letterpaar, 0 tot 100: nauwkeurig (60) + vlot tussen de letters (40)
function lpBeheersing(p) {
  const x = (S.lp || {})[p]; if (!x || x.g + x.f === 0) return 0;
  const nauw = Math.max(0, 1 - (x.e || 0) / .15), ms = x.s || 700;
  const vlot = Math.max(0, Math.min(1, (700 - ms) / 500)), zeker = Math.min(1, (x.g + x.f) / 20);
  return Math.round(100 * zeker * (.6 * nauw + .4 * vlot));
}
function lpBekend() { const set = mijnTekens(); return LETTERPAREN.filter(p => past(p, set)); }
function zwaksteParen(n) { return lpBekend().sort((a, b) => lpBeheersing(a) - lpBeheersing(b)).slice(0, n); }
// oefentekst: eerst het paar los ("ij ij ij"), daarna echte woorden met die paren
function lpTekst(paren, lengte) {
  const set = mijnTekens(), ws = woordenMet(set).filter(w => paren.some(p => w.includes(p)));
  let s = paren.map(p => [p, p, p].join(' ')).join(' ');
  const pool = schud(ws.length ? ws : woordenMet(set));   // elk woord hooguit één keer (regel 12-12)
  while (s.length < lengte && pool.length) s += ' ' + pool.pop();
  return s;
}
function parenHtml() {
  const ps = lpBekend(); if (ps.length < 3) return '';
  return '<div class="kaart"><span class="eyebrow">Letterparen</span><p class="klein zacht" style="margin:6px 0 8px">Typische Nederlandse lettercombinaties. Hoe voller, hoe vlotter je ze typt.</p><div class="parenrij">' +
    ps.map(p => { const b = lpBeheersing(p); return '<span class="lpaar" title="' + esc(p) + ': ' + b + '% vaardig"><b>' + esc(p) + '</b><i style="--b:' + b + '%"></i></span>'; }).join('') +
    '</div><button class="terug" id="naarParen">Oefen je lastigste letterparen →</button></div>';
}
function schParen() {
  const paren = zwaksteParen(3), tekst = lpTekst(paren, 130);
  band('Training', 'Letterparen', 'Lettercombinaties die je in het Nederlands steeds typt. Vlot typen zit in deze vaste rijtjes.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Letterparen</span><h2>Oefen: ' + paren.map(p => '<span class="kbd">' + esc(p) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = tekst;
  typSessie($('#typ'), tekst, { soort: 'paren', klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('paren'), () => go('home')); $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); }, stop: () => go('home') });
}

// ---------- kijkmeter ----------
// Persoonlijke grens (verbeterslag 10-12): drie keer je eigen gewone tijd voor die toets, minstens 0,8 seconde
// (dyslexiemodus 1,2 s). Zo telt bij een rustige typer gewoon nadenken niet mee. Het begin van een woord telt niet:
// daar lees je het volgende woord.
const KIJK_MIN = () => leesSteun() ? 1200 : 800;
function kijkGrens(t) { const x = S.k[t], s = x && (x.s || (x.n ? x.ms / x.n : 0)); return Math.max(KIJK_MIN(), 3 * (s || 400)); }
// een toets telt als "bekend" als je hem al minstens 15 keer getypt hebt
function kijkMeet(T, t, dt) {
  if (t === ' ' || t === '\n' || T.i === 0 || T.fout.has(T.i)) return;
  const voor = T.tekst ? T.tekst[T.i - 1] : ''; if (voor === ' ' || voor === '\n') return;
  const x = S.k[t]; if (!x || x.g + x.f < 15) return;
  T.kijkKans = (T.kijkKans || 0) + 1;
  if (dt > kijkGrens(t) && dt < 8000) { T.kijk = (T.kijk || 0) + 1; (T.kijkT || (T.kijkT = [])).push(t); }
}
// de laatste tien kijkmeters (alleen getallen), voor het overzicht van de leerkracht
function kijkBewaar(r) { if (!kijkToon(r)) return; S.kijkRecent = (S.kijkRecent || []).concat(100 - kijkPct(r)).slice(-10); }
// de kijkmeter meet aarzelingen, geen kijken; bij een laag tempo zegt hij niets (kwaliteitscontrole 1-1-2027)
const kijkTelt = r => (r.kijkKans || 0) >= 20;
const kijkToon = r => kijkTelt(r) && (r.apm || 0) >= 60;
const kijkPct = r => kijkTelt(r) ? Math.round(100 * r.kijk / r.kijkKans) : null;
const kijkVeel = r => kijkTelt(r) && r.kijk >= 3 && kijkPct(r) >= 8;
function kijkHtml(r) {
  if (!kijkToon(r)) return '';
  const p = kijkPct(r), blind = Math.max(0, 100 - p);
  const tekst = !r.kijk ? tg('Je typte zonder lange aarzelingen. Goed zo!', 'Geen lange aarzelingen. Goed zo.')
    : kijkVeel(r) ? 'Je twijfelde ' + r.kijk + ' keer bij een toets die je al kent. ' + tg('Keek je even naar je handen? Voel de streepjes op de f en de j.', 'Misschien keek je even naar het toetsenbord. Houd je ogen op het scherm.')
    : 'Je twijfelde ' + r.kijk + ' keer heel even. Goed zo!';
  return '<div class="kijkmeter"><span class="klein"><b>Kijkmeter</b> · ' + blind + '% zonder twijfelen</span><div class="balk"><i style="width:' + blind + '%;background:' + (kijkVeel(r) ? 'var(--goud)' : 'var(--goed)') + '"></i></div><p class="klein zacht" style="margin:4px 0 0">' + esc(tekst) + '</p></div>';
}
// tekst voor de blindronde: de toetsen waarbij je twijfelde
function blindRondeTekst(lesId, toetsen) {
  const set = bekend(lesId), uniek = [...new Set(toetsen)].filter(c => set.has(c)).slice(0, 4);
  if (heeftShift(set) && set.has('.') && zinnenMet(set).length >= 3) return zinnenNadruk(set, uniek, 90) || zinnenTekst(set, 90);
  return woordenMet(set).length >= 6 ? mix(set, uniek, 70) : drill(uniek.length ? uniek : [...set], 60);
}

// ---------- instaptoets "Wat kun je al?" ----------
// Per niveau een korte blinde tekst. Haal je de norm van de niveautoets, dan gaat het volgende niveau; zo niet, dan stopt de toets.
const INSTAP_NIVEAUS = [1, 2, 3, 4, 5];
// Strenger dan de niveautoets (verbeterslag 10-12): wie lessen overslaat, moet echt nauwkeurig typen.
const INSTAP_NK = 95;
const instapNorm = nv => ({ nk: Math.max(INSTAP_NK, NIVEAUTOETS[nv].nk), apm: NIVEAUTOETS[nv].apm });
// de stukjes van één instaptoets samen zijn één ronde: geen zin twee keer
let INSTAP_RONDE = new Set();
function instapRonde() { INSTAP_RONDE = new Set(); }
function instapTekst(nv) {
  const set = bekend(NIVEAUTOETS[nv].na);
  if (nv <= 3) return mix(set, [...nieuwVan(nv)], 70);
  return inRonde(() => zinnenNadruk(set, [...nieuwVan(nv)], 90) || zinnenTekst(set, 90), INSTAP_RONDE);
}
// Instaptoets opnieuw (Sander 28-12, gelijk in alle vakken): met een account (gezin of school) één keer per maand. Ging het
// niveau de vorige keer omhoog, dan mag het meteen weer; een ouder kan het eerder toestaan (S.instapVrij, een tijdstip dat
// alleen de server schrijft). Zonder account en met de ontwikkelaarscode altijd. Het niveau gaat er nooit door omlaag.
const INSTAP_WACHT = 30 * 864e5;
function instapNiveauNu() { let n = 0; for (let k = 1; k <= NIVEAUS.length; k++) if (NIVEAUTOETS[k] && ntGehaald(k)) n = k; return Math.max(n, (S.instap && S.instap.nv) || 0); }
function instapMag() {
  const p = S.instap; if (!p) return { mag: true };
  if (!(S.gezin || S.school) || S.master) return { mag: true };
  if (S.instapVrij && S.instapVrij > (p.t || 0)) return { mag: true, ouder: true };
  if (p.omhoog) return { mag: true };
  const vanaf = (p.t || 0) + INSTAP_WACHT; return { mag: Date.now() >= vanaf, vanaf };
}
function instapOpnieuwHtml() {
  if (!S.instap || (typeof gratisModus === 'function' && gratisModus())) return '';
  const m = instapMag();
  setTimeout(() => { const b = document.getElementById('instapOpnieuw'); if (b) b.onclick = () => go('instap'); }, 0);
  return '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Instaptoets opnieuw</h3><p class="klein" style="margin:0 0 10px">Kun je al meer? Doe de instaptoets nog een keer. Je niveau gaat er nooit door omlaag.</p>' +
    (m.mag ? '<button class="knop klein zacht" id="instapOpnieuw">Doe de instaptoets</button>' : '<p class="klein zacht" style="margin:0">Dat kan weer vanaf ' + new Date(m.vanaf).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }) + '. Een ouder kan het eerder toestaan.</p>') + '</div>';
}
const instapKan = () => !S.instap && !S.open && LESSEN.filter(l => lesKlaar(l.id)).length <= 1 && !(typeof gratisModus === 'function' && gratisModus());
function instapHtml() {
  if (!instapKan()) return '';
  return '<div class="kaart verder instapkaart"><div><span class="eyebrow">' + tg('Kun je al een beetje typen?', 'Al ervaring met typen?') + '</span><h2>Doe de instaptoets</h2><p class="zacht klein" style="margin:4px 0 0">Een paar korte stukjes blind typen. Daarna begin je op jouw niveau. Kun je nog niet blind typen? Begin dan gewoon bij les 1.</p></div><button class="knop groot" id="naarInstap">Start de instaptoets</button></div>';
}
function schInstap() {
  if (S.instap && !instapMag().mag) { go('account'); return; }
  band(tg('Wat kun je al?', 'Startniveau bepalen'), 'Instaptoets', 'Typ een paar korte stukjes zonder toetsenbord op het scherm. Na elk stukje gaat het een niveau verder, zolang het goed gaat.');
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Instaptoets</span><h1>Wat kun je al?</h1></div></div><div class="kaart"><ul class="tips"><li>Er zijn hoogstens ' + INSTAP_NIVEAUS.length + ' korte stukjes, van de thuisrij tot de cijfers.</li><li>Het toetsenbord op het scherm staat uit. Kijk naar het scherm, niet naar je handen.</li><li>' + (leesSteun() ? 'Typ rustig: alleen nauwkeurig typen telt.' : 'Typ rustig en precies: nauwkeurig telt het zwaarst.') + '</li><li>Na de toets kies je zelf: op jouw niveau verder, of toch bij les 1 beginnen.</li></ul>' +
    '<p style="margin:14px 0 8px"><b>Typ je al met tien vingers, zonder naar je handen te kijken?</b></p><div class="rij"><button class="knop oranje groot" id="inStart">Ja, start de toets</button><button class="knop zacht" id="inNee">Nee, nog niet</button></div>' +
    '<p class="klein zacht" style="margin:10px 0 0">Typ je met een paar vingers? Begin dan bij les 1. Snel typen met twee vingers is lastig af te leren. Met tien vingers word je straks veel sneller.</p></div></div>';
  knoppenTerug(); $('#inStart').onclick = () => { instapPlekWeg(); instapRonde(); instapStap(0, 0); };
  const plek = instapPlek();
  if (plek) { $('#inStart').insertAdjacentHTML('beforebegin', '<button class="knop oranje groot" id="inVerder">Verder bij stukje ' + (plek.k + 1) + '</button>'); $('#inStart').className = 'knop zacht'; $('#inStart').textContent = 'Opnieuw beginnen'; $('#inVerder').onclick = () => { instapRonde(); instapStap(plek.k, plek.gehaald); }; }
  const opnieuw = !!S.instap; if (opnieuw) { $('#inNee').textContent = 'Toch niet'; $('#inNee').onclick = () => go('home'); }
  else $('#inNee').onclick = () => { S.instap = { t: Date.now(), nv: 0 }; gezinEvent({ t: 'instap', nv: 0 }); bewaar(); go('les', 'l1'); };
}
// Toets hervatten na herladen (kwaliteitscontrole 1-1-2027): alleen op dit toestel, hoogstens één dag, geen persoonsgegevens.
// Een les hervat al per stap (typen-lesplek); de instaptoets hervat bij het stukje waar je was.
const INSTAP_PLEK = 'typen-instapplek';
function instapPlek() { try { const p = JSON.parse(localStorage.getItem(INSTAP_PLEK) || 'null'); if (p && p.k > 0 && p.k < INSTAP_NIVEAUS.length && Date.now() - p.t < 864e5) return p; } catch (e) { } return null; }
function instapPlekWeg() { try { localStorage.removeItem(INSTAP_PLEK); } catch (e) { } }
function instapStap(k, gehaald, vorig) {
  try { localStorage.setItem(INSTAP_PLEK, JSON.stringify({ k, gehaald, t: Date.now() })); } catch (e) { }
  const nv = INSTAP_NIVEAUS[k], tekst = instapTekst(nv), t = instapNorm(nv);
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Instaptoets · stukje ' + (k + 1) + ' van ' + INSTAP_NIVEAUS.length + '</span><h2>' + esc(NIVEAUS[nv - 1].naam) + '</h2></div></div>' +
    '<div class="stappen">' + INSTAP_NIVEAUS.map((n, i) => '<span class="' + (i < k ? 'ok' : i === k ? 'nu' : '') + '"' + (i < k ? ' title="gemaakt"' : '') + '>Niveau ' + n + '</span>').join('') + '</div><div id="typ"></div></div>';
  $('#stop').onclick = () => instapUitslag(gehaald);
  typSessie($('#typ'), tekst, { soort: 'instap', hulp: 'nooit', stop: () => instapUitslag(gehaald), klaar: r => {
    // net onder de norm (90-94% goed)? Dan eerst nog een stukje van hetzelfde niveau en tellen we beide samen: één ongelukje
    // bepaalt de uitslag niet (kwaliteitscontrole 1-1-2027)
    if (!vorig && r.nk < t.nk && r.nk >= t.nk - 5 && r.apm >= apmDoel(t.apm)) { toast('Bijna! Nog een stukje van dit niveau.'); setTimeout(() => instapStap(k, gehaald, r), 700); return; }
    if (vorig) r = Object.assign({}, r, { nk: Math.round((r.nk + vorig.nk) / 2), apm: Math.round((r.apm + vorig.apm) / 2) });
    const ok = r.nk >= t.nk && r.apm >= apmDoel(t.apm);
    if (ok && k + 1 < INSTAP_NIVEAUS.length) { toast('Goed zo! Op naar niveau ' + INSTAP_NIVEAUS[k + 1] + '.'); setTimeout(() => instapStap(k + 1, nv), 700); }
    else instapUitslag(ok ? nv : gehaald, ok ? null : r, nv);
  } });
}
function instapUitslag(gehaald, r, nv) {
  instapPlekWeg(); stopTyp(); document.body.dataset.scherm = 'instap';
  if (S.instap && gehaald <= instapNiveauNu()) {   // instaptoets opnieuw zonder hoger niveau: alles blijft zoals het was
    const vorig = instapNiveauNu(); S.instap = { t: Date.now(), nv: vorig, omhoog: false }; gezinEvent({ t: 'instap', nv: vorig }); bewaar();
    app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Instaptoets</span><h1>Je niveau blijft gelijk</h1><p>' + (vorig ? 'Je blijft bij niveau ' + vorig + '. ' : '') + 'Oefen verder met je lessen. Over een maand kun je het weer proberen.</p><div class="rij" style="justify-content:center"><button class="knop oranje groot" id="inThuis">Naar het overzicht</button></div></div></div>';
    $('#inThuis').onclick = () => go('home'); return;
  }
  const start = gehaald ? NIVEAUS[gehaald] : NIVEAUS[0], eerste = eersteVanNiveau(start.nr);
  const reden = r && nv ? (r.nk < instapNorm(nv).nk ? 'Bij niveau ' + nv + ' had je ' + r.nk + '% goed (nodig: ' + instapNorm(nv).nk + '%).' : 'Bij niveau ' + nv + ' typte je ' + r.apm + ' aanslagen per minuut (nodig: ' + instapNorm(nv).apm + ').') : '';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde' + (gehaald ? ' gehaald' : '') + '"><span class="eyebrow">Instaptoets</span><h1>' + (gehaald ? 'Jij begint bij niveau ' + start.nr : 'Begin bij les 1') + '</h1>' +
    '<p>' + (gehaald ? 'Je kunt de toetsen van niveau 1' + (gehaald > 1 ? ' tot en met ' + gehaald : '') + ' al blind typen. Die lessen zetten we voor je op gehaald, met één ster. Je gaat verder met <b>' + esc(start.naam) + '</b>, les ' + (eerste.i + 1) + '.' : 'Dat is de beste start: in les 1 leer je waar je vingers horen. Zo leer je het meteen goed.') + '</p>' +
    (reden ? '<p class="zacht klein">' + esc(reden) + '</p>' : '') +
    '<div class="rij" style="justify-content:center">' + (gehaald ? '<button class="knop oranje groot" id="inNeem">Verder met les ' + (eerste.i + 1) + '</button><button class="knop zacht" id="inBegin">Toch bij les 1 beginnen</button>' : '<button class="knop oranje groot" id="inBegin">Naar les 1</button>') + '</div></div></div>';
  const opnieuw = !!S.instap, vorig = instapNiveauNu();
  const klaar = neem => { const nv = neem ? Math.max(gehaald, opnieuw ? vorig : 0) : (opnieuw ? vorig : 0); S.instap = { t: Date.now(), nv, omhoog: neem && gehaald > vorig }; if (neem) instapToepassen(gehaald); gezinEvent({ t: 'instap', nv }); bewaar(); };
  const nm = $('#inNeem'); if (nm) nm.onclick = () => { klaar(true); checkMedailles(); go('les', eerste.id); };
  $('#inBegin').onclick = () => { klaar(false); go(opnieuw ? 'home' : 'les', opnieuw ? undefined : 'l1'); }; if (opnieuw) $('#inBegin').textContent = 'Laat mijn niveau zo';
  if (gehaald) { piep('goed'); zeg('Jij begint bij niveau ' + start.nr + '.'); }
}
// lessen en niveautoetsen tot en met niveau nv op gehaald zetten (bestaande resultaten blijven staan)
function instapToepassen(nv) {
  for (const l of LESSEN) if (l.nv <= nv && !lesKlaar(l.id)) S.les[l.id] = Object.assign(S.les[l.id] || { apm: 0, nk: 0, n: 0 }, { ok: true, st: Math.max(1, (S.les[l.id] || {}).st || 0), instap: true });
  for (let n = 1; n <= nv; n++) if (NIVEAUTOETS[n] && !ntGehaald(n)) S.nt[n] = Object.assign(S.nt[n] || { apm: 0, nk: 0, n: 0 }, { ok: true, t: Date.now(), instap: true });
}

// ---------- onderhoud na het diploma ----------
// De weekronde van ongeveer 5 minuten: lastige toetsen, letterparen, een tekst en een snelheidstest van een minuut.
function weekSleutel(t) {
  const d = new Date(t || Date.now()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const w1 = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + '-w' + String(1 + Math.round(((d - w1) / DAG - 3 + (w1.getDay() + 6) % 7) / 7)).padStart(2, '0');
}
const onderhoudOpen = () => lesKlaar('l37') || !!S.diplomas.C;
const eigenOpen = () => lesKlaar('l23');
function onderhoudLijst() { const o = S.onderhoud || {}; return Object.keys(o).sort().map(k => Object.assign({ week: k }, o[k])); }
function onderhoudHtml() {
  if (!onderhoudOpen()) return '';
  const l = onderhoudLijst(), deze = (S.onderhoud || {})[weekSleutel()], vorige = l.filter(x => x.week !== weekSleutel()).slice(-1)[0];
  return '<div class="kaart verder weekkaart"><div><span class="eyebrow">' + tg('Blijf in vorm', 'Onderhoud') + '</span><h2>Weekronde van 5 minuten</h2><p class="zacht klein" style="margin:4px 0 0">' +
    (deze ? '✓ Deze week gedaan: ' + deze.apm + ' aanslagen per minuut, ' + deze.nk + '% goed. Volgende week weer!' : 'Je kunt blind typen. Met één korte ronde per week blijft dat zo.' + (vorige ? ' Vorige keer: ' + vorige.apm + ' aanslagen per minuut.' : '')) +
    '</p></div><button class="knop ' + (deze ? 'zacht' : 'oranje') + ' groot" id="naarWeek">' + (deze ? 'Nog een keer' : 'Start de weekronde') + '</button></div>';
}
function onderhoudStappen() { return inRonde(onderhoudRonde); }
function onderhoudRonde() {
  const h = herhaalTekst(), p = zwaksteParen(3);
  return [
    { titel: 'Opwarmen', uitleg: 'Jouw lastigste toetsen: ' + h.doel.join(' '), tekst: h.tekst },
    { titel: 'Letterparen', uitleg: 'Vaste rijtjes: ' + p.join(', '), tekst: lpTekst(p, 110) },
    { titel: 'Een tekst', uitleg: 'Rustig en regelmatig', tekst: tekstVoor(7).tekst },
    { titel: 'Snelheidstest', uitleg: 'Eén minuut zo snel en goed mogelijk', tekst: snelTekst(60), seconden: 60 },
  ];
}
function schOnderhoud() { band(tg('Blijf in vorm', 'Onderhoud'), 'Weekronde', 'Vier korte stukjes, samen ongeveer vijf minuten.'); weekStap(onderhoudStappen(), 0); }
function weekStap(stappen, n) {
  const st = stappen[n]; LAATSTE_TEKST = st.tekst;
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Weekronde · ' + esc(st.uitleg) + '</span><h2>' + esc(st.titel) + '</h2></div></div>' + stapBalk(stappen, n) + '<div id="typ"></div></div>';
  $('#stop').onclick = () => go('home');
  typSessie($('#typ'), st.tekst, { soort: 'onderhoud', seconden: st.seconden, hulp: 'nooit', stop: () => go('home'), klaar: r => {
    punten(Math.round(r.tekens / 8));
    if (n + 1 < stappen.length) { tussenstand(r, () => weekStap(stappen, n + 1), () => weekStap(stappen, n)); return; }
    weekEinde(r);
  } });
}
function weekEinde(r) {
  const w = weekSleutel(), vorige = onderhoudLijst().filter(x => x.week !== w).slice(-1)[0];
  S.onderhoud = S.onderhoud || {}; const oud = S.onderhoud[w];
  S.onderhoud[w] = { apm: Math.max(r.apm, oud ? oud.apm : 0), nk: oud && oud.apm > r.apm ? oud.nk : r.nk, t: Date.now() };
  S.tests.push({ id: Date.now().toString(36), t: Date.now(), apm: r.apm, nk: r.nk }); S.tests = S.tests.slice(-100);
  gezinEvent({ t: 'onderhoud', apm: r.apm, nk: r.nk }); rondeKlaar(); bewaar();
  const oordeel = !vorige ? 'Dit is je eerste weekronde. Volgende week zie je hier of je snelheid op peil blijft.'
    : r.apm >= vorige.apm * 1.03 ? 'Sneller dan vorige keer (' + vorige.apm + '). Knap!'
    : r.apm >= vorige.apm * .95 ? 'Je snelheid blijft op peil. Zo houd je het vast.'
    : 'Iets langzamer dan vorige keer (' + vorige.apm + '). Doe deze week een extra ronde of een snelheidstest.';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde gehaald"><span class="eyebrow">Weekronde</span><h1>Klaar voor deze week!</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed</span></div></div><p>' + esc(oordeel) + '</p>' + kijkHtml(r) + '<div class="rij" style="justify-content:center"><button class="knop oranje" id="wkThuis">Naar het overzicht</button>' + (eigenOpen() ? '<button class="knop zacht" id="wkEigen">Oefen met een eigen tekst</button>' : '') + '</div></div></div>';
  piep('goed'); $('#wkThuis').onclick = () => go('home'); const e = $('#wkEigen'); if (e) e.onclick = () => go('eigen');
  sterFeest(); checkMedailles();
}

// ---------- eigen tekst oefenen ----------
// Een stuk van je spreekbeurt, werkstuk of verslag. De tekst blijft in het geheugen van deze pagina: niet bewaard, niet verstuurd.
const EIGEN_MAX = 1200;
function eigenSchoon(ruw, set, accenten) {
  const houd = accenten ? new Set(Object.keys(ACCENT)) : new Set();
  let s = [...String(ruw || '').normalize('NFC')].map(c => houd.has(c) ? c : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join('')
    .replace(/[‘’‚′]/g, "'").replace(/[“”„″]/g, '"').replace(/[–—−]/g, '-').replace(/…/g, '...').replace(/[ \t]/g, ' ')
    .replace(/\r\n?/g, '\n').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/Æ/g, 'AE').replace(/[øØ]/g, c => c === 'ø' ? 'o' : 'O');
  if (!set.has('\n')) s = s.replace(/\n+/g, ' ');
  s = [...s].filter(c => set.has(c) || houd.has(c) || c === '\n' && set.has('\n')).join('');
  return s.replace(/ +/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim().slice(0, EIGEN_MAX).trim();
}
function schEigen() {
  band('Training', 'Eigen tekst', tg('Oefen met een tekst van school, zoals je spreekbeurt of werkstuk.', 'Oefen met een eigen tekst: een verslag, werkstuk of e-mail.'));
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Eigen tekst</span><h1>Typ je eigen tekst</h1></div></div><div class="kaart">' +
    '<p class="zacht" style="margin-top:0">Plak of typ hier een stuk tekst' + tg(' van je spreekbeurt, werkstuk of boekverslag', '') + '. Daarna typ je hem over, blind. Hoogstens ' + EIGEN_MAX + ' tekens.</p>' +
    '<textarea id="eigenTekst" class="eigenvak" rows="7" maxlength="' + (EIGEN_MAX * 2) + '" spellcheck="false" aria-label="Je eigen tekst"></textarea>' +
    '<p class="klein zacht">Je tekst blijft alleen op dit scherm. We bewaren hem niet en sturen hem nergens heen.' + (eigenOpen() && !lesKlaar('l36') ? ' Enters worden spaties: die leer je in les 36.' : '') + '</p><div id="eigenMelding"></div>' +
    '<div class="rij"><button class="knop oranje groot" id="eigenStart">Start met typen</button></div></div></div>';
  knoppenTerug();
  $('#eigenStart').onclick = () => {
    const set = bekend(laatsteKlaar() ? laatsteKlaar().id : 'l1'), tekst = eigenSchoon($('#eigenTekst').value, set, accentOpen());
    if (tekst.length < 20) { $('#eigenMelding').innerHTML = '<div class="melding fout">Plak eerst een tekst van minstens een paar zinnen.</div>'; return; }
    document.body.dataset.scherm = 'typen'; LAATSTE_TEKST = '';
    app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Andere tekst</button><div><span class="eyebrow">Eigen tekst</span><h2>' + tekst.length + ' tekens</h2></div></div><div id="typ"></div></div>';
    $('#stop').onclick = () => go('eigen');
    typSessie($('#typ'), tekst, { soort: 'eigen', stop: () => go('home'), klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('eigen'), () => go('home')); $('#tsVerder').textContent = 'Andere tekst (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); } });
  };
}

// ---------- accenten en trema (verbeterslag 10-12) ----------
// Nederlands heeft é, è, ë, ï, ö en ü nodig (één, ideeën, België, reünie). Op de meeste schoolcomputers en Chromebooks
// typ je die met een "dode toets": eerst ' (accent aigu), ` (accent grave) of " (trema), daarna de letter.
// Op een toetsenbord zonder dode toetsen komen de twee tekens los binnen; ook dat telt als goed (zie typ.js).
const ACCENT = { 'é': { dood: "'", basis: 'e' }, 'è': { dood: '`', basis: 'e' }, 'ë': { dood: '"', basis: 'e' }, 'ï': { dood: '"', basis: 'i' }, 'ö': { dood: '"', basis: 'o' }, 'ü': { dood: '"', basis: 'u' }, 'Ü': { dood: '"', basis: 'U' } };
for (const [c, a] of Object.entries(ACCENT)) if (!TEKEN[c]) TEKEN[c] = { k: a.dood === '`' ? '`' : "'", v: a.dood === '`' ? 0 : 7, shift: a.dood === '"', accent: a };
const accentOpen = () => lesKlaar('l23');
function accentUitleg(t) { const a = ACCENT[t]; return a ? 'De ' + t + ' typ je zo: eerst ' + (a.dood === '"' ? 'het aanhalingsteken " (Shift + \')' : a.dood === '`' ? 'de ` (linksboven)' : "de ' (rechterpink)") + ', dan de ' + a.basis + '.' : ''; }
const ACCENT_WOORDEN = ['één', 'café', 'ideeën', 'België', 'reünie', 'knieën', 'zeeën', 'ruïne', 'coördinator', 'crème', 'scène', 'patiënt', 'naïef', 'beëindigen', 'geïnteresseerd', 'financiën'];
// namen met een trema (verbeterronde 3): ook die moet je goed kunnen typen
const ACCENT_NAMEN = ['Zoë', 'Chloë', 'Noël', 'Joël', 'Ünal'];
const ACCENT_ZINNEN = ['Zoë en Ünal fietsen samen naar school.', 'Noël woont in België.', 'Chloë drinkt thee in het café.', 'Joël heeft één broer en twee zussen.', 'Ik heb één idee, maar jij hebt twee ideeën.', 'Wij gaan op vakantie naar België.', 'In het café drinken we thee.', 'Morgen is de reünie van de klas.', 'De patiënt zit in de wachtkamer.', 'Op de heuvel staat de ruïne van een kasteel.', 'Mijn knieën doen pijn van het voetballen.', 'Ben jij geïnteresseerd in sterren?', 'De film heeft een spannende scène.', 'Hè, wat jammer!'];
function accentTekst(lengte) {
  let s = 'é é é ë ë ë ' + schud(ACCENT_WOORDEN).slice(0, 6).concat(schud(ACCENT_NAMEN).slice(0, 2)).join(' ');
  for (const z of schud(ACCENT_ZINNEN)) { if (s.length >= lengte) break; s += ' ' + z; }
  return s;
}
function schAccent() {
  band('Training', 'Accenten en trema', 'Voor woorden als één, café, ideeën en België.');
  document.body.dataset.scherm = 'typen';
  const tekst = accentTekst(150); LAATSTE_TEKST = tekst;
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Accenten en trema</span><h2>é, ë en meer</h2></div></div>' +
    '<div class="kaart" style="margin-bottom:12px"><p style="margin-top:0"><b>Zo werkt het:</b> typ eerst het teken, dan de letter.</p><ul class="tips"><li>é: eerst <span class="kbd">\'</span>, dan <span class="kbd">e</span></li><li>ë, ï, ö en ü: eerst <span class="kbd">"</span> (Shift en \'), dan de letter</li><li>è: eerst <span class="kbd">`</span> (linksboven), dan <span class="kbd">e</span></li></ul>' +
    '<p class="klein zacht" style="margin:0">Staat het teken meteen los op je scherm? Dat maakt hier niet uit: typ gewoon de letter erachter. Wil je echte accenten in Word of Google Docs? Kies dan in de instellingen van je computer het toetsenbord <b>Verenigde Staten (internationaal)</b>.</p></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'accent', klaar: r => { S.accent = (S.accent || 0) + 1; punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('accent'), () => go('home')); $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); }, stop: () => go('home') });
}

// ---------- pauzemelding (verbeterslag 10-12) ----------
// Na 20 minuten typen (met korte tussenpozen) een vriendelijke herinnering: opstaan, rekken, ver weg kijken.
const PAUZE_NA = 20 * 60000, PAUZE = { start: 0, laatst: 0, gemeld: false };
function pauzeCheck(ms) {
  const nu = Date.now();
  if (!PAUZE.laatst || nu - PAUZE.laatst > 10 * 60000) { PAUZE.start = nu - (ms || 0); PAUZE.gemeld = false; }
  PAUZE.laatst = nu;
  if (PAUZE.gemeld || nu - PAUZE.start < PAUZE_NA || typeof document === 'undefined' || !document.body) return false;
  PAUZE.gemeld = true;
  setTimeout(() => {
    const f = document.createElement('div'); f.className = 'feest pauze';
    f.innerHTML = '<div class="kaart"><span class="eyebrow">Even pauze</span><h2>' + tg('Je typt al 20 minuten. Knap!', 'Al 20 minuten getypt') + '</h2><p>Sta even op, rek je uit en kijk een halve minuut ver weg. Daarna gaat het weer beter.</p><p><b>Voor je handen (20 tellen):</b> maak 5 keer een vuist en spreid je vingers wijd. Draai daarna je polsen rustig 5 keer rond.</p><button class="knop" id="pzOk">Ik heb pauze gehad</button></div>';
    document.body.appendChild(f); const b = f.querySelector('#pzOk'); b.onclick = () => { f.remove(); PAUZE.start = Date.now(); const v = document.getElementById('tsVerder'); if (v) v.focus(); }; b.focus();
  }, 0);   // meteen over de tussenstand; Enter sluit eerst alleen deze melding (kwaliteitscontrole 1-1-2027)
  return true;
}

// Kwaliteitsadvies 12-12: blind typen leer je alleen op een echt toetsenbord. Op een tablet of telefoon zonder los
// toetsenbord typt een kind met het schermtoetsenbord; dan tonen we een melding. Het kind kan gewoon verder.
function alleenTouch() { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch (e) { return false; } }
function toetsenbordMelding(houder, vang) {
  if (S.tbOk) return;
  const toon = (sterk) => {
    if (houder.querySelector('.tbmelding')) return;
    const d = document.createElement('div'); d.className = 'tbmelding kaart'; d.setAttribute('role', 'status');
    d.innerHTML = '<p><b>' + (sterk ? 'Je typt met het toetsenbord op het scherm.' : 'Typ je op een tablet?') + '</b> Sluit een los toetsenbord aan. Met het toetsenbord op het scherm leer je geen blind typen.</p><button class="knop zacht" type="button">Ik heb een los toetsenbord</button>';
    d.querySelector('button').onclick = () => { S.tbOk = true; bewaar(); d.remove(); if (vang) vang.focus(); };
    houder.insertBefore(d, houder.firstChild);
  };
  // een echte toets van een los toetsenbord (iPad Pro, Magic Keyboard): het scherm wordt dan niet kleiner, dus geen
  // schermtoetsenbord. Dan de melding weg en onthouden voor dit apparaat (dubbelcheck 14-12).
  const echt = e => {
    if (e.isComposing || !(e.key && (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace'))) return;
    const vv = window.visualViewport; if (vv && vv.height < window.innerHeight * 0.85) return;
    S.tbOk = true; bewaar(); const m = houder.querySelector('.tbmelding'); if (m) m.remove();
    document.removeEventListener('keydown', echt, true);
  };
  document.addEventListener('keydown', echt, true);
  if (alleenTouch()) toon(false);
  // schermtoetsenbord open: het zichtbare deel van het scherm wordt veel kleiner zodra het typvak de focus krijgt
  if (vang && window.visualViewport) vang.addEventListener('focus', () => setTimeout(() => { if (!S.tbOk && window.visualViewport.height < window.innerHeight * 0.7) toon(true); }, 600));
}

// Kwaliteitsadvies 12-12: na diploma A een duidelijke route naar B (groep 7): elke week één les Echt typen of luistertypen.
// Kwaliteitsronde 28-12: ook een route naar C, en een tussendoel in stappen van 10 aanslagen per minuut tussen je record en de norm,
// want na de laatste les ligt de diplomanorm een flink stuk hoger dan het lesdoel. Het tussendoel is een stap, geen eis.
function opWegNaar() {
  const dp = !S.diplomas || !S.diplomas.A ? null : !S.diplomas.B ? DIPLOMAS.find(d => d.id === 'B') : !S.diplomas.C && lesKlaar(DIPLOMAS.find(d => d.id === 'C').na) ? DIPLOMAS.find(d => d.id === 'C') : null;
  if (!dp) return '';
  const rec = S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : 0, norm = dpApm(dp), stap = Math.min(norm, (Math.floor(rec / 10) + 1) * 10);
  const kn = '<button class="knop zacht" id="wegSnel">Snelheidstest</button><button class="knop zacht" id="wegHaas">Race tegen de haas</button>' + (typeof echtOpen === 'function' && echtOpen() ? '<button class="knop zacht" id="wegEcht">Echt typen</button>' : '') + (typeof luisterOpen === 'function' && luisterOpen() ? '<button class="knop zacht" id="wegLuister">Luistertypen</button>' : '');
  setTimeout(() => { for (const [i, r] of [['wegSnel', 'snel'], ['wegHaas', 'haas'], ['wegEcht', 'echt'], ['wegLuister', 'luister']]) { const e = document.getElementById(i); if (e) e.onclick = () => go(r); } }, 0);
  const nm = tg('diploma', 'certificaat') + ' ' + dp.id;
  return '<div class="kaart"><span class="eyebrow">' + tg('Op weg naar diploma ', 'Op weg naar certificaat ') + dp.id + '</span><p style="margin:6px 0 8px">' + (rec ? 'Je record is <b>' + rec + '</b> aanslagen per minuut. ' : '') + 'Voor ' + nm + ' typ je ' + norm + ' aanslagen per minuut met ' + dp.nk + '% goed.' + (rec && rec < norm ? ' Jouw volgende tussendoel: <b>' + stap + '</b> aanslagen per minuut in de snelheidstest.' : '') + ' Doe naast je lessen elke week één keer Echt typen of luistertypen. Zo oefen je typen zoals in het echt.</p><div class="rij">' + kn + '</div></div>';
}
// Kwaliteitsronde 28-12: een plan voor de volgende dag. Na een les onthoudt de app de lastige toetsen van die dag (alleen op het apparaat,
// hoogstens 6). Een volgende dag begint het overzicht met een minuut oefenen met precies die toetsen.
// S.fb = { dag: [toetsen] }: vandaag en hoogstens één eerdere dag. Een les vandaag overschrijft het plan van gisteren dus niet.
function fbDagen() { if (S.fb && S.fb.d) S.fb = { [S.fb.d]: S.fb.k || [] }; return S.fb || (S.fb = {}); }
function planDag() { const fb = fbDagen(), v = vandaag(); return Object.keys(fb).filter(d => d < v && fb[d].length).sort().pop() || ''; }
function foutenbank(lastig) {
  if (!Array.isArray(lastig) || !lastig.length) return;
  const fb = fbDagen(), v = vandaag(), p = planDag();
  for (const d of Object.keys(fb)) if (d !== v && d !== p) delete fb[d];
  fb[v] = [...new Set([...lastig, ...(fb[v] || [])])].slice(0, 6);
}
function planToetsen() { const d = planDag(); return d ? S.fb[d].slice() : []; }
function planGedaan(lastig) { const d = planDag(); if (d && S.fb[d].join() === lastig.join()) { delete S.fb[d]; bewaar(); } }
function planHtml() {
  const k = planToetsen(); if (!k.length) return '';
  setTimeout(() => { const b = document.getElementById('planOef'); if (b) b.onclick = () => go('oefen', planToetsen()); }, 0);
  return '<div class="kaart"><span class="eyebrow">Plan voor vandaag</span><p style="margin:6px 0 8px">De vorige keer waren deze toetsen lastig: ' + k.map(t => '<span class="kbd v' + vingerVan(t) + '">' + esc(t) + '</span>').join(' ') + '. Begin met een minuut oefenen. Daarna gaat je les vaak beter.</p><button class="knop oranje" id="planOef">Oefen deze toetsen (1 minuut)</button></div>';
}
// ---------- verbeterronde 4 (11-12): dagdoel en "Echt typen" ----------
// Dagdoel: een kwartier typen per dag, als ring. Geen straf als het niet lukt; kort en vaak oefenen werkt het best
// (Typetuin adviseert 2x per dag een kwartier; Donovan & Radosevich 1999: gespreid oefenen werkt beter dan alles in één keer).
// Op Niveau kiest groei boven doelen (Sander, 11-12): geen dagdoel om te halen en geen reeks die terug naar nul gaat.
// Dit blok toont alleen hoeveel je vandaag typte; de teller van oefendagen gaat nooit omlaag.
function dagdoelHtml() {
  const min = Math.floor(((S.tijd || {})[vandaag()] || 0) / 60);
  return '<div class="dagdoel"><span>' + (min ? 'Vandaag <b>' + min + (min === 1 ? ' minuut' : ' minuten') + '</b> getypt.' : 'Vandaag nog niet getypt.') + '</span></div>';
}
// zelfde telling als het leerlingdossier (opnDossierVak: od): een dag telt vanaf 5 minuten typen
function dagenGeoefend() { return Object.values(S.tijd || {}).filter(s => s >= 300).length; }
// Echt typen (vanaf niveau 6): zoals in Word of een mail. Een fout blijft rood staan en je typt door;
// je verbetert hem zelf met Backspace. Zo leer je fouten zien én herstellen, zonder dat het programma stopt.
const echtOpen = () => lesKlaar('l28');
function schEcht() {
  band('Training', 'Echt typen', 'Typ door en verbeter je fouten zelf, zoals in Word.');
  document.body.dataset.scherm = 'typen';
  const tekst = snelTekst(45); LAATSTE_TEKST = tekst;
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Training</span><h2>Echt typen</h2></div></div>' +
    '<div class="kaart" style="margin-bottom:12px"><p style="margin:0">Typ je een verkeerde letter? Dan typ je gewoon door en wordt de letter rood. Verbeter hem met <span class="kbd">Backspace</span> (de pijl naar links, rechtsboven). Je bent klaar als er geen rode letters meer staan.</p></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'echt', echt: true, stop: () => go('home'), klaar: r => { S.echt = (S.echt || 0) + 1; punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('echt'), () => go('home'));
    const p = document.querySelector('.tussen p'); if (p) p.textContent = r.verbeterd ? 'Je hebt ' + r.verbeterd + (r.verbeterd === 1 ? ' fout' : ' fouten') + ' zelf verbeterd. Zo gaat het ook in een echte tekst.' : 'Geen enkele fout. Knap!';
    $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); } });
}

// ---------- ouderhoek (verbeterronde 7, 11-12) ----------
// Alles uit getallen die al op dit apparaat staan; er wordt niets nieuws bewaard of verstuurd.
function ouderStapHtml() {
  const dp = DIPLOMAS.find(d => lesKlaar(d.na) && !S.diplomas[d.id]), vl = volgendeLes();
  const t = dp ? 'Klaar voor het examen van ' + dpNaam(dp) + '.' : vl ? 'Volgende stap: les ' + (vl.i + 1) + ', ' + vl.naam.toLowerCase() + '.' : 'Alle lessen en diploma\'s gehaald. Met de weekronde blijft het typen vlot.';
  return '<p class="ouderstap"><b>' + esc(t) + '</b></p>';
}
function ouderOefenKaart() {
  const k = (S.kijkRecent || []), blind = k.filter(x => x >= 92).length;
  const rij = [['Echt typen', S.echt], ['Luistertypen', S.luister], ['Zelf schrijven', S.schrijf], ['Accenten en trema', S.accent], ['Herhalingsrondes', S.herhaald]].filter(([, n]) => n);
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Blind typen en trainingen</span>' +
    '<p style="margin:8px 0">' + (k.length ? 'In <b>' + blind + ' van de ' + k.length + '</b> laatste rondes typte uw kind zonder lange aarzelingen.' : 'Na een paar rondes ziet u hier of uw kind zonder lange aarzelingen typt.') + '</p>' +
    (rij.length ? '<ul class="klein" style="margin:0">' + rij.map(([t, n]) => '<li>' + esc(t) + ': ' + n + (n === 1 ? ' ronde' : ' rondes') + '</li>').join('') + '</ul>' : '<p class="klein zacht" style="margin:0">Nog geen extra trainingen gedaan.</p>') + '</div>';
}
// tips: steun die zelfstandigheid helpt, werkt beter dan controleren (Patall, Cooper & Robinson, 2008)
function ouderTipsKaart() {
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Zo helpt u thuis</span><ul class="klein" style="margin:8px 0 0">' +
    '<li><b>Laat uw kind iets voordoen.</b> Vraag wat het nu kan, in plaats van mee te kijken en te verbeteren.</li>' +
    '<li><b>Laat de fouten aan de app over.</b> De app laat zien welke vinger en toets het moet zijn.</li>' +
    '<li><b>Kort en vaak.</b> Een kwartier op een vast moment van de dag werkt beter dan een lange keer per week.</li></ul></div>';
}

// ---------- grote ronde 22-12: korte zelfcheck houding, één keer per dag vóór een les (alleen op dit apparaat) ----------
function ergoKaart() {
  return '<div class="melding ergo" id="ergo" style="margin-top:12px"><b>Zit je goed?</b><ul class="ergolijst"><li>Je voeten staan plat op de grond.</li><li>Je polsen zijn recht.</li><li>De bovenkant van het scherm is op ooghoogte.</li></ul>' +
    '<div class="rij"><button class="knop klein" id="ergoOk">Ik zit goed</button><button class="terug" id="ergoHoe">Hoe zit ik goed? →</button></div></div>';
}
function ergoKnoppen() {
  const ok = $('#ergoOk'); if (ok) ok.onclick = () => { S.ergo = vandaag(); bewaar(); const e = $('#ergo'); if (e) e.remove(); };
  const hoe = $('#ergoHoe'); if (hoe) hoe.onclick = () => go('houding');
}
// ---------- grote ronde 22-12: sneltoetsen op iPad (toetsenbordhoes) en Chromebook ----------
function sneltoetsApparaat() {
  const ua = navigator.userAgent || '', ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), cros = /CrOS/.test(ua);
  if (ipad) return 'Op een iPad met toetsenbord gebruik je ⌘ Cmd, net als op een Mac.';
  if (cros) return 'Op een Chromebook gebruik je Ctrl, net als op een Windows-computer.';
  return '';
}

// ---------- grote ronde 22-12: typen in de vakken (vanaf les 23) ----------
// Korte zakelijke teksten uit de andere vakken van Op Niveau. Het kind kiest een vak; er wordt alleen de gewone oefentelling bewaard.
const vakOpen = () => lesKlaar('l23');
function schVakken(vak) {
  band('Training', 'Typen in de vakken', 'Typ een korte tekst uit een ander vak.');
  const v = VAKTEKSTEN.find(x => x.vak === vak);
  if (!v) {
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Training</span><h2>Typen in de vakken</h2></div></div>' +
      '<div class="kaart"><p style="margin-top:0">Kies een vak. Je typt een korte tekst over iets uit dat vak.</p><div class="vakkeuze">' +
      VAKTEKSTEN.map((x, i) => '<button class="knop zacht" data-vak="' + i + '">' + esc(x.vak) + '</button>').join('') + '</div></div></div>';
    knoppenTerug();
    document.querySelectorAll('.vakkeuze [data-vak]').forEach(b => b.onclick = () => go('vakken', VAKTEKSTEN[+b.dataset.vak].vak));
    return;
  }
  document.body.dataset.scherm = 'typen'; LAATSTE_TEKST = v.tekst;
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Typen in de vakken</span><h2>' + esc(v.vak) + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), v.tekst, { soort: 'vakken', stop: () => go('vakken'), klaar: r => {
    punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('vakken'), () => go('home'));
    $('#tsVerder').textContent = 'Ander vak (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); } });
}
