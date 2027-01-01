// Zoekpagina's voor ouders van Typen op Niveau. Bouwen: node tools/zoekpaginas/bouw.mjs
// Elke pagina beantwoordt één zoekvraag van ouders. Feiten volgen DEKKING.md, src/motor.js en src/voorpagina.js.
// Geen prijzen (vaste regel), ouder = "u", schrijf "onthouden" (vaste regel 7-12).
const B = 'https://op-niveau.nl/';
export const SITE = {
  vak: 'typen', app: 'Typen op Niveau', kort: 'Typen',
  url: 'https://typenopniveau.nl/', datum: '2026-12-10',
  kleur: '#B23A6E', licht: '#F48FB8',
  woordmerk: 'woordmerk-typen-licht.svg',
  ogAfbeelding: 'https://typenopniveau.nl/huisstijl/logo/png/og-algemeen.png',
  demo: null,
  knoppen: (p, onder) => `<a class="knop oranje" href="../">Probeer de eerste les gratis</a><a class="knop ${onder ? 'demo' : 'rand'}" href="${B}account.html?aanmelden=1">Aanmelden</a>`,
  helptKop: 'Zo helpt Typen op Niveau',
  helpt: [
    ['Echt blind typen', 'De volgende toets en de goede vinger lichten op. Die hulp wordt minder naarmate uw kind het beter kan, tot het helemaal blind typt.'],
    ['Leren van fouten', 'Bij een fout lichten de goede toets en de goede vinger op. Een zachte tik, geen rood scherm. Uw kind ziet meteen hoe het wel moet.'],
    ['Oefent waar het nodig is', 'De app houdt per toets bij hoe zeker en hoe snel uw kind is. Lastige toetsen komen vaker terug, en een paar dagen later nog een keer.'],
    ['Zichtbaar sneller', 'Een snelheidstest van een minuut, niveautoetsen en typdiploma A, B en C laten zien hoe snel en precies uw kind typt.']
  ],
  ctaKop: 'Probeer de eerste les gratis',
  ctaTekst: 'De eerste les is gratis, zonder account. Bevalt het? Dan regelt u de hele cursus op op-niveau.nl. Uw kind gaat verder waar het gebleven was.'
};

export const PAGINAS = [
  {
    slug: 'blind-typen-leren', kruimel: 'Blind typen leren', kort: 'Met tien vingers, zonder naar de toetsen te kijken',
    titel: 'Blind typen leren met tien vingers, online',
    omschrijving: 'Blind typen leren met tien vingers: eerst de thuisrij, dan rij voor rij alle toetsen. Online typcursus voor kinderen vanaf groep 5 en volwassenen. De eerste les is gratis.',
    eyebrow: 'Blind typen · vanaf groep 5',
    kop: 'Blind typen leren: met tien vingers, zonder te kijken',
    intro: 'Wie blind typt, kijkt naar het scherm en niet naar de toetsen. Elke vinger heeft vaste toetsen. Dat voelt eerst langzaam, maar na een paar weken typt uw kind sneller en met minder fouten dan met twee vingers.',
    blokken: [
      {
        kop: 'Zo leert uw kind blind typen',
        lijst: [
          '**De thuisrij.** De vingers krijgen een vaste plek: links op a, s, d en f, rechts op j, k, l en ;. Op de f en de j zit een klein bultje, zodat uw kind ze kan voelen.',
          '**Rij voor rij.** Daarna komen de bovenste en de onderste rij. Elke les komen er twee of drie toetsen bij, altijd vanuit de thuisrij.',
          '**Hoofdletters, leestekens en cijfers.** Shift met de andere hand, en de rij met cijfers.',
          '**Vlot typen.** Pas als alle toetsen goed gaan, komt de snelheid. Nauwkeurig gaat voor snel.'
        ],
        na: 'Typen op Niveau heeft 37 lessen in 7 niveaus. Elke oefening gebruikt alleen toetsen die uw kind al geleerd heeft.'
      },
      {
        kop: 'Waarom blind typen de moeite waard is',
        tekst: [
          'Kinderen typen steeds meer: werkstukken, verslagen, en op veel scholen ook toetsen. Wie blind typt, kan zich richten op wat het wil schrijven, in plaats van op het zoeken naar letters.',
          'Bovendien is een gewoonte lastig af te leren. Een kind dat jaren met twee vingers typt, moet later opnieuw beginnen. Daarom is groep 5 tot en met 8 een mooi moment om het goed te leren.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Zo ziet een les eruit', knop: 'Hoe werkt het?',
      lijst: [
        ['Les 1', 'De f en de j, met de spatiebalk.', 'Uw kind typt rijtjes als "fff jjj fjf jfj". De goede vinger licht op.'],
        ['Niveau 2', 'De bovenste rij: e, i, r, u, t en o.', 'Nu kan uw kind echte woorden typen. Na elke letter gaat de vinger terug naar de thuisrij.'],
        ['Niveau 6', 'Race tegen de haas.', 'De haas loopt net iets sneller dan uw kind. Zo wordt typen vanzelf vlotter, zonder dat het slordig wordt.']
      ]
    },
    vragen: [
      ['Vanaf welke leeftijd kan mijn kind blind typen leren?', 'Vanaf groep 5, rond 8 jaar. Dan zijn de handen meestal groot genoeg om de toetsen goed te bereiken. Ook oudere kinderen en volwassenen kunnen de cursus volgen.'],
      ['Hoe lang duurt het om blind te leren typen?', 'Dat verschilt per kind. Met een kwartier per dag kent uw kind binnen een paar weken alle letters. Daarna groeit de snelheid verder met oefenen.'],
      ['Werkt het op een tablet?', 'Voor blind typen heeft uw kind een echt toetsenbord nodig. Dat kan een laptop, een Chromebook of een computer zijn, of een tablet met een los toetsenbord.']
    ]
  },
  {
    slug: 'typcursus-voor-kinderen', kruimel: 'Typcursus voor kinderen', kort: 'Online, thuis, in uw eigen tempo',
    titel: 'Online typcursus voor kinderen, vanaf groep 5',
    omschrijving: 'Een online typcursus voor kinderen vanaf groep 5: 37 lessen, speels met sterren en medailles, en typdiploma A, B en C. Thuis op de laptop of Chromebook. De eerste les is gratis.',
    eyebrow: 'Typcursus · groep 5 tot en met 8',
    kop: 'Een typcursus voor kinderen, gewoon thuis',
    intro: 'Typen op Niveau is een complete online typcursus. Uw kind oefent thuis, op een vast moment of wanneer het uitkomt. Een kwartier per dag is genoeg. Aan het eind haalt uw kind typdiploma A, B of C.',
    blokken: [
      {
        kop: 'Wat zit er in de cursus?',
        kaarten: [
          ['37 lessen in 7 niveaus', 'Van de thuisrij tot hoofdletters, leestekens en cijfers. Elk niveau eindigt met een korte niveautoets.'],
          ['Race tegen de haas', 'Een snelheidstrainer die meegroeit: de haas loopt net iets voor op het tempo van uw kind.'],
          ['Foutloos typen', 'Vijf regels zonder één fout. Wie zich vergist, typt alleen die regel opnieuw. Zo leert uw kind rustig en precies typen.'],
          ['Medailles en oefendagen', 'Medailles en een teller van de dagen waarop uw kind oefende. Die teller gaat nooit terug naar nul.']
        ]
      },
      {
        kop: 'Waar let u op bij een typcursus?',
        lijst: [
          '**Echt blind typen.** Een goede cursus leert een vaste vinger per toets, en laat het kind niet naar de toetsen kijken.',
          '**Nauwkeurig vóór snel.** Eerst foutloos, dan pas sneller. Anders slijten fouten in.',
          '**Korte lessen.** Een kind leert meer van een kwartier per dag dan van een uur per week.',
          '**Herhaling van lastige toetsen.** Toetsen die nog niet goed gaan, moeten vaker terugkomen.',
          '**Zichtbare vooruitgang.** Een kind dat ziet dat het sneller wordt, blijft gemotiveerd.'
        ],
        na: 'Op al deze punten is Typen op Niveau gebouwd.'
      }
    ],
    voorbeeldNa: 2,
    vragen: [
      ['Moet ik als ouder meekijken?', 'Dat hoeft niet. De app geeft zelf aan welke vinger bij welke toets hoort, en bij een fout ziet uw kind meteen hoe het wel moet. U kunt wel zien hoe snel uw kind typt en hoe vaak het oefent.'],
      ['Is er ook een cursus voor oudere kinderen of volwassenen?', 'Ja. Op de middelbare school en voor volwassenen zijn de teksten en de vormgeving rustiger en zakelijker. Er is een aparte pagina over typen voor de middelbare school.'],
      ['Kunnen meer kinderen in ons gezin de cursus volgen?', 'Ja. Elk kind krijgt een eigen voortgang. U regelt dat op op-niveau.nl.'],
      ['Is er een proefles?', 'Ja. De eerste les is gratis en zonder account.']
    ]
  },
  {
    slug: 'typdiploma-halen', kruimel: 'Typdiploma halen', kort: 'Diploma A, B en C: snelheid en nauwkeurigheid',
    titel: 'Typdiploma halen: diploma A, B en C online',
    omschrijving: 'Haal typdiploma A, B of C online. Uw kind leert eerst blind typen met tien vingers en doet daarna examen. Met het aantal aanslagen per minuut op het diploma. De eerste les is gratis.',
    eyebrow: 'Typdiploma · groep 6 tot en met de brugklas',
    kop: 'Een typdiploma halen, stap voor stap',
    intro: 'Een typdiploma laat duidelijk zien dat uw kind blind en vlot kan typen. In Typen op Niveau zijn er drie diploma\'s: A, B en C. Elk diploma vraagt een bepaalde snelheid en een bepaald percentage goed.',
    blokken: [
      {
        kop: 'De drie diploma\'s',
        kaarten: [
          ['Typdiploma A', 'Alle letters, hoofdletters en leestekens, blind getypt. Twee minuten typen, minstens 75 aanslagen per minuut en 90% goed. Past bij groep 6 en 7.'],
          ['Typdiploma B', 'Vlot en blind typen, ook met cijfers. Drie minuten typen, minstens 120 aanslagen per minuut en 93% goed. Past bij groep 8.'],
          ['Typdiploma C', 'Het eindexamen: snel en nauwkeurig, met alle tekens. Drie minuten typen, minstens 170 aanslagen per minuut en 95% goed.']
        ],
        na: 'Op het diploma staan het aantal aanslagen per minuut en het percentage goed. Uw kind kan het afdrukken of bewaren als pdf.'
      },
      {
        kop: 'Wat zijn aanslagen per minuut?',
        tekst: [
          'Elke toets die uw kind indrukt, is een aanslag. Ook een spatie en een hoofdletter tellen mee. 120 aanslagen per minuut is ongeveer 20 tot 25 woorden per minuut.',
          'Snelheid alleen is niet genoeg. Wie snel typt maar veel fouten maakt, is langer bezig met verbeteren. Daarom telt ook het percentage goed mee.'
        ]
      }
    ],
    voorbeeldNa: 2,
    vragen: [
      ['Is het een erkend diploma?', 'Typdiploma\'s worden in Nederland uitgegeven door de aanbieder van de cursus, en dat geldt ook voor dit diploma. Het is geen officieel of erkend diploma: de norm is een eigen norm van Op Niveau, en het examen wordt gemaakt zonder officieel toezicht. Op het diploma staan de snelheid en het percentage goed, zodat u kunt zien wat uw kind kan.'],
      ['Wanneer mag mijn kind examen doen?', 'Diploma A komt vrij als uw kind alle letters, hoofdletters en leestekens heeft geleerd. Diploma B en C komen later in de cursus, na de cijfers en het vlot typen.'],
      ['Wie bepaalt de normen?', 'In Nederland bestaat geen landelijke norm voor typen. De normen van diploma A, B en C zijn de normen van Op Niveau. Ze staan ook op het diploma, zodat iedereen kan zien wat uw kind kan.'],
      ['Wat als het examen niet lukt?', 'Dan oefent uw kind gewoon verder en probeert het later opnieuw. De app laat zien welke toetsen nog lastig zijn, en die komen vaker terug.']
    ]
  },
  {
    slug: 'typen-voor-de-middelbare-school', kruimel: 'Typen voor de middelbare school', kort: 'Brugklas: verslagen, e-mails en sneltoetsen',
    titel: 'Typen leren voor de middelbare school en de brugklas',
    omschrijving: 'Goed leren typen voor de middelbare school: blind typen, sneltoetsen, een nette e-mail en een samenvatting. Rustige vormgeving voor de brugklas en ouder. De eerste les is gratis.',
    eyebrow: 'Typen · groep 8 en brugklas',
    kop: 'Klaar voor de middelbare school: goed en snel typen',
    intro: 'Op de middelbare school typt uw kind veel meer: verslagen, presentaties, e-mails aan docenten en soms ook toetsen. Wie dan nog met twee vingers zoekt, verliest veel tijd. Groep 8 en de brugklas zijn een goed moment om het alsnog goed te leren.',
    blokken: [
      {
        kop: 'Wat oefent uw kind voor school?',
        kaarten: [
          ['Blind typen met alle tekens', 'Letters, hoofdletters, leestekens en cijfers, en ook tekens als @, &, %, = en haakjes.'],
          ['Sneltoetsen', 'Kopiëren, plakken, ongedaan maken: handige combinaties die op school veel tijd schelen.'],
          ['Een nette e-mail', 'Een e-mail aan een docent typen, met een aanhef, een duidelijke vraag en een afsluiting.'],
          ['Een samenvatting typen', 'Vlot een tekst typen, zoals bij een verslag of een samenvatting voor een toets.']
        ]
      },
      {
        kop: 'Rustig en zakelijk, niet kinderachtig',
        tekst: [
          'Een brugklasser wil geen cursus met konijntjes en ballonnen. Daarom zijn de teksten en de vormgeving van Typen op Niveau voor de middelbare school en voor volwassenen rustiger en zakelijker. In plaats van een typdiploma haalt uw kind dan een certificaat A, B of C.',
          'De opbouw is hetzelfde: eerst de thuisrij, dan rij voor rij alle toetsen, en pas daarna snelheid. Een kwartier per dag is genoeg.'
        ]
      }
    ],
    voorbeeldNa: 2,
    vragen: [
      ['Mijn kind typt al snel met twee vingers. Heeft blind typen dan zin?', 'Ja. Wie blind typt, kijkt naar het scherm en ziet fouten meteen. Bovendien blijft de snelheid groeien, terwijl typen met twee vingers bij een bepaald tempo stopt. In het begin gaat het even langzamer, dat is normaal.'],
      ['Kan een volwassene de cursus ook volgen?', 'Ja. De cursus loopt van groep 5 tot volwassen. Voor volwassenen zijn de teksten en de vormgeving zakelijk.'],
      ['Werkt het op een Chromebook van school?', 'Ja. Typen op Niveau werkt in de browser, dus ook op een Chromebook of laptop.']
    ]
  },
  {
    slug: 'sneller-leren-typen', kruimel: 'Sneller leren typen', kort: 'Snelheid opbouwen zonder slordig te worden',
    titel: 'Sneller leren typen: tips en oefeningen',
    omschrijving: 'Sneller leren typen zonder slordig te worden: blind typen, race tegen de haas, foutloos typen en een snelheidstest van een minuut. Voor kinderen en volwassenen. De eerste les is gratis.',
    eyebrow: 'Typsnelheid · groep 5 tot volwassen',
    kop: 'Sneller leren typen, zonder slordig te worden',
    intro: 'Sneller typen begint niet bij harder je best doen, maar bij goed typen: met tien vingers, zonder te kijken en met zo min mogelijk fouten. Pas als dat zit, groeit de snelheid bijna vanzelf.',
    blokken: [
      {
        kop: 'Vijf tips om sneller te typen',
        lijst: [
          '**Kijk niet naar het toetsenbord.** Elke keer dat de ogen naar beneden gaan, kost dat tijd.',
          '**Gebruik altijd dezelfde vinger voor dezelfde toets.** Zo hoeven de vingers niet te zoeken.',
          '**Ga terug naar de thuisrij.** Na elke toets gaat de vinger terug naar zijn vaste plek.',
          '**Eerst precies, dan snel.** Een fout verbeteren kost meer tijd dan iets rustiger typen.',
          '**Oefen kort en vaak.** Een kwartier per dag werkt beter dan één lange sessie per week.'
        ]
      },
      {
        kop: 'Zo traint Typen op Niveau de snelheid',
        kaarten: [
          ['Race tegen de haas', 'De haas loopt net iets sneller dan uw kind. Haalt uw kind hem in, dan gaat de haas ook iets harder.'],
          ['Foutloos typen', 'Vijf regels zonder één fout. Zo blijft de nauwkeurigheid goed terwijl de snelheid groeit.'],
          ['Lastige toetsen extra', 'De app houdt per toets bij hoe snel en zeker uw kind is. Trage toetsen komen vaker terug.'],
          ['Snelheidstest', 'Een test van een minuut laat zien hoeveel aanslagen per minuut uw kind typt, en hoeveel procent goed.'],
          ['Letterparen', 'Snelheid zit ook in vaste rijtjes, zoals ij, ui, oe en sch. De app meet die apart en laat de lastigste extra oefenen.']
        ]
      }
    ],
    voorbeeldNa: 2,
    vragen: [
      ['Wat is een goede typsnelheid voor een kind?', 'Typdiploma A vraagt 75 aanslagen per minuut, en past bij groep 6 en 7. Diploma B vraagt 120 aanslagen per minuut, en past bij groep 8. Voor diploma C is dat 170.'],
      ['Mijn kind typt snel, maar met veel fouten. Wat nu?', 'Laat het eerst rustiger typen, tot bijna alles goed gaat. In Typen op Niveau helpt het onderdeel Foutloos typen daarbij: vijf regels zonder één fout.'],
      ['Werkt het ook voor volwassenen?', 'Ja. De cursus loopt van groep 5 tot volwassen, met een zakelijke vormgeving voor volwassenen.']
    ]
  },
  {
    // Pagina voor scholen (10-12, akkoord Sander): schoolfilmpje en schoolpakket. Geen prijzen en geen datums.
    slug: 'typen-op-school', kruimel: 'Typen op school', kort: 'Voor scholen: de hele groep blind typen',
    titel: 'Typen op school: blind typen voor de hele groep',
    omschrijving: 'Typen op Niveau voor basisscholen: een kwartier per dag in de klas, elk kind op eigen niveau en samen het typdiploma halen. Zonder persoonsgegevens, in de browser en op Chromebooks.',
    eyebrow: 'Voor scholen · groep 5 tot en met 8',
    kop: 'Elk kind blind typen aan het eind van de basisschool',
    intro: 'Typen is een vaardigheid voor het leven, net als zwemmen en fietsen. Met Typen op Niveau leert de hele groep blind typen met tien vingers, met een kwartier oefenen per dag.',
    knoppen: (p, onder) => `<a class="knop oranje" href="${B}contact.html">Vraag een kennismaking aan</a><a class="knop ${onder ? 'demo' : 'rand'}" href="../">Probeer de eerste les</a>`,
    cursus: true,
    film: { kop: 'Bekijk het filmpje voor scholen', tekst: 'In 38 seconden ziet u hoe Typen op Niveau in de klas werkt. Met echte beelden uit de app en zonder geluid.', bron: '../media/typen-scholen.mp4', poster: '../media/typen-scholen-poster.jpg' },
    blokken: [
      {
        kop: 'Zo werkt het in de klas',
        lijst: [
          '**Een kwartier per dag.** Kort en vaak oefenen werkt beter dan één lange les. Een vast moment in het rooster is genoeg.',
          '**Elk kind op eigen niveau.** De app houdt per toets bij hoe zeker en hoe vlot een leerling is. Lastige toetsen komen vaker terug, en een paar dagen later nog een keer.',
          '**Een instaptoets.** Leerlingen die al een beetje kunnen typen, beginnen meteen op hun eigen niveau.',
          '**Echt blind typen.** De kijkmeter merkt het als een leerling twijfelt bij een toets die het al kent. Dan volgt een ronde zonder toetsenbord op het scherm.'
        ]
      },
      {
        kop: 'Waarom blind typen leren?',
        tekst: [
          'Leerlingen schrijven steeds vaker op de computer. Wie vlot typt, houdt de aandacht bij de inhoud van de tekst en niet bij het zoeken naar toetsen.',
          'Onderzoek in Australië bij 544 leerlingen van ongeveer zeven jaar laat dat ook zien: hoe vlotter een kind typte, hoe beter de tekst die het op de computer schreef. Typen voorspelde de kwaliteit van de tekst sterker dan spelling (tijdschrift Reading and Writing, uitgeverij Springer).',
          'Typen is een aanvulling op het schrijven met de hand, geen vervanging. Leren schrijven met pen en potlood blijft belangrijk.'
        ]
      },
      {
        kop: 'Het schoolpakket',
        tekst: ['Met het schoolpakket gebruiken alle groepen van uw school Typen op Niveau. Dit zit erin:'],
        lijst: [
          'De hele typcursus: 37 lessen in 7 niveaus, met niveautoetsen en trainingen zoals de race tegen de haas.',
          'Typdiploma A, B en C, om af te drukken en samen te vieren.',
          'Een rustige versie voor de brugklas, met dezelfde lessen.',
          'Werkt in de browser, ook op Chromebooks. U hoeft niets te installeren.'
        ],
        na: 'Een overzicht per groep voor de leerkracht maken we nu, net als bij Rekenen op Niveau. Vraag een kennismaking aan: we bespreken graag wat bij uw school past.'
      },
      {
        kop: 'Zonder persoonsgegevens',
        kaarten: [
          ['Geen namen nodig', 'Leerlingen typen met een bijnaam of een nummer.'],
          ['Geen e-mailadressen', 'En geen wachtwoorden voor kinderen.'],
          ['Geen reclame', 'En geen volgcookies.'],
          ['Niets installeren', 'Het werkt in de browser, ook op Chromebooks.']
        ]
      },
      {
        kop: 'Samen het typdiploma halen',
        tekst: [
          'Een typdiploma is net als een zwemdiploma een mijlpaal. Typdiploma A past bij groep 6 en 7, diploma B bij groep 8. Diploma C is het eindexamen: snel en foutloos, met alle tekens.',
          'Heeft de hele groep het diploma gehaald? Dan vieren jullie dat samen.'
        ]
      }
    ],
    voorbeeldNa: 4,
    helptKop: 'Zo helpt Typen op Niveau de leerkracht',
    helpt: [
      ['De app legt uit', 'De volgende toets en de goede vinger lichten op. Bij een fout ziet de leerling meteen hoe het wel moet.'],
      ['Iedereen in eigen tempo', 'Snelle typers gaan door, anderen krijgen meer oefening. Niemand hoeft op de groep te wachten.'],
      ['Zichtbaar resultaat', 'Een snelheidstest van een minuut, niveautoetsen en typdiploma A, B en C laten zien hoe snel en precies een leerling typt.'],
      ['Goed zitten', 'Een pagina met tips over houding: voeten plat, rug recht, polsen los.']
    ],
    ctaKop: 'Kennismaken?',
    ctaTekst: 'Vraag een kennismaking aan. We laten de app zien en bespreken wat bij uw school past.',
    vragen: [
      ['Hoeveel tijd kost het in de klas?', 'Een kwartier per dag is genoeg. Kort en vaak oefenen werkt beter dan af en toe een lange les.'],
      ['Vanaf welke groep kan het?', 'Vanaf groep 5. Ook in de brugklas werkt het, met een rustigere vormgeving.'],
      ['Hebben leerlingen een account nodig?', 'Nee. Een leerling kiest een bijnaam. Er is geen e-mailadres en geen wachtwoord nodig.'],
      ['Werkt het op Chromebooks en tablets?', 'Op Chromebooks, laptops en computers wel. Typen leer je op een echt toetsenbord: op een tablet kan het alleen met een los toetsenbord.'],
      ['Wat kost het schoolpakket?', 'Dat verschilt per school. Vraag een kennismaking aan, dan doen we een voorstel.']
    ]
  }
  ,
  {
    // Verbeterronde 2 (akkoord Sander 11-12): pagina voor ouders van kinderen met dyslexie. Alleen wat de app echt doet.
    slug: 'typen-met-dyslexie', kruimel: 'Typen met dyslexie', kort: 'Blind typen leren in een eigen tempo',
    titel: 'Typen leren met dyslexie: blind typen in een eigen tempo',
    omschrijving: 'Typen op Niveau heeft een dyslexiemodus: geen snelheidsdoel in de lessen, meer ruimte in de uitleg en een aangepaste norm voor typdiploma B en C. Zonder verklaring. De eerste les is gratis.',
    eyebrow: 'Dyslexie · vanaf groep 5',
    kop: 'Blind typen leren met dyslexie',
    intro: 'Voor veel kinderen met dyslexie kost schrijven met de hand veel moeite. Blind typen kan dan helpen: de vingers weten de weg, zodat de aandacht naar de tekst zelf gaat. In de dyslexiemodus van Typen op Niveau leert uw kind dat in een eigen tempo.',
    blokken: [
      {
        kop: 'Wat de dyslexiemodus doet',
        lijst: [
          '**Geen snelheidsdoel in de lessen.** Uw kind haalt een les met 90% goed, in een eigen tempo.',
          '**Sterren voor nauwkeurig typen.** Niet voor snel typen.',
          '**Meer ruimte in de uitleg.** Tussen letters, woorden en regels.',
          '**Een aangepaste norm voor het typdiploma.** Diploma B vraagt dan 75 en diploma C 110 aanslagen per minuut, met hetzelfde percentage goed. Op het diploma staat "aangepaste norm", zonder reden.',
          '**De stem leest voor.** Bij het aanzetten gaat de voorleesstem ook aan.'
        ]
      },
      {
        kop: 'Zo zet u hem aan',
        tekst: [
          'U zet de dyslexiemodus aan bij uw kind in het ouderportaal op op-niveau.nl. Uw kind kan hem ook zelf aanzetten in de app, bij Account.',
          'U hebt geen verklaring nodig. We bewaren alleen of de dyslexiemodus aan of uit staat, geen reden en geen gegevens over dyslexie. De hulpmiddelen komen uit de landelijke richtlijnen voor scholen.'
        ]
      },
      {
        kop: 'Tips voor thuis',
        lijst: [
          '**Kort en vaak.** Een kwartier per dag werkt beter dan een lange les per week.',
          '**Eerst precies, dan snel.** Snelheid komt vanzelf als de vingers de weg kennen.',
          '**Luistertypen.** Vanaf niveau 4 hoort uw kind een zin en typt het die blind. Dat oefent typen en spellen tegelijk.',
          '**Vier elke stap.** Elk niveau en elk diploma is een mijlpaal.'
        ]
      }
    ],
    voorbeeldNa: 1,
    vragen: [
      ['Heeft mijn kind een dyslexieverklaring nodig?', 'Nee. U of uw kind zet de dyslexiemodus gewoon aan. We vragen nergens om een verklaring.'],
      ['Is het diploma dan minder waard?', 'Nee. Uw kind laat met het diploma zien dat het blind kan typen, met hetzelfde percentage goed. Alleen de snelheid is aangepast. Dat staat op het diploma.'],
      ['Wordt er iets over dyslexie bewaard?', 'Nee. Alleen of de dyslexiemodus aan of uit staat.']
    ]
  },
  {
    // Verbeterronde 2 (akkoord Sander 11-12): handleiding voor de leerkracht. Geen prijzen en geen datums.
    slug: 'handleiding-leerkracht', kruimel: 'Handleiding leerkracht', kort: 'Zo gebruikt u Typen op Niveau in de klas',
    titel: 'Handleiding voor de leerkracht: typen in de klas',
    omschrijving: 'Zo gebruikt u Typen op Niveau in de klas: een startles, een kwartier per dag, een planning per week en samen het typdiploma halen. Voor groep 5 tot en met 8 en de brugklas.',
    eyebrow: 'Voor leerkrachten · groep 5 tot en met 8',
    kop: 'Handleiding: Typen op Niveau in de klas',
    intro: 'Met een kwartier per dag leert de hele groep blind typen. Deze handleiding helpt u op weg: van de eerste les tot het typdiploma.',
    knoppen: (p, onder) => `<a class="knop oranje" href="../typen-op-school/">Typen op school</a><a class="knop ${onder ? 'demo' : 'rand'}" href="../">Probeer de eerste les</a>`,
    helptKop: 'Zo helpt Typen op Niveau de leerkracht',
    helpt: [
      ['De app legt uit', 'De volgende toets en de goede vinger lichten op. Bij een fout ziet de leerling meteen hoe het wel moet.'],
      ['Iedereen in eigen tempo', 'Snelle typers gaan door, anderen krijgen meer oefening. Niemand hoeft op de groep te wachten.'],
      ['Zichtbaar resultaat', 'Een snelheidstest van een minuut, niveautoetsen en typdiploma A, B en C laten zien hoe snel en precies een leerling typt.'],
      ['Goed zitten', 'Een pagina met tips over houding: voeten plat, rug recht, polsen los.']
    ],
    blokken: [
      {
        kop: 'De startles (ongeveer 30 minuten)',
        lijst: [
          '**Goed zitten.** Bespreek samen de pagina Goed zitten: voeten plat, rug recht, polsen los.',
          '**De thuisrij.** Laat de leerlingen de bultjes op de f en de j voelen. Daar rusten de wijsvingers.',
          '**Een bijnaam.** Elke leerling kiest een bijnaam. Er zijn geen namen, e-mailadressen of wachtwoorden nodig.',
          '**De instaptoets.** Leerlingen die al een beetje blind typen, doen de instaptoets en beginnen op hun eigen niveau. De anderen beginnen bij les 1.'
        ]
      },
      {
        kop: 'Een kwartier per dag',
        tekst: [
          'Plan een vast moment in het rooster, bijvoorbeeld na de pauze. Een kwartier per dag werkt beter dan een lange les per week. Op het overzicht ziet een leerling een ring die volloopt tot een kwartier.',
          'Een leerling doet in een kwartier meestal een les of een training. Na ongeveer twintig minuten typen geeft de app vanzelf een pauzetip.'
        ]
      },
      {
        kop: 'Een planning per week',
        lijst: [
          '**Week 1 en 2: de thuisrij (niveau 1).** Rustig beginnen, liever goed dan snel.',
          '**Week 3 tot en met 6: de bovenste en onderste rij (niveau 2 en 3).**',
          '**Week 7 en 8: hoofdletters en leestekens (niveau 4).** Daarna kan de groep typdiploma A doen.',
          '**Week 9 en 10: cijfers (niveau 5).**',
          '**Vanaf week 11: vlot typen en typen voor school (niveau 6 en 7).** Met Echt typen, Zelf schrijven en daarna diploma B en C.'
        ],
        na: 'Dit is een richtlijn. De app past zich per leerling aan: snelle typers gaan door, anderen krijgen meer oefening.'
      },
      {
        kop: 'Het typdiploma',
        tekst: [
          'Een leerling kan eerst een proefexamen doen. Dat telt niet mee en niemand anders ziet de uitslag. Het echte examen heeft altijd een andere tekst dan de lessen.',
          'Diploma A past bij groep 6 en 7, diploma B bij groep 8. Het diploma kan de leerling afdrukken. Vier het samen, zoals een zwemdiploma.'
        ]
      },
      {
        kop: 'Extra steun',
        tekst: [
          'Voor leerlingen met dyslexie is er een dyslexiemodus, zonder snelheidsdoel in de lessen en met een aangepaste norm voor diploma B en C. Bij "minder beweging" op het apparaat is de woordenregen rustiger, en die kan altijd op pauze.'
        ]
      }
    ],
    voorbeeldNa: 2,
    vragen: [
      ['Hoeveel tijd kost het?', 'Een kwartier per dag. Met vier of vijf keer per week zijn de meeste leerlingen na ongeveer twee maanden klaar voor diploma A.'],
      ['Wat doen snelle typers?', 'Die gaan gewoon door naar het volgende niveau, of oefenen met de trainingen zoals de race tegen de haas en Echt typen.'],
      ['Werkt het op Chromebooks?', 'Ja. Het werkt in de browser, u hoeft niets te installeren. Een tablet kan alleen met een los toetsenbord.']
    ]
  }
];
