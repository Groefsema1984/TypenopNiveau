# Typen op Niveau

Blind typen met tien vingers, van groep 5 tot en met volwassen. Onderdeel van **Op Niveau** (naast Rekenen, Taal, Engels, Topo, Geschiedenis en Woordjes op Niveau).

**Live:** vindbaar in Google (robots.txt, sitemap.xml, canonical) sinds 3-12-2026.

## Wat zit erin

| Niveau | Lessen | Past bij |
|---|---|---|
| 1 De thuisrij | f j · d k · s l · a ; · g h · herhaling | vanaf groep 5 |
| 2 De bovenste rij | e i · r u · t o · w p · q y · herhaling | groep 5 en 6 |
| 3 De onderste rij | n m · v b · c , · x . · z / · alle letters | groep 5 en 6 |
| 4 Hoofdletters en leestekens | Shift rechts · Shift links · ? ! · ' " : - · echte zinnen | groep 6 en 7 |
| 5 De cijfers | 4567 · 3 8 · 2 9 · 1 0 · cijfers in zinnen | groep 6 en 7 |
| 6 Vlot typen | veelgebruikte woorden · lange woorden · zinnen in een ritme · korte teksten | groep 7 en 8 |
| 7 Typen voor school | @ # & ( ) · % + = * _ · sneltoetsen (Ctrl/Cmd) · een nette e-mail met Enter · lange teksten | groep 8 en brugklas |

- **Elke les**: uitleg met de vingers op het toetsenbord en twee handen, dan oefenrijen met de nieuwe toetsen, woorden, zinnen en een lestoets. Gehaald bij 90% goed en het lesdoel in aanslagen per minuut (van 20 in les 1 tot 110 in les 37). Sterren: 95% goed = 2, 98% goed en 1,3 × het doel = 3.
- **Alleen bekende tekens**: elke oefentekst bevat alleen tekens die het kind al geleerd heeft (getest). Zonder Shift zijn zinnen in kleine letters, onbekende leestekens vallen weg.
- **Fout typen**: de cursor blijft staan tot de goede toets komt; de app zegt welke vinger hoort bij de toets. Nauwkeurigheid = tekens die in één keer goed waren.
- **Blind leren typen**: het toetsenbord op het scherm kan altijd, alleen bij twijfel (na 1,5 seconde of na een fout) of nooit. Lestoetsen vanaf niveau 3 en de diploma's zonder hulp.
- **Slim oefenen** met de toetsen die voor dit kind lastig zijn (meeste fouten, traagst), **snelheidstest** van één minuut met grafiek, **woordenregen** (spel).
- **Vrijspelen**: een les gaat open als de vorige gehaald is; een nieuw niveau gaat open met de **niveautoets** van het vorige niveau (blind, eisen per niveau, zo vaak proberen als je wilt). In de ouderhoek kan alles open.
- **Vaardigheid per toets** (0-100%, nauwkeurigheid + vlotheid, recente aanslagen wegen zwaarder): een toetsenbord dat volloopt en een vaardigheidsbalk per niveau. Lastige oude toetsen krijgen in elke les een eigen stap (**adaptief**).
- **Gespreide herhaling**: hoe beter je een toets kent, hoe langer hij mag rusten (1 tot 8 dagen); daarna komt hij terug in de **herhalingsronde**.
- **Trainingen**: slim oefenen, herhalingsronde, **foutloos typen** (5 regels zonder fout, één fout = opnieuw), **snelheidstrainer** (race tegen de haas, iets sneller dan jij), snelheidstest, woordenregen.
- **Medailles** (23) voor lessen, niveautoetsen, trainingen, snelheid, oefendagen en diploma's. Oefendagen tellen dagen met minstens 5 minuten typen; die teller gaat nooit terug naar nul (geen reeks "dagen op rij").
- **Twee doelgroepen**: basisschool (speels) of middelbare school en volwassenen (rustiger, "certificaat", eigen teksten). Keuze bij de start en in de ouderhoek.
- **Klopt er iets niet in deze tekst?**: knop na een les of toets (alleen als de app gekoppeld is aan de ouderomgeving; geen vrije tekst).
- **Typdiploma A, B en C** (2 of 3 minuten, blind): A 75 apm en 90% goed, B 120 apm en 93%, C 170 apm en 95%. Diploma om af te drukken of als pdf op te slaan. Dit zijn eigen normen van Op Niveau; er is geen landelijke norm.
- **Goed zitten**: houding, scherm, pauzes.
- **Ouderhoek** (pincode): lessen, snelheid, lastige toetsen, tijd per dag, wissen.
- **Ouderomgeving** (`src/gezin.js`): staat aan (Supabase). Zonder koppeling is alleen les 1 open; daarna het kopen-scherm (op-niveau.nl/account.html?kopen=typen). Koppelen met de koppellink of koppelcode van op-niveau.nl (`?koppel=ABCD-EFGH`), voortgang via de functie `app?app=typen`. Toegang: losse cursus (eenmalig, twee jaar) of Compleet; prijzen staan alleen op op-niveau.nl. Loopt de toegang af of is het apparaat ontkoppeld, dan stopt de app; niets gaat verloren. De pincode gaat nooit mee.
- Werkt op Chromebooks, Windows en Mac (QWERTY), offline (service worker), te installeren als app. Op een tablet zonder toetsenbord zegt de app dat er een toetsenbord nodig is.

## Bouwen en testen

```sh
npm run bouw    # bouwt index.html + app.<versie>.js + sw.js uit src/
npm test        # lessen en tekstmaker
npm run rook    # typt alle 37 lessen door in Chromium, ook op telefoonbreedte
npm run gezin   # koppelen, opslaan en pauzeren tegen de echte serverlogica (RekenenopNiveau/platform naast deze repo)
```

Broncode in `src/`: `woorden.js` (woorden, zinnen, teksten, eigen teksten van Op Niveau), `motor.js` (toetsenbord, lessen, voortgang, beheersing per toets), `reis.js` (vrijspelen, niveautoetsen, trainingen, medailles, doelgroep, meldknop), `typ.js` (typmachine, toetsenbord en handen op het scherm, sneltoetsen, woordenregen), `schermen.js`, `gezin.js`, `app.css`. Niet `index.html` of `app.*.js` met de hand aanpassen.

Verantwoording van de inhoud en de kerndoelen: zie `VERANTWOORDING.md`.

## Huisstijl

`huisstijl/` is het huisstijlpakket Op Niveau v1, aangevuld met `data-vak="typen"`: vakkleur `#B23A6E` (op wit) en `#F48FB8` (in de banner), woordmerk `woordmerk-typen-licht/donker.svg` (gemaakt met het bronscript van het huisstijlpakket).

© 2026 Op Niveau. Alle rechten voorbehouden.
