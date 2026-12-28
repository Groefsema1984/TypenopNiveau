/* ===== Bovenbalk: zelfde opbouw als Rekenen, Taal en Topo op Niveau (4-12-2026) =====
   Menu: Dashboard, Niveaus, Ouders, Account en rechts Docent. Rechtsboven de bijnaam en het niveau.
   Geen persoonsgegevens: het kind is alleen een bijnaam (S.naam). */
const KOP = {
  vak: 'Blind typen met tien vingers',
  menu: [['home', 'Dashboard'], ['niveaus', 'Niveaus'], ['ouder', 'Ouders'], ['account', 'Account']],
  bij: { les: 'niveaus', niveautoets: 'niveaus' },   // onder welk menu-item een scherm valt
  zonder: ['voorpagina', 'welkom', 'gezinKoppel', 'gezinGesloten', 'kopen'],
};
const voornaam = () => String(S.naam || '').trim().split(/\s+/)[0] || '';
const huidigNiveau = () => (volgendeLes() || LESSEN[LESSEN.length - 1]).nv;
function kopBalk() {
  const m = $('#appmenu'), v = $('#kopvak'), p = $('#profiel');
  const binnen = begonnen() && !KOP.zonder.includes(SCHERM);
  if (v) v.textContent = binnen ? KOP.vak : '';
  if (m) {
    const aan = KOP.bij[SCHERM] || SCHERM;
    m.innerHTML = binnen ? KOP.menu.map(([k, t]) => '<button data-kop="' + k + '"' + (aan === k ? ' class="aan" aria-current="page"' : '') + '>' + t + '</button>').join('') +
      '<button data-kop="docent" class="rechtsaf' + (aan === 'docent' ? ' aan" aria-current="page' : '') + '">Docent</button>' : '';
    m.querySelectorAll('[data-kop]').forEach(b => b.onclick = () => { if (b.dataset.kop !== 'ouder') OUDER_OK = false; go(b.dataset.kop); });
  }
  if (p && begonnen() && !KOP.zonder.includes(SCHERM)) {
    p.innerHTML = '<button class="chip knopje" id="stemknop" aria-pressed="' + S.stem + '" title="Geluid aan of uit">' + (S.stem ? '🔊' : '🔇') + '</button>' +
      '<button class="profiel" id="profielknop" title="Jouw account"><span class="avatar">' + esc((voornaam()[0] || '★').toUpperCase()) + '</span><span>' + (voornaam() ? esc(voornaam()) + ' · ' : '') + tg('Niveau ', 'Deel ') + huidigNiveau() + '</span></button>';
    $('#stemknop').onclick = () => { S.stem = !S.stem; bewaar(); kopBalk(); };
    $('#profielknop').onclick = () => go('account');
  }
}

// ---------- Niveaus: alle lessen en niveautoetsen ----------
function schNiveaus() {
  const vl = volgendeLes(), klaar = LESSEN.filter(l => lesKlaar(l.id)).length;
  band(tg('Jouw typcursus', 'Typen op Niveau'), 'Niveaus', 'Elk niveau heeft een paar lessen. Haal de niveautoets en het volgende niveau gaat open.');
  app().innerHTML = '<div class="wrap smal"><div class="sectie">De lessen <small>' + klaar + ' van ' + LESSEN.length + ' gehaald</small></div><div class="niveaus">' + lessenHtml(vl) + '</div></div>';
  document.querySelectorAll('[data-les]').forEach(b => b.onclick = () => { piep('tik'); go('les', b.dataset.les); });
  document.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => go('niveautoets', +b.dataset.nt));
}

// ---------- Account: bijnaam, stand en koppeling (geen persoonsgegevens) ----------
function schAccount() {
  band('Jouw account', (voornaam() ? tg('Hallo ' + esc(voornaam()) + '!', 'Welkom terug, ' + esc(voornaam())) : tg('Hallo!', 'Welkom terug')), 'Hier zie je hoe ver je bent en hoe je typcursus bewaard wordt.');
  const klaar = LESSEN.filter(l => lesKlaar(l.id)).length, best = S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : 0;
  const min = Math.round(Object.values(S.tijd).reduce((a, b) => a + b, 0) / 60);
  let h = '<div class="wrap smal"><div class="kaart accountkaart"><div class="rij"><span class="avatar groot">' + esc((voornaam()[0] || '★').toUpperCase()) + '</span><div><h2>' + (S.naam ? esc(S.naam) : 'Jij') + '</h2>' +
    (S.gezin && S.gezin.klas ? '<p class="klein zacht" style="margin:2px 0 0">' + esc(S.gezin.klas) + '</p>' : '') + '</div></div>' +
    '<div class="acijfers"><div><b>' + klaar + '</b><small>lessen gehaald</small></div><div><b>' + best + '</b><small>record per minuut</small></div><div><b>' + S.sterren + '</b><small>sterren</small></div><div><b>' + min + '</b><small>minuten</small></div></div></div>';
  h += S.school ? schoolAccountKaart().replace('<span class="eyebrow">Op school</span>', '<h3 class="kaartkop">Op school</h3>') : gezinOuderKaart().replace('<span class="eyebrow">Ouderaccount</span>', '<h3 class="kaartkop">Ouderaccount</h3>');
  if (!gezinAan() || !S.gezin) h += '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Bewaard op dit apparaat</h3><p class="klein" style="margin:0">Je voortgang staat alleen op dit apparaat.</p></div>';
  h += instapOpnieuwHtml() + steunKaartHtml();
  h += '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Als app gebruiken</h3><p class="klein" style="margin:0 0 10px">Zet Typen op Niveau op je beginscherm. Dan open je hem net als een gewone app.</p><button class="knop klein zacht" id="naarInst">Zo werkt het</button></div></div>';
  app().innerHTML = h; gezinOuderKnoppen(); steunKaartKnoppen();
  $('#naarInst').onclick = () => go('installeren');
}

// ---------- Docent: nog geen schoolversie van Typen ----------
function schDocent() {
  band('Voor leerkrachten', 'Docent', 'Typen op Niveau op school.');
  app().innerHTML = '<div class="wrap smal"><div class="kaart"><h3 class="kaartkop">Nog geen docentenomgeving</h3><p style="margin:0 0 12px">Typen op Niveau heeft nog geen docentenomgeving met klassen en inlogcodes. Die komt er later, net als bij Rekenen op Niveau.</p><p class="klein zacht" style="margin:0 0 14px">Wilt u Typen op Niveau op school gebruiken? Bekijk het filmpje en het schoolpakket.</p><a class="knop klein" href="typen-op-school/">Typen op school</a></div></div>';
}
