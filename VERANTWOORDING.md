# Verantwoording Typen op Niveau

## Kerndoelen (SLO)

Typen met tien vingers staat niet als apart kerndoel in de (concept)kerndoelen. Wel raken deze kerndoelen eraan (bron: SLO, *Kerndoelen primair onderwijs*, juli 2026, en SLO, *Definitieve conceptkerndoelen digitale geletterdheid*, juli 2025):

| Kerndoel | Wat | Hoe in Typen op Niveau |
|---|---|---|
| PO Nederlands 3A en 3C | Schrijven op letter-, schrift- en tekstniveau "met een leesbaar handschrift en typschrift" | Alle lessen: van losse letters (niveau 1-3) via zinnen met hoofdletters en leestekens (niveau 4) naar hele teksten (niveau 6-7) |
| PO digitale geletterdheid 22A | Basale mogelijkheden van software gebruiken, waaronder tekstverwerken | Niveau 7: sneltoetsen (kopiëren, plakken, ongedaan maken, opslaan, vet, cursief), een e-mail met aanhef en afsluiting, regels met Enter |
| VO onderbouw digitale geletterdheid 21A | Geavanceerde mogelijkheden van software gebruiken | Niveau 7 en diploma C: efficiënt werken met sneltoetsen en speciale tekens (@, #, &, %, +, =) |
| PO 24B / VO 23B digitale geletterdheid | Rekening houden met eigen fysieke en mentale gezondheid bij digitale technologie | Pagina "Zo zit je goed" (houding, scherm, pauzes), tekst "Goed zitten" in de oefenteksten |

Er staan in de kerndoelen geen snelheden of niveaus voor typen. De lesdoelen (aanslagen per minuut) en de diploma-eisen zijn daarom eigen normen van Op Niveau, gebaseerd op wat gebruikelijk is na een typcursus: 75 apm (diploma A, groep 6-7), 120 apm (B, groep 8) en 170 apm (C, brugklas), steeds met minstens 90-95% goed. Aanslagen per minuut tellen alleen goed getypte tekens.

## Toetsenbord

QWERTY zoals op Chromebooks en de meeste schoolcomputers in Nederland (ook "US-International"). Vingerzetting volgens de gangbare tienvingermethode: thuisrij a s d f / j k l ;, wijsvingers op de streepjes van f en j, hoofdletters en tekens met de Shift van de andere hand, spatie met de duim. Op toetsenborden die bij ' en " even wachten (dode toetsen) zegt de les dat je een spatie moet typen.

## Teksten

Alle woorden, zinnen, e-mails en teksten zijn eigen teksten van Op Niveau. Ze bevatten alleen tekens die op een gewoon toetsenbord zonder AltGr staan (geen é, ë, €); dat wordt getest. De enige uitzondering is de aparte training "Accenten en trema" (na les 23): daar oefen je é, ë, ï, ö en ü met een dode toets, en die teksten komen niet in de gewone lessen of diploma's. De woordenlijst bevat alledaagse woorden uit de leefwereld van kinderen (school, dieren, kleuren, dagen, maanden, sport, schoolvakken).

## Privacy

De app bewaart alles op het apparaat (localStorage). Alleen als een ouder de app koppelt met een koppelcode gaat de voortgang naar de ouderomgeving van Op Niveau (Supabase, EU). Er worden geen toetsaanslagen of getypte teksten verstuurd, alleen samenvattingen per oefening (snelheid, percentage goed, duur) en per toets het aantal goede en foute aanslagen. De pincode van de ouderhoek blijft op het apparaat.


## Didactiek en onderzoek (3-12-2026)

- **Kort en verspreid oefenen.** Baddeley & Longman (1978, *Ergonomics* 21(8)): 1 uur per dag leerde sneller en nauwkeuriger dan 2 uur per dag; massaal oefenen was het slechtst, al vonden deelnemers het prettiger. Daarom: korte lessen van hooguit 10 minuten, een pauzemelding na 20 minuten en een teller van oefendagen die nooit terug naar nul gaat (zie "Groei boven doelen" verderop).
- **Eerst de plek van de letters, dan nauwkeurigheid en snelheid.** Daarom per les 90% goed als eis, foutloos-training, en snelheidsdoelen die pas later oplopen.
- **Blind typen toetsen.** Logan, Ulrich & Lindsey (2016, *JEP: HPP*): wie echt blind typt, blijft even snel als het toetsenbord verborgen is; wie kijkt, niet. Daarom niveautoetsen en diploma's zonder toetsenbord op het scherm.
- **Adaptief en per toets.** Van den Bergh e.a. (2015, *Perceptual and Motor Skills* 121(3)): vingers per toets worden eerst snel beter, woorden later. Daarom beheersing per toets, lastige toetsen in elke les en woorden/zinnen pas na de losse toetsen.
- **Vergeten.** Na 9 maanden zonder oefenen is zo'n 30% van de snelheid weg (Baddeley & Longman). Daarom gespreide herhaling (1 tot 8 dagen rust per toets).
- **Fijne motoriek.** McGlashan e.a. (2017, *Human Movement Science* 56): kinderen van 8-10 jaar gingen na 4 weken typspel (10 min, 5x per week) vooruit in handvaardigheid (kleine groep). Startleeftijd: rond 8 jaar / groep 5.

## Vier extra's (10-12-2026, src/extra.js)

- **Instaptoets "Wat kun je al?"** Wie al een beetje typt, hoeft niet opnieuw met de thuisrij te beginnen. Per niveau (1 tot en met 5) een kort stukje blind typen met de norm van de niveautoets. Gaat het goed, dan volgt het volgende niveau; zo niet, dan stopt de toets. De leerling kiest daarna zelf: verder op het eigen niveau (de lessen ervoor staan op gehaald met één ster) of toch bij les 1.
- **Nederlandse letterparen.** Snelheid zit in vaste letterreeksen, niet alleen in losse toetsen. De app meet per letterpaar (ij, ui, oe, eu, ou, au, ie, ei, aa, ee, oo, ch, sch, ng, nk, st) de nauwkeurigheid en de tijd tussen de letters, en de training Letterparen oefent de lastigste.
- **Kijkmeter.** Een aarzeling van meer dan 1 seconde (in de dyslexiemodus 1,6 seconde) bij een toets die de leerling al minstens 15 keer typte, telt als "misschien gekeken" (Logan e.a., 2016). Is dat minstens 3 keer en 8% van de bekende toetsen, dan komt er in de les één blindronde bij, zonder toetsenbord op het scherm.
- **Onderhoud na de cursus.** Na de laatste les een weekronde van ongeveer 5 minuten: lastige toetsen, letterparen, een tekst en een snelheidstest van een minuut, met de vergelijking met vorige week (vgl. Baddeley & Longman, 1978). Vanaf les 23 kan een leerling ook een eigen tekst oefenen (spreekbeurt, werkstuk). Die tekst blijft alleen op het scherm: hij wordt niet bewaard en niet verstuurd.

## Verbeterslag (10-12-2026)

Uitgevoerd na de analyse van didacticus, inspectie, vakexpert en literatuur (Claude Doc "Typen op Niveau: verbeterslag 10 december"):

- **Instaptoets strenger.** Een niveau telt pas als overgeslagen bij minstens 95% goed (en de snelheid van de niveautoets). Wie nog niet blind typt, kiest "Nee, nog niet" en begint bij les 1. Overgeslagen niveaus leveren geen medailles op; daarvoor is er de medaille "Ingestapt". Maakt de leerling de niveautoets later echt, dan telt die medaille wel.
- **Kijkmeter persoonlijk.** Een aarzeling telt pas boven drie keer de eigen gewone tijd voor die toets (minstens 0,8 seconde, in de dyslexiemodus 1,2 seconde). Het begin van een woord telt niet mee, want daar lees je het volgende woord. De laatste tien uitslagen worden als getal bewaard.
- **Pauzemelding.** Na 20 minuten typen vraagt de app om even op te staan en ver weg te kijken (richtlijn beeldschermwerk: regelmatig korte pauzes).
- **Accenten en trema.** Nieuwe training na les 23 voor é, è, ë, ï, ö en ü met de dode toets (eerst ' " of `, dan de letter). Werkt ook als het toetsenbord geen dode toetsen heeft. Eigen tekst houdt deze tekens vanaf nu.
- **Diploma.** Op het diploma en op de pagina Typdiploma halen staat dat de normen de normen van Op Niveau zijn; een landelijke typnorm bestaat niet.
- **Schoolpagina.** Argument uit onderzoek (Australië, tijdschrift Reading and Writing, doi 10.1007/s11145-024-10543-6, 544 leerlingen van ongeveer zeven jaar: typvaardigheid voorspelt de kwaliteit van teksten op de computer sterker dan spelling), gegevens voor Google (VideoObject, Course) en het menu Voor scholen gaat naar /typen-op-school/.
- **Op school (staat uit).** Leerlingen loggen in met de inlogcode van hun kaartje (`src/school.js`, functie `school` op het platform). De bijnaam blijft op het apparaat; naar de school gaan alleen getallen (niveau, lessen, beste snelheid, minuten, diploma, kijkmeter) en het leerlingdossier (`opnDossierVak`). Een eigen leerkrachtoverzicht komt er niet: dat loopt via het dossier en docentendashboard van Op Niveau. Aanzetten = `SCHOOL_AAN` op true, samen met de schoolversie.
- **Hersteld.** Het aantal oefendagen in het leerlingdossier telde rondes in plaats van seconden (`S.dag` in plaats van `S.tijd`).

## Verbeterronde 3 (11-12-2026)

- **Eigen examenteksten.** Diploma A, B en C gebruiken teksten uit `src/examen.js` (8, 10 en 12 teksten) die niet in de lessen voorkomen. Elk examen is minstens twee keer de norm lang en begint zo veel mogelijk met teksten die de leerling nog niet in een (proef)examen zag. Alleen de titels van gebruikte teksten worden op het apparaat onthouden.
- **Proefexamen.** Vrijwillig, met een andere tekst. De uitslag staat alleen op het scherm: geen diploma, geen bericht naar ouder of school.
- **Typbaarheid.** `zwaarte()` in `src/examen.js`, naar de Typability Index (Williams e.a., manuscript, White Rose eprint 236520): 10 x lettergrepen per woord + 100 x aandeel tekens dat geen kleine letter is + 10 x aandeel woorden buiten de lijst veelgebruikte woorden. De motortest eist per diploma een zwaarte binnen 15% van de mediaan, A < B < C, en lesteksten van niveau 7 gemiddeld zwaarder dan niveau 6.
- **Verboden woorden.** De motortest weigert ongeschikte woorden (o.a. dood, wapen, drugs, scheldwoorden) en alle vormen van "hangen" in woordenlijsten, zinnen, teksten, e-mails, examenteksten en accenttraining.
- **Namen met een trema** (Zoë, Chloë, Noël, Joël, Ünal) in de training accenten en trema; Ü typ je met " en Shift + U.

### Bronnen van feiten in de teksten

| Tekst | Feit | Bron | Nagekeken |
|---|---|---|---|
| Water besparen | ongeveer 130 liter per persoon per dag | [CBS, drinkwatergebruik](https://www.cbs.nl/nl-nl/nieuws/2021/26/drinkwatergebruik-130-liter-per-persoon-per-dag-in-2019) | 11-12-2026 |
| Water besparen | 2 minuten korter douchen = ongeveer 15 liter (7,7 liter per minuut) | [CBS, Watergebruik thuis 2021: de douche](https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2022/watergebruik-thuis--wgt---2021/6-de-douche) | 11-12-2026 |
| De Waddenzee | Werelderfgoed sinds 2009 | [Ecomare](https://ecomare.nl/verdiep/leesvoer/waddengebied/waddenzee-werelderfgoed), [UNESCO 1314](https://whc.unesco.org/en/list/1314) | 11-12-2026 |
| Het stemrecht | kiesrecht vrouwen aangenomen in 1919 | [Parlement.com, vrouwenkiesrecht](https://parlement.com/vrouwenkiesrecht) | 11-12-2026 |
| Het stemrecht | stemmen vanaf 18 jaar | Kieswet (algemeen bekend) | 11-12-2026 |
| Het zwemdiploma (examen B) | zwemmen op buik en rug, een stuk met kleren aan | [Ouders van Nu, zwemdiploma A](https://www.oudersvannu.nl/kind/zwemdiploma-a-wat-moet-je-kind-allemaal-kunnen~b074830) | 11-12-2026 |
| Een wachtwoord maken (examen C) | minstens 12 tekens, niet je naam of geboortedatum | algemeen advies (Veilig internetten) | 11-12-2026 |

Overige examenteksten zijn verhalen of voorbeelden zonder feiten (namen, bedragen en tijden zijn verzonnen).

## Verbeterronde 5 (11-12-2026): toegankelijkheid

- Woordenregen houdt rekening met de instelling "minder beweging" van het apparaat: de woorden vallen dan niet, maar staan stil en vervagen langzaam. Het trillen bij een fout staat dan ook uit.
- Woordenregen heeft een pauzeknop (ook met Esc). WCAG 2.2.2 noemt een spel met beweging een uitzondering, maar pauzeren is goede praktijk.
- De levens in woordenregen zijn voor de schermlezer een getal; de hartjes zijn verborgen voor de schermlezer.

## Verbeterronde 4 (11-12-2026)

- **Echt typen** (vanaf niveau 6): een fout blijft rood staan en je typt door; je verbetert hem zelf met Backspace, zoals in een echte tekst. Typetuin leert dit ook. Het percentage goed telt de eerste poging; het aantal zelf verbeterde fouten staat apart.
- **Dagdoel**: een ring voor een kwartier typen per dag, zonder straf. Gespreid oefenen werkt beter dan alles in één keer (Donovan & Radosevich, 1999, 63 studies); Typetuin adviseert dagelijks een kwartier.
- **Aangepaste norm in de dyslexiemodus**: diploma B 75 en diploma C 110 aanslagen per minuut (A blijft 75), zelfde percentage goed. Typetuin hanteert 75 als dyslexienorm. Op het diploma staat "aangepaste norm", zonder reden.
- **Ouderhoek**: de zin "kinderen in groep 7 en 8 typen vaak 100 tot 150 aanslagen per minuut" had geen bron en is vervangen door de diplomanormen van Op Niveau.
- Examens B en C blijven 3 minuten (keuze Sander, 11-12).

## Verbeterronde 2 gebouwd (11-12-2026)

- **Tekstenbank**: 51 nieuwe oefenteksten voor niveau 6 en 7 (src/teksten.js), samen 67. Vooral verhalen en dagelijkse situaties; feiten alleen als ze algemeen bekend zijn (egel duizenden stekels, radijs in ongeveer vier weken, hunebedden in Drenthe, twee keer per dag twee minuten tandenpoetsen). De motortest controleert lengte, tekens per les, dubbele titels, verboden woorden en overlap met examenteksten.
- **Luistertypen** (vanaf niveau 4, src/luister.js): de stem zegt precies de zin die het kind typt, zonder spelling of plaatjes (VOORLEZEN-STANDAARD). De zin staat pas na het nakijken op het scherm. 30 nieuwe korte zinnen plus de bestaande zinnen.
- **Zelf schrijven** (vanaf niveau 6): twee minuten typen over een onderwerp. De tekst wordt niet bewaard en niet verstuurd; alleen het aantal tekens en woorden telt. De onderwerpen vragen niet naar persoonsgegevens.
- **Pagina's**: /typen-met-dyslexie/ (ouders) en /handleiding-leerkracht/ (startles, kwartier per dag, weekplanning, diploma). Geen prijzen en geen datums.
- Vaste regel "hangen": twee schermteksten (Goed zitten) en een vraag op de schoolpagina aangepast; de motortest controleert nu alle bronbestanden en zoekpagina's.

## Verbeterronde 6 (11-12-2026)

- Voorpagina: blok "Meer weten" met links naar alle acht informatiepagina's (Google vindt pagina's vooral via links).
- Drie medailles voor de nieuwe trainingen: vijf rondes Echt typen, vijf rondes Luistertypen, 100 woorden in één keer Zelf schrijven. Spelelementen werken het best als ze bij het oefenen zelf horen (Hamari, Koivisto & Sarsa, 2014).
- Luistertypen in de dyslexiemodus: alleen de spelling telt; een andere hoofdletter of een vergeten leesteken wordt een aparte tip.

## Verbeterronde 7 (11-12-2026): ouderhoek

- Bovenaan de volgende stap (les of diploma-examen).
- Kaart "Blind typen en trainingen": in hoeveel van de laatste rondes het kind (bijna) niet naar het toetsenbord keek (kijkmeter, uit S.kijkRecent) en het aantal rondes per training.
- Kaart "Zo helpt u thuis" met drie tips. Steun die zelfstandigheid helpt, werkt beter dan meekijken en verbeteren (Patall, Cooper & Robinson, 2008).
- Alles uit getallen die al op het apparaat staan; niets nieuws bewaard of verstuurd.

## Verbeterronde 8 (11-12-2026): vingerkleuren voor kleurenblinde kinderen

Ongeveer 1 op de 12 jongens en 1 op de 200 meisjes ziet rood en groen minder goed (Birch 2012). In het oude palet waren bij deuteranopie de ringvinger en middelvinger van de rechterhand bijna gelijk (kleurverschil ΔE 1,8). Het nieuwe zachte palet houdt dezelfde kleurfamilies, maar buurvingers verschillen nu minstens ΔE 10 bij normaal zien, deuteranopie, protanopie en tritanopie (simulatie volgens Machado, Oliveira en Fernandes 2009). De motortest controleert dit bij elke wijziging, en ook dat de letters op de toetsen een contrast van minstens 4,5 hebben.

## Verbeterronde 9 (11-12-2026): lastige toetsen na de les

Na elke les ziet het kind de hoogstens drie toetsen die het vaakst fout gingen, met de vinger die erbij hoort, en een knop om juist die toetsen meteen ongeveer een minuut te oefenen. Feedback op taakniveau met een duidelijke volgende stap werkt het best (Hattie en Timperley 2007; Wisniewski, Zierer en Hattie 2020). De app berekent dit uit de les zelf; er wordt niets extra bewaard of verstuurd.

## Groei boven doelen (11-12-2026)

Op Niveau kiest voor groei, niet voor doelen om te halen (keuze Sander, getoetst door de onderwijskwaliteitsronde). Daarom zijn de dagmissie (drie oefeningen per dag) en het dagdoel van 15 minuten weg. Het overzicht toont alleen hoeveel minuten je vandaag typte en op hoeveel dagen je al minstens 5 minuten hebt geoefend (dezelfde telling als in het leerlingdossier); die teller gaat nooit terug naar nul. De medailles "Drie oefendagen" en "Zeven oefendagen" tellen dagen, niet dagen op rij.

## Kwaliteitsadvies 12-12-2026 (uitgevoerd)

- **Tablet zonder toetsenbord:** blind typen leer je alleen op een echt toetsenbord. Op een apparaat met alleen een aanraakscherm, of als het schermtoetsenbord opent, toont de app een melding. Het kind kan gewoon verder; met "Ik heb een los toetsenbord" verdwijnt de melding.
- **Lastige toetsen na een niet-gehaalde niveautoets**, net als na een les (ronde 9).
- **Op weg naar diploma B:** na diploma A toont het overzicht het record en de norm van B, met de tip om elke week één keer Echt typen of luistertypen te doen. Dat is een richting, geen doel om te halen.
- **Pauze-oefening voor handen en polsen** bij de pauzemelding, en op Goed zitten een tip over de laptop en de polsen.
- **Schoolpagina:** typen is een aanvulling op het schrijven met de hand, geen vervanging (Van der Weel en Van der Meer 2024, Frontiers in Psychology).
- **Leerlingdossier:** Typen stuurt drie platte getallen mee: record in aanslagen per minuut (apm), hoogste diploma (dip: 0 tot 3) en procent zonder twijfelen volgens de kijkmeter (bt). Geen namen en geen tekst.

## Geen tweelingen per ronde of toets (12-12)

Vaste regel: dezelfde vraag of typeregel komt hooguit één keer per oefenronde, toets of instaptoets, ook niet in een andere vorm (met of zonder hoofdletters en leestekens). Voor Typen betekent dat:

- Een les (ook de proefles), een niveautoets, de instaptoets, de snelheidstest en de weekronde zijn elk één ronde. Een zin of tekst komt in zo'n ronde maar één keer, ook niet in de les en daarna in de lestoets.
- De sneltoetsvragen komen elk één keer (12 vragen, eerst kwamen er 4 dubbel).
- In een woordenrij komt elk woord één keer. Zijn de woorden voor de toetsen die je kent op, dan volgen losse lettercombinaties zoals "fjf". Die zijn een oefenrij, geen vraag.
- Bij lange woorden, korte woorden en de voorbeelden met speciale tekens krijgen de oefening en de lestoets elk een eigen deel van de lijst.

De check `node tools/uniekcheck.js` draait in de automatische controle. Hij maakt 25 keer alle rondes en faalt bij één tweeling. Vóór de aanpassing vond hij 2128 tweelingen in 25 keer alle rondes (gemiddeld 85 per keer): 4 dubbele sneltoetsvragen per keer, ongeveer 19 dubbele zinnen in lessen, ongeveer 59 dubbele woorden in woordenrijen, dubbele voorbeelden in les 33 en 34, af en toe een dubbele tekst in de snelheidstest en één zin die in de luistertypen twee keer in de lijst stond. Na de aanpassing: 0.

## Proefles korter (ronde 11, 14-12)

De proefles (les 1, f en j) duurde voor een beginner ongeveer 12 minuten: de langste les van de cursus, en het eerste wat een kind en een ouder zien. Een kind van 8 houdt een nieuwe motorische taak ongeveer 5 tot 10 minuten vol. De proefles heeft nu drie korte stappen (30, 40 en 40 tekens, ongeveer 6 minuten) en voor de lestoets staat "Goed bezig, nog één stukje!". De motortest bewaakt dat de proefles niet langer wordt dan ongeveer 8 minuten. De tip van les 21 staat nu in korte zinnen zonder haakjes.
## Uitlegfilmpjes (14-12)

Typen toont de uitlegfilmpjes van op-niveau.nl/uitleg/films. Bij de eerste les van een blok (les 1 thuisrij, les 7 bovenste rij) staat "Bekijk eerst de uitleg", bij de andere lessen van dat blok een kleine link, en op het overzicht een lijst. Nooit verplicht. Welke film het kind bekeek, staat alleen op dit apparaat. Zonder films (nog niet live, offline) toont de app niets.

## Lesduur en verder waar je bleef (ronde 12, 14-12)
- Elke les duurt hooguit ongeveer 10 minuten (geschat als tekens / lesdoel x 1,3). Eerder duurden 13 van de 37 lessen langer, tot 12,5 minuten. Zijn de oefenstappen te lang, dan maakt de app ze korter; de lestoets blijft even lang. De motortest bewaakt dit voor alle lessen.
- Wie midden in een les stopt, kan de volgende keer verder bij de stap waar hij bleef, of opnieuw beginnen. Dit staat alleen op het apparaat (niet in de voortgang en niet op de server) en vervalt na een dag.
- Waarom: korte, afgeronde blokken houden de aandacht en het succesgevoel vast bij jonge kinderen. Stoppen kost dan geen werk.

## Opfrissen na een pauze (ronde 13, 14-12)
- Heeft een kind 7 dagen of langer niet getypt, dan toont het overzicht eerst "Even opfrissen?". Het rondje duurt 2 minuten en gebruikt de eigen lastige toetsen (slim oefenen). Daarna gaat het kind door naar de volgende les.
- Overslaan kan altijd en wordt alleen voor deze sessie onthouden. Er wordt niets extra's bewaard: de app kijkt naar de oefentijd per dag die al op het apparaat staat.
- Waarom: een motorische vaardigheid zakt weg zonder oefenen. Kort herhalen na een pauze kost weinig tijd en voorkomt een slechte start van de nieuwe les (spreiding en vergeetcurve; Weigelt-Marom en Weintraub 2010).
- Na het koppelen zonder naam staat er nu "Gekoppeld! Welkom." in plaats van "Welkom, .".
## Kwaliteitsronde 14-12: leesnorm en voorlezen
- Leesnorm per zin: groep 3-4 hooguit 8 woorden, groep 5-6 hooguit 12, groep 7-8 en vo hooguit 15. Vijf lestips waren te lang (l5, l8, l14, l23, l24) en zijn in twee korte zinnen gesplitst. `tools/leesnorm.js` bewaakt dit in de automatische controle.
- De tip van elke les heeft nu een knop "Lees voor" die de tip met de Aoede-stem voorleest.
- Nakijkronde volgens KWALITEIT.md (14-12): alle lestips, 69 oefenteksten, 86 zinnen, e-mails, speciale tekens, 30 examenteksten, luisterzinnen, schrijfonderwerpen, accentzinnen en medailles nagelezen. Hersteld: de vingeruitleg bij n en m (onder de h en de j), "uitgaat" aaneen, "anderen maar eentje", een kromme zin over vliegen, een e-mail waarin het kind "morgen ziek" is, een rekenfout bij sparen (240 - 95 = 145 euro bij 20 euro per week is 8 weken, niet 7), "uiterlijk 14 juni" in plaats van het dubbelzinnige "voor 14 juni" en "bovenaan je blad". De vingeruitleg in de tips komt overeen met de vingerkaart van de app. Ook drie lange zinnen op schermen voor het kind (snelheidstest, Echt typen en het kopenscherm) zijn gesplitst. Een oefenstap is minstens 40 tekens, zodat de kijkmeter genoeg metingen heeft. Uitlegfilmpjes die laat binnenkomen, tekenen het lesbegin alleen opnieuw als het kind daar nog staat, en nooit tijdens een les of de tussenstand.

## Grote ronde 22-12: zelf verbeteren bij diploma C

- Bij het eindexamen (diploma C) blijft een foute letter rood staan en typ je door. Je verbetert zelf met Backspace. Zo meet het examen ook of je je eigen fouten ziet en herstelt.
- Snelheid is netto: rode letters die je niet verbeterde tellen niet mee. Bij % goed telt een verbeterde fout één keer, een fout die blijft staan dubbel. Voor % goed loont verbeteren dus altijd. De norm (170 aanslagen per minuut en 95% goed) blijft hetzelfde. Diploma A en B blijven zoals ze waren: daar ga je pas verder als de letter goed is.

## Grote ronde 22-12: toetsenbordindeling

- De app kijkt of de letters op de plek van QWERTY liggen (de app vergelijkt de plek van de toets met het teken dat verschijnt). Is dat drie keer niet zo, dan komt één melding. Er wordt niets bewaard.

## Grote ronde 22-12: zelfcheck houding, sneltoetsen op tablet en Chromebook

- Vóór een les komt één keer per dag een korte zelfcheck: voeten plat, polsen recht, de bovenkant van het scherm op ooghoogte. Alleen de datum blijft op dit apparaat; die gaat niet naar een server.
- Bij de sneltoetsen krijgt een iPad met toetsenbord de tip om ⌘ Cmd te gebruiken, en een Chromebook de tip om Ctrl te gebruiken. Op een Mac en iPad is opnieuw doen ⌘ Shift Z, op een Chromebook Ctrl Shift Z.
- Op school gaat de bijnaam niet naar de server, ook niet via een diploma.
- Examen in de klas: zie hieronder. Er wordt nooit een docentcode op een leerlingapparaat getypt.

## Grote ronde 22-12: typen in de vakken

- Vanaf les 23 kan het kind een korte tekst uit een ander vak typen (rekenen, taal, topo, geschiedenis, natuur en techniek, Engels, burgerschap, verkeer). Acht eigen teksten van 150 tot 250 tekens, zinnen van hooguit 15 woorden, alleen tekens van het gewone toetsenbord. Elk feit is gekeurd door thread 16 (keuring/typen-pr91-r2-23-12.tsv). De teksten komen niet in de lessen of diploma's.

## Grote ronde 22-12: examen in de klas met een examencode

- Alleen als de schoolversie aan staat en het kind met de inlogcode van school is ingelogd. De leerkracht maakt in het dashboard een examencode (6 tekens, 2 uur geldig, alleen voor de eigen klas, één keer per examen) en geeft die aan de klas. De server houdt zelf de gewone norm per diploma aan. Haalt het kind het examen, dan stuurt de app de uitslag met die code naar de schoolserver. De server controleert de code en bewaart zelf de klasscore. De app neemt die alleen uit het antwoord van de server over en stuurt het nooit zelf mee. Er gaat geen naam mee.
- Op het diploma komt dan een extra regel: "In de klas gemaakt met een examencode van de leerkracht", met de score en datum die de server bij die code bewaarde (niet de beste score van thuis). Wij schrijven bewust niet "onder toezicht": de code laat zien dat het kind een geldige examencode van de leerkracht had. De score meet de app zelf. Bij het samenvoegen tussen apparaten wint altijd de klasscore van de server, als geheel. Voor de school telt het dashboard van de leerkracht, niet het geprinte certificaat. De zin "Gemaakt zonder officieel toezicht" blijft staan. Klopt de code niet of is hij verlopen, dan telt het diploma gewoon, zonder die regel.

## Kwaliteitsronde 28-12

- Na de instaptoets staat bij overgeslagen lessen en niveautoetsen "Overgeslagen door de instaptoets" en niet langer "0 apm en 0% goed".
- "Bijna!" staat er alleen als het kind minstens 90% van het lesdoel haalt. Anders staat er "Nog niet gehaald", met een bemoediging.
- Vanaf de derde mislukte poging van dezelfde les komt er elke keer "Even iets anders" (eerst een les die het kind al kan) en een tussendoel: 80% van het lestempo met 90% goed, of 85% goed als het om nauwkeurigheid gaat. Haalt het kind het tussendoel, dan staat er "Tussendoel gehaald!". De les zelf is dan nog niet gehaald.
- Op weg naar diploma B en C: na de laatste les ligt de diplomanorm een flink stuk hoger dan het lesdoel. De kaart toont daarom een tussendoel in stappen van 10 aanslagen per minuut, gemeten in de snelheidstest, met knoppen naar de snelheidstest, de haas, Echt typen en luistertypen.
- Plan voor vandaag: de app onthoudt op het apparaat de lastige toetsen uit de lessen van één dag (hoogstens 6). Een volgende dag begint het overzicht met een minuut oefenen met die toetsen.

## Instaptoets opnieuw (28-12)

- Op dezelfde manier als in de andere vakken kan een kind de instaptoets opnieuw doen via Account. Met een account (gezin of school) kan dat één keer per maand. Ging het niveau de vorige keer omhoog, dan mag het meteen weer. Een ouder kan het eerder toestaan; dat tijdstip (instapVrij) schrijft alleen de server. Zonder account kan het altijd.
- Het niveau gaat er nooit door omlaag. Haalt het kind geen hoger niveau, dan staat er "Je niveau blijft gelijk" en verandert er niets aan de lessen.

## Kijkvraag na het uitlegfilmpje (29-12)

- Zoals in de andere vakken komt er, als een uitlegfilmpje in de les helemaal is bekeken, één kijkvraag over wat er te zien was. De vragen staan in films.json van de uitlegfilmpjes. Bij een fout antwoord ziet het kind het goede antwoord en een knop "Kijk terug vanaf m:ss". Vragen vlak na een filmpje helpen beter onthouden (Szpunar, Khan en Schacter 2013).
- Lukt een les met een filmpje niet, dan staat het filmpje op de uitslag achter de knop "Bekijk de uitleg nog eens", hoogstens één keer per dag per filmpje. Eerst zelf opnieuw proberen werkt beter dan opnieuw kijken (Roediger en Karpicke 2006).
- Het antwoord op de kijkvraag blijft op het apparaat en gaat niet naar de server. Typen doet niet mee aan de meting met twee groepen.

## Foutenanalyse in het ouderaccount (1-1-2027)

- Met een gekoppeld account stuurt Typen na elke oefening met een fout één korte samenvatting mee. Die bevat het onderdeel (A Toetsen, B Vlot typen, C Voor school, net als de ringen op het startscherm) en de soort toets die het vaakst misging, bijvoorbeeld Bovenrij, Hoofdletters of Leestekens. Een hoofdletter telt alleen als Hoofdletters als het om Shift ging; W in plaats van E telt bij de bovenrij. Is het duidelijk wat er misging, dan staat ook de soort fout erbij: Shift vergeten, Shift gebruikt waar het niet hoefde, Goede vinger, verkeerde toets, Toets ernaast geraakt of Verkeerde vinger. Lessen krijgen het onderdeel van hun niveau; echt typen met Backspace en typen in de vakken horen bij Voor school, de snelheidstest en de haas bij Vlot typen.
- Alleen woorden uit die vaste lijsten gaan mee, nooit de getypte of de voorgedane tekst. De motortest controleert dat voor elk teken. Zonder account gaat er niets naar een server.

## Herstel kwaliteitscontrole 1-1-2027

- De lestoets toetst altijd alle nieuwe toetsen van de les (`vulNieuw` in `src/motor.js`). Ontbreekt een nieuw teken in de zinnen, dan komen er een paar echte woorden met die toets bij, of het teken drie keer. De toets van een niveau toetst ook de nieuwe tekens van dat niveau (niveau 5: altijd cijfers). De motortest controleert elke les 40 keer.
- Luistertypen: een fout woord is echt rood, met een golflijn zodat het ook zonder kleur te zien is. De woorden worden uitgelijnd: één vergeten of extra woord maakt de rest niet fout. Een punt of uitroepteken aan het eind hoor je niet, dus die tellen allebei goed.
- Na de gratis proefles vraagt de app het kind niet meer om de cursus te laten kopen (ACM: een aansporing aan kinderen om ouders te laten kopen is altijd verboden). Het kind leest: "Wil je verder? Laat dit scherm aan je ouder zien." De informatie staat in een apart blok voor ouders, zonder kooplink.
- Proefles vanaf het startscherm of in de app: wie op Terug of een menuknop tikt, krijgt de vraag "Wil je stoppen met de proefles?" met een knop naar Alle vakken. Eerder begon dezelfde les opnieuw.
- De voorpagina zegt nu dat Typen in Compleet meteen opengaat, zoals de server doet (`TYPEN_NA_DAGEN = 0`).

## Herstel deel 2, kwaliteitscontrole 1-1-2027

- Pauzemelding: Enter sluit eerst alleen de melding; de volgende stap start pas daarna.
- Diploma: een naamlijn om op papier zelf in te vullen. De app vraagt en bewaart geen naam.
- Kijkmeter: telt pas vanaf 60 aanslagen per minuut en zegt "zonder lange aarzelingen", want de app meet aarzelen en geen kijken.
- Les 20: de eerste stap is lang genoeg voor alle nieuwe hoofdletters. Namen in les 19 en 20 komen hooguit één keer voor. Losse letterrijen vormen geen scheldwoorden.
- Instaptoets: bij 90 tot 94% goed komt eerst nog een stukje van hetzelfde niveau, en tellen beide samen. Een instaptoets hervat na herladen bij het stukje waar je was (alleen op dit toestel, hoogstens één dag). Niveautoets en diploma-examen hervatten niet: het zijn één doorlopende, getimede tekst.
- Foutloos typen: een fout kost alleen die regel, de goede regels blijven staan.
- Medailles Drie en Zeven oefendagen tellen dagen, geen dagen op rij; de ongebruikte dagreeks is weg.
- Tijden met een dubbele punt (8:30 uur), zoals KWALITEIT.md vraagt.

## Voorlezen en privacy (1-1-2027)

- De stem leest in Typen alleen vaste teksten voor: meldingen, lestips en de zinnen van luistertypen uit de eigen zinnenbank. Wat een kind zelf typt (ook bij eigen tekst en zelf schrijven), gaat nooit als tekst naar de voorleesstem.
- De opnames komen straks ook van stem.op-niveau.nl en stem2.op-niveau.nl. De beveiligingsregel (CSP, media-src) laat die toe; de noodremtest controleert dat. Laadt zo'n opname niet, dan speelt de app dezelfde opname van de oude plek af. Lukt ook dat niet, dan blijft het stil met een korte melding; nooit de computerstem (tools/stemreservetest.js).

## Herstel na de tweede kwaliteitscontrole (2-1-2027)

- Offline: de app bewaart alleen goede antwoorden van de server. Geeft de host een storing (bijvoorbeeld 503), dan opent de bewaarde app. `tools/offlinetest.js` in de automatische controle speelt dat na.
- Zinnen in les 13 tot en met 18: een zin met ' " : ; ( ) - of een komma in het midden die het kind nog niet kent, valt weg. Zo komt "het is saras verjaardag" niet meer voor.
- Caps Lock: typt een kind een hoofdletter waar een kleine letter hoort, dan zegt de uitleg "Dat was een hoofdletter. Staat Caps Lock aan? Druk er één keer op."
- Luistertypen: zijn alle woorden goed en is er één woord te veel, dan staat er "Alle woorden zijn goed. Je typte alleen een woord te veel."
- Foutloos typen: de teksten zeggen nu dat een kind na een vergissing alleen die regel opnieuw typt, zoals het spel werkt.
- Tijdens een les staat "← Stoppen" ook op een telefoon en tablet in beeld.
- In de app opent "Ik heb een koppelcode" meteen het koppelscherm, ook als de proefles al gedaan is.
- De ouderomgevingstest (`tests/gezin.test.mjs`) draait nu in de automatische controle, tegen de serverlogica van Rekenen op Niveau.
