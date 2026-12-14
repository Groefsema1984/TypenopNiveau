// ===== Makerstoegang (master.js) in Typen op Niveau =====
// Het startscherm van de Op Niveau-app opent een vak met #gsm=<code>; master.js controleert die en onthoudt hem.
// Is dit apparaat ontgrendeld (gsMaster), dan: alle lessen open, geen proefles-slot of instaptoets-slot,
// en in de app geen terugsturen naar het startscherm vanaf de voorpagina (dan meteen naar het beginscherm van het vak).
// Er wordt niets in de voortgang (S) gezet: zet je de makerstoegang uit, dan is alles weer zoals het was.
if (typeof gsMaster === 'function' && gsMaster()) {
  lesOpen = () => true;
  opnTestStap = () => false;
  const _gezinBlok = gezinBlok;
  gezinBlok = (naam, arg) => (S.gezin ? _gezinBlok(naam, arg) : naam);
  const _go = go;
  go = (s, a, b) => {
    if (OPN_APP && (s === 'voorpagina' || s === 'kopen')) s = begonnen() ? 'home' : 'welkom';
    return _go(s, a, b);
  };
}
