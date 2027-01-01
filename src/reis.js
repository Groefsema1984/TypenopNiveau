/* ===== De typreis: vrijspelen, niveautoetsen, trainingen, medailles en twee doelgroepen =====
   Didactiek (zie VERANTWOORDING.md): eerst nauwkeurig, dan vlot; korte rondes verspreid over dagen;
   wat fout gaat komt vaker terug (adaptief) en wat je kent komt op tijd terug (gespreide herhaling). */

// ---------- doelgroep: basisschool (po) of middelbare school en volwassenen (vo) ----------
const isVO = () => S.doelgroep === 'vo';
const tg = (po, vo) => isVO() ? vo : po;

// ---------- vrijspelen ----------
// Een les gaat open als de vorige les gehaald is. Een nieuw niveau gaat open met de niveautoets van het vorige niveau.
// In de ouderhoek kan alles open (voor wie al een beetje kan typen).
function eersteVanNiveau(nv) { return LESSEN.find(l => l.nv === nv); }
function lessenVan(nv) { return LESSEN.filter(l => l.nv === nv); }
function lesOpen(id) {
  if (S.open) return true;
  const l = LES[id]; if (l.i === 0) return true;
  const vorige = LESSEN[l.i - 1];
  if (!lesKlaar(vorige.id)) return false;
  if (l.nv !== vorige.nv && NIVEAUTOETS[vorige.nv]) return ntGehaald(vorige.nv);
  return true;
}
function niveauOpen(nv) { return lesOpen(eersteVanNiveau(nv).id); }

// ---------- niveautoetsen ----------
// Na elk niveau (behalve het laatste, dat eindigt met het eindexamen) een toets zonder toetsenbord op het scherm.
const NIVEAUTOETS = {};
for (const nv of NIVEAUS) {
  if (nv.nr === NIVEAUS.length) continue;
  const ls = lessenVan(nv.nr).filter(l => !l.sneltoets), laatste = ls[ls.length - 1];
  NIVEAUTOETS[nv.nr] = { nv: nv.nr, na: laatste.id, apm: laatste.doel, nk: 92, hulp: nv.nr === 1 ? 'pauze' : 'nooit' };
}
function ntGehaald(nv) { return !!(S.nt[nv] && S.nt[nv].ok); }
// medailles tellen alleen echt gemaakte niveautoetsen, niet de niveaus die de instaptoets overslaat
function ntZelf(nv) { return ntGehaald(nv) && !S.nt[nv].instap; }
function ntOpen(nv) { return S.open || lessenVan(nv).every(l => lesKlaar(l.id)); }
function ntTekst(nv) { return inRonde(() => ntTekstRonde(nv)); }
function ntTekstRonde(nv) {
  const set = bekend(NIVEAUTOETS[nv].na);
  if (nv <= 3) return mix(set, '', 120) + (zinnenMet(set).length >= 3 ? ' ' + zinnenTekst(set, 60) : '');
  if (nv === 6) return tekstVoor(6).tekst;
  // de toets van een niveau toetst ook de nieuwe tekens van dat niveau (kwaliteitscontrole 1-1-2027: niveau 5 had vaak geen cijfer)
  const nieuw = [...new Set(lessenVan(nv).filter(l => !l.sneltoets).flatMap(l => [...l.nieuw]))].filter(c => set.has(c));
  return vulNieuw(zinnenTekst(set, 180), nieuw, set);
}
function ntResultaat(nv, r) {
  const t = NIVEAUTOETS[nv], o = S.nt[nv] || (S.nt[nv] = { ok: false, apm: 0, nk: 0, n: 0 });
  const ok = r.nk >= t.nk && r.apm >= apmDoel(t.apm); const nieuw = ok && !o.ok;
  o.n++; o.apm = Math.max(o.apm, r.apm); o.nk = Math.max(o.nk, r.nk); if (ok) { o.ok = true; o.t = Date.now(); delete o.instap; }
  gezinEvent({ t: 'niveautoets', nv, apm: r.apm, nk: r.nk, ok }); bewaar();
  return { ok, nieuw };
}

// ---------- vaardigheid per toets en per niveau ----------
function letterToetsen(set) { return [...set].filter(c => /[a-z0-9;,.\/]/.test(c)); }
function nieuwVan(nv) { return new Set(lessenVan(nv).flatMap(l => [...l.nieuw]).filter(c => c !== ' ' && c !== '\n')); }
// vaardigheid van een niveau: gemiddelde beheersing van de toetsen van dat niveau (niveau 6 en 7: snelheid en lessen)
function niveauVaardigheid(nv) {
  const ts = [...nieuwVan(nv)];
  if (!ts.length) { const ls = lessenVan(nv); return Math.round(100 * ls.reduce((a, l) => a + lesSterren(l.id), 0) / (3 * ls.length)); }
  return Math.round(ts.reduce((a, t) => a + beheersing(t), 0) / ts.length);
}
function teHerhalen() { return letterToetsen(mijnTekens()).filter(moetHerhalen); }

// ---------- trainingen ----------
function herhaalTekst(lengte) {
  const set = mijnTekens(); let doel = teHerhalen().sort((a, b) => lastig(b) - lastig(a)).slice(0, 5);
  if (doel.length < 2) doel = zwaksteToetsen(set, 4);
  return { doel, tekst: mix(set, doel, lengte || 140) };
}
// foutloos typen: korte regels; één fout en de regel begint opnieuw
function foutloosRegel() {
  const set = mijnTekens(), zs = zinnenMet(set).filter(z => z.length <= 70 && z.length >= 18);
  return zs.length >= 3 ? kies(zs) : mix(set, zwaksteToetsen(set, 3), 40);
}
const FOUTLOOS_DOEL = 5;
// snelheidstrainer: race tegen de haas, die net iets sneller is dan jij
function haasTempo() {
  const vl = volgendeLes(), recent = S.tests.slice(-5).map(x => x.apm), best = recent.length ? Math.max(...recent) : 0;
  const basis = Math.max(best, vl ? vl.doel : 120, 20);
  return Math.round(basis * (1.05 + .05 * Math.min(4, S.haas || 0)));
}
function haasTekst() {
  const set = mijnTekens(); if (heeftShift(set) && set.has('.')) return zinnenTekst(set, 160);
  // alleen echte woorden: bij tempo-training geen losse lettercombinaties
  const ws = schud(woordenMet(set).filter(w => w.length >= 2)); if (ws.length < 8) return mix(set, '', 120);
  let s = ''; for (const w of ws) { if (s.length >= 120) break; s += (s ? ' ' : '') + w; } return s;
}

// ---------- reeks: dagen op rij geoefend ----------
function reeks() {
  let n = 0; const d = new Date();
  if (!S.dag[vandaag(d)]) d.setDate(d.getDate() - 1);
  while (S.dag[vandaag(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---------- medailles ----------
const MEDAILLES = [
  { id: 'start', po: 'Eerste stap', vo: 'Gestart', uitleg: 'Je eerste les gehaald', ok: () => LESSEN.some(l => lesKlaar(l.id) && !S.les[l.id].instap) },
  { id: 'instap', po: 'Ingestapt', vo: 'Ingestapt', uitleg: 'De instaptoets gedaan en op je eigen niveau begonnen', ok: () => !!(S.instap && S.instap.nv > 0) },
  { id: 'thuis', po: 'Thuisrij-held', vo: 'Thuisrij', uitleg: 'Niveautoets 1 gehaald', ok: () => ntZelf(1) },
  { id: 'abc', po: 'Alfabet-kampioen', vo: 'Alle letters', uitleg: 'Niveautoets 3 gehaald: alle letters blind', ok: () => ntZelf(3) },
  { id: 'shift', po: 'Hoofdletter-meester', vo: 'Hoofdletters en leestekens', uitleg: 'Niveautoets 4 gehaald', ok: () => ntZelf(4) },
  { id: 'cijfers', po: 'Cijferkoning', vo: 'Cijfers', uitleg: 'Niveautoets 5 gehaald', ok: () => ntZelf(5) },
  { id: 'vlot', po: 'Vlotte vingers', vo: 'Vlot typen', uitleg: 'Niveautoets 6 gehaald', ok: () => ntZelf(6) },
  { id: 'foutloos', po: 'Foutloos!', vo: 'Foutloos', uitleg: FOUTLOOS_DOEL + ' regels achter elkaar zonder één fout', ok: () => (S.foutloos || 0) >= FOUTLOOS_DOEL },
  { id: 'haas', po: 'Haas verslagen', vo: 'Tempo gehaald', uitleg: 'De snelheidstrainer gewonnen', ok: () => (S.haas || 0) >= 1 },
  { id: 'haas5', po: 'Supersnelle haas', vo: 'Vijf keer tempo gehaald', uitleg: 'Vijf keer de snelheidstrainer gewonnen', ok: () => (S.haas || 0) >= 5 },
  { id: 'reeks3', po: 'Drie oefendagen', vo: 'Drie oefendagen', uitleg: 'Op drie verschillende dagen geoefend', ok: () => (S.reeksMax || 0) >= 3 || dagenGeoefend() >= 3 },
  { id: 'reeks7', po: 'Zeven oefendagen', vo: 'Zeven oefendagen', uitleg: 'Op zeven verschillende dagen geoefend', ok: () => (S.reeksMax || 0) >= 7 || dagenGeoefend() >= 7 },
  { id: 'herhaal', po: 'Niets vergeten', vo: 'Herhaling', uitleg: 'Vijf herhalingsrondes gedaan', ok: () => (S.herhaald || 0) >= 5 },
  { id: 'letters', po: 'Lettermeester', vo: 'Alle letters vlot', uitleg: 'Alle 26 letters minstens 80% vaardig', ok: () => [...'abcdefghijklmnopqrstuvwxyz'].every(t => beheersing(t) >= 80) },
  { id: 'apm100', po: '100 per minuut', vo: '100 aanslagen per minuut', uitleg: '100 aanslagen per minuut in de snelheidstest', ok: () => S.tests.some(x => x.apm >= 100 && x.nk >= 90) },
  { id: 'apm150', po: '150 per minuut', vo: '150 aanslagen per minuut', uitleg: '150 aanslagen per minuut in de snelheidstest', ok: () => S.tests.some(x => x.apm >= 150 && x.nk >= 90) },
  { id: 'apm200', po: '200 per minuut', vo: '200 aanslagen per minuut', uitleg: '200 aanslagen per minuut in de snelheidstest', ok: () => S.tests.some(x => x.apm >= 200 && x.nk >= 90) },
  { id: 'echt5', po: 'Zelf verbeterd', vo: 'Echt typen', uitleg: 'Vijf rondes Echt typen gedaan', ok: () => (S.echt || 0) >= 5 },
  { id: 'luister5', po: 'Goed geluisterd', vo: 'Luistertypen', uitleg: 'Vijf rondes Luistertypen gedaan', ok: () => (S.luister || 0) >= 5 },
  { id: 'schrijf100', po: 'Schrijver', vo: 'Zelf geschreven', uitleg: '100 woorden in één keer Zelf schrijven', ok: () => (S.schrijfMax || 0) >= 100 },
  { id: 'dipA', po: 'Diploma A', vo: 'Certificaat A', uitleg: 'Typdiploma A gehaald', ok: () => !!S.diplomas.A },
  { id: 'dipB', po: 'Diploma B', vo: 'Certificaat B', uitleg: 'Typdiploma B gehaald', ok: () => !!S.diplomas.B },
  { id: 'dipC', po: 'Blind typen!', vo: 'Eindexamen blind typen', uitleg: 'Het eindexamen (diploma C) gehaald', ok: () => !!S.diplomas.C },
];
function medailleNaam(m) { return isVO() ? m.vo : m.po; }
// controleer na elke ronde; nieuwe medailles krijgen een melding
function checkMedailles() {
  S.reeksMax = Math.max(S.reeksMax || 0, reeks());
  const nieuw = MEDAILLES.filter(m => !S.medailles[m.id] && m.ok());
  for (const m of nieuw) S.medailles[m.id] = Date.now();
  if (nieuw.length) { bewaar(); nieuw.forEach((m, i) => setTimeout(() => { toast(tg('Nieuwe medaille: ', 'Behaald: ') + medailleNaam(m)); piep('ster'); }, 600 + i * 2600)); }
  return nieuw;
}

// ---------- "Klopt er iets niet in deze tekst?" (zie KWALITEIT.md) ----------
// Een melding gaat als event mee met de gewone opslag in de ouderomgeving (alleen als de app gekoppeld is).
// Geen vrije tekst, geen persoonsgegevens: alleen de tekst, de les en de reden.
const MELD_REDENEN = [['taal', 'Er staat een spelfout in de tekst'], ['teken', 'Er staat een teken in dat ik nog niet geleerd heb'], ['uitleg', 'De uitleg over de vingers klopt niet'], ['anders', 'Iets anders klopt niet']];
const meldKan = () => true;   // sinds 14-12 voor iedereen, ook zonder koppeling
// vraagcode van een tekst: 'ty:' + korte hash, zodat meldingen over dezelfde tekst in het maandrapport samenkomen
function meldCode(t) { t = String(t || ''); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return 'ty:' + (h >>> 0).toString(36); }
// Meldknop zonder koppeling (Sander 14-12-2026, thread 20): voor elk kind en elke ouder, ook in de demo. Gekoppeld gaat
// de melding zoals altijd mee met de opslag; zonder koppeling anoniem naar de server. Geen tekstveld, geen account,
// niets wat het kind intypt: alleen app, vraagcode, vaste reden en de vraag zoals de app hem toonde.
function meldAnoniem(m) {
  const basis = (typeof GEZIN !== 'undefined' && GEZIN && GEZIN.url) ? GEZIN.url.replace(/\/$/, '') : 'https://pgdnappzbdlukhtjpkhk.supabase.co';
  const d = { actie: 'melding', app: typeof GEZIN_APP !== 'undefined' ? GEZIN_APP : (typeof GEZIN !== 'undefined' && GEZIN && GEZIN.app) || 'onbekend' };
  ['vc', 'sj', 'ld', 'niv', 'reden', 'vraag', 'opties'].forEach(k => { if (m[k] != null && m[k] !== '') d[k] = String(m[k]); });
  try { fetch(basis + '/functions/v1/teller', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), keepalive: true }).catch(() => {}); } catch (e) {}
}
function meldVerstuur(e) {
  if (typeof S !== 'undefined' && S && S.gezin && typeof gezinEvent === 'function') { gezinEvent(e); if (typeof bewaar === 'function') bewaar(); }
  else meldAnoniem(e);
}
function meldKnop(houder, tekst, waar) {
  if (!meldKan() || !houder) return;
  const v = document.createElement('div'); v.className = 'meldvak';
  const dicht = () => { v.innerHTML = '<button type="button" class="knop zacht klein meldopen">Klopt er iets niet in deze tekst?</button>'; v.querySelector('.meldopen').onclick = open; };
  const open = () => {
    v.innerHTML = '<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>' + MELD_REDENEN.map(([k, t], i) => '<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="' + k + '"' + (i ? '' : ' checked') + '> ' + t + '</label>').join('') +
      '<div class="rij" style="margin-top:12px;gap:8px"><button type="button" class="knop klein meldstuur">Versturen</button><button type="button" class="knop zacht klein meldterug">Annuleren</button></div></div>';
    v.querySelector('.meldterug').onclick = dicht;
    v.querySelector('.meldstuur').onclick = () => {
      const r = v.querySelector('input[name="meldReden"]:checked');
      meldVerstuur({ t: 'melding', vc: meldCode(tekst), ld: waar || '', reden: r ? r.value : 'taal', vraag: String(tekst || '').slice(0, 400) });
      v.innerHTML = '<p class="klein zacht" style="margin:0">Dank je! We kijken deze tekst na.</p>';
    };
  };
  dicht(); houder.appendChild(v);
}
