/* ===== Woorden, zinnen en teksten (eigen teksten van Op Niveau; alleen tekens die op een gewoon toetsenbord staan) ===== */
const WOORDEN = (
  // thuisrij
  'als las sla dal das kas laf lak jas dak kaas kalf klas gas glas hal half had dag lag haas kaal hals slag gala ja al ' +
  'saga gaf hak glad kalk ' +
  // met e en i
  'de die dief lief kies fee heel geel heks deel dik dikke ijs ijsje kijk fiets hij zij gek leek sein ' +
  'is in kin lid lied liedje dag ik die vis hek elf zes ' +
  'des leg geld half glas idee heg lees les held hield fijn kei ideaal ' +
  // met r u t o w p q y
  'rek rij rood roos rug ruit raar rots riet regen rit rode ' +
  'uur uil uit duur huis muis hut put juf kruk ' +
  'tak tas tent tijd toe tol top taart tegel tafel thee trui tuin ' +
  'oog oor oud ook op of olie oom kok pot pop post ' +
  'wit wat wie waar wel water wolk weg werk wereld woord wiel ' +
  'pak pet pad pas pier poes poort pret pauze papier potlood park ' +
  'quiz yoga pony hobby type party ' +
  'dorp fort sport sterk hoed hoek hoop kort koud kous klok klaar trap tram ' +
  'deur dier fles fruit gras groot groep gitaar hart hoofd iets joggen kast kleur koffer ladder lepel ' +
  'appel aarde ster stoel straat strip stad tijger toets touw trein ' +
  'goed graag goud gaat gaan doet doos draak droog druk eerst eten fout fris ' +
  'kerk kist laat lamp lief licht ' +
  // met n m v b c x z
  'een en nu nee niet nog naam neus nacht nieuw noord ' +
  'man maan mama melk mens mooi muziek maken morgen middag minuut ' +
  'van voor vier vijf veel vogel vriend vraag vuur vlag vandaag ' +
  'bal bed boek boom bos brood broek brug bank bus buiten beter bezig ' +
  'computer camping circus cent cola ' +
  'zon zee zak zout zand zeven zeggen zitten zomer zwart zwemmen ' +
  'taxi examen extra ' +
  'kind kinderen school klasgenoot meester lezen rekenen schrijven tekenen spelen fietsen lopen rennen springen ' +
  'hond kat konijn paard vis kip koe varken schaap eend ' +
  'rood blauw groen geel oranje paars roze bruin grijs ' +
  'maandag dinsdag woensdag donderdag vrijdag zaterdag zondag ' +
  'januari februari maart april juni juli augustus september oktober november december ' +
  'winter lente herfst sneeuw wind storm ' +
  'toetsenbord letter vinger hand spatie scherm muis printer tablet ' +
  'appeltaart chocolade pannenkoek boterham kaas hagelslag ' +
  'vriendschap verjaardag vakantie schoolreis zwembad speeltuin bibliotheek ' +
  'avontuur dinosaurus olifant giraffe krokodil vlinder pelikaan ' +
  'ontdekken onderzoek uitleggen nadenken samenwerken oefenen leren ' +
  'gemeente provincie hoofdstad rivier ' +
  'telefoon televisie fototoestel koelkast wasmachine ' +
  'weekend weekendje morgenochtend avondeten ' +
  'kampioen wedstrijd voetbal hockey basketbal tennis turnen judo dansen ' +
  'geschiedenis aardrijkskunde natuurkunde wiskunde biologie ' +
  'presentatie werkstuk boekverslag spreekbeurt ' +
  'belangrijk interessant gezellig spannend moeilijk makkelijk ' +
  'zonnebloem regenboog sterrenhemel vuurtoren windmolen ' +
  // letterparen (ij, ui, oe, eu, ou, au, ie, ei, sch, ng, nk, st)
  'deur reus leuk keuken neus kleur jeuk saus pauw blauw auto hout touw boer koe voet bloem zoen hoed ' +
  'tuin duif buik fluit kuil wijs prijs ijzer reis trein klein dief riet ' +
  'schip schoen schaal schoon schrift schoot tong bang lang ring zingen ding koning jong drink denk dank bank stoep stil stok post'
).split(/\s+/).filter(Boolean).filter((w, i, a) => a.indexOf(w) === i);

// de 100 woorden die je het vaakst typt
const VAAK = 'de het een en van in is dat op te zijn voor met niet aan er die maar om ook als dan bij nog uit wat al of je ik we hij zij ze naar kan wel was hebben worden over zo moet door heel veel nu wordt meer geen hun goed tot onder deze dit tegen alleen omdat waar wie hoe twee jaar dag tijd mensen kinderen school huis eerste nieuwe grote komen gaan zien weten zeggen maken doen geven staan zitten vinden denken willen kunnen mogen zullen moeten laten krijgen gaat komt ging kwam heeft had werd zou'.split(' ');

const ZINNEN = [
  'De kat ligt in de zon.', 'Ik heb een fiets.', 'Wij gaan naar het park.', 'De hond rent hard.', 'Het is koud buiten.',
  'Mag ik een glas water?', 'Wat een mooie dag!', 'Hij leest een boek.', 'Zij speelt op de gitaar.', 'De juf is aardig.',
  'Ik eet een appel.', 'Het regent al de hele dag.', 'Waar is mijn jas?', 'We gaan morgen zwemmen.', 'De vogel zingt in de boom.',
  'Hij is heel goed in rekenen.', 'Ik ga met de trein naar oma.', 'De zon gaat onder.', 'Wie wil er thee?', 'Het is feest!',
  'De klas gaat op schoolreis.', 'Ik heb een nieuwe tas.', 'Het water is heel koud.', 'De koe staat in de wei.', 'Kijk uit, een fietser!',
  'Ik typ met tien vingers.', 'Mijn vingers liggen op de thuisrij.', 'Ik kijk naar het scherm en niet naar mijn handen.',
  'De les begint om half negen.', 'Na school ga ik voetballen.', 'Mijn broer is ouder dan ik.', 'Zullen we samen spelen?',
  'De bibliotheek is open op woensdag.', 'Ik heb een spreekbeurt over haaien.', 'In de herfst vallen de bladeren.',
  'De boer heeft drie paarden.', 'Het vliegtuig vliegt boven de wolken.', 'Ik mag vandaag kiezen wat we eten.',
  'Lisa en Sem lopen naar school.', 'Opa woont in Utrecht.', 'Ben jij al klaar met je werk?', 'Wat heb jij in je tas?',
  'Het was een spannende wedstrijd!', 'Ik vind lezen leuk.', 'De meester leest voor uit een dik boek.', 'We hebben een hamster.',
  'Pas op: de vloer is nat.', 'Hij zei: "Kom je ook?"', "Het is Sara's verjaardag.", 'Na de pauze gaan we tekenen.',
  'Typen gaat steeds sneller.', 'Mijn moeder werkt in het ziekenhuis.', 'Een slak is niet zo snel.', 'De zee is wild vandaag.',
  'Op zaterdag ga ik naar de markt.', 'De trein vertrekt van spoor drie.', 'Ik heb een tien voor mijn toets!', 'Hoe laat is het?',
  'De school ligt aan het water.', 'Morgen hebben we een vrije dag.', 'Bram, Fleur en Noor zitten in groep zes.', 'Zij woont in Den Haag.',
  'Wie het eerst komt, het eerst maalt.', 'Oefening baart kunst.', 'Haastige spoed is zelden goed.', 'Wat zit er in de doos?',
  'De taart is voor iedereen.', 'Ik zet de computer aan.', 'Sla je werk goed op.', 'Een goede houding is belangrijk.',
];
// zinnen met cijfers (les 28 en verder)
const ZINNEN_CIJFERS = [
  'Ik woon op nummer 27.', 'De les begint om 8.30 uur.', 'Het boek kost 12 euro.', 'In de klas zitten 28 kinderen.',
  'Mijn verjaardag is op 14 mei.', 'We lopen 5 kilometer.', 'Bus 19 rijdt om de 10 minuten.', 'Het is 21 graden.',
  'Ik heb 3 broers en 1 zus.', 'De toets is op 6 juni.', 'In de zomer gaan we naar Texel.', 'Bel me na 4 uur.',
  'Op pagina 45 staat de opdracht.', 'Er passen 60 mensen in de bus.', 'Hij sprong 1,5 meter hoog.', 'De film duurt 98 minuten.',
];
ZINNEN.push(...ZINNEN_CIJFERS);

const NAMEN = ['Jan', 'Kim', 'Luuk', 'Noor', 'Yara', 'Unal', 'Ilse', 'Olaf', 'Pim', 'Hanna', 'Hugo', 'Mila', 'Niels', 'Levi', 'Julia', 'Puck', 'Myrthe', 'Lotte', 'Isa', 'Otto',
  'Amsterdam', 'Utrecht', 'Leiden', 'Haarlem', 'Groningen', 'Nijmegen', 'Maastricht', 'Lelystad', 'Kampen', 'Hoorn', 'Pieter', 'Mijke', 'Joost',
  'Anna', 'Sem', 'Daan', 'Fleur', 'Tess', 'Ruben', 'Emma', 'Gijs', 'Bram', 'Zoe', 'Sara', 'Floor', 'Wout', 'Cas', 'Vera', 'Thijs', 'Roos', 'Eva', 'Gouda', 'Assen', 'Zwolle', 'Delft', 'Breda', 'Rotterdam', 'Texel', 'Arnhem', 'Eindhoven', 'Venlo'];

// tekens uit les 33 en 34, zoals je ze echt gebruikt
const SPECIAAL_A = ['mail naar juf@school.nl', 'mijn adres is sem@voorbeeld.nl', 'kijk op #pagina 4', 'Tom & Jerry', 'Dik & Dun', 'zie de bijlage (pagina 2)', 'het antwoord (zie hieronder)', 'vraag #3 is lastig', 'info@bibliotheek.nl', 'Bas & Lotte (groep 8)'];
const SPECIAAL_B = ['3 + 4 = 7', '10 * 2 = 20', '50% korting', '9 + 1 = 10', 'mijn_werkstuk_v2', '100% zeker', '7 * 8 = 56', '25% van 80 = 20', '12 + 13 = 25', 'naam_klas_datum'];

const MAILS = [
  'Beste juf Ellen,\nIk ben ziek en kan vandaag niet naar school komen. Wilt u mijn huiswerk naar mij mailen?\nMet vriendelijke groet,\nSem',
  'Beste meneer De Vries,\nIn de bijlage stuur ik mijn werkstuk over de Tweede Wereldoorlog. Ik hoor graag wat u ervan vindt.\nMet vriendelijke groet,\nNoor Jansen',
  'Hallo Fleur,\nZullen we zaterdag samen naar de bibliotheek gaan? Ik kan om 2 uur bij jou zijn.\nGroetjes,\nLisa',
  'Beste mevrouw Bakker,\nIk wil graag meedoen met de schoolkrant. Ik schrijf graag verhalen en ik kan goed typen.\nMet vriendelijke groet,\nDaan',
];

// sneltoetsen (les 35); werkt met Ctrl en op een Mac met Cmd
const SNELTOETSEN = [
  { k: 'c', wat: 'Kopiëren' }, { k: 'v', wat: 'Plakken' }, { k: 'x', wat: 'Knippen' }, { k: 'z', wat: 'Ongedaan maken' },
  { k: 'a', wat: 'Alles selecteren' }, { k: 's', wat: 'Opslaan' }, { k: 'b', wat: 'Vet maken' }, { k: 'i', wat: 'Schuin maken (cursief)' },
  { k: 'u', wat: 'Onderstrepen' }, { k: 'f', wat: 'Zoeken' }, { k: 'p', wat: 'Afdrukken' }, { k: 'y', wat: 'Opnieuw doen' },
];

// teksten voor vlot typen, snelheidstest en diploma's; nv = vanaf welk niveau
const TEKSTEN = [
  { nv: 6, titel: 'De vuurtoren', tekst: 'Op het eiland staat een oude vuurtoren. Elke avond gaat het licht aan, zodat de schepen veilig de haven in kunnen varen. Vroeger woonde de wachter boven in de toren. Nu gaat het licht vanzelf aan en uit.' },
  { nv: 6, titel: 'Een dag op de boerderij', tekst: 'Om zes uur in de ochtend worden de koeien gemolken. Daarna krijgen de kalfjes melk en lopen de kippen over het erf. Tijn helpt zijn vader met het voeren van de schapen. Het is hard werken, maar hij vindt het geweldig.' },
  { nv: 6, titel: 'De verdwenen fiets', tekst: 'Toen Yara uit de bibliotheek kwam, was haar fiets weg. Ze zocht overal, maar hij stond nergens. Had iemand hem meegenomen? Toen zag ze hem staan, aan de andere kant van het plein. Ze had hem zelf daar neergezet!' },
  { nv: 6, titel: 'Waarom vallen bladeren?', tekst: 'In de herfst worden de dagen korter en kouder. Een boom kan dan niet genoeg zonlicht krijgen om voedsel te maken. Daarom laat hij zijn bladeren vallen. Zo spaart hij water en energie tot het weer lente wordt.' },
  { nv: 6, titel: 'Mijn hobby', tekst: 'Mijn hobby is tekenen. Ik teken het liefst dieren, vooral paarden en honden. Op woensdag ga ik naar tekenles. Daar leer ik hoe je schaduw maakt en hoe je een tekening net echt laat lijken. Later wil ik strips maken.' },
  { nv: 6, titel: 'Het schoolplein', tekst: 'Ons schoolplein is helemaal nieuw. Er staat een klimrek, een zandbak en een moestuin. In de moestuin groeien tomaten, radijsjes en sla. Elke klas zorgt een week voor de planten. Wie vergeet water te geven, krijgt slappe sla.' },
  { nv: 7, titel: 'Een spreekbeurt voorbereiden', tekst: 'Een goede spreekbeurt begint met een onderwerp dat je zelf leuk vindt. Zoek informatie in boeken en op betrouwbare websites. Schrijf de belangrijkste punten op kaartjes. Oefen thuis een paar keer hardop, en let op de tijd: 10 minuten is vaak genoeg.' },
  { nv: 7, titel: 'Water besparen', tekst: 'Een gemiddelde Nederlander gebruikt ongeveer 130 liter water per dag. Het meeste gaat op aan douchen en het doortrekken van de wc. Wie 2 minuten korter doucht, bespaart al snel 15 liter. Ook een volle wasmachine scheelt veel water en energie.' },
  { nv: 7, titel: 'De eerste computer', tekst: 'De eerste computers waren zo groot als een kamer. Ze konden alleen rekenen en waren heel duur. Rond 1980 kwamen er computers voor thuis. Nu heeft bijna iedereen een computer in zijn broekzak: de smartphone. Toch is een toetsenbord nog steeds heel handig om lange teksten te maken.' },
  { nv: 7, titel: 'Veilig online', tekst: 'Gebruik voor elk account een ander wachtwoord, en maak het lang: een zin van een paar woorden werkt goed. Deel nooit je wachtwoord met vrienden. Krijg je een vreemd bericht met een link? Klik er niet op, maar vraag eerst een volwassene wat het is.' },
  { nv: 7, titel: 'Goed zitten', tekst: 'Wie veel typt, moet goed zitten. Zet je voeten plat op de grond en houd je rug recht tegen de leuning. Je ellebogen maken ongeveer een hoek van 90 graden. Het scherm staat recht voor je, op een armlengte afstand. Sta regelmatig even op en neem een korte pauze.' },
  { nv: 7, titel: 'De Waddenzee', tekst: 'De Waddenzee is sinds 2009 Werelderfgoed. Twee keer per dag valt een groot deel droog. Dan kun je met een gids over de bodem van de zee lopen: wadlopen. In het slik leven wormen, schelpdieren en krabben. Vogels komen er van heinde en verre om te eten.' },
  { nv: 6, vo: true, titel: 'Thuiswerken', tekst: 'Steeds meer mensen werken een paar dagen per week thuis. Dat scheelt reistijd, maar vraagt ook discipline. Een vaste werkplek helpt, net als een duidelijk begin en einde van de werkdag. Wie de hele dag typt, doet er goed aan om elk uur even op te staan.' },
  { nv: 6, vo: true, titel: 'Een goede samenvatting', tekst: 'Een samenvatting is korter dan de oorspronkelijke tekst, maar bevat wel alle hoofdzaken. Lees eerst de hele tekst. Markeer daarna per alinea de belangrijkste zin. Schrijf de samenvatting in je eigen woorden en laat voorbeelden en details weg.' },
  { nv: 7, vo: true, titel: 'Een zakelijke e-mail', tekst: 'Een zakelijke e-mail begint met een duidelijke onderwerpregel. Houd de tekst kort: wat wil je, en wanneer heb je het nodig? Sluit af met een groet en je naam. Lees de e-mail altijd nog een keer na voordat je op Verzenden klikt.' },
  { nv: 7, vo: true, titel: 'Het stemrecht', tekst: 'In Nederland mag je stemmen vanaf je 18e. Je kiest dan wie er namens jou in de gemeenteraad, de Provinciale Staten of de Tweede Kamer komt. In 1919 kregen ook vrouwen kiesrecht. Sindsdien mogen mannen en vrouwen allebei meebeslissen over de toekomst van het land.' },
];
