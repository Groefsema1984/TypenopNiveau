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
  const pool = ws.length ? ws : woordenMet(set); let vorige = '';
  while (s.length < lengte && pool.length) { let w; do { w = kies(pool); } while (w === vorige && pool.length > 1); vorige = w; s += ' ' + w; }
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
const kijkGrens = () => leesSteun() ? 1600 : 1000;
// een toets telt als "bekend" als je hem al minstens 15 keer getypt hebt
function kijkMeet(T, t, dt) {
  if (t === ' ' || t === '\n' || T.i === 0 || T.fout.has(T.i)) return;
  const x = S.k[t]; if (!x || x.g + x.f < 15) return;
  T.kijkKans = (T.kijkKans || 0) + 1;
  if (dt > kijkGrens() && dt < 8000) { T.kijk = (T.kijk || 0) + 1; (T.kijkT || (T.kijkT = [])).push(t); }
}
const kijkTelt = r => (r.kijkKans || 0) >= 20;
const kijkPct = r => kijkTelt(r) ? Math.round(100 * r.kijk / r.kijkKans) : null;
const kijkVeel = r => kijkTelt(r) && r.kijk >= 3 && kijkPct(r) >= 8;
function kijkHtml(r) {
  if (!kijkTelt(r)) return '';
  const p = kijkPct(r), blind = Math.max(0, 100 - p);
  const tekst = !r.kijk ? tg('Je twijfelde geen enkele keer. Echt blind typen!', 'Geen enkele aarzeling: echt blind getypt.')
    : kijkVeel(r) ? 'Je twijfelde ' + r.kijk + ' keer bij een toets die je al kent. ' + tg('Keek je even naar je handen? Voel de streepjes op de f en de j.', 'Misschien keek je even naar het toetsenbord. Houd je ogen op het scherm.')
    : 'Je twijfelde ' + r.kijk + ' keer heel even. Goed zo, je kijkt bijna niet.';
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
function instapTekst(nv) {
  const set = bekend(NIVEAUTOETS[nv].na);
  if (nv <= 3) return mix(set, [...nieuwVan(nv)], 70);
  return zinnenNadruk(set, [...nieuwVan(nv)], 90) || zinnenTekst(set, 90);
}
const instapKan = () => !S.instap && !S.open && LESSEN.filter(l => lesKlaar(l.id)).length <= 1 && !(typeof gratisModus === 'function' && gratisModus());
function instapHtml() {
  if (!instapKan()) return '';
  return '<div class="kaart verder instapkaart"><div><span class="eyebrow">' + tg('Kun je al een beetje typen?', 'Al ervaring met typen?') + '</span><h2>Doe de instaptoets</h2><p class="zacht klein" style="margin:4px 0 0">Een paar korte stukjes blind typen. Daarna begin je op jouw niveau. Kun je nog niet blind typen? Begin dan gewoon bij les 1.</p></div><button class="knop groot" id="naarInstap">Start de instaptoets</button></div>';
}
function schInstap() {
  band(tg('Wat kun je al?', 'Startniveau bepalen'), 'Instaptoets', 'Typ een paar korte stukjes zonder toetsenbord op het scherm. Na elk stukje gaat het een niveau verder, zolang het goed gaat.');
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Instaptoets</span><h1>Wat kun je al?</h1></div></div><div class="kaart"><ul class="tips"><li>Er zijn hoogstens ' + INSTAP_NIVEAUS.length + ' korte stukjes, van de thuisrij tot de cijfers.</li><li>Het toetsenbord op het scherm staat uit. Kijk naar het scherm, niet naar je handen.</li><li>' + (leesSteun() ? 'Typ rustig: alleen nauwkeurig typen telt.' : 'Typ rustig en precies: nauwkeurig telt het zwaarst.') + '</li><li>Na de toets kies je zelf: op jouw niveau verder, of toch bij les 1 beginnen.</li></ul><div class="rij" style="margin-top:14px"><button class="knop oranje groot" id="inStart">Start</button></div></div></div>';
  knoppenTerug(); $('#inStart').onclick = () => instapStap(0, 0);
}
function instapStap(k, gehaald) {
  const nv = INSTAP_NIVEAUS[k], tekst = instapTekst(nv), t = NIVEAUTOETS[nv];
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Instaptoets · stukje ' + (k + 1) + ' van ' + INSTAP_NIVEAUS.length + '</span><h2>' + esc(NIVEAUS[nv - 1].naam) + '</h2></div></div>' +
    '<div class="stappen">' + INSTAP_NIVEAUS.map((n, i) => '<span class="' + (i < k ? 'ok' : i === k ? 'nu' : '') + '">Niveau ' + n + '</span>').join('') + '</div><div id="typ"></div></div>';
  $('#stop').onclick = () => instapUitslag(gehaald);
  typSessie($('#typ'), tekst, { soort: 'instap', hulp: 'nooit', stop: () => instapUitslag(gehaald), klaar: r => {
    const ok = r.nk >= t.nk && r.apm >= apmDoel(t.apm);
    if (ok && k + 1 < INSTAP_NIVEAUS.length) { toast('Goed zo! Op naar niveau ' + INSTAP_NIVEAUS[k + 1] + '.'); setTimeout(() => instapStap(k + 1, nv), 700); }
    else instapUitslag(ok ? nv : gehaald, ok ? null : r, nv);
  } });
}
function instapUitslag(gehaald, r, nv) {
  stopTyp(); document.body.dataset.scherm = 'instap';
  const start = gehaald ? NIVEAUS[gehaald] : NIVEAUS[0], eerste = eersteVanNiveau(start.nr);
  const reden = r && nv ? (r.nk < NIVEAUTOETS[nv].nk ? 'Bij niveau ' + nv + ' had je ' + r.nk + '% goed (nodig: ' + NIVEAUTOETS[nv].nk + '%).' : 'Bij niveau ' + nv + ' typte je ' + r.apm + ' aanslagen per minuut (nodig: ' + NIVEAUTOETS[nv].apm + ').') : '';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde' + (gehaald ? ' gehaald' : '') + '"><span class="eyebrow">Instaptoets</span><h1>' + (gehaald ? 'Jij begint bij niveau ' + start.nr : 'Begin bij les 1') + '</h1>' +
    '<p>' + (gehaald ? 'Je kunt de toetsen van niveau 1' + (gehaald > 1 ? ' tot en met ' + gehaald : '') + ' al blind typen. Die lessen zetten we voor je op gehaald, met één ster. Je gaat verder met <b>' + esc(start.naam) + '</b>, les ' + (eerste.i + 1) + '.' : 'Dat is de beste start: in les 1 leer je waar je vingers horen. Zo leer je het meteen goed.') + '</p>' +
    (reden ? '<p class="zacht klein">' + esc(reden) + '</p>' : '') +
    '<div class="rij" style="justify-content:center">' + (gehaald ? '<button class="knop oranje groot" id="inNeem">Verder met les ' + (eerste.i + 1) + '</button><button class="knop zacht" id="inBegin">Toch bij les 1 beginnen</button>' : '<button class="knop oranje groot" id="inBegin">Naar les 1</button>') + '</div></div></div>';
  const klaar = neem => { S.instap = { t: Date.now(), nv: neem ? gehaald : 0 }; if (neem) instapToepassen(gehaald); gezinEvent({ t: 'instap', nv: neem ? gehaald : 0 }); bewaar(); };
  const nm = $('#inNeem'); if (nm) nm.onclick = () => { klaar(true); checkMedailles(); go('les', eerste.id); };
  $('#inBegin').onclick = () => { klaar(false); go('les', 'l1'); };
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
function onderhoudStappen() {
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
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde gehaald"><span class="eyebrow">Weekronde</span><h1>Klaar voor deze week!</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut</span></div><div><b>' + r.nk + '%</b><span>goed</span></div></div><p>' + esc(oordeel) + '</p>' + kijkHtml(r) + '<div class="rij" style="justify-content:center"><button class="knop oranje" id="wkThuis">Naar het overzicht</button>' + (eigenOpen() ? '<button class="knop zacht" id="wkEigen">Oefen met een eigen tekst</button>' : '') + '</div></div></div>';
  piep('goed'); $('#wkThuis').onclick = () => go('home'); const e = $('#wkEigen'); if (e) e.onclick = () => go('eigen');
  sterFeest(); checkMedailles();
}

// ---------- eigen tekst oefenen ----------
// Een stuk van je spreekbeurt, werkstuk of verslag. De tekst blijft in het geheugen van deze pagina: niet bewaard, niet verstuurd.
const EIGEN_MAX = 1200;
function eigenSchoon(ruw, set) {
  let s = String(ruw || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[‘’‚′]/g, "'").replace(/[“”„″]/g, '"').replace(/[–—−]/g, '-').replace(/…/g, '...').replace(/[ \t]/g, ' ')
    .replace(/\r\n?/g, '\n').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/Æ/g, 'AE').replace(/[øØ]/g, c => c === 'ø' ? 'o' : 'O');
  if (!set.has('\n')) s = s.replace(/\n+/g, ' ');
  s = [...s].filter(c => set.has(c) || c === '\n' && set.has('\n')).join('');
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
    const set = bekend(laatsteKlaar() ? laatsteKlaar().id : 'l1'), tekst = eigenSchoon($('#eigenTekst').value, set);
    if (tekst.length < 20) { $('#eigenMelding').innerHTML = '<div class="melding fout">Plak eerst een tekst van minstens een paar zinnen.</div>'; return; }
    document.body.dataset.scherm = 'typen'; LAATSTE_TEKST = '';
    app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Andere tekst</button><div><span class="eyebrow">Eigen tekst</span><h2>' + tekst.length + ' tekens</h2></div></div><div id="typ"></div></div>';
    $('#stop').onclick = () => go('eigen');
    typSessie($('#typ'), tekst, { soort: 'eigen', stop: () => go('home'), klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('eigen'), () => go('home')); $('#tsVerder').textContent = 'Andere tekst (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); } });
  };
}
