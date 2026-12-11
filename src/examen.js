// ===== Examenteksten voor typdiploma A, B en C (verbeterronde 3, 11-12) =====
// Deze teksten komen NIET in de lessen of trainingen voor: een examen is altijd een onbekende tekst.
// Alle teksten passen bij groep 6 tot en met de middelbare school (geen teksten alleen voor volwassenen).
// A: letters, hoofdletters en leestekens (geen cijfers). B: ook cijfers. C: alle tekens tot en met les 34.
// De zwaarte per tekst (typbaarheid, zie hieronder) ligt per diploma dicht bij elkaar; de motortest bewaakt dat.
// Feiten in deze teksten staan met bron in VERANTWOORDING.md.
const EXAMENTEKSTEN = {
  A: [
    { titel: 'De nieuwe buren', tekst: 'Naast ons zijn nieuwe buren komen wonen. Ze hebben een zoon van mijn leeftijd en een kleine hond. Gisteren kwam de hond door een gat in de heg onze tuin in. Mijn broer en ik brachten hem terug. Nu spelen we bijna elke middag samen buiten.' },
    { titel: 'Een regenachtige zondag', tekst: 'Het regent de hele dag, dus we blijven binnen. Papa bakt pannenkoeken en mijn zus zoekt een spel uit de kast. Ik lees een boek over een meisje dat op een schip woont. Als de zon aan het eind van de middag toch nog schijnt, gaan we samen naar het park.' },
    { titel: 'De moestuin', tekst: 'Op school hebben we een kleine moestuin. Elke groep heeft een eigen stukje grond. Wij planten bonen, wortels en radijsjes. Om de beurt geven we water. Na een paar weken zie je de eerste blaadjes boven de grond komen. Wie had gedacht dat het zo snel zou gaan?' },
    { titel: 'Het verloren boek', tekst: 'Mila kon haar bibliotheekboek nergens vinden. Ze keek onder haar bed, in haar tas en zelfs in de keuken. Haar moeder zei: "Kijk eens in de auto." En ja hoor, daar lag het, onder de stoel. Mila was blij, want het boek moest morgen terug naar de bibliotheek.' },
    { titel: 'Een middag bij opa', tekst: 'Op woensdag ga ik na school naar opa. Hij woont in een oud huis met een grote tuin. We werken samen in de schuur, waar hij van hout een vogelhuisje maakt. Ik mag het verven. Daarna drinken we thee met een koekje en vertelt hij over vroeger.' },
    { titel: 'De schoolmusical', tekst: 'Aan het eind van het jaar speelt groep acht een musical. Iedereen doet mee: sommige kinderen zingen, andere maken het decor of regelen het licht. Ik speel een kapitein op een piratenschip. De tekst ken ik al bijna uit mijn hoofd. Ik ben wel een beetje zenuwachtig!' },
    { titel: 'Op de fiets naar school', tekst: 'Elke ochtend fiets ik met mijn vriendin naar school. We nemen de route langs het kanaal, want daar is een breed fietspad. In de winter is het soms nog donker als we vertrekken. Dan zetten we onze lampjes aan en dragen we een jas die goed opvalt.' },
    { titel: 'Een dag aan het strand', tekst: 'Vorige zomer gingen we met het hele gezin naar het strand. Mijn broertje bouwde een zandkasteel met een gracht eromheen. Ik zocht schelpen en vond er een die helemaal roze was. Toen het tij keerde, spoelde de zee het kasteel weg. Mijn broertje lachte er gewoon om.' },
  ],
  B: [
    { titel: 'Het voetbaltoernooi', tekst: 'Zaterdag deden 12 teams mee aan het voetbaltoernooi van de club. Elke wedstrijd duurde 15 minuten. Ons team won 3 keer en speelde 1 keer gelijk. In de finale stonden we na 10 minuten met 2-1 achter, maar vlak voor het einde scoorden we nog 2 keer. We wonnen met 3-2!' },
    { titel: 'De klassenreis', tekst: 'Op dinsdag vertrekt de bus om 8.15 uur van het schoolplein. Neem een lunchpakket, een regenjas en goede schoenen mee. We fietsen 25 kilometer door het bos en logeren 2 nachten in een kampeerboerderij. Donderdag zijn we rond 16.00 uur weer terug op school.' },
    { titel: 'Sparen voor een fiets', tekst: 'Daan wil een nieuwe fiets. Die kost 240 euro. Hij heeft al 95 euro op zijn spaarrekening. Elke week krijgt hij 5 euro zakgeld, en met de krantenwijk verdient hij 15 euro per week. Als hij alles spaart, heeft hij in ongeveer 7 weken genoeg geld bij elkaar.' },
    { titel: 'De kerstmarkt', tekst: 'Groep 7 en 8 organiseren een kerstmarkt in de aula. Er staan 14 kraampjes met zelfgemaakte kaarten, koekjes en kerststukjes. Een beker warme chocolademelk kost 1 euro. Aan het eind van de avond telden we de opbrengst: 356 euro voor het goede doel van de school.' },
    { titel: 'Een week weerbericht', tekst: 'Maandag wordt het 6 graden met veel wind. Dinsdag en woensdag blijft het droog en schijnt soms de zon, met 8 tot 9 graden. Donderdag komt er regen: op sommige plaatsen valt 20 millimeter. Vanaf vrijdag wordt het kouder. In de nacht kan het vriezen, tot 3 graden onder nul.' },
    { titel: 'De sponsorloop', tekst: 'Bij de sponsorloop liepen 186 kinderen mee. Elk rondje om het park is 800 meter. Lotte liep 9 rondjes en haalde 45 euro op. De hele school liep samen bijna 1400 rondjes. Met het geld kopen we nieuwe spullen voor het schoolplein, zoals een tafeltennistafel en 6 hockeysticks.' },
    { titel: 'Een recept voor pannenkoeken', tekst: 'Voor 4 personen heb je 250 gram bloem, 2 eieren en een halve liter melk nodig. Doe de bloem in een kom en maak een kuiltje in het midden. Breek de eieren erin en roer er beetje bij beetje de melk door. Bak de pannenkoeken in ongeveer 3 minuten goudbruin.' },
    { titel: 'De bibliotheek', tekst: 'De bibliotheek in onze wijk is open van dinsdag tot en met zaterdag, van 10.00 tot 17.00 uur. Je mag 8 boeken tegelijk lenen, voor 3 weken. Kinderen tot 18 jaar betalen niets. Op woensdagmiddag leest iemand voor in de kinderhoek. Iedereen is welkom.' },
    { titel: 'Het zwemdiploma', tekst: 'Voor zwemdiploma A leer je onder andere op je buik en op je rug zwemmen. Je zwemt ook een stuk met kleren aan, zodat je weet hoe dat voelt. Sem had 42 lessen nodig. Op 1 juni deed hij examen, samen met 11 andere kinderen. Ze slaagden allemaal.' },
    { titel: 'De verhuizing', tekst: 'Over 3 weken verhuizen we naar een huis met 4 slaapkamers. Mijn kamer is 3 meter breed en 4 meter lang. Mama heeft 60 dozen gekocht. Elke avond pakken we er een paar in. Op de dag zelf komen 5 vrienden helpen. Om 9 uur staat de verhuiswagen voor de deur.' },
  ],
  C: [
    { titel: 'Een e-mail aan de schoolkrant', tekst: 'Beste redactie, ik wil graag een stuk schrijven voor de schoolkrant (ongeveer 300 woorden). Het gaat over de sponsorloop van 12 april: we haalden samen 2.150 euro op! U kunt mij bereiken via schoolkrant@voorbeeldschool.nl. Met vriendelijke groet, Fleur uit groep 8.' },
    { titel: 'Rekenen met procenten', tekst: 'In de klas zitten 25 leerlingen. Van hen komt 40% met de fiets naar school, dat zijn er 10. Nog eens 12% komt lopend (3 leerlingen) en de rest komt met de bus of de auto. Reken maar na: 10 + 3 = 13, dus 25 - 13 = 12 leerlingen gebruiken de bus of de auto.' },
    { titel: 'De spelregels', tekst: 'Spelregels voor het bordspel (2 tot 4 spelers, vanaf 8 jaar): elke speler krijgt 5 kaarten. Gooi je een 6, dan mag je nog een keer. Kom je op een vakje met een * (sterretje), dan pak je een extra kaart. Wie als eerste het eindvak haalt, wint. Met 2 spelers duurt een spel ongeveer 30 minuten.' },
    { titel: 'Een wachtwoord maken', tekst: 'Een sterk wachtwoord is lang en moeilijk te raden. Gebruik minstens 12 tekens, met hoofdletters, cijfers en tekens zoals # of &. Een voorbeeld: Fiets#Regen_Boek12. Gebruik nooit je naam of je geboortedatum. En deel je wachtwoord met niemand, ook niet met je beste vriend (of vriendin).' },
    { titel: 'Het werkstuk', tekst: 'Mijn werkstuk gaat over walvissen. Het heeft 4 hoofdstukken: (1) soorten, (2) voedsel, (3) leefgebied en (4) bedreigingen. Ik gebruik minstens 3 bronnen, zoals boeken en betrouwbare websites. Op de laatste pagina komt mijn bronnenlijst. Inleveren mag tot en met vrijdag 16.00 uur.' },
    { titel: 'De klassenkas', tekst: 'Iedere leerling doet 2 euro in de klassenkas voor het eindfeest. Met 28 leerlingen is dat 28 x 2 = 56 euro. De versiering kost 18 euro en het drinken 24 euro. Er blijft dus 56 - 18 - 24 = 14 euro over. Daarvan kopen we een cadeau voor de juf (dat is een geheim!).' },
    { titel: 'Een korte handleiding', tekst: 'Zo maak je een nieuw document: open het programma, klik op Bestand en kies Nieuw. Geef het een duidelijke naam, bijvoorbeeld werkstuk_walvissen_v1. Sla je werk vaak op met Ctrl + S. Wil je een woord dikgedrukt maken? Selecteer het en druk op Ctrl + B. Handig, toch?' },
    { titel: 'Het sportverslag', tekst: 'Uitslag schoolhockey (zaterdag): Groep 7A - Groep 7B werd 4-2. Topscorer was Noor met 3 doelpunten (& 1 assist). In de tweede helft regende het hard, maar beide teams bleven sportief. De volgende wedstrijd is op 18 maart om 10.30 uur. Kom je ook kijken? Neem een paraplu mee!' },
    { titel: 'Een uitnodiging', tekst: 'Uitnodiging! Op vrijdag 21 juni geven we een afscheidsfeest voor groep 8. Tijd: 19.00 - 22.00 uur. Plaats: de aula van school. Neem iets lekkers mee voor het buffet (geen noten, want 2 kinderen zijn allergisch). Laat voor 14 juni weten of je komt via feest@voorbeeldschool.nl.' },
    { titel: 'Een proef met water', tekst: 'Proef: hoe snel smelt ijs? Leg 3 ijsblokjes van 20 gram op 3 plekken: in de zon, in de schaduw en in de koelkast. Kijk elke 10 minuten. Noteer de tijd in een tabel, bijvoorbeeld zon = 25 min. Voorspelling: in de zon smelt het ijs het snelst (want daar is het het warmst).' },
    { titel: 'Een bericht aan de klas', tekst: 'Hoi allemaal! Morgen hebben we de 1e les van het project #duurzaam. Neem een lege pot of fles mee (schoon graag). We gaan er een plantenbak van maken. Vergeet ook je gymspullen niet: gym is om 13.15 uur. Vragen? Stuur een berichtje naar de juf of naar mij. Groetjes, Sem :-)' },
    { titel: 'De schoolbieb', tekst: 'Nieuw in de schoolbieb: 45 boeken voor groep 6 tot en met 8 (strips, informatieboeken & spannende verhalen). Lenen kan op maandag en donderdag in de grote pauze. Je mag 2 boeken tegelijk meenemen, voor 14 dagen. Lever je te laat in? Dan krijg je een herinnering, geen boete.' },
  ],
};
// typbaarheid (naar de Typability Index, Williams e.a.): hoe zwaar een tekst is om te typen.
// Hoger = zwaarder: veel lettergrepen per woord, weinig kleine letters (hoofdletters, cijfers, tekens), weinig veelgebruikte woorden.
function zwaarte(tekst) {
  const tekens = [...tekst].filter(c => c !== ' ' && c !== '\n'); if (!tekens.length) return 0;
  const klein = tekens.filter(c => /[a-zà-ÿ]/.test(c)).length / tekens.length;
  const woorden = tekst.split(/\s+/).map(w => w.replace(/[^A-Za-zÀ-ÿ]/g, '').toLowerCase()).filter(Boolean);
  const vaak = new Set(VAAK.map(w => w.toLowerCase()));
  const lg = woorden.reduce((a, w) => a + Math.max(1, (w.match(/[aeiouyà-ÿ]+/g) || []).length), 0) / (woorden.length || 1);
  const fr = woorden.filter(w => vaak.has(w)).length / (woorden.length || 1);
  return Math.round(10 * (10 * lg + 100 * (1 - klein) + 10 * (1 - fr))) / 10;
}
// kies examenteksten: eerst teksten die je nog niet in een examen of proefexamen zag
function examenTekst(id, minTekens) {
  const pool = EXAMENTEKSTEN[id]; S.exGezien = S.exGezien || {}; const gezien = new Set(S.exGezien[id] || []);
  const volgorde = schud(pool.filter(t => !gezien.has(t.titel))).concat(schud(pool.filter(t => gezien.has(t.titel))));
  let s = ''; const gebruikt = [];
  for (const t of volgorde) { s += (s ? ' ' : '') + t.tekst; gebruikt.push(t.titel); if (s.length > minTekens) break; }
  const alle = [...gezien].filter(x => !gebruikt.includes(x)).concat(gebruikt);
  S.exGezien[id] = alle.slice(-Math.max(1, pool.length - 2));   // onthoud de laatst gebruikte teksten (alleen titels, op dit apparaat)
  return s;
}
