// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// d = procent gehaalde lessen: Toetsen (niveau 1 t/m 5 van de typecursus), Vlot typen (6), Voor school (7).
// Niveau op de schaal 1 t/m 12 van Op Niveau, via de groep van elk cursusniveau (NIVEAUS): groep 5 = 3, groep 5-6 = 4,
// groep 6-7 = 5, groep 7-8 = 6, groep 8 en brugklas = 7. p = hoeveel lessen van dat niveau gehaald zijn.
const OPN_VAK = {
  id: 'typen', naam: 'Typen', niveaus: 7,
  OP: { 1: 3, 2: 4, 3: 4, 4: 5, 5: 5, 6: 6, 7: 7 },
  voortgang() {
    if (typeof S === 'undefined' || !S || !begonnen() || !S.les) return null;
    const pct = f => { const l = LESSEN.filter(f); return l.length ? 100 * l.filter(x => lesKlaar(x.id)).length / l.length : 0; };
    const d = [pct(l => l.nv <= 5), pct(l => l.nv === 6), pct(l => l.nv === 7)];
    const nivs = [...new Set(Object.values(this.OP))].sort((a, b) => a - b);
    const n = nivs.find(x => LESSEN.some(l => this.OP[l.nv] === x && !lesKlaar(l.id))) || nivs[nivs.length - 1];
    return { n, p: pct(l => this.OP[l.nv] === n), d, h: teHerhalen().length };
  },
  slim() { go('oefen'); },
  // Slimme Start deel 1 (herhalen): de herhalingsronde met toetsen die een tijdje niet geoefend zijn; anders slim oefenen
  herhaal() { if (teHerhalen().length) go('herhaal'); else go('oefen'); },
  // Slimme Start-blok (Sander 25-12): na een rondje met tijd over verder in Typen. Na de herhalingsronde slim oefenen
  // op je lastige toetsen; anders eerst nog klaarstaande herhaling, dan weer slim oefenen. Zie opnSlimNaTyp.
  verder(vorig) { if (!(vorig && vorig.fouten) && teHerhalen().length) go('herhaal'); else go('oefen'); },
  // Gratis proefles in de app (zie opnapp.js): les 1 zonder account, daarna dicht (in de app zonder kooplink).
  test: {
    wat: 'proefles', uitslagScherm: 'les',
    heeftAccount() { return !!(S.gezin || S.master || S.school); },
    isTest() { return !!S.opnTest; },
    start() { S.gestart = true; S.opnTest = true; bewaar(); go('les', GRATIS_LES); },
    klaar() { return !!(S.opnTest && lesKlaar(GRATIS_LES)); },
    mag(scherm) { return ['les', 'houding'].includes(scherm); },
    uitslag() { return { n: 0, delen: [['Les 1', 'klaar']] }; }
  }
};

// Leerlingdossier: dezelfde getallen gaan bij het opslaan mee naar de server (alleen getallen, geen naam), zodat het
// startscherm, het ouderportaal en de leerkracht alle vakken samen kunnen laten zien. od = aantal oefendagen (5 min of meer, uit S.tijd).
function opnDossierVak() {
  try {
    const v = OPN_VAK.voortgang(); if (!v || !v.n) return null;
    const dag = (typeof S !== 'undefined' && S && S.tijd) || {};   // seconden getypt per dag
    // x (kwaliteitsadvies 12-12): apm = record aanslagen per minuut, dip = hoogste diploma (0 geen, 1 A, 2 B, 3 C),
    // bt = procent zonder twijfelen over de laatste lessen (kijkmeter). Alleen platte getallen 0-999, geen namen of tekst.
    const st = (typeof S !== 'undefined' && S) || {}, rec = (st.tests || []).reduce((m, t) => Math.max(m, t.apm || 0), 0);
    const dip = ['C', 'B', 'A'].findIndex(k => st.diplomas && st.diplomas[k]), kr = st.kijkRecent || [];
    const x = { apm: Math.min(999, Math.round(rec)), dip: dip < 0 ? 0 : 3 - dip, bt: kr.length ? Math.max(0, Math.min(100, Math.round(kr.reduce((a, b) => a + b, 0) / kr.length))) : 0 };
    return { n: v.n, p: Math.round(v.p || 0), d: (v.d || []).map(x => Math.round(x || 0)), h: v.h || 0, od: Object.values(dag).filter(s => s >= 300).length, x };
  } catch (e) { return null; }
}

// Slimme Start-blok van 10 minuten in Typen: na een rondje slim oefenen of herhalen (tussenstand onder het typvak) komt bij
// tijd over één knop Verder oefenen (opnSlimNaRonde in opnapp.js); Enter doet dan hetzelfde als die knop.
// Zonder Slimme Start verandert er niets. herhaal: true als het rondje de herhalingsronde was.
function opnSlimNaTyp(herhaal) {
  try {
    if (typeof opnSlimTot !== 'function' || !opnSlimTot() || typeof opnSlimNaRonde !== 'function') return false;
    const el = document.querySelector('#typ .tussen'); if (!el) return false;
    if (typeof TUSSEN_AF === 'function') TUSSEN_AF();   /* Enter niet meer naar Nog een ronde */
    const ok = opnSlimNaRonde(el, { fouten: !!herhaal });
    if (ok) opnSlimEnter();
    return ok;
  } catch (e) { return false; }
}
/* Enter en spatie vlak na de laatste letter starten geen nieuw rondje: de knop wacht 600 ms. Daarna doet Enter hetzelfde
   als de knop, ook als het venster 'Nieuwe ster' de focus had weggehaald (keuring 16 slimblok-eigen). */
function opnSlimEnter() {
  const knop = document.getElementById('opnSlimVerder'), b = knop && knop.querySelector('button, a'); if (!b) return;
  try { knop.scrollIntoView({ block: 'nearest' }); } catch (e) { }   /* op een laptop staat het kader anders onder het toetsenbord (keuring 16 T4) */
  const t0 = Date.now(); if (b.tagName === 'BUTTON') { b.disabled = true; setTimeout(() => { b.disabled = false; if (!document.querySelector('.feest')) try { b.focus({ preventScroll: true }); } catch (e) { } }, 600); }
  const kb = e => {
    if (!knop.isConnected) { document.removeEventListener('keydown', kb, true); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (Date.now() - t0 < 600) { e.preventDefault(); e.stopPropagation(); return; }
    if (e.key !== 'Enter' || document.querySelector('.feest')) return;   /* het sterrenvenster sluit eerst met zijn eigen knop */
    const a = document.activeElement; if (a && a !== document.body && knop.contains(a)) return;   /* knop heeft de focus: die doet het zelf */
    e.preventDefault(); document.removeEventListener('keydown', kb, true); b.click();
  };
  document.addEventListener('keydown', kb, true);
}
/* Lengte van een rondje in de Slimme Start: is er weinig tijd over, dan een kortere tekst, zodat een deel niet ver
   over de 10 minuten loopt (keuring 16: bij 30 apm duurde een deel 14 min). Buiten de Slimme Start de gewone lengte. */
function opnSlimTekens(standaard) {
  try {
    const tot = typeof opnSlimTot === 'function' ? opnSlimTot() : 0; if (!tot) return standaard;
    const dagen = Object.values((typeof S !== 'undefined' && S && S.apmDag) || {}), apm = Math.max(20, dagen.length ? Math.min(...dagen.slice(-5)) : 30);
    return Math.max(30, Math.min(standaard, Math.round((tot - Date.now()) / 60000 * apm)));
  } catch (e) { return standaard; }
}
