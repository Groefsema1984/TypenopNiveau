/* ===== Dyslexiemodus (extra leessteun) =====
   Neutrale schakelaar S.leessteun. De ouder zet hem aan in het portaal op op-niveau.nl (komt mee bij koppelen en
   opslaan), of het kind zet hem aan bij Account. We bewaren alleen aan of uit: geen reden, geen verklaring.
   Alleen hulpmiddelen uit de landelijke richtlijnen voor scholen (Rijksoverheid, Protocol ERWD): in Typen betekent dat
   extra tijd (geen snelheidsdoel, alleen nauwkeurigheid) en meer ruimte in de uitleg. Geen speciaal lettertype. */
const leesSteun = () => !!(typeof S !== 'undefined' && S && S.leessteun);
const HULP_PUNTEN = [
  'Geen snelheidsdoel: je haalt een les met 90% goed, in je eigen tempo.',
  'Sterren krijg je voor nauwkeurig typen, niet voor snel typen.',
  'Meer ruimte tussen letters, woorden en regels in de uitleg.',
];
function hulpstandToepassen() { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('leessteun', leesSteun()); }
function zetLeessteun(aan) { S.leessteun = !!aan; if (aan) S.stem = true; bewaar(); hulpstandToepassen(); toast('Dyslexiemodus staat ' + (aan ? 'aan.' : 'uit.')); if (typeof kopBalk === 'function') try { kopBalk(); } catch (e) { } }
// snelheidsdoel van een les of niveautoets: in de dyslexiemodus geen (alleen 90% goed telt)
const apmDoel = d => leesSteun() ? 0 : d;
// Stand uit het ouderportaal: alleen overnemen als de ouder iets veranderde.
function steunVanServer(st) {
  if (!S || !st || typeof st !== 'object' || typeof st.lezen !== 'boolean') return;
  const was = S.steunSrv || {};
  if (st.lezen !== was.lezen) { S.leessteun = st.lezen; if (st.lezen) S.stem = true; }
  S.steunSrv = { lezen: !!st.lezen, rekenen: !!st.rekenen };
  try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { }
  hulpstandToepassen();
}
function steunKaartHtml() {
  return '<div class="kaart steunkaart" style="margin-top:16px"><h3 class="kaartkop">Extra steun</h3>' +
    '<label class="steunvink"><input type="checkbox" id="leessteunVink"' + (leesSteun() ? ' checked' : '') + '> <b>Dyslexiemodus</b> <span class="zacht">(extra leessteun)</span></label>' +
    '<ul class="klein">' + HULP_PUNTEN.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' +
    '<p class="klein zacht" style="margin:8px 0 0">Deze hulpmiddelen komen uit de landelijke richtlijnen voor scholen. Je hebt geen verklaring nodig. We bewaren alleen of het aan staat.' + (S.gezin ? ' Je ouder kan het ook aanzetten op op-niveau.nl.' : '') + '</p></div>';
}
function steunKaartKnoppen() { const v = $('#leessteunVink'); if (v) v.onchange = () => zetLeessteun(v.checked); }
