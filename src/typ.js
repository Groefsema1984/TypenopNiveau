/* ===== Toetsenbord op het scherm, handen en de typmachine ===== */
const VKLEUR = ['v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'];
function toetsenbordHTML(nadruk) {
  const n = new Set(nadruk || []);
  const toets = (id, label, b, v, extra) => '<span class="toets ' + VKLEUR[v] + (n.has(id) ? ' nieuw' : '') + (extra || '') + '" data-k="' + esc(id) + '" style="flex:' + b + ' 1 0">' + label + '</span>';
  let h = '<div class="tb" aria-hidden="true">';
  for (const r of RIJEN) {
    h += '<div class="tbrij">';
    if (Array.isArray(r.links)) h += toets(r.links[0], r.links[1], r.links[2], r.links[3], ' mod');
    for (const [laag, hoog, v, b] of r.keys) {
      const label = /[a-z]/.test(laag) ? laag.toUpperCase() : '<small>' + esc(hoog) + '</small>' + esc(laag);
      h += toets(laag, label, b || 1, v, (laag === 'f' || laag === 'j' ? ' streep' : '') + (THUIS[laag] !== undefined ? ' thuis' : ''));
    }
    if (r.rechts) h += toets(r.rechts[0], r.rechts[1], r.rechts[2], r.rechts[3], ' mod');
    h += '</div>';
  }
  h += '<div class="tbrij">' + toets('CtrlL', 'Ctrl', 1.5, 0, ' mod') + toets('Fn', '', 1.25, 0, ' mod leeg') + toets('AltL', 'Alt', 1.25, 0, ' mod') + toets(' ', '', 6.5, 8, ' spatie') + toets('AltR', 'Alt', 1.25, 7, ' mod') + toets('CtrlR', 'Ctrl', 1.5, 7, ' mod') + toets('x2', '', 1.75, 7, ' mod leeg') + '</div>';
  return h + '</div>';
}
function handenSVG() {
  // twee eenvoudige handen; elke vinger heeft de kleur van zijn toetsen
  const vinger = (x, y, h, v, hoek) => '<rect class="vg ' + VKLEUR[v] + '" data-v="' + v + '" x="' + (x - 9) + '" y="' + y + '" width="18" height="' + h + '" rx="9" transform="rotate(' + (hoek || 0) + ' ' + x + ' ' + (y + h) + ')"/>';
  const hand = (sp, dx) => {
    const X = x => sp ? dx + 200 - x : dx + x;
    const vs = sp ? [7, 6, 5, 4] : [0, 1, 2, 3];
    return '<g>' + '<path class="palm" d="M' + X(30) + ' 92 Q' + X(28) + ' 150 ' + X(70) + ' 160 L' + X(130) + ' 160 Q' + X(165) + ' 150 ' + X(160) + ' 92 Z"/>' +
      vinger(X(40), 44, 58, vs[0], sp ? 6 : -6) + vinger(X(70), 22, 76, vs[1], sp ? 2 : -2) + vinger(X(100), 14, 84, vs[2]) + vinger(X(130), 24, 74, vs[3], sp ? -3 : 3) +
      vinger(X(172), 96, 46, 8, sp ? -52 : 52) + '</g>';
  };
  return '<svg class="handen" viewBox="0 0 440 170" aria-hidden="true">' + hand(false, 0) + hand(true, 240) + '</svg>';
}
function markeer(houder, t, aan) {
  if (!houder) return;
  houder.querySelectorAll('.toets.doel,.vg.doel').forEach(x => x.classList.remove('doel'));
  if (!aan || t == null) return;
  const x = TEKEN[t]; if (!x) return;
  const k = houder.querySelector('.toets[data-k="' + CSS.escape(x.k) + '"]'); if (k) k.classList.add('doel');
  const sh = shiftVoor(t); if (sh) { const s = houder.querySelector('.toets[data-k="' + sh + '"]'); if (s) s.classList.add('doel'); }
  houder.querySelectorAll('.vg[data-v="' + x.v + '"]' + (sh ? ',.vg[data-v="' + (sh === 'ShiftL' ? 0 : 7) + '"]' : '')).forEach(v => v.classList.add('doel'));
}
function tekenHTML(c) { return c === ' ' ? '<span class="c sp"> </span>' : c === '\n' ? '<span class="c nl">↵</span><br>' : '<span class="c">' + esc(c) + '</span>'; }

// ---------- de typmachine ----------
// opt: { hulp: 'altijd'|'pauze'|'nooit', seconden, klaar(resultaat), kop }
let TYP = null;
function typSessie(houder, tekst, opt) {
  stopTyp();
  opt = opt || {};
  const hulp = opt.hulp || S.hulp || 'altijd';
  houder.innerHTML = '<div class="typvak' + (hulp === 'nooit' ? ' blind' : '') + '">' +
    '<div class="typstat"><span><b id="tsApm">0</b> aanslagen per minuut</span><span><b id="tsNk">100</b>% goed</span>' + (opt.haas ? '<span class="haasstat" title="Het tempo van de haas">Haas: <b>' + opt.haas + '</b></span>' : '') + (opt.foutloos ? '<span class="haasstat">Eén fout = opnieuw</span>' : '') + (opt.seconden ? '<span class="klok" id="tsKlok">' + klokTekst(opt.seconden) + '</span>' : '<span class="zacht" id="tsVoort">0%</span>') + '</div>' +
    '<div class="typtekst" id="tt" tabindex="-1">' + [...tekst].map(tekenHTML).join('') + '</div>' +
    '<div class="typhint" id="tsHint"></div>' +
    '<div class="typhulp" id="tsHulp"' + (hulp === 'nooit' ? ' hidden' : '') + '>' + toetsenbordHTML() + handenSVG() + '</div>' +
    '<textarea id="vang" class="vang" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier"></textarea>' +
    '<button class="weg" id="tsFocus" hidden>Klik hier en typ verder</button></div>';
  const spans = [...houder.querySelectorAll('#tt .c')], vang = houder.querySelector('#vang'), tt = houder.querySelector('#tt');
  const hulpvak = houder.querySelector('#tsHulp'), hint = houder.querySelector('#tsHint'), knopFocus = houder.querySelector('#tsFocus');
  if (typeof toetsenbordMelding === 'function') toetsenbordMelding(houder, vang);
  const T = TYP = { tekst, i: 0, dt: [], kijk: 0, kijkKans: 0, kijkT: [], fout: new Set(), start: 0, laatste: 0, misslagen: 0, klaar: false, stil: null, klok: null, mis: new Set(), verbeterd: 0, ft: {}, fs: {} };
  const toonHulp = (direct) => {
    clearTimeout(T.stil);
    const t = tekst[T.i];
    if (hulp === 'altijd' || direct) markeer(hulpvak, t, true); else markeer(hulpvak, t, false);
    if (hulp === 'pauze' && !direct) T.stil = setTimeout(() => markeer(hulpvak, tekst[T.i], true), 1500);
  };
  const zetHuidig = () => {
    spans.forEach(s => s.classList.remove('nu')); const s = spans[T.i]; if (!s) return; s.classList.add('nu');
    const top = s.offsetTop - tt.offsetTop; if (top > tt.scrollTop + tt.clientHeight - 60 || top < tt.scrollTop) tt.scrollTop = Math.max(0, top - 40);
  };
  const stats = () => {
    const nu = T.klaar ? T.laatste : Date.now(), ms = T.start ? nu - T.start : 0;
    const netto = () => Math.max(0, T.i - (opt.netto ? T.mis.size : 0));   // netto: rode letters die je niet verbeterde tellen niet mee
    const apm = T.start && T.i > 2 ? apmVan(netto(), ms) : 0;
    const gedaan = Math.min(tekst.length, T.i + (T.fout.has(T.i) ? 1 : 0)), fouten = [...T.fout].filter(i => i < gedaan).length,
      blijft = opt.netto ? [...T.mis].filter(i => i < gedaan).length : 0,   // netto: een fout die je laat staan telt dubbel
      nk = gedaan ? Math.max(0, Math.round(100 * (gedaan - fouten - blijft) / gedaan)) : 100;
    return { apm, nk, ms, tekens: T.i, misslagen: T.misslagen, lengte: tekst.length, kijk: T.kijk, kijkKans: T.kijkKans, kijkToetsen: T.kijkT.slice(), verbeterd: T.verbeterd, open: T.mis.size, lastig: lastigeToetsen(tekst, T.fout) };
  };
  const toonStats = () => { const s = stats(); houder.querySelector('#tsApm').textContent = s.apm; houder.querySelector('#tsNk').textContent = s.nk; const v = houder.querySelector('#tsVoort'); if (v) v.textContent = Math.round(100 * T.i / tekst.length) + '%'; };
  const einde = () => {
    if (T.klaar) return; T.klaar = true; clearInterval(T.klok); clearTimeout(T.stil);
    if (!T.laatste) T.laatste = Date.now();
    if (opt.seconden && T.start) T.laatste = Math.min(T.laatste, T.start + opt.seconden * 1000);
    clearInterval(T.haasKlok);
    const s = stats();
    if (opt.seconden && T.start) { s.ms = opt.seconden * 1000; s.apm = apmVan(Math.max(0, T.i - (opt.netto ? T.mis.size : 0)), s.ms); }
    if (opt.haas) s.haasWint = !(T.i >= tekst.length && s.ms <= tekst.length / opt.haas * 60000);
    const d = vandaag(); S.tijd[d] = (S.tijd[d] || 0) + Math.round(s.ms / 1000);
    // groeilijn voor ouders: de hoogste snelheid van vandaag (alleen een getal per dag)
    if (T.start && s.ms >= 20000 && s.nk >= 85 && s.apm > 0) { S.apmDag = S.apmDag || {}; S.apmDag[d] = Math.max(S.apmDag[d] || 0, s.apm); }
    if (T.start) pauzeCheck(s.ms);   // na 20 minuten typen: even pauze (extra.js)
    if (T.start) gezinEvent({ t: 'item', soort: opt.soort || 'typ', goed: s.nk >= 90, sec: Math.round(s.ms / 1000), apm: s.apm, nk: s.nk });
    if (T.start) { const fe = foutEvent(T.ft, T.fs, opt); if (fe) gezinEvent(fe); }   // foutenanalyse ouderaccount: alleen vaste woorden
    bewaar();
    vang.blur(); markeer(hulpvak, null);
    if (opt.klaar) opt.klaar(s);
  };
  const verwerk = (ch) => {
    if (T.klaar) return;
    if (ch === '\r') ch = '\n'; if (ch === ' ') ch = ' ';
    if (ch === '‘' || ch === '’') ch = "'"; if (ch === '“' || ch === '”') ch = '"';
    const nu = Date.now(); if (!T.start) { T.start = nu; T.laatste = nu; if (opt.seconden) T.klok = setInterval(tik, 250); if (opt.haas) T.haasKlok = setInterval(haasStap, 100); }
    if (T.i >= tekst.length) return;   // tekst is op (echt typen met rode letters): alleen Backspace werkt nog
    const verwacht = tekst[T.i];
    // dode toets (accenten): eerst ' " of `, dan de letter. Komt het teken los binnen, dan wachten we op de letter.
    const acc = TEKEN[verwacht] && TEKEN[verwacht].accent;
    if (acc && !T.dood && ch === acc.dood) { T.dood = true; return; }
    if (acc && T.dood && ch === acc.basis) ch = verwacht;
    T.dood = false;
    if (ch === verwacht) {
      const dt = nu - T.laatste; T.dt[T.i] = dt;
      kijkMeet(T, verwacht, dt);   // kijkmeter: lange aarzeling bij een bekende toets (extra.js); vóór noteerToets
      noteerToets(verwacht, !T.fout.has(T.i), dt); T.laatste = nu;
      lpMeet(tekst, T.i, T.dt, T.fout);   // Nederlandse letterparen (extra.js)
      const s = spans[T.i]; s.classList.add(T.fout.has(T.i) ? 'fx' : 'ok'); s.classList.remove('mis');
      T.i++; hint.textContent = '';
      if (T.i >= tekst.length) { if (opt.echt && T.mis.size) { hint.textContent = 'Er staan nog rode letters in je tekst. Ga terug met Backspace en verbeter ze.'; toonStats(); return; } toonStats(); einde(); return; }
      zetHuidig(); toonHulp(false);
    } else {
      if (!T.fout.has(T.i)) { T.fout.add(T.i); noteerToets(verwacht, false, 0); const ft = foutType(verwacht, ch), fs = foutSoort(verwacht, ch); T.ft[ft] = (T.ft[ft] || 0) + 1; if (fs) T.fs[fs] = (T.fs[fs] || 0) + 1; }
      if (opt.echt) {   // "Echt typen": de fout blijft rood staan en je typt door; verbeteren doe je zelf met Backspace
        T.misslagen++; T.mis.add(T.i); const s = spans[T.i]; s.classList.add('echtfout'); piep('fout'); T.i++;
        hint.textContent = 'Rode letter? Ga terug met Backspace en verbeter hem.';
        if (T.i >= tekst.length) hint.textContent = 'Er staan nog rode letters in je tekst. Ga terug met Backspace en verbeter ze.';
        else { zetHuidig(); toonHulp(false); }
        toonStats(); return;
      }
      if (opt.foutloos) { T.misslagen++; spans[T.i].classList.add('mis'); piep('fout'); hint.innerHTML = esc(uitlegToets(verwacht) || ''); T.klaar = true; clearInterval(T.haasKlok); vang.blur(); markeer(hulpvak, null); bewaar(); if (opt.mis) setTimeout(() => opt.mis(stats()), 700); return; }
      T.misslagen++; const s = spans[T.i]; s.classList.remove('mis'); void s.offsetWidth; s.classList.add('mis');
      piep('fout');
      hint.innerHTML = esc(uitlegToets(verwacht) || '');
      if (hulp !== 'altijd') { hulpvak.hidden = false; toonHulp(true); }
    }
    toonStats();
  };
  const terug = () => {   // Backspace in "Echt typen": één teken terug; was het rood, dan telt het als verbeterd
    if (T.klaar || !T.i) return; T.dood = false; T.i--; const s = spans[T.i];
    if (T.mis.delete(T.i)) T.verbeterd++; s.classList.remove('ok', 'fx', 'echtfout'); hint.textContent = ''; zetHuidig(); toonHulp(false); toonStats();
  };
  const haasStap = () => {
    if (T.klaar) return; const p = Math.min(tekst.length - 1, Math.floor((Date.now() - T.start) / 60000 * opt.haas));
    if (p !== T.haasPos) { if (spans[T.haasPos]) spans[T.haasPos].classList.remove('haas'); T.haasPos = p; spans[p].classList.add('haas'); }
  };
  const tik = () => {
    const over = Math.max(0, opt.seconden * 1000 - (Date.now() - T.start));
    const k = houder.querySelector('#tsKlok'); if (k) k.textContent = klokTekst(Math.ceil(over / 1000));
    toonStats(); if (over <= 0) einde();
  };
  vang.addEventListener('input', e => { if (e.isComposing) return; const v = vang.value; vang.value = ''; for (const c of v) verwerk(c); });
  vang.addEventListener('compositionend', () => { const v = vang.value; vang.value = ''; for (const c of v) verwerk(c); });
  vang.addEventListener('keydown', e => { if (e.key === 'Tab') e.preventDefault(); if (e.key === 'Escape' && opt.stop) opt.stop();
    if (e.key === 'Backspace' && opt.echt) { e.preventDefault(); terug(); } });
  const focus = () => { if (!T.klaar) { try { vang.focus({ preventScroll: true }); } catch (e) { vang.focus(); } } };
  vang.addEventListener('blur', () => { if (!T.klaar && TYP === T) knopFocus.hidden = false; });
  vang.addEventListener('focus', () => { knopFocus.hidden = true; });
  houder.querySelector('.typvak').addEventListener('click', focus);
  const losAf = losToetsenbord(vang, () => !T.klaar && TYP === T, c => verwerk(c), opt.echt ? () => terug() : null);
  T.focus = focus; T.stop = () => { T.klaar = true; losAf(); clearInterval(T.klok); clearTimeout(T.stil); clearInterval(T.haasKlok); };
  T.verwerk = verwerk; T.stats = stats; T.terug = terug;
  zetHuidig(); toonHulp(false); setTimeout(focus, 30);
  // lukte de focus niet (iPad), toon dan meteen de knop om in het typvak te tikken
  setTimeout(() => { if (!T.klaar && TYP === T && document.activeElement !== vang) knopFocus.hidden = false; }, 400);
  return T;
}
// Los toetsenbord op de iPad (12-12): Safari op iPad zet de focus niet vanzelf in het verborgen typvak
// (alleen na een tik). Dan komen de toetsen van een los toetsenbord (iPad Pro, Magic Keyboard) nergens aan.
// Vangnet: een toets die niet in het typvak landt, verwerken we hier, en daarna zetten we de focus alsnog goed.
function losToetsenbord(vang, actief, teken, terug) {
  const f = e => {
    if (!actief() || document.activeElement === vang || e.isComposing || e.ctrlKey || e.metaKey) return;
    const el = document.activeElement, tag = el && el.tagName;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (el && el.isContentEditable)) return;
    if (/^(BUTTON|A)$/.test(tag) && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.key.length === 1 || e.key === 'Enter') { e.preventDefault(); teken(e.key === 'Enter' ? '\n' : e.key); }
    else if (e.key === 'Backspace' && terug) { e.preventDefault(); terug(); }
    else return;
    try { vang.focus({ preventScroll: true }); } catch (x) { vang.focus(); }
  };
  document.addEventListener('keydown', f);
  return () => document.removeEventListener('keydown', f);
}
function stopTyp() { if (TUSSEN_AF) { TUSSEN_AF(); TUSSEN_AF = null; } if (TYP) { TYP.stop(); TYP = null; } }
function klokTekst(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

// ---------- sneltoetsen (les 35) ----------
function sneltoetsSessie(houder, items, klaar) {
  stopTyp();
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  // op een Mac, iPad en Chromebook is opnieuw doen Cmd/Ctrl + Shift + Z (niet + Y)
  if (mac || /CrOS/.test(navigator.userAgent || '')) items = items.map(it => it.k === 'y' ? { k: 'z', shift: true, wat: it.wat } : it);
  const combi = it => (mac ? '⌘ Cmd' : 'Ctrl') + (it.shift ? ' + Shift' : '') + ' + ' + it.k.toUpperCase();
  let i = 0, goed = 0, fout = 0, eerst = true; const start = Date.now();
  houder.innerHTML = '<div class="typvak"><div class="typstat"><span><b id="snN">0</b> van ' + items.length + '</span><span class="zacht">Houd ' + (mac ? 'Cmd (⌘)' : 'Ctrl') + ' ingedrukt en tik de letter</span></div>' +
    '<div class="snelvraag" id="snV"></div><div class="typhint" id="snH"></div>' + (sneltoetsApparaat() ? '<p class="klein zacht snelapparaat">' + esc(sneltoetsApparaat()) + '</p>' : '') + '<div class="typhulp">' + toetsenbordHTML() + '</div></div>';
  const vak = houder.querySelector('.typhulp');
  const toon = () => {
    const it = items[i]; houder.querySelector('#snN').textContent = i;
    houder.querySelector('#snV').innerHTML = '<b>' + esc(it.wat) + '</b><span>' + combi(it) + '</span>';
    vak.querySelectorAll('.doel').forEach(x => x.classList.remove('doel'));
    if (S.hulp !== 'nooit') { vak.querySelector('[data-k="CtrlL"]').classList.add('doel'); vak.querySelector('[data-k="' + it.k + '"]').classList.add('doel'); }
  };
  const luister = e => {
    if (!(e.ctrlKey || e.metaKey) || ['Control', 'Meta', 'Shift', 'Alt'].includes(e.key)) return;
    e.preventDefault(); const it = items[i];
    if ((e.key || '').toLowerCase() === it.k && (it.k !== 'z' || !!it.shift === e.shiftKey)) {
      if (eerst) goed++; i++; eerst = true; piep('tik'); houder.querySelector('#snH').textContent = '';
      if (i >= items.length) { document.removeEventListener('keydown', luister, true); TYP = null; klaar({ apm: 0, nk: Math.round(100 * goed / items.length), ms: Date.now() - start, tekens: items.length }); return; }
      toon();
    } else { if (eerst) fout++; eerst = false; piep('fout'); houder.querySelector('#snH').textContent = 'Dat was ' + (mac ? 'Cmd' : 'Ctrl') + ' + ' + (e.key || '').toUpperCase() + '. Voor ' + it.wat.toLowerCase() + ' is het ' + combi(it) + '.'; vak.querySelector('[data-k="' + it.k + '"]').classList.add('doel'); }
  };
  document.addEventListener('keydown', luister, true);
  TYP = { stop: () => document.removeEventListener('keydown', luister, true), verwerk: () => { } };
  toon();
}

// ---------- spel: woordenregen ----------
function regenSpel(houder, klaar) {
  stopTyp();
  const set = mijnTekens(); let ws = woordenMet(set).filter(w => w.length >= 2); if (ws.length < 8) ws = ws.concat(Array.from({ length: 12 }, () => drill([...set].filter(c => /[a-z]/.test(c)), 3).replace(/ /g, '')));
  // "minder beweging" aan: woorden vallen niet, maar staan stil en vervagen langzaam (Sander 11-12, ronde 5)
  const rustig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  houder.innerHTML = '<div class="regen"><div class="typstat"><span>Woorden <b id="rgP">0</b></span><span>Nog <b id="rgT">2:00</b></span><span class="zacht">' + (rustig ? 'Typ het woord voordat het verdwijnt' : 'Typ het woord voordat het de grond raakt') + '</span><button class="knop zacht klein" id="rgPauze" type="button">Pauze (Esc)</button></div><div class="regenveld' + (rustig ? ' rustig' : '') + '" id="rgV"><div class="rgpauze" id="rgPz" hidden><p>Pauze</p><button class="knop" id="rgVerder" type="button">Verder</button></div><div class="rgbuf" id="rgB"></div></div><textarea id="vang" class="vang" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier"></textarea><button class="weg" id="rgFocus" hidden>Klik hier en typ verder</button></div>';
  const veld = houder.querySelector('#rgV'), vang = houder.querySelector('#vang'), buf = houder.querySelector('#rgB');
  const G = { woorden: [], buf: '', punten: 0, speeltijd: 0, gemist: 0, tempo: 28, volgende: 0, t0: performance.now(), vorige: performance.now(), raak: 0, klaar: false, raf: 0 };
  const nieuwWoord = () => { const w = kies(ws); const el = document.createElement('span'); el.className = 'rgw'; el.textContent = w; el.style.left = (5 + Math.random() * 70) + '%'; veld.appendChild(el); if (rustig) el.style.top = (8 + Math.random() * 62) + '%'; G.woorden.push({ w, el, y: -30 }); };
  const stop = () => { if (G.klaar) return; G.klaar = true; cancelAnimationFrame(G.raf); vang.blur(); bewaar(); klaar({ punten: G.punten, woorden: G.raak, gemist: G.gemist }); };
  const stap = (nu) => {
    if (G.klaar || G.pauze) return; const dt = Math.min(100, nu - G.vorige) / 1000; G.vorige = nu;
    G.speeltijd += dt; const rest = Math.max(0, 120 - G.speeltijd); houder.querySelector('#rgT').textContent = Math.floor(rest / 60) + ':' + String(Math.floor(rest % 60)).padStart(2, '0'); if (rest <= 0) { stop(); return; }   // na twee minuten rustig klaar
    if (nu >= G.volgende) { nieuwWoord(); G.volgende = nu + Math.max(900, 2600 - G.raak * 60); }
    const h = veld.clientHeight;
    for (const x of G.woorden.slice()) {
      x.y += G.tempo * dt; if (rustig) x.el.style.opacity = String(Math.max(.15, 1 - .85 * Math.max(0, x.y) / (h - 40))); else x.el.style.transform = 'translateY(' + x.y + 'px)';
      if (x.y > h - 40) { x.el.remove(); G.woorden.splice(G.woorden.indexOf(x), 1); G.gemist++; }   // strenge variant: geen levens, een gemist woord verdwijnt gewoon
    }
    G.raf = requestAnimationFrame(stap);
  };
  const doelWoord = () => G.woorden.filter(x => x.w.startsWith(G.buf)).sort((a, b) => b.y - a.y)[0];
  const teken = c => {
    if (G.klaar) return; if (c === ' ' || c === '\n') { if (!G.buf) return; }
    const nieuw = G.buf + c; G.buf = nieuw;
    const d = doelWoord();
    if (!d) { G.buf = ''; piep('fout'); veld.classList.remove('mis'); void veld.offsetWidth; veld.classList.add('mis'); }
    G.woorden.forEach(x => x.el.classList.toggle('bezig', !!G.buf && x === d));
    if (d && d.w === G.buf) { d.el.remove(); G.woorden.splice(G.woorden.indexOf(d), 1); G.punten += d.w.length * 10; G.raak++; G.buf = ''; G.tempo = Math.min(45, 28 + G.raak * 0.8); piep('goed'); houder.querySelector('#rgP').textContent = G.raak; }
    buf.textContent = G.buf;
  };
  vang.addEventListener('input', e => { if (e.isComposing) return; const v = vang.value; vang.value = ''; for (const c of v) teken(c); });
  const pz = houder.querySelector('#rgPz');
  const pauze = () => { if (G.klaar || G.pauze) return; G.pauze = performance.now(); cancelAnimationFrame(G.raf); pz.hidden = false; houder.querySelector('#rgVerder').focus(); };
  const verder = () => { if (G.klaar || !G.pauze) return; const nu = performance.now(); G.volgende += nu - G.pauze; G.vorige = nu; G.pauze = 0; pz.hidden = true; vang.focus(); G.raf = requestAnimationFrame(stap); };
  houder.querySelector('#rgPauze').onclick = e => { e.stopPropagation(); pauze(); };
  houder.querySelector('#rgVerder').onclick = e => { e.stopPropagation(); verder(); };
  houder.querySelector('#rgVerder').addEventListener('keydown', e => { if (e.key === 'Escape') verder(); });
  vang.addEventListener('keydown', e => { if (e.key === 'Backspace') { G.buf = G.buf.slice(0, -1); buf.textContent = G.buf; } if (e.key === 'Tab') e.preventDefault(); if (e.key === 'Escape') { e.preventDefault(); pauze(); } });
  const knop = houder.querySelector('#rgFocus');
  vang.addEventListener('blur', () => { if (!G.klaar && !G.pauze) knop.hidden = false; });
  vang.addEventListener('focus', () => { knop.hidden = true; });
  houder.querySelector('.regen').addEventListener('click', () => { if (!G.pauze) vang.focus(); });
  const losAf = losToetsenbord(vang, () => !G.klaar && !G.pauze, teken, () => { G.buf = G.buf.slice(0, -1); buf.textContent = G.buf; });
  TYP = { stop: () => { G.klaar = true; losAf(); cancelAnimationFrame(G.raf); }, verwerk: c => { if (!G.pauze) teken(c); }, G, pauze, verder, rustig };
  vang.focus(); G.raf = requestAnimationFrame(stap);
}

// ---------- toetsenbordindeling (grote ronde 22-12) ----------
// De app gaat uit van QWERTY. Op AZERTY (België) of QWERTZ (Duitsland) klopt het teken wel, maar wijzen de vingerhint
// en het toetsenbord op het scherm een andere toets aan. We vergelijken de plek van de toets (e.code) met het teken (e.key);
// na drie keer verschil komt één melding. Er wordt niets bewaard of verstuurd.
const INDELING = { mis: 0, gemeld: false };
function indelingAnders(code, key) {
  const m = /^Key([A-Z])$/.exec(code || ''); if (!m || !key || key.length !== 1 || !/[a-z]/i.test(key)) return false;
  return m[1].toLowerCase() !== key.toLowerCase();
}
function indelingMeld() {
  if (INDELING.gemeld || typeof document === 'undefined' || !document.body) return; INDELING.gemeld = true;
  const d = document.createElement('div'); d.className = 'indelingmelding'; d.setAttribute('role', 'status');
  d.innerHTML = '<p><b>Je toetsenbord is geen QWERTY.</b> Typen op Niveau gebruikt de indeling QWERTY. Op jouw toetsenbord liggen sommige letters ergens anders. De vingerhints kloppen daarom niet. ' + tg('Vraag een volwassene om het toetsenbord op "Verenigde Staten (internationaal)" te zetten.', 'Zet het toetsenbord in de instellingen op "Verenigde Staten (internationaal)".') + '</p><button class="knop klein" type="button">Oké</button>';
  d.querySelector('button').onclick = () => d.remove();
  document.body.appendChild(d);
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('keydown', e => {
  if (INDELING.gemeld || e.ctrlKey || e.metaKey || e.altKey) return;
  if (indelingAnders(e.code, e.key)) { if (++INDELING.mis >= 3) indelingMeld(); }
}, true);
