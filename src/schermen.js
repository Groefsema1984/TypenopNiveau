/* ===== Schermen ===== */
let SCHERM = 'home', TUSSEN_AF = null;
function ster(vul) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z" fill="' + (vul ? 'var(--goud)' : 'none') + '" stroke="' + (vul ? '#a8800f' : '#c8c4ba') + '" stroke-width="1.6" stroke-linejoin="round"/></svg>'; }
function drieSterren(n) { return '<span class="drie">' + [0, 1, 2].map(i => ster(i < n)).join('') + '</span>'; }
function go(s, a, b) {
  s = gezinBlok(s); stopTyp(); SCHERM = s; document.querySelectorAll('.feest').forEach(f => f.remove()); try { speechSynthesis.cancel(); } catch (e) { }
  window.scrollTo(0, 0); document.body.dataset.scherm = s; profiel(); band('');
  ({ welkom: schWelkom, home: schHome, les: schLes, oefen: schOefen, snel: schSnel, regen: schRegen, diploma: schDiploma, certificaat: schCertificaat, houding: schHouding, ouder: schOuder, gezinKoppel: schGezinKoppel, gezinGesloten: schGezinGesloten })[s](a, b);
}
function profiel() {
  const p = $('#profiel'); if (!p) return;
  p.innerHTML = S.naam ? '<span class="chip" title="Typ-sterren">' + ster(1) + ' ' + S.sterren + '</span><button class="chip knopje" id="stemknop" aria-pressed="' + S.stem + '" title="Geluid aan of uit">' + (S.stem ? '🔊' : '🔇') + '</button><button class="chip knopje" id="ouderknop">Ouders</button>' : '';
  const st = $('#stemknop'); if (st) st.onclick = () => { S.stem = !S.stem; bewaar(); profiel(); };
  const ok = $('#ouderknop'); if (ok) ok.onclick = () => go('ouder');
}
const app = () => $('#app');
function band(eyb, titel, tekst) { const b = $('#bandhero'); if (!b) return; b.innerHTML = titel ? '<div class="eyb">' + eyb + '</div><h1>' + titel + '</h1>' + (tekst ? '<p>' + tekst + '</p>' : '') : ''; }
function terugKnop(naar) { return '<button class="terug" data-terug="' + (naar || 'home') + '">← Terug</button>'; }
function knoppenTerug() { document.querySelectorAll('[data-terug]').forEach(b => b.onclick = () => go(b.dataset.terug)); }
const geenToetsenbord = () => matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;

function schWelkom() {
  band('Groep 5 tot en met de brugklas', 'Blind typen met tien vingers', 'Stap voor stap alle toetsen leren, sneller worden en je typdiploma halen.');
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Welkom</span><h1>Typen op Niveau</h1><p class="zacht">Leer typen met tien vingers zonder naar je handen te kijken. Elke les leer je een paar nieuwe toetsen. Hoe heet jij?</p><input class="invoer" id="nm" maxlength="20" autocomplete="off" spellcheck="false" style="text-align:center"><button class="knop groot" id="ok">Start</button>' +
    (gezinAan() ? '<button class="terug" id="gzWelkom" style="margin-top:8px">Ik heb een koppelcode van mijn ouder</button>' : '') +
    (geenToetsenbord() ? '<div class="melding">Typen leer je op een computer, laptop of Chromebook met een echt toetsenbord. Op een tablet kan het alleen met een los toetsenbord.</div>' : '') + '</div></div>';
  const ok = () => { const v = $('#nm').value.trim(); if (!v) { $('#nm').focus(); return; } S.naam = v.slice(0, 20); bewaar(); zeg('Welkom, ' + S.naam + '!'); go('home'); };
  $('#ok').onclick = ok; const gzw = $('#gzWelkom'); if (gzw) gzw.onclick = () => go('gezinKoppel'); $('#nm').addEventListener('keydown', e => { if (e.key === 'Enter') ok(); }); $('#nm').focus();
}

// ---------- dashboard ----------
function snelheden() { return S.tests.slice(-12); }
function grafiek(lijst) {
  if (lijst.length < 2) return '<p class="klein zacht" style="margin:0">Doe een paar snelheidstests, dan zie je hier hoe je sneller wordt.</p>';
  const max = Math.max(60, ...lijst.map(x => x.apm)) * 1.1, W = 300, H = 110;
  const pt = lijst.map((x, i) => [10 + i * (W - 20) / (lijst.length - 1), H - 12 - (H - 24) * x.apm / max]);
  return '<svg class="grafiek" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Snelheid per test"><polyline points="' + pt.map(p => p.join(',')).join(' ') + '" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>' + pt.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="var(--acc)"><title>' + lijst[i].apm + ' aanslagen per minuut, ' + lijst[i].nk + '% goed</title></circle>').join('') + '<text x="10" y="12" class="gl">' + Math.round(Math.max(...lijst.map(x => x.apm))) + ' apm</text></svg>';
}
function schHome() {
  if (!S.naam) { go('welkom'); return; }
  const d = vandaag(), gedaan = Math.min(3, S.dag[d] || 0), vl = volgendeLes(), klaar = LESSEN.filter(l => lesKlaar(l.id)).length;
  const best = S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : 0;
  band('Typen op Niveau', 'Hallo ' + esc(S.naam) + '!', vl ? 'Je bent bij les ' + (vl.i + 1) + ' van ' + LESSEN.length + '. Kijk naar het scherm, niet naar je handen.' : 'Je hebt alle lessen gehaald. Ga voor je typdiploma!');
  let h = '<div class="wrap"><div class="dash"><div>';
  if (vl) h += '<div class="kaart verder"><div><span class="eyebrow">Verder met</span><h2>Les ' + (vl.i + 1) + ': ' + esc(vl.naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">' + esc(NIVEAUS[vl.nv - 1].naam) + (vl.nieuw.trim() ? ' · nieuwe toetsen: ' + [...vl.nieuw].filter(c => c !== ' ').map(c => c === '\n' ? 'Enter' : c).join(' ') : '') + '</p></div><button class="knop oranje groot" data-les="' + vl.id + '">Start de les</button></div>';
  if (!klaar) h += '<div class="kaart houdingtip"><b>Eerst goed zitten.</b> Voeten plat op de grond, rug tegen de leuning, scherm recht voor je. <button class="terug" id="naarHouding">Zo zit je goed →</button></div>';
  h += '<div class="sectie">De lessen <small>' + klaar + ' van ' + LESSEN.length + ' gehaald</small></div><div class="niveaus">';
  for (const nv of NIVEAUS) {
    const ls = LESSEN.filter(l => l.nv === nv.nr), k = ls.filter(l => lesKlaar(l.id)).length;
    h += '<div class="kaart niveau"><h3><span class="nr">' + nv.nr + '</span>' + esc(nv.naam) + '<span class="sp"></span><span class="zacht klein">' + esc(nv.groep) + '</span></h3><div class="balk"><i class="s3" style="width:' + (100 * k / ls.length) + '%"></i></div><div class="lessen">' +
      ls.map(l => '<button class="les' + (lesKlaar(l.id) ? ' gehaald' : '') + (vl && vl.id === l.id ? ' volgende' : '') + '" data-les="' + l.id + '"><small>Les ' + (l.i + 1) + '</small><b>' + esc(l.naam) + '</b>' + (lesKlaar(l.id) ? drieSterren(lesSterren(l.id)) : '<span class="zacht klein">' + (l.sneltoets ? 'sneltoetsen' : 'doel ' + l.doel + ' apm') + '</span>') + '</button>').join('') + '</div></div>';
  }
  h += '</div><div class="sectie">Diploma\'s</div><div class="diplomas">' + DIPLOMAS.map(dp => { const g = S.diplomas[dp.id], open_ = lesKlaar(dp.na); return '<button class="diploma' + (g ? ' gehaald' : '') + '" data-dipl="' + dp.id + '"><b>' + dp.naam + '</b><span class="klein zacht">' + esc(dp.uitleg) + '</span><span class="klein">' + (g ? 'Gehaald op ' + new Date(g.t).toLocaleDateString('nl-NL') + ' · ' + g.apm + ' apm' : dp.apm + ' aanslagen per minuut, ' + dp.nk + '% goed' + (open_ ? '' : ' · na les ' + (LES[dp.na].i + 1))) + '</span>' + (g ? '<span class="stempel">GEHAALD</span>' : '') + '</button>'; }).join('') + '</div>';
  h += '</div><aside class="zij">' +
    '<div class="kaart"><span class="eyebrow">Extra oefenen</span><div class="oefenrij"><button class="spel hoofd" id="naarSlim"><b>Slim oefenen</b><span>De toetsen die jij nog lastig vindt</span></button><button class="spel" id="naarSnel"><b>Snelheidstest</b><span>Eén minuut zo snel en goed mogelijk</span></button><button class="spel" id="naarRegen"><b>Woordenregen</b><span>Typ de vallende woorden' + (S.regen ? ' · record ' + S.regen : '') + '</span></button></div></div>' +
    '<div class="kaart"><span class="eyebrow">Jouw snelheid</span><div class="pctrij" style="margin:6px 0"><b>' + best + '</b><span class="zacht">aanslagen per minuut (record)</span></div>' + grafiek(snelheden()) + '</div>' +
    '<div class="kaart"><span class="eyebrow">Dagmissie</span><p style="margin:6px 0 10px">Doe vandaag drie oefeningen. Dat is goed voor 30 extra punten.</p><div class="stip">' + [0, 1, 2].map(i => '<i class="' + (i < gedaan ? 'aan' : '') + '"></i>').join('') + '</div></div>' +
    '<div class="kaart"><span class="eyebrow">Typ-sterren</span><div class="sterren" style="margin:8px 0">' + Array.from({ length: 10 }, (_, i) => ster(i < S.sterren % 10 || (S.sterren && S.sterren % 10 === 0))).join('') + '</div><p class="klein zacht" style="margin:0">' + S.meter + ' van de ' + PER_STER + ' punten tot je volgende ster.</p></div>' +
    '<div class="kaart"><span class="eyebrow">Toetsenbord op het scherm</span><p class="klein zacht" style="margin:6px 0 8px">Hoe minder je kijkt, hoe beter je blind leert typen.</p><div class="kiezer" id="hulpkies">' + [['altijd', 'Altijd'], ['pauze', 'Als ik twijfel'], ['nooit', 'Nooit']].map(([k, n]) => '<button class="chip knopje' + (S.hulp === k ? ' aan' : '') + '" data-hulp="' + k + '">' + n + '</button>').join('') + '</div></div>' +
    '</aside></div></div>';
  app().innerHTML = h;
  document.querySelectorAll('[data-les]').forEach(b => b.onclick = () => { piep('tik'); go('les', b.dataset.les); });
  document.querySelectorAll('[data-dipl]').forEach(b => b.onclick = () => go('diploma', b.dataset.dipl));
  document.querySelectorAll('[data-hulp]').forEach(b => b.onclick = () => { S.hulp = b.dataset.hulp; bewaar(); go('home'); });
  $('#naarSlim').onclick = () => go('oefen'); $('#naarSnel').onclick = () => go('snel'); $('#naarRegen').onclick = () => go('regen');
  const nh = $('#naarHouding'); if (nh) nh.onclick = () => go('houding');
}

// ---------- les ----------
function schLes(id) {
  const l = LES[id], nv = NIVEAUS[l.nv - 1], nieuw = [...l.nieuw].filter(c => c !== ' ');
  let h = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Niveau ' + nv.nr + ' · ' + esc(nv.naam) + ' · les ' + (l.i + 1) + '</span><h1>' + esc(l.naam) + '</h1></div></div>' +
    '<div class="kaart lesintro"><p class="groot">' + esc(l.tip) + '</p>' +
    (nieuw.length ? '<div class="nieuwe' + (nieuw.length > 4 ? ' veel' : '') + '">' + nieuw.map(c => '<div class="nt"><span class="toets groot ' + VKLEUR[vingerVan(c)] + '">' + (c === '\n' ? 'Enter' : esc(c)) + '</span>' + (nieuw.length > 4 ? '' : '<span class="klein">' + esc(VINGERS[vingerVan(c)]) + (shiftVoor(c) ? ' + Shift' : '') + '</span>') + '</div>').join('') + '</div>' : '') +
    (l.sneltoets ? '' : '<div class="typhulp">' + toetsenbordHTML(l.id === 'l1' ? ['f', 'j', ' '] : nieuw.map(c => TEKEN[c] ? TEKEN[c].k : c)) + handenSVG() + '</div>') +
    (l.id === 'l1' ? '<div class="melding" style="margin-top:12px">Leg je vingers op de thuisrij: links op <b>a s d f</b>, rechts op <b>j k l ;</b>. Je duimen rusten op de spatiebalk. <button class="terug" id="naarHouding">Zo zit je goed →</button></div>' : '') +
    '<div class="rij" style="margin-top:16px"><button class="knop oranje groot" id="lesStart">Start de les</button>' + (lesKlaar(id) ? '<span class="zacht klein">Je beste resultaat: ' + drieSterren(lesSterren(id)) + ' ' + (S.les[id].apm || '') + (l.sneltoets ? '' : ' apm') + '</span>' : '<span class="zacht klein">' + (l.sneltoets ? 'Doel: 9 van de 10 in één keer goed' : 'Doel voor de lestoets: ' + l.doel + ' aanslagen per minuut en 90% goed') + '</span>') + '</div></div></div>';
  app().innerHTML = h; knoppenTerug();
  const nh = $('#naarHouding'); if (nh) nh.onclick = () => go('houding');
  $('#lesStart').onclick = () => lesStap(id, lesStappen(id), 0);
  if (l.id === 'l1') markeer(app(), 'f', true);
}
function stapBalk(stappen, nu) { return '<div class="stappen">' + stappen.map((s, i) => '<span class="' + (i < nu ? 'ok' : i === nu ? 'nu' : '') + '">' + esc(s.titel) + '</span>').join('') + '</div>'; }
function lesStap(id, stappen, n) {
  const l = LES[id], st = stappen[n];
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Les ' + (l.i + 1) + ' · ' + esc(l.naam) + '</span><h2>' + esc(st.titel) + '</h2></div></div>' + stapBalk(stappen, n) + '<div id="typ"></div></div>';
  $('#stop').onclick = () => go('les', id);
  const verder = r => {
    if (st.soort === 'toets') { lesEinde(id, r); return; }
    punten(Math.round(r.tekens / 10));
    tussenstand(r, () => lesStap(id, stappen, n + 1), () => lesStap(id, stappen, n));
  };
  if (st.soort === 'sneltoets') sneltoetsSessie($('#typ'), st.items, r => lesEinde(id, r));
  else typSessie($('#typ'), st.tekst, { soort: 'les', hulp: st.soort === 'toets' && S.hulp === 'altijd' && l.nv >= 3 ? 'pauze' : S.hulp, klaar: verder, stop: () => go('les', id) });
}
function tussenstand(r, verder, opnieuw) {
  const vak = document.createElement('div'); vak.className = 'tussen kaart';
  vak.innerHTML = '<div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut</span></div><div><b>' + r.nk + '%</b><span>goed</span></div></div><p class="zacht klein" style="margin:0">' + (r.nk >= 95 ? 'Heel netjes!' : r.nk >= 90 ? 'Goed zo.' : 'Rustig aan: liever goed dan snel.') + '</p><div class="rij"><button class="knop" id="tsVerder">Verder (Enter)</button><button class="knop zacht" id="tsOpnieuw">Nog een keer</button></div>';
  $('#typ').appendChild(vak);
  let weg = false;
  const af = () => { weg = true; document.removeEventListener('keydown', kb); };
  const kb = e => { if (e.key === 'Enter') { e.preventDefault(); af(); verder(); } };
  setTimeout(() => { if (!weg && vak.isConnected) document.addEventListener('keydown', kb); }, 250);
  TUSSEN_AF = af;
  $('#tsVerder').onclick = () => { af(); verder(); };
  $('#tsOpnieuw').onclick = () => { af(); opnieuw(); };
  $('#tsVerder').focus();
}
function lesEinde(id, r) {
  const l = LES[id];
  // sneltoetsen: nauwkeurigheid telt, snelheid niet
  const uit = l.sneltoets ? (() => { const o = S.les[id] || (S.les[id] = { ok: false, st: 0, apm: 0, nk: 0, n: 0 }); o.n++; o.nk = Math.max(o.nk, r.nk); const g = r.nk >= 90; const st = !g ? 0 : r.nk >= 100 ? 3 : r.nk >= 95 ? 2 : 1; const nieuw = g && !o.ok; if (g) o.ok = true; o.st = Math.max(o.st, st); gezinEvent({ t: 'les', les: id, apm: 0, nk: r.nk, ok: g }); bewaar(); return { gehaald: g, st, nieuw }; })() : lesResultaat(id, r);
  punten(uit.gehaald ? 20 + uit.st * 10 : 5); rondeKlaar();
  const vl = LESSEN[l.i + 1];
  const reden = uit.gehaald ? '' : r.nk < 90 ? 'Je had ' + r.nk + '% goed. Probeer rustiger te typen, dan maak je minder fouten.' : 'Je typte ' + r.apm + ' aanslagen per minuut. Het doel is ' + l.doel + '. Oefen nog een keer, je komt er bijna!';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde ' + (uit.gehaald ? 'gehaald' : '') + '"><span class="eyebrow">Les ' + (l.i + 1) + ' · ' + esc(l.naam) + '</span><h1>' + (uit.gehaald ? 'Les gehaald!' : 'Bijna!') + '</h1>' + (uit.gehaald ? drieSterren(uit.st) : '') +
    '<div class="cijfers">' + (l.sneltoets ? '' : '<div><b>' + r.apm + '</b><span>aanslagen per minuut</span></div>') + '<div><b>' + r.nk + '%</b><span>goed</span></div></div>' +
    (reden ? '<p>' + esc(reden) + '</p>' : '<p class="zacht">' + (uit.st < 3 ? (l.sneltoets ? 'Alles in één keer goed geeft drie sterren.' : 'Drie sterren? Typ 98% goed en ' + Math.round(l.doel * 1.3) + ' aanslagen per minuut.') : 'Perfect, drie sterren!') + '</p>') +
    '<div class="rij" style="justify-content:center">' + (uit.gehaald && vl ? '<button class="knop oranje groot" id="volg">Naar les ' + (vl.i + 1) + '</button>' : '') + '<button class="knop ' + (uit.gehaald ? 'zacht' : 'oranje groot') + '" id="nog">Les opnieuw</button><button class="knop zacht" id="thuis">Naar het overzicht</button></div></div></div>';
  if (uit.gehaald) { piep('goed'); zeg(uit.nieuw ? 'Les gehaald. Goed gedaan!' : 'Goed gedaan!'); }
  const v = $('#volg'); if (v) v.onclick = () => go('les', vl.id);
  $('#nog').onclick = () => go('les', id); $('#thuis').onclick = () => go('home');
  sterFeest();
}
function sterFeest() {
  if (!STERWACHT) return; STERWACHT = 0; piep('ster');
  const f = document.createElement('div'); f.className = 'feest'; f.innerHTML = '<div class="kaart"><span class="eyebrow">Nieuwe ster</span>' + ster(1) + '<h2>Je hebt nu ' + S.sterren + ' typ-sterren!</h2><button class="knop" id="fv">Verder</button></div>';
  document.body.appendChild(f); $('#fv').onclick = () => f.remove(); $('#fv').focus();
}

// ---------- slim oefenen, snelheidstest, woordenregen ----------
function schOefen() {
  const { zwak, tekst } = slimTekst(140);
  band('Extra oefenen', 'Slim oefenen', 'Je oefent de toetsen die jij nog lastig vindt: ' + zwak.map(c => c === ' ' ? 'spatie' : c).join(' ') + '.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Slim oefenen</span><h2>Lastige toetsen: ' + zwak.map(c => '<span class="kbd">' + esc(c) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'slim', klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('oefen'), () => go('oefen')); $('#tsVerder').textContent = 'Nog een rondje (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; $('#tsOpnieuw').onclick = () => go('home'); sterFeest(); }, stop: () => go('home') });
}
function schSnel() {
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Snelheidstest</span><h2>Eén minuut typen</h2></div></div><p class="zacht">De klok start zodra je de eerste letter typt. Typ zo snel als je kunt, maar maak zo min mogelijk fouten.</p><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), snelTekst(60), { soort: 'snel', seconden: 60, hulp: S.hulp === 'altijd' ? 'pauze' : S.hulp, klaar: r => {
    const rec = !S.tests.length || r.apm > Math.max(...S.tests.map(x => x.apm));
    S.tests.push({ id: Date.now().toString(36), t: Date.now(), apm: r.apm, nk: r.nk }); S.tests = S.tests.slice(-100); gezinEvent({ t: 'snel', apm: r.apm, nk: r.nk }); punten(Math.round(r.tekens / 8)); rondeKlaar();
    tussenstand(r, () => go('snel'), () => go('home')); $('#tsVerder').textContent = 'Nog een test (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht';
    if (rec && S.tests.length > 1) { toast('Nieuw record: ' + r.apm + ' aanslagen per minuut!'); piep('ster'); }
    sterFeest();
  }, stop: () => go('home') });
}
function schRegen() {
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Spel</span><h2>Woordenregen</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  regenSpel($('#typ'), r => {
    punten(Math.round(r.punten / 20)); rondeKlaar();
    const v = document.createElement('div'); v.className = 'feest';
    v.innerHTML = '<div class="kaart"><span class="eyebrow">Woordenregen</span><h2>' + r.punten + ' punten</h2><p>Je typte ' + r.woorden + ' woorden weg.' + (r.punten >= S.regen && r.punten ? ' Dat is je record!' : ' Je record is ' + S.regen + '.') + '</p><div class="rij" style="justify-content:center"><button class="knop" id="rgNog">Nog een keer</button><button class="knop zacht" id="rgThuis">Naar het overzicht</button></div></div>';
    document.body.appendChild(v); $('#rgNog').onclick = () => { v.remove(); go('regen'); }; $('#rgThuis').onclick = () => { v.remove(); go('home'); }; $('#rgNog').focus();
  });
}

// ---------- diploma ----------
function diplomaTekst(dp) {
  const ts = TEKSTEN.filter(t => dp.id === 'A' ? t.nv === 6 : t.nv >= 6);
  let s = ''; for (const t of schud(ts)) { s += (s ? ' ' : '') + t.tekst; if (s.length > dp.minuten * dp.apm * 1.8) break; }
  if (dp.id === 'A') s = s.replace(/[0-9]/g, '');
  return s;
}
function schDiploma(id) {
  const dp = DIPLOMAS.find(x => x.id === id), g = S.diplomas[id], open_ = lesKlaar(dp.na);
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Diploma-examen</span><h1>' + dp.naam + '</h1></div></div><div class="kaart"><p>' + esc(dp.uitleg) + '</p><ul class="eisen"><li>Je typt ' + dp.minuten + ' minuten een tekst over.</li><li>Het toetsenbord op het scherm is verborgen: je typt blind.</li><li>Je haalt het diploma met minstens <b>' + dp.apm + ' aanslagen per minuut</b> en <b>' + dp.nk + '% goed</b>.</li></ul>' +
    (open_ ? '' : '<div class="melding">We raden dit examen aan na les ' + (LES[dp.na].i + 1) + ' (' + esc(LES[dp.na].naam) + '). Je mag het wel al proberen.</div>') +
    '<div class="rij" style="margin-top:14px"><button class="knop oranje groot" id="dpStart">Start het examen</button>' + (g ? '<button class="knop zacht" id="dpCert">Bekijk je diploma</button>' : '') + '</div></div><div id="typ"></div></div>';
  knoppenTerug();
  const c = $('#dpCert'); if (c) c.onclick = () => go('certificaat', id);
  $('#dpStart').onclick = () => {
    document.body.dataset.scherm = 'typen'; $('.kaart').hidden = true;
    typSessie($('#typ'), diplomaTekst(dp), { soort: 'diploma', seconden: dp.minuten * 60, hulp: 'nooit', stop: () => go('diploma', id), klaar: r => {
      const ok = r.apm >= dp.apm && r.nk >= dp.nk;
      gezinEvent({ t: 'diploma', id, apm: r.apm, nk: r.nk, ok });
      if (ok && (!g || r.apm > g.apm)) { S.diplomas[id] = { t: Date.now(), apm: r.apm, nk: r.nk, naam: S.naam }; punten(100); bewaar(); }
      rondeKlaar();
      app().innerHTML = '<div class="wrap smal"><div class="kaart einde ' + (ok ? 'gehaald' : '') + '"><span class="eyebrow">' + dp.naam + '</span><h1>' + (ok ? 'Geslaagd!' : 'Nog niet gehaald') + '</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut (nodig: ' + dp.apm + ')</span></div><div><b>' + r.nk + '%</b><span>goed (nodig: ' + dp.nk + '%)</span></div></div>' +
        (ok ? '' : '<p>' + (r.nk < dp.nk ? 'Je maakte nog te veel fouten. Typ iets rustiger.' : 'Je bent nog niet snel genoeg. Oefen met de snelheidstest en Slim oefenen.') + '</p>') +
        '<div class="rij" style="justify-content:center">' + (ok ? '<button class="knop oranje groot" id="dpCert2">Bekijk je diploma</button>' : '<button class="knop oranje groot" id="dpNog">Opnieuw proberen</button>') + '<button class="knop zacht" id="dpThuis">Naar het overzicht</button></div></div></div>';
      if (ok) { piep('ster'); zeg('Gefeliciteerd! Je hebt je diploma.'); $('#dpCert2').onclick = () => go('certificaat', id); } else $('#dpNog').onclick = () => go('diploma', id);
      $('#dpThuis').onclick = () => go('home'); sterFeest();
    } });
  };
}
function schCertificaat(id) {
  const dp = DIPLOMAS.find(x => x.id === id), g = S.diplomas[id]; if (!g) { go('diploma', id); return; }
  document.body.dataset.scherm = 'certificaat';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop geenprint">' + terugKnop() + '<span class="sp"></span><button class="knop" id="print">Afdrukken of opslaan als pdf</button></div>' +
    '<div class="certificaat"><img class="cwm" src="huisstijl/logo/woordmerk-typen-donker.svg" alt="Typen op Niveau"><div class="cdraad"></div><span class="eyebrow">Diploma</span><h1>' + dp.naam + '</h1><p>Hierbij verklaren wij dat</p><div class="cnaam">' + esc(g.naam || S.naam) + '</div><p>blind kan typen met tien vingers, met</p><div class="cijfers"><div><b>' + g.apm + '</b><span>aanslagen per minuut</span></div><div><b>' + g.nk + '%</b><span>goed</span></div></div><p class="zacht">' + esc(dp.uitleg) + '</p><p class="cdatum">' + new Date(g.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p><img class="cwm2" src="huisstijl/logo/woordmerk-algemeen-donker.svg" alt="Op Niveau"></div></div>';
  knoppenTerug(); $('#print').onclick = () => window.print();
}

// ---------- goed zitten ----------
function schHouding() {
  band('Gezond typen', 'Zo zit je goed', 'Wie goed zit, typt beter en houdt het langer vol.');
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '</div><div class="kaart houding"><svg viewBox="0 0 220 200" class="zit" aria-hidden="true"><rect x="10" y="182" width="200" height="6" rx="3" fill="#C9D2EA"/><rect x="120" y="96" width="90" height="8" rx="3" fill="#8D97B5"/><rect x="196" y="104" width="6" height="78" fill="#8D97B5"/><rect x="150" y="40" width="50" height="34" rx="4" fill="#0C1D48"/><rect x="172" y="74" width="6" height="22" fill="#0C1D48"/><path d="M40 120 h50 v8 h-50z M46 128 v54 M84 128 v54" stroke="#8D97B5" stroke-width="6" fill="#8D97B5"/><path d="M40 70 v52" stroke="#8D97B5" stroke-width="6"/><circle cx="70" cy="40" r="15" fill="#F7C948"/><path d="M68 56 v58" stroke="#22B8A7" stroke-width="16" stroke-linecap="round"/><path d="M70 70 l22 26 l34 -2" stroke="#22B8A7" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 114 h46 v66" stroke="#7B55D6" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M114 180 h14" stroke="#17213C" stroke-width="8" stroke-linecap="round"/><path d="M76 40 L150 56" stroke="#F28C28" stroke-width="1.5" stroke-dasharray="4 3"/></svg>' +
    '<ol class="tips"><li><b>Voeten plat op de grond.</b> Kom je er niet bij? Zet ze op een kistje of een stapel boeken.</li><li><b>Rug recht tegen de leuning.</b> Niet onderuit hangen.</li><li><b>Ellebogen in een hoek van ongeveer 90 graden</b>, ontspannen langs je lichaam.</li><li><b>Polsen recht en los</b>, niet op de tafel laten hangen. Je vingers rusten licht op de thuisrij.</li><li><b>Het scherm recht voor je</b>, op een armlengte afstand. De bovenkant ongeveer op ooghoogte.</li><li><b>Kijk naar het scherm, niet naar je handen.</b> Je vingers weten de weg.</li><li><b>Neem pauze.</b> Na een half uur even opstaan, rekken en ver weg kijken.</li></ol></div></div>';
  knoppenTerug();
}

// ---------- ouderhoek ----------
let OUDER_OK = false;
function schOuder() {
  band('Voor ouders', 'Ouderhoek', 'Bekijk de voortgang en pas instellingen aan.');
  if (!OUDER_OK) {
    const nieuw = !S.pin; let inv = '';
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '</div><div class="kaart pinvak"><span class="eyebrow">' + (nieuw ? 'Kies een pincode' : 'Pincode') + '</span><p class="zacht klein">' + (nieuw ? 'Kies vier cijfers. Zo komt uw kind niet per ongeluk in de ouderhoek.' : 'Typ de pincode van de ouderhoek.') + '</p><div class="pinpunten" id="pp"></div><div class="pin">' + '123456789'.split('').concat(['', '0', '⌫']).map(k => k ? '<button data-p="' + k + '">' + k + '</button>' : '<span></span>').join('') + '</div><div id="pm"></div></div></div>';
    knoppenTerug();
    const toon = () => { $('#pp').innerHTML = [0, 1, 2, 3].map(i => '<i class="' + (i < inv.length ? 'aan' : '') + '"></i>').join(''); };
    document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const k = b.dataset.p; if (k === '⌫') inv = inv.slice(0, -1); else if (inv.length < 4) inv += k; toon();
      if (inv.length === 4) { if (nieuw) { S.pin = inv; bewaar(); OUDER_OK = true; go('ouder'); } else if (inv === S.pin) { OUDER_OK = true; go('ouder'); } else { inv = ''; toon(); $('#pm').innerHTML = '<div class="melding fout">Die pincode klopt niet.</div>'; } }
    });
    toon(); return;
  }
  const dagen = Object.keys(S.tijd).sort().slice(-14), totaal = Object.values(S.tijd).reduce((a, b) => a + b, 0);
  const zwak = zwaksteToetsen(mijnTekens(), 6).filter(t => S.k[t] && S.k[t].g + S.k[t].f >= 5);
  let h = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<h1>Voortgang van ' + esc(S.naam) + '</h1></div>' +
    '<div class="kaart"><div class="cijfers links"><div><b>' + LESSEN.filter(l => lesKlaar(l.id)).length + '/' + LESSEN.length + '</b><span>lessen gehaald</span></div><div><b>' + (S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : '-') + '</b><span>beste snelheid (apm)</span></div><div><b>' + Math.round(totaal / 60) + '</b><span>minuten getypt</span></div><div><b>' + DIPLOMAS.filter(d => S.diplomas[d.id]).map(d => d.id).join(', ') + (DIPLOMAS.some(d => S.diplomas[d.id]) ? '' : '-') + '</b><span>diploma\'s</span></div></div></div>' +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Snelheid per test</span>' + grafiek(S.tests.slice(-20)) + '<p class="klein zacht" style="margin:8px 0 0">Aanslagen per minuut tellen alleen goed getypte tekens. Ter vergelijking: na een typcursus typen kinderen in groep 7 en 8 vaak 100 tot 150 aanslagen per minuut.</p></div>' +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Lessen</span><table><thead><tr><th>Les</th><th>Gehaald</th><th>Beste apm</th><th>Beste % goed</th></tr></thead><tbody>' + LESSEN.filter(l => S.les[l.id]).map(l => '<tr><td>' + (l.i + 1) + '. ' + esc(l.naam) + '</td><td>' + (lesKlaar(l.id) ? drieSterren(lesSterren(l.id)) : 'nog niet') + '</td><td>' + (l.sneltoets ? '-' : S.les[l.id].apm) + '</td><td>' + S.les[l.id].nk + '%</td></tr>').join('') + '</tbody></table>' + (Object.keys(S.les).length ? '' : '<p class="zacht klein">Nog geen lessen gedaan.</p>') + '</div>' +
    (zwak.length ? '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Toetsen die nog lastig zijn</span><p class="klein" style="margin:8px 0 0">' + zwak.map(t => '<span class="kbd">' + esc(t) + '</span> ' + Math.round(100 * S.k[t].f / (S.k[t].g + S.k[t].f)) + '% fout').join(' · ') + '</p><p class="klein zacht" style="margin:6px 0 0">Met Slim oefenen komen deze toetsen vaker terug.</p></div>' : '') +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Tijd per dag (laatste 14 dagen)</span><div class="dagen">' + (dagen.length ? dagen.map(d => '<div><i style="height:' + Math.min(100, S.tijd[d] / 12) + '%"></i><span>' + d.slice(8) + '-' + d.slice(5, 7) + '</span></div>').join('') : '<p class="zacht klein">Nog niets geoefend.</p>') + '</div></div>' +
    gezinOuderKaart() +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Instellingen</span><div class="rij" style="margin-top:10px"><button class="knop zacht klein" id="pinWeg">Pincode wijzigen</button><button class="knop zacht klein" id="wis">Alle voortgang wissen</button></div><div id="wisvak"></div></div></div>';
  app().innerHTML = h; knoppenTerug(); gezinOuderKnoppen();
  $('#pinWeg').onclick = () => { S.pin = ''; bewaar(); OUDER_OK = false; go('ouder'); };
  $('#wis').onclick = () => { $('#wisvak').innerHTML = '<div class="melding fout" style="margin-top:10px">Weet u het zeker? Alle lessen, snelheden en diploma\'s van ' + esc(S.naam) + ' op dit apparaat worden gewist. <button class="knop klein" id="wisJa" style="margin-left:8px">Ja, wissen</button></div>'; $('#wisJa').onclick = () => { const g = S.gezin, t = S.toegang; S = nieuweToestand(); S.gezin = g; S.toegang = t; bewaar(); OUDER_OK = false; go('welkom'); }; };
}

// ---------- start ----------
function start() {
  laadToestand();
  $('#logo').onclick = () => { if (S.naam) go('home'); };
  const gz = gezinStart();
  go(gz || (S.naam ? 'home' : 'welkom'));
}
