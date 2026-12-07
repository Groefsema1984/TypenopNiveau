// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// d = procent gehaalde lessen: Toetsen (niveau 1 t/m 5 van de typecursus), Vlot typen (6), Voor school (7).
// Niveau op de schaal 1 t/m 12 van Op Niveau, via de groep van elk cursusniveau (NIVEAUS): groep 5 = 3, groep 5-6 = 4,
// groep 6-7 = 5, groep 7-8 = 6, groep 8 en brugklas = 7. p = hoeveel lessen van dat niveau gehaald zijn.
const OPN_VAK = {
  id: 'typen', naam: 'Typen',
  OP: { 1: 3, 2: 4, 3: 4, 4: 5, 5: 5, 6: 6, 7: 7 },
  voortgang() {
    if (typeof S === 'undefined' || !S || !S.naam || !S.les) return null;
    const pct = f => { const l = LESSEN.filter(f); return l.length ? 100 * l.filter(x => lesKlaar(x.id)).length / l.length : 0; };
    const d = [pct(l => l.nv <= 5), pct(l => l.nv === 6), pct(l => l.nv === 7)];
    const nivs = [...new Set(Object.values(this.OP))].sort((a, b) => a - b);
    const n = nivs.find(x => LESSEN.some(l => this.OP[l.nv] === x && !lesKlaar(l.id))) || nivs[nivs.length - 1];
    return { n, p: pct(l => this.OP[l.nv] === n), d, h: teHerhalen().length };
  },
  slim() { go('oefen'); },
  // Slimme Start deel 1 (herhalen): de herhalingsronde met toetsen die een tijdje niet geoefend zijn; anders slim oefenen
  herhaal() { if (teHerhalen().length) go('herhaal'); else go('oefen'); },
  // Gratis proefles in de app (zie opnapp.js): les 1 zonder account, daarna dicht (in de app zonder kooplink).
  test: {
    wat: 'proefles', uitslagScherm: 'les',
    heeftAccount() { return !!(S.gezin || S.master); },
    isTest() { return !!S.opnTest; },
    start() { if (!S.naam) S.naam = 'Gast'; S.opnTest = true; bewaar(); go('les', GRATIS_LES); },
    klaar() { return !!(S.opnTest && lesKlaar(GRATIS_LES)); },
    mag(scherm) { return ['les', 'houding'].includes(scherm); },
    uitslag() { return { n: 0, delen: [['Les 1', 'klaar']] }; }
  }
};
