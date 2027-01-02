/* ===== Schermen ===== */
let SCHERM = 'home', TUSSEN_AF = null;
function ster(vul) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z" fill="' + (vul ? 'var(--goud)' : 'none') + '" stroke="' + (vul ? '#a8800f' : '#c8c4ba') + '" stroke-width="1.6" stroke-linejoin="round"/></svg>'; }
function drieSterren(n) { return '<span class="drie">' + [0, 1, 2].map(i => ster(i < n)).join('') + '</span>'; }
function go(s, a, b) {
  s = gezinBlok(s, a); stopTyp(); SCHERM = s; document.querySelectorAll('.feest').forEach(f => f.remove()); try { aoedeStop(); } catch (e) { }
  window.scrollTo(0, 0); document.body.dataset.scherm = s; document.body.dataset.doelgroep = S.doelgroep || 'po'; profiel(); band('');
  ({ kopen: schKopen, voorpagina: schVoorpagina, niveautoets: schNiveautoets, niveaus: schNiveaus, account: schAccount, docent: schDocent, herhaal: schHerhaal, foutloos: schFoutloos, haas: schHaas, medailles: schMedailles, welkom: schWelkom, home: schHome, les: schLes, oefen: schOefen, opfris: schOpfris, snel: schSnel, regen: schRegen, diploma: schDiploma, certificaat: schCertificaat, houding: schHouding, ouder: schOuder, gezinKoppel: schGezinKoppel, gezinGesloten: schGezinGesloten, installeren: schInstalleren, instap: schInstap, paren: schParen, onderhoud: schOnderhoud, eigen: schEigen, accent: schAccent, echt: schEcht, vakken: schVakken, luister: schLuister, schrijf: schSchrijf, school: schSchool })[s](a, b); opnKnop(s);
}
function profiel() {
  const p = $('#profiel'); if (!p) return;
  const m = $('#menu');
  if (m) m.innerHTML = SCHERM === 'voorpagina' ? '<a href="' + VP.basis + '#apps">De apps</a><a href="#zo-werkt-het" id="menuZo">Zo werkt het</a><a href="' + VP.basis + 'prijzen.html">Prijzen</a><a href="typen-op-school/">Voor scholen</a>' : '';
  const mz = $('#menuZo'); if (mz) mz.onclick = e => { e.preventDefault(); vpNaar('zo-werkt-het'); };
  if (SCHERM === 'voorpagina') { kopBalk(); p.innerHTML = '<a class="kopnavlink" href="' + VP.basis + 'account.html">Inloggen</a><a class="knop oranje kopaanmeld" href="' + VP.basis + 'account.html?aanmelden=1">Aanmelden</a>'; return; }
  p.innerHTML = ''; kopBalk();
}
const app = () => $('#app');
function band(eyb, titel, tekst) { const b = $('#bandhero'); if (!b) return; b.innerHTML = titel ? '<div class="eyb">' + eyb + '</div><h1>' + titel + '</h1>' + (tekst ? '<p>' + tekst + '</p>' : '') : ''; }
function terugKnop(naar) { return '<button class="terug" data-terug="' + (naar || 'home') + '">← Terug</button>'; }
function knoppenTerug() { document.querySelectorAll('[data-terug]').forEach(b => b.onclick = () => go(b.dataset.terug)); }
const geenToetsenbord = () => matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;

function schWelkom() {
  band('Groep 5 tot volwassen', 'Blind typen met tien vingers', 'Stap voor stap alle toetsen leren, sneller worden en je typdiploma halen.');
  // Groep al gekozen in de app (OPN_GROEP 3-14, zie opnapp.js): klas 1 of hoger = middelbare school
  let doel = globalThis.OPN_GROEP >= 9 ? 'vo' : 'po';
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Welkom</span><h1>Typen op Niveau</h1><p class="zacht">Leer typen met tien vingers zonder naar je handen te kijken. Elke les leer je een paar nieuwe toetsen.</p><div class="kiezer doelkies" id="doelkies"><button class="chip knopje' + (doel === 'po' ? ' aan' : '') + '" data-doel="po">Ik zit op de basisschool</button><button class="chip knopje' + (doel === 'vo' ? ' aan' : '') + '" data-doel="vo">Middelbare school of volwassen</button></div><div style="margin-top:14px"><button class="knop groot" id="ok">Start</button></div>' +
    (gezinAan() && !S.school ? '<button class="terug" id="gzWelkom" style="margin-top:8px">Ik heb een koppelcode van mijn ouder</button>' : '') +
    (schoolAan() && !S.school ? '<button class="terug" id="scWelkom" style="margin-top:4px">Ik heb een inlogcode van school</button>' : '') +
    (geenToetsenbord() ? '<div class="melding">Typen leer je op een computer, laptop of Chromebook met een echt toetsenbord. Op een tablet kan het alleen met een los toetsenbord.</div>' : '') + '</div></div>';
  document.querySelectorAll('[data-doel]').forEach(b => b.onclick = () => { doel = b.dataset.doel; document.querySelectorAll('[data-doel]').forEach(x => x.classList.toggle('aan', x === b)); $('#ok').focus(); });
  // geen naam of bijnaam meer (14-12, net als Verkeer): alleen basisschool of middelbare school kiezen
  const ok = () => { S.gestart = true; S.doelgroep = doel; if (doel === 'vo' && S.hulp === 'altijd') S.hulp = 'pauze'; bewaar(); zeg('Hallo!', true); go('home'); };
  $('#ok').onclick = ok; const gzw = $('#gzWelkom'); if (gzw) gzw.onclick = () => go('gezinKoppel'); const scw = $('#scWelkom'); if (scw) scw.onclick = () => go('school'); $('#ok').focus();
}

// ---------- dashboard ----------
function snelheden() { return S.tests.slice(-12); }
function grafiek(lijst) {
  if (lijst.length < 2) return '<p class="klein zacht" style="margin:0">' + (SCHERM === 'ouder' ? 'Na een paar snelheidstests ziet u hier hoe uw kind sneller wordt.' : 'Doe een paar snelheidstests, dan zie je hier hoe je sneller wordt.') + '</p>';
  const max = Math.max(60, ...lijst.map(x => x.apm)) * 1.1, W = 300, H = 110;
  const pt = lijst.map((x, i) => [10 + i * (W - 20) / (lijst.length - 1), H - 12 - (H - 24) * x.apm / max]);
  return '<svg class="grafiek" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Snelheid per test"><polyline points="' + pt.map(p => p.join(',')).join(' ') + '" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>' + pt.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="var(--acc)"><title>' + lijst[i].apm + ' aanslagen per minuut, ' + lijst[i].nk + '% goed</title></circle>').join('') + '<text x="10" y="12" class="gl">' + Math.round(Math.max(...lijst.map(x => x.apm))) + ' apm</text></svg>';
}
// de niveaus met hun lessen en niveautoetsen (op het dashboard en op het scherm Niveaus)
function lessenHtml(vl) {
  let h = '';
  for (const nv of NIVEAUS) {
    const ls = LESSEN.filter(l => l.nv === nv.nr), k = ls.filter(l => lesKlaar(l.id)).length;
    const open = niveauOpen(nv.nr), vg = niveauVaardigheid(nv.nr), nt = NIVEAUTOETS[nv.nr];
    h += '<div class="kaart niveau' + (open ? '' : ' dicht') + '"><h3><span class="nr">' + (open ? nv.nr : '🔒') + '</span>' + esc(nv.naam) + '<span class="sp"></span><span class="zacht klein">' + (isVO() ? 'deel ' + nv.nr : esc(nv.groep)) + '</span></h3>' +
      '<div class="vaardig"><span class="klein zacht">Lessen ' + k + '/' + ls.length + '</span><div class="balk"><i class="s3" style="width:' + (100 * k / ls.length) + '%"></i></div><span class="klein zacht">Vaardigheid ' + vg + '%</span><div class="balk"><i class="vg" style="width:' + vg + '%"></i></div></div><div class="lessen">' +
      ls.map(l => { const lo = lesOpen(l.id); return '<button class="les' + (lesKlaar(l.id) ? ' gehaald' : '') + (vl && vl.id === l.id && lo ? ' volgende' : '') + (lo ? '' : ' dicht') + '" data-les="' + l.id + '"' + (lo ? '' : ' aria-disabled="true"') + '><small>Les ' + (l.i + 1) + '</small><b>' + esc(l.naam) + '</b>' + (lesKlaar(l.id) ? drieSterren(lesSterren(l.id)) : '<span class="zacht klein">' + (!lo ? '🔒 nog op slot' : l.sneltoets ? 'sneltoetsen' : leesSteun() ? 'doel 90% goed' : 'doel ' + l.doel + ' apm') + '</span>') + '</button>'; }).join('') +
      (nt ? '<button class="les nt' + (ntGehaald(nv.nr) ? ' gehaald' : '') + (ntOpen(nv.nr) ? '' : ' dicht') + '" data-nt="' + nv.nr + '"><small>Niveautoets</small><b>' + tg('Speel niveau ' + (nv.nr + 1) + ' vrij', 'Toets deel ' + nv.nr) + '</b><span class="zacht klein">' + (ntGehaald(nv.nr) ? '✓ gehaald · ' + S.nt[nv.nr].apm + ' apm' : ntOpen(nv.nr) ? 'blind · ' + nt.apm + ' apm, ' + nt.nk + '% goed' : '🔒 na alle lessen') + '</span></button>' : '') + '</div></div>';
  }
  return h;
}
function schHome() {
  if (!begonnen()) { go('welkom'); return; }
  const d = vandaag(), gedaan = Math.min(3, S.dag[d] || 0), vl = volgendeLes(), klaar = LESSEN.filter(l => lesKlaar(l.id)).length;
  const best = S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : 0;
  const due = teHerhalen(), med = MEDAILLES.filter(m => S.medailles[m.id]);
  band(tg('Jouw typcursus', 'Typen op Niveau'), S.naam ? tg('Hallo ' + esc(S.naam) + '!', 'Welkom terug, ' + esc(S.naam)) : tg('Hallo!', 'Welkom terug'), vl ? 'Je bent bij les ' + (vl.i + 1) + ' van ' + LESSEN.length + '. Kijk naar het scherm, niet naar je handen.' : tg('Je hebt alle lessen gehaald. Ga voor je typdiploma!', 'Alle lessen gehaald. Tijd voor het eindexamen.'));
  let h = '<div class="wrap"><div class="dash"><div>';
  if (vl && !lesOpen(vl.id)) { const nt = NIVEAUTOETS[vl.nv - 1]; h += '<div class="kaart verder"><div><span class="eyebrow">' + tg('Speel niveau ' + vl.nv + ' vrij', 'Volgende stap') + '</span><h2>Niveautoets ' + nt.nv + ': ' + esc(NIVEAUS[nt.nv - 1].naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">Zonder toetsenbord op het scherm · ' + nt.apm + ' aanslagen per minuut en ' + nt.nk + '% goed</p></div><button class="knop oranje groot" data-nt="' + nt.nv + '">Start de toets</button></div>'; }
  else if (vl) h += '<div class="kaart verder"><div><span class="eyebrow">Verder met</span><h2>Les ' + (vl.i + 1) + ': ' + esc(vl.naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">' + esc(NIVEAUS[vl.nv - 1].naam) + (vl.nieuw.trim() ? ' · nieuwe toetsen: ' + [...vl.nieuw].filter(c => c !== ' ').map(c => c === '\n' ? 'Enter' : c).join(' ') : '') + '</p></div><button class="knop oranje groot" data-les="' + vl.id + '">Start de les</button></div>';
  h += planHtml() + onderhoudHtml() + instapHtml();
  if (!klaar) h += '<div class="kaart houdingtip"><b>Eerst goed zitten.</b> Voeten plat op de grond, rug tegen de leuning, scherm recht voor je. <button class="terug" id="naarHouding">Zo zit je goed →</button></div>';
  h += '<div class="sectie">De lessen <small>' + klaar + ' van ' + LESSEN.length + ' gehaald</small></div><div class="niveaus">';
  h += lessenHtml(vl);
  h += '</div><div class="sectie">' + tg('Diploma\'s', 'Certificaten') + '</div><div class="diplomas">' + DIPLOMAS.map(dp => { const g = S.diplomas[dp.id], open_ = lesKlaar(dp.na); return '<button class="diploma' + (g ? ' gehaald' : '') + '" data-dipl="' + dp.id + '"><b>' + dpNaam(dp) + '</b><span class="klein zacht">' + esc(dpUitleg(dp)) + '</span><span class="klein">' + (g ? 'Gehaald op ' + new Date(g.t).toLocaleDateString('nl-NL') + ' · ' + g.apm + ' apm' : dpApm(dp) + ' aanslagen per minuut, ' + dp.nk + '% goed' + (open_ ? '' : ' · na les ' + (LES[dp.na].i + 1))) + '</span>' + (g ? '<span class="stempel">GEHAALD</span>' : '') + '</button>'; }).join('') + '</div>';
  h += '</div><aside class="zij">' +
    '<div class="kaart"><span class="eyebrow">Trainingen</span><div class="oefenrij"><button class="spel hoofd" id="naarSlim"><b>Slim oefenen</b><span>De toetsen die jij nog lastig vindt</span></button><button class="spel" id="naarHerhaal"><b>Herhalingsronde' + (due.length ? ' <span class="teller">' + due.length + '</span>' : '') + '</b><span>' + (due.length ? due.length + ' toetsen zijn toe aan herhaling' : 'Houd vast wat je al kunt') + '</span></button><button class="spel" id="naarFoutloos"><b>Foutloos typen</b><span>' + FOUTLOOS_DOEL + ' regels zonder één fout</span></button><button class="spel" id="naarHaas"><b>Snelheidstrainer</b><span>' + tg('Race tegen de haas', 'Houd het tempo bij') + '</span></button><button class="spel" id="naarSnel"><b>Snelheidstest</b><span>Eén minuut zo snel en goed mogelijk</span></button><button class="spel" id="naarRegen"><b>Woordenregen</b><span>Typ de vallende woorden' + (S.regen ? ' · record ' + S.regen : '') + '</span></button>' +
      (lpBekend().length >= 3 ? '<button class="spel" id="naarParen2"><b>Letterparen</b><span>ij, ui, oe, sch en meer</span></button>' : '') +
      (luisterOpen() ? '<button class="spel" id="naarLuister"><b>Luistertypen</b><span>Hoor een zin en typ hem</span></button>' : '') +
      (schrijfOpen() ? '<button class="spel" id="naarSchrijf"><b>Zelf schrijven</b><span>Twee minuten over een onderwerp</span></button>' : '') +
      (vakOpen() ? '<button class="spel" id="naarVakken"><b>Typen in de vakken</b><span>Teksten uit rekenen, taal, topo en meer</span></button>' : '') +
      (echtOpen() ? '<button class="spel" id="naarEcht"><b>Echt typen</b><span>Fouten zelf verbeteren</span></button>' : '') +
      (accentOpen() ? '<button class="spel" id="naarAccent"><b>Accenten en trema</b><span>één, café, België</span></button>' : '') +
      (eigenOpen() ? '<button class="spel" id="naarEigen"><b>Eigen tekst</b><span>' + tg('Je spreekbeurt of werkstuk', 'Een tekst van jezelf') + '</span></button>' : '') + '</div></div>' +
    '<div class="kaart"><span class="eyebrow">Jouw snelheid</span><div class="pctrij" style="margin:6px 0"><b>' + best + '</b><span class="zacht">aanslagen per minuut (record)</span></div>' + grafiek(snelheden()) + '</div>' +
    '<div class="kaart"><span class="eyebrow">Jouw toetsen</span><p class="klein zacht" style="margin:6px 0 8px">Hoe voller de toets, hoe beter je hem kent. Een stip: tijd om te herhalen.</p><div id="vaardigKaart"></div></div>' + parenHtml() +
    '<div class="kaart"><span class="eyebrow">' + tg('Medailles', 'Prestaties') + '</span><p style="margin:6px 0 8px"><b>' + med.length + '</b> van de ' + MEDAILLES.length + tg(' medailles', ' behaald') + '</p><div class="medrij">' + med.slice(-6).map(m => '<span class="med" title="' + esc(medailleNaam(m)) + '">' + medIcoon(m) + '</span>').join('') + '</div><button class="terug" id="naarMed">Bekijk alles →</button></div>' +
    opWegNaar() + filmLijstHtml() + '<div class="kaart"><span class="eyebrow">Jouw oefendagen</span><p style="margin:6px 0 4px">' + (dagenGeoefend() > 1 ? 'Je hebt al op <b>' + dagenGeoefend() + ' dagen</b> getypt.' : 'Kort en vaak oefenen werkt het best.') + '</p>' + dagdoelHtml() + '</div>' +
    '<div class="kaart"><span class="eyebrow">Typ-sterren</span><div class="sterren" style="margin:8px 0">' + Array.from({ length: 10 }, (_, i) => ster(i < S.sterren % 10 || (S.sterren && S.sterren % 10 === 0))).join('') + '</div><p class="klein zacht" style="margin:0">' + S.meter + ' van de ' + PER_STER + ' punten tot je volgende ster.</p></div>' +
    '<div class="kaart"><span class="eyebrow">Toetsenbord op het scherm</span><p class="klein zacht" style="margin:6px 0 8px">Hoe minder je kijkt, hoe beter je blind leert typen.</p><div class="kiezer" id="hulpkies">' + [['altijd', 'Altijd'], ['pauze', 'Als ik twijfel'], ['nooit', 'Nooit']].map(([k, n]) => '<button class="chip knopje' + (S.hulp === k ? ' aan' : '') + '" data-hulp="' + k + '">' + n + '</button>').join('') + '</div></div>' +
    '</aside></div></div>';
  app().innerHTML = h; filmKnoppen(); filmsLaden();
  opfrisKaart();
  document.querySelectorAll('[data-les]').forEach(b => b.onclick = () => { piep('tik'); go('les', b.dataset.les); });
  document.querySelectorAll('[data-dipl]').forEach(b => b.onclick = () => go('diploma', b.dataset.dipl));
  document.querySelectorAll('[data-hulp]').forEach(b => b.onclick = () => { S.hulp = b.dataset.hulp; bewaar(); go('home'); });
  vaardigKaart($('#vaardigKaart'));
  document.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => go('niveautoets', +b.dataset.nt));
  $('#naarHerhaal').onclick = () => go('herhaal'); $('#naarFoutloos').onclick = () => go('foutloos'); $('#naarHaas').onclick = () => go('haas'); $('#naarMed').onclick = () => go('medailles');
  $('#naarSlim').onclick = () => go('oefen'); $('#naarSnel').onclick = () => go('snel'); $('#naarRegen').onclick = () => go('regen');
  const nh = $('#naarHouding'); if (nh) nh.onclick = () => go('houding');
  for (const [id, sch] of [['naarInstap', 'instap'], ['naarParen', 'paren'], ['naarParen2', 'paren'], ['naarWeek', 'onderhoud'], ['naarEigen', 'eigen'], ['naarAccent', 'accent'], ['naarEcht', 'echt'], ['naarVakken', 'vakken'], ['naarLuister', 'luister'], ['naarSchrijf', 'schrijf']]) { const b = document.getElementById(id); if (b) b.onclick = () => go(sch); }
}

// ---------- les ----------
function schLes(id) {
  const l = LES[id], nv = NIVEAUS[l.nv - 1], nieuw = [...l.nieuw].filter(c => c !== ' ');
  if (!lesOpen(id)) {
    const vl = volgendeLes(), ntv = vl && NIVEAUTOETS[vl.nv - 1], viaToets = vl && !lesOpen(vl.id) && ntv;
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Les ' + (l.i + 1) + '</span><h1>' + esc(l.naam) + '</h1></div></div><div class="kaart"><p class="groot">🔒 Deze les is nog op slot.</p><p class="zacht">' + (viaToets ? 'Haal eerst niveautoets ' + ntv.nv + '. Dan speel je het volgende niveau vrij.' : 'Haal eerst de lessen ervoor. Zo leer je de toetsen in de goede volgorde.') + '</p><div class="rij">' + (viaToets ? '<button class="knop oranje" data-nt="' + ntv.nv + '">Naar niveautoets ' + ntv.nv + '</button>' : vl ? '<button class="knop oranje" id="naarVl">Naar les ' + (vl.i + 1) + '</button>' : '') + '</div></div></div>';
    knoppenTerug(); const nb = $('#naarVl'); if (nb) nb.onclick = () => go('les', vl.id);
    document.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => go('niveautoets', +b.dataset.nt));
    return;
  }
  let h = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Niveau ' + nv.nr + ' · ' + esc(nv.naam) + ' · les ' + (l.i + 1) + '</span><h1>' + esc(l.naam) + '</h1></div></div>' +
    '<div class="kaart lesintro"><p class="groot">' + esc(l.tip) + ' <button class="chip knopje leesvoor" id="tipVoor" aria-label="Lees de tip voor">🔊 Lees voor</button></p>' +
    (nieuw.length ? '<div class="nieuwe' + (nieuw.length > 4 ? ' veel' : '') + '">' + nieuw.map(c => '<div class="nt"><span class="toets groot ' + VKLEUR[vingerVan(c)] + '">' + (c === '\n' ? 'Enter' : esc(c)) + '</span>' + (nieuw.length > 4 ? '' : '<span class="klein">' + esc(VINGERS[vingerVan(c)]) + (shiftVoor(c) ? ' + Shift' : '') + '</span>') + '</div>').join('') + '</div>' : '') +
    (l.sneltoets ? '' : '<div class="typhulp">' + toetsenbordHTML(l.id === 'l1' ? ['f', 'j', ' '] : nieuw.map(c => TEKEN[c] ? TEKEN[c].k : c)) + handenSVG() + '</div>') +
    (l.id === 'l1' ? '<div class="melding" style="margin-top:12px">Leg je vingers op de thuisrij: links op <b>a s d f</b>, rechts op <b>j k l ;</b>. Je duimen rusten op de spatiebalk. <button class="terug" id="naarHouding">Zo zit je goed →</button></div>' : '') +
    (l.id !== 'l1' && S.ergo !== vandaag() ? ergoKaart() : '') +
    filmBijLes(id) + '<div class="rij" style="margin-top:16px"><button class="knop oranje groot" id="lesStart">Start de les</button>' + (lesKlaar(id) && S.les[id].instap ? '<span class="zacht klein">Overgeslagen door de instaptoets.</span>' : lesKlaar(id) ? '<span class="zacht klein">Je beste resultaat: ' + drieSterren(lesSterren(id)) + ' ' + (S.les[id].apm || '') + (l.sneltoets ? '' : ' apm') + '</span>' : '<span class="zacht klein">' + (l.sneltoets ? 'Doel: ' + Math.ceil(SNELTOETSEN.length * 0.9) + ' van de ' + SNELTOETSEN.length + ' in één keer goed' : leesSteun() ? 'Doel voor de lestoets: 90% goed, in je eigen tempo' : 'Doel voor de lestoets: ' + l.doel + ' aanslagen per minuut en 90% goed') + '</span>') + '</div></div></div>';
  app().innerHTML = h; knoppenTerug(); filmKnoppen(); filmsLaden();
  const nh = $('#naarHouding'); if (nh) nh.onclick = () => go('houding');
  ergoKnoppen();
  const plek = lesPlek(id);
  if (plek) { const k = $('#lesStart'); k.textContent = 'Verder bij stap ' + (plek.n + 1); k.insertAdjacentHTML('afterend', '<button class="knop zacht" id="lesOpnieuw">Opnieuw beginnen</button>'); $('#lesOpnieuw').onclick = () => { lesPlekWeg(); lesStap(id, lesStappen(id), 0); }; }
  // kwaliteitsronde 14-12: de tip van de les wordt voorgelezen met Aoede
  const tv = $('#tipVoor'); if (tv) tv.onclick = () => { try { aoedeOntgrendel(); aoedeStop(); aoedeLees([{ taal: 'nl', t: uitspraak(l.tip) }], { tempo: .92, aoedeTempo: 1, stem: () => STEM }); } catch (e) { } };
  $('#lesStart').onclick = () => plek ? lesStap(id, plek.stappen, plek.n) : lesStap(id, lesStappen(id), 0);
  if (l.id === 'l1') markeer(app(), 'f', true);
}
function stapBalk(stappen, nu) { return '<div class="stappen">' + stappen.map((s, i) => '<span class="' + (i < nu ? 'ok' : i === nu ? 'nu' : '') + '">' + esc(s.titel) + '</span>').join('') + '</div>'; }
// ronde 12: verder waar je bleef. Alleen op dit apparaat (niet in de voortgang, niet naar de server), een dag geldig.
const PLEK_SLEUTEL = 'typen-lesplek';
function lesPlek(id) { try { const p = JSON.parse(localStorage.getItem(PLEK_SLEUTEL) || 'null'); if (p && p.id === id && p.n > 0 && Array.isArray(p.stappen) && p.n < p.stappen.length && Date.now() - p.t < 864e5) return p; } catch (e) { } return null; }
function lesPlekBewaar(id, stappen, n) { try { localStorage.setItem(PLEK_SLEUTEL, JSON.stringify({ id, n, stappen, t: Date.now() })); } catch (e) { } }
function lesPlekWeg() { try { localStorage.removeItem(PLEK_SLEUTEL); } catch (e) { } }
let LAATSTE_TEKST = '';
function lesStap(id, stappen, n) {
  const l = LES[id], st = stappen[n]; LAATSTE_TEKST = st.tekst || '';
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Les ' + (l.i + 1) + ' · ' + esc(l.naam) + '</span><h2>' + esc(st.titel) + '</h2></div></div>' + stapBalk(stappen, n) + '<div id="typ"></div></div>';
  $('#stop').onclick = () => go('les', id);
  const verder = r => {
    kijkBewaar(r);
    if (st.soort === 'toets') { lesPlekWeg(); lesEinde(id, r); return; }
    punten(Math.round(r.tekens / 10));
    // kijkmeter: veel aarzelingen bij bekende toetsen? Dan komt er één blindronde bij, zonder toetsenbord op het scherm
    let blind = false;
    if (!st.blind && kijkVeel(r) && !stappen.some(x => x.blind)) { stappen.splice(n + 1, 0, { soort: 'typ', titel: 'Blindronde', blind: true, tekst: blindRondeTekst(id, r.kijkToetsen) }); blind = true; }
    lesPlekBewaar(id, stappen, n + 1);
    tussenstand(r, () => lesStap(id, stappen, n + 1), () => lesStap(id, stappen, n));
    if (l.i === 0 && stappen[n + 1] && stappen[n + 1].soort === 'toets') { const m = document.createElement('p'); m.className = 'melding'; m.textContent = 'Goed bezig, nog één stukje!'; const tv = document.querySelector('.tussen .rij'); if (tv) tv.before(m); }
    if (blind) { const m = document.createElement('p'); m.className = 'melding blindmelding'; m.textContent = 'Er komt nu een blindronde: typ zonder toetsenbord op het scherm. Je vingers weten de weg.'; const tv = document.querySelector('.tussen .rij'); if (tv) tv.before(m); }
  };
  if (st.soort === 'sneltoets') sneltoetsSessie($('#typ'), st.items, r => lesEinde(id, r));
  else typSessie($('#typ'), st.tekst, { soort: 'les', domein: lesDomein(l), hulp: st.blind ? 'nooit' : st.soort === 'toets' && S.hulp === 'altijd' && l.nv >= 3 ? 'pauze' : S.hulp, klaar: verder, stop: () => go('les', id) });
}
function tussenstand(r, verder, opnieuw) {
  const vak = document.createElement('div'); vak.className = 'tussen kaart';
  vak.innerHTML = '<div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed</span></div></div><p class="zacht klein" style="margin:0">' + (r.nk >= 95 ? 'Heel netjes!' : r.nk >= 90 ? 'Goed zo.' : 'Rustig aan: liever goed dan snel.') + '</p>' + kijkHtml(r) + '<div class="rij"><button class="knop" id="tsVerder">Verder (Enter)</button><button class="knop zacht" id="tsOpnieuw">Nog een keer</button></div>';
  $('#typ').appendChild(vak);
  let weg = false;
  const af = () => { weg = true; document.removeEventListener('keydown', kb); };
  const kb = e => { if (e.key === 'Enter') { if (document.querySelector('.feest')) return; e.preventDefault(); af(); verder(); } };   // een open melding (pauze, medaille) vangt Enter eerst
  setTimeout(() => { if (!weg && vak.isConnected) document.addEventListener('keydown', kb); }, 250);
  TUSSEN_AF = af;
  $('#tsVerder').onclick = () => { if (document.querySelector('.feest.pauze')) return; af(); verder(); };
  $('#tsOpnieuw').onclick = () => { af(); opnieuw(); };
  if (!document.querySelector('.feest')) $('#tsVerder').focus();
}
function lesEinde(id, r) {
  const l = LES[id]; if (!l.sneltoets) foutenbank(r.lastig);
  // sneltoetsen: nauwkeurigheid telt, snelheid niet
  const uit = l.sneltoets ? (() => { const o = S.les[id] || (S.les[id] = { ok: false, st: 0, apm: 0, nk: 0, n: 0 }); o.n++; o.nk = Math.max(o.nk, r.nk); const g = r.nk >= 90; const st = !g ? 0 : r.nk >= 100 ? 3 : r.nk >= 95 ? 2 : 1; const nieuw = g && !o.ok; if (g) o.ok = true; o.st = Math.max(o.st, st); gezinEvent({ t: 'les', les: id, apm: 0, nk: r.nk, ok: g }); bewaar(); return { gehaald: g, st, nieuw }; })() : lesResultaat(id, r);
  punten(uit.gehaald ? 20 + uit.st * 10 : 5); rondeKlaar();
  const vl = LESSEN[l.i + 1], rem = noodremLes(id, uit.gehaald);
  // kwaliteitsronde 28-12: "Bijna!" alleen als het echt bijna is (minstens 90% van het doel); na drie mislukte pogingen een tussendoel
  const bijna = !uit.gehaald && r.nk >= 85 && (l.sneltoets || leesSteun() || r.apm >= 0.9 * l.doel), td = uit.gehaald ? null : tussendoelLes(id, r);
  const reden = uit.gehaald ? '' : r.nk < 90 ? (l.sneltoets ? 'Je had ' + r.nk + '% in één keer goed. Oefen de combinaties die je miste.' : 'Je had ' + r.nk + '% goed. Probeer rustiger te typen, dan maak je minder fouten.') : bijna ? 'Je typte ' + r.apm + ' aanslagen per minuut. Het doel is ' + l.doel + '. Oefen nog een keer, je komt er bijna!' : 'Je typte ' + r.apm + ' aanslagen per minuut. Het doel is ' + l.doel + '. Elke keer dat je oefent, worden je vingers sneller.';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde ' + (uit.gehaald ? 'gehaald' : '') + '"><span class="eyebrow">Les ' + (l.i + 1) + ' · ' + esc(l.naam) + '</span><h1>' + (uit.gehaald ? 'Les gehaald!' : td && td.gehaald ? 'Tussendoel gehaald!' : bijna ? 'Bijna!' : 'Nog niet gehaald') + '</h1>' + (uit.gehaald ? drieSterren(uit.st) : '') +
    '<div class="cijfers">' + (l.sneltoets ? '' : '<div><b>' + r.apm + '</b><span>aanslagen per minuut' + wpmZin(r.apm) + '</span></div>') + '<div><b>' + r.nk + '%</b><span>goed</span></div></div>' +
    (td ? td.html : '') + (rem ? rem.html : reden ? '<p>' + esc(reden) + '</p>' : '<p class="zacht">' + (uit.st < 3 ? (l.sneltoets ? 'Alles in één keer goed geeft drie sterren.' : leesSteun() ? 'Drie sterren? Typ 98% goed.' : 'Drie sterren? Typ 98% goed en ' + Math.round(l.doel * 1.3) + ' aanslagen per minuut.') : 'Perfect, drie sterren!') + '</p>') +
    (l.sneltoets ? '' : lastigHtml(r)) + (l.sneltoets ? '' : kijkHtml(r)) + (uit.gehaald ? '' : filmHulpHtml(id)) + '<div class="rij" style="justify-content:center">' + (uit.gehaald && vl ? '<button class="knop oranje groot" id="volg">Naar les ' + (vl.i + 1) + '</button>' : '') + (rem ? rem.knop : '') + '<button class="knop ' + (uit.gehaald || rem ? 'zacht' : 'oranje groot') + '" id="nog">Les opnieuw</button><button class="knop zacht" id="thuis">Naar het overzicht</button></div></div></div>';
  if (uit.gehaald) { piep('goed'); zeg(uit.nieuw ? 'Les gehaald. Goed gedaan!' : 'Goed gedaan!'); }
  const v = $('#volg'); if (v) v.onclick = () => go('les', vl.id);
  $('#nog').onclick = () => go('les', id); $('#thuis').onclick = () => go('home');
  const ol = $('#oefLastig'); if (ol) ol.onclick = () => go('oefen', r.lastig, id);
  const nr = $('#noodrem'); if (nr && rem) nr.onclick = rem.klik;
  if (uit.gehaald && vl && !lesOpen(vl.id) && v) { v.textContent = 'Naar niveautoets ' + l.nv; v.onclick = () => go('niveautoets', l.nv); }
  meldKnop($('.einde'), LAATSTE_TEKST, id);
  sterFeest(); checkMedailles();
}
function sterFeest() {
  if (!STERWACHT) return; STERWACHT = 0; piep('ster');
  const f = document.createElement('div'); f.className = 'feest'; f.innerHTML = '<div class="kaart"><span class="eyebrow">Nieuwe ster</span>' + ster(1) + '<h2>Je hebt nu ' + S.sterren + ' typ-sterren!</h2><button class="knop" id="fv">Verder</button></div>';
  document.body.appendChild(f); $('#fv').onclick = () => f.remove(); $('#fv').focus();
}

// ---------- slim oefenen, snelheidstest, woordenregen ----------
// ronde 9: na een les de lastige toetsen tonen, met de vinger erbij en een knop om ze meteen te oefenen
// Frustratie-noodrem (platformadvies 12-12, V5; zoals de leermotor van de andere vakken): twee keer achter elkaar een les
// niet gehaald? Dan niet nóg een keer dezelfde les als eerste knop, maar eerst iets wat het kind al kan: de vorige gehaalde
// les, of anders een minuut de lastige toetsen. De les blijft gewoon open; er wordt niets geblokkeerd of afgepakt.
function noodremLes(id, gehaald) {
  const o = S.les[id]; if (!o) return null;
  if (gehaald) { if (o.mr || o.td) { delete o.mr; delete o.td; bewaar(); } return null; }
  // kwaliteitsronde 28-12: de telling loopt door tot de les gehaald is, zodat het kind na de tweede keer steeds "Even iets anders" ziet en niet weer "Bijna!"
  o.mr = (o.mr || 0) + 1; bewaar(); if (o.mr < 2 || (typeof gratisModus === 'function' && gratisModus())) return null;   // proefles: geen knop naar een betaald scherm
  const l = LES[id], terug = [...LESSEN].slice(0, l.i).reverse().find(x => lesKlaar(x.id));
  if (o.mr === 2) gezinEvent({ t: 'signaal', soort: 'noodrem', les: id });
  const html = '<p><b>Even iets anders.</b> Deze les lukt nu ' + (o.mr === 2 ? 'twee keer' : 'een paar keer') + ' niet. Dat hoort bij leren: je vingers hebben tijd nodig. ' + (terug ? 'Typ eerst les ' + (terug.i + 1) + ', die kun je al. Daarna gaat deze les vaak beter.' : 'Oefen eerst een minuut je lastige toetsen. Daarna gaat deze les vaak beter.') + '</p>';
  return { html, knop: '<button class="knop oranje groot" id="noodrem">' + (terug ? 'Eerst les ' + (terug.i + 1) : 'Oefen je lastige toetsen') + '</button>', klik: () => terug ? go('les', terug.id) : go('oefen') };
}
// kwaliteitsronde 28-12: vanaf de derde mislukte poging een tussendoel, zodat ook een kind dat het lestempo nog niet haalt een succes heeft.
// Het tussendoel telt niet als les gehaald; daarna geldt weer het gewone doel.
function tussendoelLes(id, r) {
  const o = S.les[id], l = LES[id]; if (!o || (o.mr || 0) < 3 || o.td) return null;
  const opApm = !l.sneltoets && !leesSteun() && r.nk >= 90;
  const doel = opApm ? Math.round(l.doel * 0.8) : 85, waarde = opApm ? r.apm : r.nk;
  const tekst = opApm ? doel + ' aanslagen per minuut met 90% goed' : doel + '% goed';
  if (waarde >= doel) {
    o.td = true; bewaar(); piep('goed'); zeg('Tussendoel gehaald. Goed gedaan!');
    return { gehaald: true, html: '<p><b>Je haalde je tussendoel: ' + tekst + '.</b> Dat is een echte stap vooruit. Het doel van de les is ' + (opApm ? l.doel + ' aanslagen per minuut' : '90% goed') + '.</p>' };
  }
  return { gehaald: false, html: '<p><b>Jouw tussendoel: ' + tekst + '.</b> Haal je dat, dan ben je al een flink stuk op weg.</p>' };
}
function lastigHtml(r) {
  if (!r.lastig || !r.lastig.length) return r.nk === 100 ? '<p class="lastig zacht">Geen lastige toetsen. Knap!</p>' : '';
  return '<div class="lastig"><p><b>Lastige toetsen in deze les</b></p><ul>' + r.lastig.map(k => '<li><span class="kbd v' + vingerVan(k) + '">' + esc(k) + '</span> ' + VINGERS[vingerVan(k)] + '</li>').join('') +
    '</ul><button class="knop zacht" id="oefLastig">Oefen deze toetsen (1 minuut)</button></div>';
}
function schOefen(lastig, terugLes) {
  if (Array.isArray(lastig) && lastig.length) return schOefenLastig(lastig, terugLes);
  const { zwak, tekst } = slimTekst(typeof opnSlimTekens === 'function' ? opnSlimTekens(140) : 140);
  band('Extra oefenen', 'Slim oefenen', 'Je oefent de toetsen die jij nog lastig vindt: ' + zwak.map(c => c === ' ' ? 'spatie' : c).join(' ') + '.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Slim oefenen</span><h2>Lastige toetsen: ' + zwak.map(c => '<span class="kbd">' + esc(c) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'slim', klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('oefen'), () => go('oefen')); $('#tsVerder').textContent = 'Nog een rondje (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; $('#tsOpnieuw').onclick = () => go('home'); opnSlimNaTyp(false); sterFeest(); checkMedailles(); }, stop: () => go('home') });
}
// ronde 13: opfrissen na een pauze. Na 7 dagen of meer zonder oefenen eerst een rondje van 2 minuten met je eigen lastige toetsen.
// Overslaan wordt alleen voor deze sessie onthouden; er wordt niets extra's bewaard.
function dagenNietGeoefend() {
  const d = Object.keys(S.tijd || {}).filter(k => S.tijd[k] > 0 && k < vandaag()).sort().pop();
  if (!d || (S.tijd || {})[vandaag()]) return 0;
  const [j, m, dg] = d.split('-').map(Number), nu = new Date();
  return Math.round((new Date(nu.getFullYear(), nu.getMonth(), nu.getDate()) - new Date(j, m - 1, dg)) / 864e5);
}
function opfrisKaart() {
  let weg = false; try { weg = sessionStorage.getItem('typen-opfris-weg') === vandaag(); } catch (e) { }
  if (weg || dagenNietGeoefend() < 7) return;
  const w = document.querySelector('#app .wrap'); if (!w) return;
  w.insertAdjacentHTML('afterbegin', '<div class="kaart opfris"><span class="eyebrow">Welkom terug</span><h2>Even opfrissen?</h2><p>Je hebt een tijdje niet getypt. Met 2 minuten oefenen op jouw lastige toetsen zitten je vingers weer goed.</p><div class="rij"><button class="knop oranje" id="opfrisStart">Opfrissen (2 minuten)</button><button class="knop zacht" id="opfrisWeg">Overslaan</button></div></div>');
  $('#opfrisStart').onclick = () => go('opfris');
  $('#opfrisWeg').onclick = () => { try { sessionStorage.setItem('typen-opfris-weg', vandaag()); } catch (e) { } const k = document.querySelector('.opfris'); if (k) k.remove(); };
}
function schOpfris() {
  const { zwak, tekst } = slimTekst(400), vl = volgendeLes();
  band('Welkom terug', 'Even opfrissen', 'Twee minuten met jouw lastige toetsen: ' + zwak.map(c => c === ' ' ? 'spatie' : c).join(' ') + '.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Opfrissen</span><h2>Twee minuten opwarmen</h2></div></div><p class="zacht">De klok start bij je eerste letter. Rustig aan: liever goed dan snel.</p><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'slim', seconden: 120, klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => vl ? go('les', vl.id) : go('home'), () => go('opfris')); $('#tsVerder').textContent = vl ? 'Naar les ' + (vl.i + 1) + ' (Enter)' : 'Naar het overzicht (Enter)'; $('#tsOpnieuw').textContent = 'Nog een keer'; checkMedailles(); }, stop: () => go('home') });
}
function schOefenLastig(lastig, terugLes) {
  const tekst = mix(mijnTekens(), lastig.join(''), 80), terug = () => terugLes ? go('les', terugLes) : go('home');
  band('Extra oefenen', 'Lastige toetsen', 'Je oefent de toetsen die in je les vaak fout gingen: ' + lastig.join(' ') + '.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Oefen deze toetsen</span><h2>Lastige toetsen: ' + lastig.map(c => '<span class="kbd">' + esc(c) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'slim', klaar: r => { planGedaan(lastig); punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, terug, () => go('oefen', lastig, terugLes)); $('#tsVerder').textContent = terugLes ? 'Terug naar de les (Enter)' : 'Naar het overzicht (Enter)'; $('#tsOpnieuw').textContent = 'Nog een rondje'; checkMedailles(); }, stop: terug });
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
    sterFeest(); checkMedailles();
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
    document.body.appendChild(v); $('#rgNog').onclick = () => { v.remove(); go('regen'); }; $('#rgThuis').onclick = () => { v.remove(); go('home'); }; $('#rgNog').focus(); checkMedailles();
  });
}

// ---------- diploma ----------
// examen: eigen examenteksten (examen.js), nooit teksten uit de lessen
function diplomaTekst(dp) { return examenTekst(dp.id, dp.minuten * dp.apm * 2); }
function schDiploma(id, proef) {
  const dp = DIPLOMAS.find(x => x.id === id), g = S.diplomas[id], open_ = lesKlaar(dp.na);
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Diploma-examen</span><h1>' + dpNaam(dp) + '</h1></div></div><div class="kaart"><p>' + esc(dpUitleg(dp)) + '</p><ul class="eisen"><li>Je typt ' + dp.minuten + ' minuten een tekst over.</li><li>Het toetsenbord op het scherm is verborgen: je typt blind.</li>' + (dp.id === 'C' ? '<li>Typ je een fout? Dan wordt de letter rood en typ je door. Verbeter hem met <span class="kbd">Backspace</span> (⌫). Een fout die je verbetert, telt één keer mee bij % goed. Laat je hem staan, dan telt hij dubbel en niet mee voor je snelheid.</li>' : '') + '<li>Je haalt het diploma met minstens <b>' + dpApm(dp) + ' aanslagen per minuut</b> en <b>' + dp.nk + '% goed</b>.</li><li class="zacht">' + (dpAangepast(dp) ? 'Dit is de aangepaste norm van Op Niveau (gewone norm: ' + dp.apm + '). Dat staat ook op je diploma.' : 'Dit is de norm van Op Niveau. Een landelijke norm voor typen bestaat niet.') + '</li></ul>' +
    (open_ ? '' : '<div class="melding">We raden dit examen aan na les ' + (LES[dp.na].i + 1) + ' (' + esc(LES[dp.na].naam) + '). Je mag het wel al proberen.</div>') +
    '<div class="rij" style="margin-top:14px"><button class="knop oranje groot" id="dpStart">Start het examen</button><button class="knop zacht" id="dpProef">Proefexamen</button>' + (schoolAfnameKan() ? '<button class="knop zacht" id="dpKlas">Examen in de klas</button>' : '') + (g ? '<button class="knop zacht" id="dpCert">Bekijk je diploma</button>' : '') + '</div>' +
    '<p class="klein zacht" style="margin:10px 0 0">Een proefexamen gaat precies zo, met een andere tekst. Het telt niet mee en niemand anders ziet de uitslag.</p></div><div id="typ"></div></div>';
  knoppenTerug();
  const c = $('#dpCert'); if (c) c.onclick = () => go('certificaat', id);
  let examencode = '';
  const start = proef => {
    document.body.dataset.scherm = 'typen'; $('.kaart').hidden = true; const tz = $('#dpTz'); if (tz) tz.remove();
    typSessie($('#typ'), diplomaTekst(dp), { soort: proef ? 'proefexamen' : 'diploma', seconden: dp.minuten * 60, hulp: 'nooit', echt: dp.id === 'C', netto: dp.id === 'C', stop: () => go('diploma', id), klaar: r => {
      const ok = r.apm >= dpApm(dp) && r.nk >= dp.nk;
      if (proef) { proefUitslag(dp, r, ok); return; }
      gezinEvent({ t: 'diploma', id, apm: r.apm, nk: r.nk, ok });
      if (ok && (!g || r.apm > g.apm)) { S.diplomas[id] = { t: Date.now(), apm: r.apm, nk: r.nk, naam: S.naam }; if (dpAangepast(dp)) S.diplomas[id].norm = dpApm(dp); punten(100); bewaar(); }
      rondeKlaar();
      if (ok && examencode) schoolToezicht(examencode, id, r);
      app().innerHTML = '<div class="wrap smal"><div class="kaart einde ' + (ok ? 'gehaald' : '') + '"><span class="eyebrow">' + dpNaam(dp) + '</span><h1>' + (ok ? 'Geslaagd!' : 'Nog niet gehaald') + '</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut (nodig: ' + dpApm(dp) + ')' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed (nodig: ' + dp.nk + '%)</span></div></div>' + openZin(r) +
        (ok ? '' : '<p>' + (r.nk < dp.nk ? 'Je maakte nog te veel fouten. Typ iets rustiger.' : 'Je bent nog niet snel genoeg. Oefen met de snelheidstest en Slim oefenen.') + '</p>') +
        '<div class="rij" style="justify-content:center">' + (ok ? '<button class="knop oranje groot" id="dpCert2">Bekijk je diploma</button>' : '<button class="knop oranje groot" id="dpNog">Opnieuw proberen</button>') + '<button class="knop zacht" id="dpThuis">Naar het overzicht</button></div></div></div>';
      if (ok) { piep('ster'); zeg('Gefeliciteerd! Je hebt je diploma.'); $('#dpCert2').onclick = () => go('certificaat', id); } else $('#dpNog').onclick = () => go('diploma', id);
      $('#dpThuis').onclick = () => go('home'); sterFeest(); checkMedailles();
    } });
  };
  $('#dpStart').onclick = () => start(false); $('#dpProef').onclick = () => start(true);
  // grote ronde 22-12 punt 4: examen in de klas. De leerkracht geeft een examencode van 6 tekens (2 uur geldig, alleen voor de eigen klas).
  // De server controleert de code en bewaart de klasscore (staat.toezicht); de app neemt die alleen uit het antwoord van de server over.
  const kl = $('#dpKlas'); if (kl) kl.onclick = () => {
    if ($('#dpTz')) return;
    $('#dpStart').hidden = true; $('#dpProef').hidden = true; kl.hidden = true;
    $('.kaart').insertAdjacentHTML('afterend', '<div class="kaart" id="dpTz"><span class="eyebrow">Examen in de klas</span><p>Je leerkracht geeft je een examencode. Typ die hier. Haal je het examen? Dan staat op je diploma dat je het op school hebt gemaakt.</p>' +
      '<input class="invoer" id="tzCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" aria-label="Examencode" placeholder="ABC123" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.15em">' +
      '<div class="rij" style="margin-top:10px"><button class="knop" id="tzStart">Start het examen</button></div><div id="tzMelding"></div></div>');
    const doe = () => {
      const c = $('#tzCode').value.replace(/[^0-9a-z]/gi, '').toUpperCase();
      if (c.length !== 6) { $('#tzMelding').innerHTML = '<div class="melding fout">Een examencode heeft 6 tekens.</div>'; return; }
      examencode = c; start(false);
    };
    $('#tzStart').onclick = doe; $('#tzCode').addEventListener('keydown', e => { if (e.key === 'Enter') doe(); }); $('#tzCode').focus();
  };
  if (proef) start(true);
}
// proefexamen: alleen de uitslag op het scherm; niets bewaard, niets verstuurd (geen extra toetsdruk)
// diploma C: hoeveel rode letters bleven staan (die telden niet mee voor de snelheid en dubbel bij % goed)
const openZin = r => r.open ? '<p class="zacht klein">Je liet ' + r.open + (r.open === 1 ? ' rode letter' : ' rode letters') + ' staan. Die tellen niet mee voor je snelheid en dubbel bij % goed.</p>' : '';
function proefUitslag(dp, r, ok) {
  rondeKlaar();
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Proefexamen · ' + dpNaam(dp) + '</span><h1>' + (ok ? 'Je zou geslaagd zijn!' : 'Nog even oefenen') + '</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut (nodig: ' + dpApm(dp) + ')' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed (nodig: ' + dp.nk + '%)</span></div></div>' + openZin(r) +
    '<p>' + (ok ? 'Je bent klaar voor het echte examen. Dat krijgt weer een andere tekst.' : r.nk < dp.nk ? 'Typ iets rustiger: zo maak je minder fouten.' : 'Oefen nog wat met Slim oefenen en de snelheidstest.') + '</p><p class="klein zacht">Een proefexamen telt niet mee en wordt niet bewaard.</p>' +
    '<div class="rij" style="justify-content:center">' + (ok ? '<button class="knop oranje groot" id="pfEcht">Naar het echte examen</button>' : '') + '<button class="knop zacht" id="pfNog">Nog een proefexamen</button><button class="knop zacht" id="pfThuis">Naar het overzicht</button></div></div></div>';
  const e = $('#pfEcht'); if (e) e.onclick = () => go('diploma', dp.id);
  $('#pfNog').onclick = () => go('diploma', dp.id, true); $('#pfThuis').onclick = () => go('home');
}
function schCertificaat(id) {
  const dp = DIPLOMAS.find(x => x.id === id), g = S.diplomas[id]; if (!g) { go('diploma', id); return; }
  document.body.dataset.scherm = 'certificaat';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop geenprint">' + terugKnop() + '<span class="sp"></span><button class="knop" id="print">Afdrukken of opslaan als pdf</button></div>' +
    '<div class="certificaat"><img class="cwm" src="huisstijl/logo/woordmerk-typen-donker.svg" alt="Typen op Niveau"><div class="cdraad"></div><span class="eyebrow">' + tg('Diploma', 'Certificaat') + '</span><h1>' + dpNaam(dp) + '</h1><p>Hierbij verklaren wij dat</p><div class="cnaam">' + (g.naam || S.naam ? esc(g.naam || S.naam) : '<span class="cleeg" aria-label="Schrijf hier je naam"></span>') + '</div><p>blind kan typen met tien vingers, met</p><div class="cijfers"><div><b>' + g.apm + '</b><span>aanslagen per minuut' + wpmZin(g.apm) + '</span></div><div><b>' + g.nk + '%</b><span>goed</span></div></div><p class="zacht">' + esc(dpUitleg(dp)) + '</p><p class="klein zacht">' + (g.norm ? 'Aangepaste norm van Op Niveau: ' + g.norm : 'Eigen norm van Op Niveau: ' + dp.apm) + ' aanslagen per minuut en ' + dp.nk + '% goed. Gemaakt zonder officieel toezicht.' + klasRegel(id) + '</p><p class="cdatum">' + new Date(g.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p><img class="cwm2" src="huisstijl/logo/woordmerk-algemeen-donker.svg" alt="Op Niveau"></div></div>';
  knoppenTerug(); $('#print').onclick = () => window.print();
}

// aangepaste norm in de dyslexiemodus (ronde 4, Typetuin-norm 75): B 75 en C 110 aanslagen per minuut, A blijft 75.
// Op het diploma staat dan "aangepaste norm", zonder reden: we bewaren en tonen geen gegevens over dyslexie.
const DP_AANGEPAST = { B: 75, C: 110 };
const dpAangepast = dp => leesSteun() && !!DP_AANGEPAST[dp.id];
const dpApm = dp => dpAangepast(dp) ? DP_AANGEPAST[dp.id] : dp.apm;
function dpNaam(dp) { return isVO() ? dp.vo : dp.naam; }
function dpUitleg(dp) { return isVO() ? dp.voUitleg : dp.uitleg; }
// ---------- vaardigheid per toets: een toetsenbord dat volloopt ----------
function vaardigKaart(houder) {
  if (!houder) return;
  houder.innerHTML = toetsenbordHTML(); const tb = houder.querySelector('.tb'); tb.classList.add('vaardigtb');
  const ken = mijnTekens(), due = new Set(teHerhalen());
  tb.querySelectorAll('.toets[data-k]').forEach(el => {
    const k = el.dataset.k;
    if (el.classList.contains('mod') || k === ' ') { el.classList.add('uit'); return; }
    if (!ken.has(k)) { el.classList.add('uit'); el.title = 'Nog niet geleerd'; return; }
    const b = beheersing(k); el.style.setProperty('--b', b + '%'); el.classList.add('gevuld');
    if (due.has(k)) el.classList.add('herhaal');
    el.title = k + ': ' + b + '% vaardig';
  });
}
function medIcoon(m) {
  const kl = m.id.startsWith('dip') ? 'goud' : m.id.startsWith('apm') || m.id.startsWith('haas') ? 'roze' : m.id.startsWith('reeks') || m.id === 'herhaal' ? 'teal' : 'navy';
  return '<svg viewBox="0 0 40 40" class="medsvg ' + kl + '" aria-hidden="true"><path d="M13 2h6l-3 12h-6z M21 2h6l-3 12h-6z" class="lint"/><circle cx="20" cy="25" r="12" class="schijf"/><path d="M20 17.5l2.3 4.7 5.2.8-3.8 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.8-3.6 5.2-.8z" class="st"/></svg>';
}
function schMedailles() {
  band(tg('Jouw typcursus', 'Typen op Niveau'), tg('Medailles', 'Prestaties'), tg('Verdien medailles met lessen, toetsen, trainingen en door vaak te oefenen.', 'Mijlpalen die je onderweg haalt.'));
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '</div><div class="medailles">' + MEDAILLES.map(m => { const t = S.medailles[m.id]; return '<div class="kaart medaille' + (t ? ' gehaald' : '') + '">' + medIcoon(m) + '<div><b>' + esc(medailleNaam(m)) + '</b><span class="klein zacht">' + esc(m.uitleg) + '</span>' + (t ? '<span class="klein">Behaald op ' + new Date(t).toLocaleDateString('nl-NL') + '</span>' : '') + '</div></div>'; }).join('') + '</div></div>';
  knoppenTerug();
}
// ---------- niveautoets ----------
function schNiveautoets(nv) {
  const t = NIVEAUTOETS[nv], niv = NIVEAUS[nv - 1], o = S.nt[nv], open_ = ntOpen(nv);
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Niveautoets ' + nv + '</span><h1>' + esc(niv.naam) + '</h1></div></div><div class="kaart"><p>' + tg('Laat zien dat je dit niveau echt kunt. Haal je de toets, dan speel je niveau ' + (nv + 1) + ' vrij: ' + esc(NIVEAUS[nv].naam) + '.', 'Een korte toets over deel ' + nv + '. Gehaald? Dan gaat deel ' + (nv + 1) + ' open: ' + esc(NIVEAUS[nv].naam) + '.') + '</p><ul class="eisen"><li>' + (t.hulp === 'nooit' ? 'Het toetsenbord op het scherm is verborgen: je typt blind.' : 'Het toetsenbord verschijnt alleen als je twijfelt.') + '</li><li>Je haalt de toets met minstens <b>' + t.apm + ' aanslagen per minuut</b> en <b>' + t.nk + '% goed</b>.</li><li>Je mag hem zo vaak proberen als je wilt.</li></ul>' +
    (o && o.ok ? (o.instap ? '<div class="melding goed">Overgeslagen door de instaptoets. Je mag de toets altijd zelf doen.</div>' : '<div class="melding goed">Gehaald! Je beste resultaat: ' + o.apm + ' apm en ' + o.nk + '% goed.</div>') : '') +
    (open_ ? '' : '<div class="melding">Haal eerst alle lessen van dit niveau. Dan gaat de toets open.</div>') +
    '<div class="rij" style="margin-top:14px">' + (open_ ? '<button class="knop oranje groot" id="ntStart">Start de toets</button>' : '') + '</div></div><div id="typ"></div></div>';
  knoppenTerug(); if (!open_) return;
  $('#ntStart').onclick = () => {
    document.body.dataset.scherm = 'typen'; $('.kaart').hidden = true; const tekst = ntTekst(nv); LAATSTE_TEKST = tekst;
    typSessie($('#typ'), tekst, { soort: 'niveautoets', domein: lesDomein({ nv }), hulp: t.hulp, stop: () => go('niveautoets', nv), klaar: r => {
      const u = ntResultaat(nv, r); punten(u.ok ? 50 : 5); rondeKlaar();
      const volg = eersteVanNiveau(nv + 1);
      app().innerHTML = '<div class="wrap smal"><div class="kaart einde' + (u.ok ? ' gehaald' : '') + '"><span class="eyebrow">Niveautoets ' + nv + '</span><h1>' + (u.ok ? (u.nieuw ? tg('Niveau ' + (nv + 1) + ' vrijgespeeld!', 'Deel ' + (nv + 1) + ' is open') : 'Weer gehaald!') : 'Nog niet gehaald') + '</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut (nodig: ' + t.apm + ')' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed (nodig: ' + t.nk + '%)</span></div></div>' +
        (u.ok ? '' : '<p>' + (r.nk < t.nk ? 'Je maakte nog te veel fouten. Typ rustiger: eerst goed, dan snel.' : (r.apm >= apmDoel(t.apm) * 0.9 ? 'Je bent er bijna. ' : 'Je typte ' + r.apm + ' aanslagen per minuut, het doel is ' + apmDoel(t.apm) + '. ') + 'Oefen met Slim oefenen of de snelheidstrainer en probeer het opnieuw.') + '</p>' + lastigHtml(r)) +
        '<div class="rij" style="justify-content:center">' + (u.ok ? '<button class="knop oranje groot" id="ntVolg">Naar les ' + (volg.i + 1) + '</button>' : '<button class="knop oranje groot" id="ntNog">Opnieuw</button><button class="knop zacht" id="ntSlim">Slim oefenen</button>') + '<button class="knop zacht" id="ntThuis">Naar het overzicht</button></div></div></div>';
      if (u.ok) { piep('ster'); zeg(u.nieuw ? tg('Gefeliciteerd! Je hebt niveau ' + (nv + 1) + ' vrijgespeeld.', 'Gehaald.') : 'Goed gedaan!'); $('#ntVolg').onclick = () => go('les', volg.id); }
      else { $('#ntNog').onclick = () => go('niveautoets', nv); $('#ntSlim').onclick = () => go('oefen'); const ol = $('#oefLastig'); if (ol) ol.onclick = () => go('oefen', r.lastig); }
      $('#ntThuis').onclick = () => go('home'); meldKnop($('.einde'), tekst, 'nt' + nv); sterFeest(); checkMedailles();
    } });
  };
}
// ---------- herhalingsronde ----------
function schHerhaal() {
  const { doel, tekst } = herhaalTekst(typeof opnSlimTekens === 'function' ? opnSlimTekens(140) : 140);
  band('Training', 'Herhalingsronde', 'Wat je een tijdje niet geoefend hebt, komt nu terug. Zo vergeet je het niet.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Herhalingsronde</span><h2>Toetsen: ' + doel.map(c => '<span class="kbd">' + esc(c) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = tekst;
  typSessie($('#typ'), tekst, { soort: 'herhaal', klaar: r => { S.herhaald = (S.herhaald || 0) + 1; punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('herhaal'), () => go('home')); $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; opnSlimNaTyp(true); sterFeest(); checkMedailles(); }, stop: () => go('home') });
}
// ---------- foutloos typen ----------
let FOUTLOOS_REEKS = 0;
let FOUTLOOS_OPNIEUW = '';
function schFoutloos() {
  const regel = FOUTLOOS_OPNIEUW || foutloosRegel(); FOUTLOOS_OPNIEUW = '';
  band('Training', 'Foutloos typen', 'Typ ' + FOUTLOOS_DOEL + ' regels zonder één fout. Maak je een fout, dan typ je alleen die regel opnieuw.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Foutloos typen</span><h2>Regel ' + (FOUTLOOS_REEKS + 1) + ' van ' + FOUTLOOS_DOEL + '</h2></div><span class="sp"></span><div class="stip">' + Array.from({ length: FOUTLOOS_DOEL }, (_, i) => '<i class="' + (i < FOUTLOOS_REEKS ? 'aan' : '') + '"></i>').join('') + '</div></div><p class="zacht klein">Rustig en precies. Snelheid telt hier niet.</p><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = regel;
  typSessie($('#typ'), regel, { soort: 'foutloos', foutloos: true, stop: () => { FOUTLOOS_REEKS = 0; FOUTLOOS_OPNIEUW = ''; go('home'); },
    // een fout kost alleen deze regel; de goede regels blijven staan (kwaliteitscontrole 1-1-2027)
    mis: () => { if (SCHERM !== 'foutloos') return; FOUTLOOS_OPNIEUW = regel; toast('Bijna. Typ deze regel nog een keer.'); go('foutloos'); },
    klaar: r => {
      FOUTLOOS_REEKS++; punten(Math.round(r.tekens / 6)); S.foutloos = Math.max(S.foutloos || 0, FOUTLOOS_REEKS); bewaar();
      if (FOUTLOOS_REEKS >= FOUTLOOS_DOEL) {
        FOUTLOOS_REEKS = 0; rondeKlaar(); piep('ster'); zeg(tg('Super! Vijf regels zonder fouten.', 'Vijf regels foutloos.'));
        app().innerHTML = '<div class="wrap smal"><div class="kaart einde gehaald"><span class="eyebrow">Foutloos typen</span><h1>' + FOUTLOOS_DOEL + ' regels zonder fouten!</h1><p class="zacht">Precies typen is de basis. Snelheid komt vanzelf.</p><div class="rij" style="justify-content:center"><button class="knop oranje groot" id="flNog">Nog een keer</button><button class="knop zacht" id="flThuis">Naar het overzicht</button></div></div></div>';
        $('#flNog').onclick = () => go('foutloos'); $('#flThuis').onclick = () => go('home'); sterFeest(); checkMedailles();
      } else { piep('goed'); go('foutloos'); }
    } });
}
// ---------- snelheidstrainer ----------
function schHaas() {
  const tempo = haasTempo(), tekst = haasTekst();
  band('Training', 'Snelheidstrainer', tg('De haas typt ' + tempo + ' aanslagen per minuut. Ben jij eerder klaar?', 'Het tempo staat op ' + tempo + ' aanslagen per minuut. Blijf het tempo voor.'));
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Snelheidstrainer</span><h2>' + tg('Race tegen de haas', 'Houd het tempo bij') + ' · ' + tempo + ' apm</h2></div></div><p class="zacht klein">' + tg('Het roze streepje is de haas. Blijf hem voor!', 'Het roze streepje loopt mee in het doeltempo. Blijf het voor.') + ' De haas start bij je eerste letter.</p><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = tekst;
  typSessie($('#typ'), tekst, { soort: 'haas', haas: tempo, hulp: S.hulp === 'altijd' ? 'pauze' : S.hulp, stop: () => go('home'), klaar: r => {
    const win = !r.haasWint && r.nk >= 90; if (win) S.haas = (S.haas || 0) + 1; bewaar();
    punten(Math.round(r.tekens / 8) + (win ? 15 : 0)); rondeKlaar();
    tussenstand(r, () => go('haas'), () => go('home'));
    $('#tsVerder').textContent = (win ? 'Sneller tempo (Enter)' : 'Nog een keer (Enter)'); $('#tsOpnieuw').textContent = 'Naar het overzicht';
    const p = document.querySelector('.tussen p'); if (p) p.textContent = win ? tg('Gewonnen! Volgende keer is de haas iets sneller.', 'Tempo gehaald. Het doeltempo gaat iets omhoog.') : r.nk < 90 ? 'Te veel fouten: snelheid telt alleen als je ook netjes typt (90% goed).' : tg('De haas was eerder. Probeer het nog eens!', 'Net niet. Probeer het nog eens.');
    if (win) piep('ster'); sterFeest(); checkMedailles();
  } });
}

// ---------- goed zitten ----------
function schHouding() {
  band('Gezond typen', 'Zo zit je goed', 'Wie goed zit, typt beter en houdt het langer vol.');
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '</div><div class="kaart houding"><svg viewBox="0 0 220 200" class="zit" aria-hidden="true"><rect x="10" y="182" width="200" height="6" rx="3" fill="#C9D2EA"/><rect x="120" y="96" width="90" height="8" rx="3" fill="#8D97B5"/><rect x="196" y="104" width="6" height="78" fill="#8D97B5"/><rect x="150" y="40" width="50" height="34" rx="4" fill="#0C1D48"/><rect x="172" y="74" width="6" height="22" fill="#0C1D48"/><path d="M40 120 h50 v8 h-50z M46 128 v54 M84 128 v54" stroke="#8D97B5" stroke-width="6" fill="#8D97B5"/><path d="M40 70 v52" stroke="#8D97B5" stroke-width="6"/><circle cx="70" cy="40" r="15" fill="#F7C948"/><path d="M68 56 v58" stroke="#22B8A7" stroke-width="16" stroke-linecap="round"/><path d="M70 70 l22 26 l34 -2" stroke="#22B8A7" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 114 h46 v66" stroke="#7B55D6" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M114 180 h14" stroke="#17213C" stroke-width="8" stroke-linecap="round"/><path d="M76 40 L150 56" stroke="#F28C28" stroke-width="1.5" stroke-dasharray="4 3"/></svg>' +
    '<ol class="tips"><li><b>Voeten plat op de grond.</b> Kom je er niet bij? Zet ze op een kistje of een stapel boeken.</li><li><b>Rug recht tegen de leuning.</b> Niet onderuitzakken.</li><li><b>Ellebogen in een hoek van ongeveer 90 graden</b>, ontspannen langs je lichaam.</li><li><b>Polsen recht en los</b>, niet op de tafel laten rusten. Je vingers rusten licht op de thuisrij. Typ je op een laptop? Zet hem dan iets verder van je af, zodat je polsen niet knikken.</li><li><b>Het scherm recht voor je</b>, op een armlengte afstand. De bovenkant ongeveer op ooghoogte.</li><li><b>Kijk naar het scherm, niet naar je handen.</b> Je vingers weten de weg.</li><li><b>Neem pauze.</b> Na een half uur even opstaan, rekken en ver weg kijken.</li></ol></div></div>';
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
  const totaal = Object.values(S.tijd).reduce((a, b) => a + b, 0);
  const zwak = zwaksteToetsen(mijnTekens(), 6).filter(t => S.k[t] && S.k[t].g + S.k[t].f >= 5);
  let h = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<h1>' + (S.naam ? 'Voortgang van ' + esc(S.naam) : 'Voortgang van uw kind') + '</h1></div>' + ouderStapHtml() +
    '<div class="kaart"><div class="cijfers links"><div><b>' + LESSEN.filter(l => lesKlaar(l.id)).length + '/' + LESSEN.length + '</b><span>lessen gehaald</span></div><div><b>' + (S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : '-') + '</b><span>beste snelheid (apm)</span></div><div><b>' + Math.round(totaal / 60) + '</b><span>minuten getypt</span></div><div><b>' + DIPLOMAS.filter(d => S.diplomas[d.id]).map(d => d.id).join(', ') + (DIPLOMAS.some(d => S.diplomas[d.id]) ? '' : '-') + '</b><span>diploma\'s</span></div></div></div>' +
    ogKaart(S.naam || 'uw kind') +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Snelheid per test</span>' + grafiek(S.tests.slice(-20)) + '<p class="klein zacht" style="margin:8px 0 0">Aanslagen per minuut tellen alleen goed getypte tekens. Ter vergelijking: voor typdiploma A heb je 75 aanslagen per minuut nodig. Voor B is dat 120 en voor C 170 (de norm van Op Niveau).</p></div>' +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Lessen</span><table><thead><tr><th>Les</th><th>Gehaald</th><th>Beste apm</th><th>Beste % goed</th></tr></thead><tbody>' + LESSEN.filter(l => S.les[l.id]).map(l => '<tr><td>' + (l.i + 1) + '. ' + esc(l.naam) + '</td><td>' + (lesKlaar(l.id) ? drieSterren(lesSterren(l.id)) : 'nog niet') + '</td><td>' + (l.sneltoets ? '-' : S.les[l.id].apm) + '</td><td>' + S.les[l.id].nk + '%</td></tr>').join('') + '</tbody></table>' + (Object.keys(S.les).length ? '' : '<p class="zacht klein">Nog geen lessen gedaan.</p>') + '</div>' +
    (zwak.length ? '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Toetsen die nog lastig zijn</span><p class="klein" style="margin:8px 0 0">' + zwak.map(t => '<span class="kbd">' + esc(t) + '</span> ' + Math.round(100 * S.k[t].f / (S.k[t].g + S.k[t].f)) + '% fout').join(' · ') + '</p><p class="klein zacht" style="margin:6px 0 0">Met Slim oefenen komen deze toetsen vaker terug.</p></div>' : '') +
    ouderOefenKaart() + ouderTipsKaart() +
    (S.school ? schoolAccountKaart() : gezinOuderKaart()) +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Instellingen</span><p class="klein" style="margin:10px 0 6px"><b>Voor wie?</b> Dit verandert de toon en de look.</p><div class="kiezer"><button class="chip knopje' + (isVO() ? '' : ' aan') + '" data-zetdoel="po">Basisschool</button><button class="chip knopje' + (isVO() ? ' aan' : '') + '" data-zetdoel="vo">Middelbare school of volwassen</button></div>' +
    '<p class="klein" style="margin:14px 0 6px"><b>Lessen op slot?</b> Normaal gaat een les open als de vorige gehaald is. Kan uw kind al een beetje typen, dan kunt u alles openzetten.</p><div class="kiezer"><button class="chip knopje' + (S.open ? '' : ' aan') + '" data-open="0">Stap voor stap vrijspelen</button><button class="chip knopje' + (S.open ? ' aan' : '') + '" data-open="1">Alles open</button></div>' +
    '<div class="rij" style="margin-top:14px"><button class="knop zacht klein" id="pinWeg">Pincode wijzigen</button><button class="knop zacht klein" id="wis">Alle voortgang wissen</button></div><div id="wisvak"></div></div></div>';
  app().innerHTML = h; knoppenTerug(); gezinOuderKnoppen(); ogKnoppen();
  document.querySelectorAll('[data-zetdoel]').forEach(b => b.onclick = () => { S.doelgroep = b.dataset.zetdoel; bewaar(); go('ouder'); });
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { S.open = b.dataset.open === '1'; bewaar(); go('ouder'); });
  $('#pinWeg').onclick = () => { S.pin = ''; bewaar(); OUDER_OK = false; go('ouder'); };
  $('#wis').onclick = () => { $('#wisvak').innerHTML = '<div class="melding fout" style="margin-top:10px">Weet u het zeker? Alle lessen, snelheden en diploma\'s van ' + (S.naam ? esc(S.naam) : 'uw kind') + ' op dit apparaat worden gewist. <button class="knop klein" id="wisJa" style="margin-left:8px">Ja, wissen</button></div>'; $('#wisJa').onclick = () => { const g = S.gezin, t = S.toegang; S = nieuweToestand(); S.gezin = g; S.toegang = t; bewaar(); OUDER_OK = false; go('welkom'); }; };
}

// ---------- start ----------
function start() {
  laadToestand(); hulpstandToepassen();
  const vj = document.getElementById('voetJaar'); if (vj) vj.textContent = new Date().getFullYear();   // jaartal in de voettekst (kwaliteitscontrole 2-1-2027)
  $('#logo').onclick = () => go(begonnen() ? 'home' : 'voorpagina');
  const gz = gezinStart();
  // "Meer over Typen" op op-niveau.nl linkt naar ?uitleg=1: dan altijd de uitlegpagina, ook als dit apparaat al een bijnaam heeft
  if (/[?&]uitleg=1/.test(location.search) || location.hash === '#uitleg') { go('voorpagina'); return; }
  go(gz || (location.hash === '#installeren' ? 'installeren' : begonnen() ? 'home' : 'voorpagina'));
}
