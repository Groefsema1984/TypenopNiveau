/* ===== Luistertypen en Zelf schrijven (verbeterronde 2, gebouwd 11-12) =====
   Luistertypen: de stem (Aoede) zegt een zin, het kind typt hem blind zonder hem te zien.
   Voorleesregel (VOORLEZEN-STANDAARD): de stem zegt precies de zin die het kind moet typen, één keer per tik op
   "Luister", zonder spelling, zonder plaatjes en zonder extra woorden. De zin staat pas na het nakijken op het scherm.
   Zelf schrijven: twee minuten vrij typen over een onderwerp. De tekst blijft alleen op het scherm: we bewaren hem niet
   en sturen hem nergens heen. We tellen alleen tekens en woorden. */
const LUISTER_RONDE = 5, SCHRIJF_SEC = 120;
// zinnen voor luistertypen: alle tekens moeten bekend zijn; zonder plaatjes (wordt ook in de motortest gecontroleerd)
// alleen zinnen die je goed kunt horen (nachtcheck 14-12): geen cijfers (hoor je "drie" of "3"?),
// geen dubbele punt, aanhalingstekens of haakjes (die hoor je niet). Een komma hoor je als korte pauze.
const luisterHoorbaar = z => !/[0-9:"'()\/@#&]/.test(z);
function luisterZinnen() {
  const l = laatsteKlaar(); if (!l) return [];
  const set = bekend(l.id), alle = ZINNEN.concat(typeof LUISTER_EXTRA !== 'undefined' ? LUISTER_EXTRA : []);
  const gezien = new Set();   // geen tweelingen (regel 12-12): dezelfde zin uit twee lijsten telt één keer
  return alle.filter(z => { const k = zinSleutel(z); if (gezien.has(k) || !luisterHoorbaar(z) || ![...z].every(c => set.has(c))) return false; gezien.add(k); return true; });
}
const luisterOpen = () => luisterZinnen().length >= 8;
// vergelijken per woord; hoofdletters en leestekens tellen mee, dubbele spaties niet
// mild (dyslexiemodus, ronde 6): alleen de spelling telt; een vergeten hoofdletter of leesteken is een aparte tip
const luisterKaal = w => (w || '').toLowerCase().replace(/[^a-zà-ÿ0-9]/g, '');
// punt of uitroepteken aan het eind hoor je niet: allebei goed (kwaliteitscontrole 1-1-2027)
function luisterEind(w) { return w.replace(/[.!]$/, '.'); }
// woorden uitlijnen met de langste gemeenschappelijke reeks: één vergeten of extra woord maakt de rest niet fout
// de uitleg onder een luisterzin past bij de fout: alleen een woord te veel is niet "Rood" (kwaliteitscontrole 2-1-2027)
function luisterMelding(v) { return (v.goed === v.woorden && !v.extra ? (v.vorm ? 'Alles goed gespeld! Let nog op de hoofdletters en leestekens.' : 'Helemaal goed!') : (v.goed === v.woorden ? 'Alle woorden zijn goed. Je typte alleen ' + (v.extra > 1 ? v.extra + ' woorden' : 'een woord') + ' te veel.' : v.goed + ' van de ' + v.woorden + ' woorden goed. Rood: kijk nog eens hoe je dat woord schrijft.') + (v.vorm ? ' Let ook op de hoofdletters en leestekens.' : '')); }
function luisterVergelijk(doel, getypt, mild) {
  const a = doel.trim().split(/\s+/), b = getypt.trim().split(/\s+/).filter(Boolean);
  const zelfde = (w, x) => x === w || luisterEind(x) === luisterEind(w);
  const lijkt = (w, x) => zelfde(w, x) || (!!mild && luisterKaal(x) === luisterKaal(w) && luisterKaal(w) !== '');
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = lijkt(a[i], b[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const goed = new Array(n).fill(false); let vorm = 0, i = 0, j = 0;
  while (i < n && j < m) {
    if (lijkt(a[i], b[j]) && T[i][j] === T[i + 1][j + 1] + 1) { goed[i] = true; if (!zelfde(a[i], b[j])) vorm++; i++; j++; }
    else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  }
  const aantal = goed.filter(Boolean).length;
  return { woorden: n, goed: aantal, perWoord: goed, extra: Math.max(0, m - n), vorm };
}
function luisterZeg(zin) { try { aoedeLees([{ taal: 'nl', t: zin }], { tempo: .85, aoedeTempo: .95, stem: () => STEM }); } catch (e) { } }
function schLuister() {
  band('Training', 'Luistertypen', 'Luister naar een zin en typ hem blind.');
  document.body.dataset.scherm = 'typen';
  const zinnen = schud(luisterZinnen()).slice(0, LUISTER_RONDE), L = { i: 0, woorden: 0, goed: 0, tekens: 0, ms: 0, start: 0 };
  const toon = () => {
    const zin = zinnen[L.i];
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Luistertypen · zin ' + (L.i + 1) + ' van ' + zinnen.length + '</span><h2>Luister en typ</h2></div></div>' +
      '<div class="kaart"><p style="margin-top:0">Tik op <b>Luister</b>. Typ de zin met hoofdletters en leestekens. Klaar? Druk op <span class="kbd">Enter</span>.</p>' +
      '<div class="rij"><button class="knop oranje" id="lsLuister">🔊 Luister</button></div>' +
      '<textarea id="lsVak" class="eigenvak" rows="3" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier de zin die je hoort"></textarea>' +
      '<div id="lsUitslag" aria-live="polite"></div></div></div>';
    knoppenTerug();
    const vak = $('#lsVak');
    $('#lsLuister').onclick = () => { luisterZeg(zin); vak.focus(); };
    vak.addEventListener('input', () => { if (!L.start && vak.value) L.start = Date.now(); });
    vak.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return; e.preventDefault();
      if (vak.dataset.klaar) { volgende(); return; }
      if (!vak.value.trim()) return;
      const v = luisterVergelijk(zin, vak.value, leesSteun()); vak.dataset.klaar = '1'; vak.readOnly = true;
      L.woorden += v.woorden; L.goed += v.goed; L.tekens += vak.value.trim().length; if (L.start) { L.ms += Date.now() - L.start; L.start = 0; }
      const woorden = zin.split(/\s+/).map((w, i) => '<span class="' + (v.perWoord[i] ? 'lsgoed' : 'lsfout') + '">' + esc(w) + '</span>').join(' ');
      $('#lsUitslag').innerHTML = '<p class="lszin">' + woorden + '</p><p class="klein zacht">' + luisterMelding(v) + '</p>' +
        '<button class="knop" id="lsVolgende">' + (L.i + 1 < zinnen.length ? 'Volgende zin (Enter)' : 'Klaar (Enter)') + '</button>';
      $('#lsVolgende').onclick = volgende; piep(v.goed === v.woorden ? 'goed' : 'fout');
    });
    vak.focus();
  };
  const volgende = () => { L.i++; if (L.i < zinnen.length) { toon(); return; } einde(); };
  const einde = () => {
    try { aoedeStop(); } catch (e) { }
    const d = vandaag(), sec = Math.round(L.ms / 1000); S.tijd[d] = (S.tijd[d] || 0) + sec; S.luister = (S.luister || 0) + 1;
    const pct = L.woorden ? Math.round(100 * L.goed / L.woorden) : 0;
    punten(Math.round(L.tekens / 8)); rondeKlaar(); bewaar();
    if (sec) gezinEvent({ t: 'item', soort: 'luister', goed: pct >= 90, sec, apm: L.ms ? apmVan(L.tekens, L.ms) : 0, nk: pct });
    app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Luistertypen</span><h1>' + (pct >= 90 ? 'Knap gedaan!' : 'Goed geoefend') + '</h1><div class="cijfers"><div><b>' + L.goed + '</b><span>van de ' + L.woorden + ' woorden goed</span></div><div><b>' + pct + '%</b><span>goed</span></div></div>' +
      '<div class="rij" style="justify-content:center"><button class="knop oranje groot" id="lsNog">Nog een ronde</button><button class="knop zacht" id="lsThuis">Naar het overzicht</button></div></div></div>';
    $('#lsNog').onclick = () => go('luister'); $('#lsThuis').onclick = () => go('home'); $('#lsNog').focus(); sterFeest(); checkMedailles();
  };
  toon();
}
// ---------- Zelf schrijven (vanaf niveau 6) ----------
const schrijfOpen = () => lesKlaar('l28');
// Zelf nakijken met de gedeelde zelfcheck (regel Sander 12-12): de tekst staat alleen op dit scherm, wordt niet bewaard
// en telt niet mee. zcKoppel zet de getypte tekst in het vak van de zelfcheck (de knoppen koppelt zelfcheck.js zelf).
const SCHRIJF_CHECK = ['Elke zin begint met een hoofdletter.', 'Elke zin eindigt met een punt, vraagteken of uitroepteken.', 'Ik heb mijn tikfouten verbeterd.', 'Mijn tekst gaat over het onderwerp.'];
function zcKoppel(id, tekst) {
  const k = document.getElementById('zc-' + id); if (!k) return;
  const t = document.getElementById('zc-' + id + '-t');
  if (t) { t.value = tekst || ''; zcTel(id); }
}
function schSchrijf() {
  band('Training', 'Zelf schrijven', 'Typ twee minuten over een onderwerp, zonder voorbeeld.');
  document.body.dataset.scherm = 'typen';
  const ond = schud(SCHRIJF_ONDERWERPEN.filter(o => !o.vo || (typeof isVO === 'function' && isVO()))).slice(0, 3);
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Zelf schrijven</span><h2>Kies een onderwerp</h2></div></div><div class="kaart">' +
    '<p style="margin-top:0">Je typt twee minuten over het onderwerp. De klok start bij je eerste letter. Denk niet te lang na: gewoon typen wat in je opkomt.</p>' +
    '<div class="oefenrij">' + ond.map((o, i) => '<button class="spel" data-ond="' + i + '"><b>' + esc(o.t) + '</b><span>' + esc(o.hulp) + '</span></button>').join('') + '</div>' +
    '<p class="klein zacht">Je tekst blijft alleen op dit scherm. We bewaren hem niet en sturen hem nergens heen.</p></div></div>';
  knoppenTerug();
  document.querySelectorAll('[data-ond]').forEach(b => b.onclick = () => schrijven(ond[+b.dataset.ond]));
}
function schrijven(o) {
  const W = { start: 0, klok: 0, klaar: false };
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="swStop">← Ander onderwerp</button><div><span class="eyebrow">Zelf schrijven</span><h2>' + esc(o.t) + '</h2></div></div><div class="kaart">' +
    '<div class="typstat"><span class="klok" id="swKlok">' + klokTekst(SCHRIJF_SEC) + '</span><span><b id="swW">0</b> woorden</span></div>' +
    '<textarea id="swVak" class="eigenvak" rows="9" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier je tekst"></textarea></div></div>';
  const vak = $('#swVak'), telW = () => (vak.value.trim().match(/[A-Za-zÀ-ÿ0-9]+/g) || []).length;
  $('#swStop').onclick = () => { clearInterval(W.klok); go('schrijf'); };
  const einde = () => {
    if (W.klaar) return; W.klaar = true; clearInterval(W.klok); vak.readOnly = true;
    const tekens = vak.value.trim().length, woorden = telW(), apm = apmVan(tekens, SCHRIJF_SEC * 1000), tekst = vak.value;
    vak.value = '';   // niets bewaren: de tekst staat alleen nog even op het scherm om zelf na te kijken
    const d = vandaag(); S.tijd[d] = (S.tijd[d] || 0) + SCHRIJF_SEC; S.schrijf = (S.schrijf || 0) + 1; S.schrijfMax = Math.max(S.schrijfMax || 0, woorden);
    punten(Math.round(tekens / 8)); rondeKlaar(); bewaar();
    gezinEvent({ t: 'item', soort: 'schrijf', goed: true, sec: SCHRIJF_SEC, apm, nk: 100 });
    app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Zelf schrijven · ' + esc(o.t) + '</span><h1>Tijd is om!</h1><div class="cijfers"><div><b>' + woorden + '</b><span>woorden</span></div><div><b>' + apm + '</b><span>aanslagen per minuut' + wpmZin(apm) + '</span></div></div>' +
      '<p class="klein zacht">Zelf bedenken én typen gaat langzamer dan overtypen. Dat is normaal. Je tekst is niet bewaard.</p>' +
      '<div class="rij" style="justify-content:center"><button class="knop oranje groot" id="swNog">Nog een onderwerp</button><button class="knop zacht" id="swThuis">Naar het overzicht</button></div></div>' +
      (tekst.trim() ? zcHtml('schrijf', { vraag: 'Kijk je tekst zelf na', checklist: SCHRIJF_CHECK }) : '') + '</div>';
    zcKoppel('schrijf', tekst);
    $('#swNog').onclick = () => go('schrijf'); $('#swThuis').onclick = () => go('home'); $('#swNog').focus(); sterFeest(); checkMedailles();
  };
  vak.addEventListener('input', () => {
    $('#swW').textContent = telW();
    if (!W.start && vak.value) { W.start = Date.now(); W.klok = setInterval(() => { const over = Math.max(0, SCHRIJF_SEC * 1000 - (Date.now() - W.start)); const k = $('#swKlok'); if (k) k.textContent = klokTekst(Math.ceil(over / 1000)); if (over <= 0) einde(); }, 250); }
  });
  W.einde = einde; TYP = { stop: () => { W.klaar = true; clearInterval(W.klok); }, verwerk: () => { }, W };
  vak.focus();
}
