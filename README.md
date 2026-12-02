# Typen op Niveau

Blind typen met tien vingers, van groep 5 tot en met de brugklas. Onderdeel van **Op Niveau** (naast Rekenen, Taal, Engels, Topo, Geschiedenis en Woordjes op Niveau).

**Testfase:** niet vindbaar (`robots.txt` Disallow, `meta noindex`), geen domein, nergens naar linken. Pas bij de lancering weghalen.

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
- **Typdiploma A, B en C** (2 of 3 minuten, blind): A 75 apm en 90% goed, B 120 apm en 93%, C 170 apm en 95%. Diploma om af te drukken of als pdf op te slaan. Dit zijn eigen normen van Op Niveau; er is geen landelijke norm.
- **Goed zitten**: houding, scherm, pauzes.
- **Ouderhoek** (pincode): lessen, snelheid, lastige toetsen, tijd per dag, wissen.
- **Ouderomgeving** (`src/gezin.js`): staat uit zolang `GEZIN.url` leeg is. Aan: koppelen met de koppelcode uit het ouderportaal (`?koppel=ABCD-EFGH`), voortgang via Supabase (functie `app?app=typen`, pakket of extra `typen`, €2,50 per maand of €20 per jaar). Loopt het abonnement niet, dan pauzeert de app; niets gaat verloren. De pincode gaat nooit mee.
- Werkt op Chromebooks, Windows en Mac (QWERTY), offline (service worker), te installeren als app. Op een tablet zonder toetsenbord zegt de app dat er een toetsenbord nodig is.

## Bouwen en testen

```sh
npm run bouw    # bouwt index.html + app.<versie>.js + sw.js uit src/
npm test        # lessen en tekstmaker
npm run rook    # typt alle 37 lessen door in Chromium, ook op telefoonbreedte
npm run gezin   # koppelen, opslaan en pauzeren tegen de echte serverlogica (RekenenopNiveau/platform naast deze repo)
```

Broncode in `src/`: `woorden.js` (woorden, zinnen, teksten, eigen teksten van Op Niveau), `motor.js` (toetsenbord, lessen, voortgang), `typ.js` (typmachine, toetsenbord en handen op het scherm, sneltoetsen, woordenregen), `schermen.js`, `gezin.js`, `app.css`. Niet `index.html` of `app.*.js` met de hand aanpassen.

Verantwoording van de inhoud en de kerndoelen: zie `VERANTWOORDING.md`.

## Huisstijl

`huisstijl/` is het huisstijlpakket Op Niveau v1, aangevuld met `data-vak="typen"`: vakkleur `#B23A6E` (op wit) en `#F48FB8` (in de banner), woordmerk `woordmerk-typen-licht/donker.svg` (gemaakt met het bronscript van het huisstijlpakket).

© 2026 Op Niveau. Alle rechten voorbehouden.
