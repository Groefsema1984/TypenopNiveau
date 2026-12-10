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

Alle woorden, zinnen, e-mails en teksten zijn eigen teksten van Op Niveau. Ze bevatten alleen tekens die op een gewoon toetsenbord zonder AltGr staan (geen é, ë, €); dat wordt getest. De woordenlijst bevat alledaagse woorden uit de leefwereld van kinderen (school, dieren, kleuren, dagen, maanden, sport, schoolvakken).

## Privacy

De app bewaart alles op het apparaat (localStorage). Alleen als een ouder de app koppelt met een koppelcode gaat de voortgang naar de ouderomgeving van Op Niveau (Supabase, EU). Er worden geen toetsaanslagen of getypte teksten verstuurd, alleen samenvattingen per oefening (snelheid, percentage goed, duur) en per toets het aantal goede en foute aanslagen. De pincode van de ouderhoek blijft op het apparaat.


## Didactiek en onderzoek (3-12-2026)

- **Kort en verspreid oefenen.** Baddeley & Longman (1978, *Ergonomics* 21(8)): 1 uur per dag leerde sneller en nauwkeuriger dan 2 uur per dag; massaal oefenen was het slechtst, al vonden deelnemers het prettiger. Daarom: korte rondes, dagmissie van 3 oefeningen, reeks dagen op rij.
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
