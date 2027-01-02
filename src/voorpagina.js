// links naar de informatiepagina's (ronde 6): ouders en Google vinden ze zo vanaf de voorpagina
const VP_MEER = [['blind-typen-leren', 'Blind typen leren'], ['typcursus-voor-kinderen', 'Typcursus voor kinderen'], ['typdiploma-halen', 'Typdiploma halen'], ['sneller-leren-typen', 'Sneller leren typen'], ['typen-voor-de-middelbare-school', 'Typen voor de middelbare school'], ['typen-met-dyslexie', 'Typen met dyslexie'], ['typen-op-school', 'Typen op school'], ['handleiding-leerkracht', 'Handleiding voor de leerkracht']];
/* ===== Voorpagina Typen op Niveau =====
   Vaste opbouw van elke vakpagina (zelfde als Rekenen, Taal en Topo; keuze Sander 2-12, "format A"):
   kop zoals op-niveau.nl · hero · filmpje · wat oefent uw kind · zo werkt het (4 vaste kaarten) · zo ziet het eruit (6)
   · voor wie en welke niveaus · aan de slag · ook Op Niveau · voettekst.
   Verschil met de andere vakken: het filmpje is staand (echte beelden uit de app) en de cursus is één keer betalen. */
const VP = {
  app: 'Typen op Niveau', vak: 'typen',
  basis: 'https://op-niveau.nl/',
  doelgroep: 'groep 5 tot volwassen',
  kop: 'Blind typen met tien vingers, stap voor stap',
  intro: 'Typen op Niveau is een complete online typcursus die meegroeit, van groep 5 tot volwassen. Uw kind leert alle toetsen in een vaste volgorde, typt zonder naar de handen te kijken en haalt typdiploma A, B of C (75, 120 of 170 aanslagen per minuut). Gewoon thuis, op de laptop of Chromebook.',
  usp: ['Echt blind typen', 'Oefent waar het nodig is', 'Typdiploma A, B en C'],
  film: {
    src: 'media/promo-typen.mp4', poster: 'media/promo-typen-poster.jpg',
    tekst: 'Echte beelden uit de app, 45 seconden, zonder geluid.',
    punten: [
      ['Elke les een paar nieuwe toetsen', 'De toets en de vinger die erbij hoort lichten op. Bij een fout ziet uw kind meteen welke vinger het had moeten gebruiken.'],
      ['Race tegen de haas', 'De haas loopt net iets sneller dan uw kind. Zo wordt typen vanzelf vlotter, zonder dat het slordig wordt.'],
      ['Foutloos typen', 'Vijf regels zonder één fout. Wie zich vergist, typt die regel opnieuw. Zo leert uw kind rustig en precies typen.']
    ]
  },
  onderdelen: [
    ['Alle letters', 'Eerst de thuisrij, dan de bovenste en de onderste rij. Bij de meeste lessen komen er twee nieuwe toetsen bij, altijd vanuit de thuisrij.'],
    ['Hoofdletters, leestekens en cijfers', 'Shift met de andere hand, de punt, de komma, het vraagteken en de rij met cijfers. Daarna typt uw kind echte zinnen.'],
    ['Vlot typen voor school', 'Snelheid opbouwen met woorden en teksten, en aan het eind ook sneltoetsen, een nette e-mail en een samenvatting.']
  ],
  werkt: [
    'Zeven niveaus die na elkaar opengaan. Aan het eind van elk niveau staat een korte niveautoets: pas als die goed gaat, komt het volgende niveau vrij.',
    'Bij elke fout lichten de goede toets en de goede vinger op. Een zachte tik, geen rood scherm. Uw kind ziet meteen hoe het wel moet.',
    'De app houdt per toets bij hoe zeker en hoe snel uw kind is. Toetsen die nog lastig zijn, komen vaker terug, en een paar dagen later nog een keer. Zo onthouden de vingers de toetsen blijvend.',
    'Per niveau ziet uw kind welke toetsen al goed gaan. Een snelheidstest van een minuut, niveautoetsen en het typdiploma A, B of C laten zien hoe snel en precies het al typt.'
  ],
  schermen: [
    ['home', 'Toetsen die vollopen', 'Per niveau ziet uw kind hoe ver het is en welke toetsen al goed gaan. Een nieuw niveau gaat open na de niveautoets.'],
    ['les', 'Een les met vingerhulp', 'De volgende toets en de goede vinger lichten op. Die hulp wordt minder naarmate uw kind het beter kan.'],
    ['haas', 'Race tegen de haas', 'Een snelheidstrainer die meegroeit: de haas loopt net iets voor op het tempo van uw kind.'],
    ['foutloos', 'Foutloos typen', 'Vijf regels zonder fout. Wie zich vergist, typt die regel opnieuw. Zo leert uw kind precies typen.'],
    ['diploma', 'Het typdiploma', 'Diploma A, B of C: 75, 120 of 170 aanslagen per minuut, met 90, 93 of 95% goed. Om af te drukken of te bewaren als pdf.'],
    ['medailles', 'Medailles en oefendagen', 'Medailles en een teller van de dagen waarop uw kind oefende. Die teller gaat nooit terug naar nul. Een kwartier per dag is genoeg.']
  ],
  niveaus: 'Uw kind begint bij de thuisrij en gaat pas verder als het vorige niveau goed gaat. Voor de basisschool is de cursus speels, met sterren en medailles. Op de middelbare school en voor volwassenen zijn de teksten en de vormgeving rustiger en zakelijker. Typdiploma A past bij groep 6 en 7, diploma B bij groep 8. Diploma C is het hoogste diploma van de cursus.',
  ladder: ['Thuisrij', 'Bovenste rij', 'Onderste rij', 'Shift en leestekens', 'Cijfers', 'Vlot typen', 'Typen voor school']
};
// Alle tien vakken, in dezelfde volgorde en met dezelfde tekst als op op-niveau.nl
const VP_VAKKEN = [
  ['rekenen', 'Rekenen op Niveau', 'Groep 3 tot en met 6 vwo', 'Getallen, verhoudingen, meten en meetkunde, verbanden.', 'https://rekenenopniveau.nl/'],
  ['taal', 'Taal op Niveau', 'Groep 3 tot en met 6 vwo', 'Lezen, woordenschat, spelling en grammatica, met voorleesknop.', 'https://taal-op-niveau.nl/'],
  ['topo', 'Topo op Niveau', 'Groep 4 tot en met de brugklas', 'Nederland, Europa en de wereld op een echte kaart.', 'https://topoopniveau.nl/'],
  ['engels', 'Engels op Niveau', 'Groep 3 tot en met 6 vwo', 'Woorden, grammatica, lezen en luisteren, met een Britse voorleesstem.', 'https://engelsopniveau.nl/'],
  ['lezen', 'Begrijpend Lezen op Niveau', 'Groep 3 tot en met 6 vwo', 'Teksten begrijpen met vaste leesstrategieën, stap voor stap.', 'https://op-niveau.nl/begrijpend-lezen/uitleg/'],
  ['natuur', 'Natuur & Techniek op Niveau', 'Groep 3 tot en met klas 3', 'Planten, dieren, het lichaam, techniek en proefjes om zelf te doen.', 'https://natuurentechniekopniveau.nl/uitleg/'],
  ['burgerschap', 'Burgerschap op Niveau', 'Groep 3 tot en met 6 vwo', 'Samenleven, democratie, rechten en mediawijsheid.', 'https://burgerschapopniveau.nl/uitleg/'],
  ['geschiedenis', 'Geschiedenis op Niveau', 'Groep 5 tot en met klas 3', 'De tien tijdvakken en de canon, met tijdlijnen en bronnen.', 'https://geschiedenisopniveau.nl/uitleg/'],
  ['verkeer', 'Verkeer op Niveau', 'Groep 3 tot en met klas 4', 'Borden, voorrang en veilig fietsen, tot verkeersexamen en brommertheorie.', 'https://verkeeropniveau.nl/uitleg/'],
  ['typen', 'Typen op Niveau', 'Groep 5 tot volwassen', 'Blind typen met tien vingers, tot het typdiploma.', 'https://typenopniveau.nl/']
];
// Vier vaste kaarten "Zo werkt het" (koppen en iconen zijn in elk vak gelijk)
const VP_WERKT = [
  ['Groeit met uw kind mee', '<path d="M4 18h4v-4h4v-4h4V6h4"/><path d="M16 6h4v4"/>'],
  ['Leren van fouten', '<path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/><path d="M9.5 19h5M10.5 21.5h3"/>'],
  ['Blijvend onthouden', '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/>'],
  ['Zelf zien dat je groeit', '<path d="M4 20h16"/><path d="M7 16v-3M12 16V9M17 16V5"/>']
];
const vpIcoon = d => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
// Slimme Start: een kwartier oefenen dat de app zelf kiest, op het startscherm van Op Niveau (op-niveau.nl/app en de app)
function vpSlim() {
  const vak = VP.app.replace(' op Niveau', ''), typen = VP.vak === 'typen';
  return `<div class="kaart vpslim"><div class="vpslimkop"><span class="vpslimic" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M20 22V14M20 22l6 4M15 4h10" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></span>
     <div><span class="eyebrow vpslimey">Nieuw</span><h3>Slimme Start: de app kiest wat uw kind oefent</h3></div></div>
     <p>Met Slimme Start kiest de app zelf wat uw kind het beste kan oefenen. Uw kind oefent ${typen ? 'met de toetsen die nog lastig zijn' : 'met vragen die het bijna kan, en met vragen die het eerder fout had'}. Een klokje laat zien hoeveel minuten er nog over zijn.</p>
     <ul><li><b>Slimme Start bij ${esc(vak)}:</b> 15 minuten oefenen in dit vak.</li>
      <li><b>Slimme Start voor alle vakken:</b> 20 minuten. Eerst 10 minuten herhalen in het vak waar het meeste klaarstaat om te herhalen, daarna 10 minuten nieuwe stof in een ander vak.</li>
      <li><b>Niveau en voortgang:</b> op het startscherm ziet uw kind per vak het niveau, hoeveel procent het al op weg is naar het volgende niveau, en per onderdeel een cirkel die zich vult.</li></ul>
     <p class="klein zacht">U vindt Slimme Start op het startscherm van Op Niveau: <a href="https://op-niveau.nl/app/">op-niveau.nl/app</a>.</p></div>`;
}

function vpNaar(id) { const d = $('#' + id); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function vpBegin() { go(begonnen() ? 'home' : 'welkom'); }

function schVoorpagina() {
  const b = VP.basis;
  band(esc(VP.app) + ' · ' + esc(VP.doelgroep), esc(VP.kop), esc(VP.intro));
  const bh = $('#bandhero'); if (bh) bh.insertAdjacentHTML('beforeend',
    '<div class="rij vpknoppen"><button class="knop groot oranje" id="vpBegin" type="button">Probeer de eerste les gratis</button><button class="knop groot rand" id="vpFilmknop" type="button">▶ Bekijk het filmpje</button></div>' +
    '<ul class="vpusp">' + VP.usp.map(u => '<li>' + esc(u) + '</li>').join('') + '</ul>');
  app().innerHTML = '<main class="vp">' +
    '<section class="vpblok" id="filmpje"><div class="vpin vpstaand"><figure class="vpfilm kaart"><video controls preload="metadata" playsinline muted poster="' + VP.film.poster + '" width="1080" height="1920"><source src="' + VP.film.src + '" type="video/mp4"></video><figcaption>' + esc(VP.film.tekst) + '</figcaption></figure>' +
    '<div><span class="eyebrow">Het filmpje</span><h2>Zo ziet typen leren eruit</h2><p class="vplead">Echte beelden uit de app: zo oefent uw kind.</p>' +
    '<ol class="vpfilmpunten">' + VP.film.punten.map(([t, x]) => '<li><b>' + esc(t) + '</b><span>' + esc(x) + '</span></li>').join('') + '</ol></div></div></section>' +
    '<section class="vpblok vpgrijs"><div class="vpin"><span class="eyebrow">Wat oefent uw kind?</span><h2>Alle toetsen, in een vaste volgorde</h2>' +
    '<div class="vponderdelen">' + VP.onderdelen.map(([t, x]) => '<div class="kaart vponderdeel"><h3>' + esc(t) + '</h3><p>' + esc(x) + '</p></div>').join('') + '</div></div></section>' +
    '<section class="vpblok" id="zo-werkt-het"><div class="vpin"><span class="eyebrow">Zo werkt het</span><h2>Elke app werkt op dezelfde slimme manier</h2>' +
    '<div class="vpkenmerken">' + VP_WERKT.map(([t, ic], i) => '<div class="kaart vpkenmerk"><span class="vpicoon">' + vpIcoon(ic) + '</span><h3>' + esc(t) + '</h3><p>' + esc(VP.werkt[i]) + '</p></div>').join('') + '</div>' + vpSlim() + '</div></section>' +
    '<section class="vpblok vpgrijs" id="zo-ziet-het-eruit"><div class="vpin"><span class="eyebrow">Zo ziet het eruit</span><h2>Een kijkje in de app</h2>' +
    '<div class="vpschermen">' + VP.schermen.map(([f, t, x], i) => '<figure class="kaart"><img src="voorpagina/' + f + '.jpg" alt="' + esc(t) + '" loading="lazy" width="960" height="600"><figcaption><b>' + (i + 1) + '. ' + esc(t) + '</b>' + esc(x) + '</figcaption></figure>').join('') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><span class="eyebrow">Voor wie en welke niveaus?</span><h2>Van ' + esc(VP.doelgroep) + '</h2>' +
    '<p class="vplead">' + esc(VP.niveaus) + '</p><ol class="vpladder vpladder7" aria-label="De zeven niveaus">' + VP.ladder.map((g, i) => '<li><b>' + (i + 1) + '</b><span>' + esc(g) + '</span></li>').join('') + '</ol>' +
    '<p class="zacht vpnoot">Op school? Typen op Niveau is er ook voor hele klassen en scholen: een kwartier per dag in de klas en thuis extra oefenen. <a href="typen-op-school/">Meer voor scholen</a></p>' +
    '<nav class="vpmeer" aria-label="Meer weten over typen"><h3>Meer weten</h3><ul>' + VP_MEER.map(([u, t]) => '<li><a href="' + u + '/">' + esc(t) + '</a></li>').join('') + '</ul></nav></div></section>' +
    '<section class="vpblok vpgrijs" id="aan-de-slag"><div class="vpin"><div class="kaart vpstartblok"><div><span class="eyebrow">Aan de slag</span><h2>Probeer de eerste les gratis</h2>' +
    '<p>De eerste les is gratis, zonder account.' + (((d = new Date()) => d >= new Date(2026, 11, 31) && d < new Date(2027, 1, 1))() ? ' Nu kunt u alle vakken 30 dagen gratis proberen, zonder betaalgegevens.' : '') + ' Bevalt het? Dan koopt u de hele cursus op op-niveau.nl: één keer betalen, geen abonnement, twee jaar toegang voor al uw kinderen. Typen zit ook in het pakket Compleet, samen met alle andere vakken van Op Niveau. In Compleet gaat Typen meteen open, net als de andere vakken. Alle prijzen vindt u op op-niveau.nl. Na het inloggen koppelt u het apparaat van uw kind met een QR-code of link, en gaat het verder waar het gebleven was. Uw kind heeft geen e-mailadres of wachtwoord nodig, en we bewaren geen namen: een bijnaam is genoeg.</p></div>' +
    '<div class="rij vprij"><button class="knop oranje" id="vpBegin2" type="button">Begin met typen</button><a class="knop zacht" href="' + b + 'account.html?aanmelden=1">Aanmelden</a><a class="knop zacht" href="' + b + 'prijzen.html">Prijzen</a><a class="knop zacht" href="' + b + 'account.html">Inloggen</a></div>' + (typeof winkelKnoppen === 'function' && winkelKnoppen() ? '<p class="klein" style="margin:14px 0 6px">Of download de gratis app Op Niveau:</p>' + winkelKnoppen() : '') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><span class="eyebrow">Ook Op Niveau</span><h2>Combineer met een andere app</h2>' +
    '<div class="vpzussen">' + VP_VAKKEN.filter(v => v[0] !== VP.vak).map(([k, n, g, x, u]) => '<a class="kaart vpzuskaart" data-vak="' + k + '" href="' + u + '"><span class="eyebrow">' + esc(g) + '</span><h3>' + esc(n) + '</h3><p>' + esc(x) + '</p><b>Meer over ' + esc(n.replace(' op Niveau', '')) + ' →</b></a>').join('') + '</div>' +
    '<div class="kaart vpstart"><div><h3>Al een account?</h3><p class="zacht">Log in op op-niveau.nl. Daar koppelt u ook de iPad of laptop van uw kind, met een QR-code of link.</p><p class="klein zacht">Heb je een koppelcode gekregen? <a href="#" id="vpKoppel">Typ hem hier in</a>.</p></div><a class="knop oranje" href="' + b + 'account.html">Inloggen</a></div>' + installLink() + '</div></section></main>';
  $('#vpKoppel').onclick = e => { e.preventDefault(); go('gezinKoppel'); };
  $('#vpBegin').onclick = vpBegin; $('#vpBegin2').onclick = vpBegin;
  if (begonnen()) { $('#vpBegin').textContent = 'Verder met typen'; $('#vpBegin2').textContent = 'Verder met typen'; }
  $('#vpFilmknop').onclick = () => { vpNaar('filmpje'); const v = $('#filmpje video'); if (v) v.play().catch(() => { }); };
}
