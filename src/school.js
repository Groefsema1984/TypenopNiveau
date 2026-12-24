// ===== Typen op school: inloggen met de inlogcode van het kaartje (verbeterslag 10-12, voorstel 1) =====
// Alles loopt via het EU-platform van Op Niveau (Supabase, functie `school`, zie RekenenopNiveau platform/_shared/school.js).
// Op de server staat van een leerling alleen een nummer in de klas. De bijnaam die de leerling hier kiest, blijft op dit apparaat.
// De leerkracht ziet de voortgang in het leerlingdossier en het docentendashboard van Op Niveau (opnDossierVak), niet in deze app.
// SCHOOL_AAN: staat uit tot de schoolversie van Op Niveau live gaat; window.SCHOOL_AAN = true zet het aan (ook in de tests).
const SCHOOL_AAN = typeof window !== 'undefined' && 'SCHOOL_AAN' in window ? !!window.SCHOOL_AAN : false;
const schoolAan = () => SCHOOL_AAN && gezinAan();
const schoolUrl = () => GEZIN.url.replace(/\/$/, '') + '/functions/v1/school?app=' + GEZIN.app;
const schoolActief = () => !!(S.school && S.school.code && !S.school.uit);

async function schoolPost(d, ms) {
  const ac = ms && typeof AbortController === 'function' ? new AbortController() : null, klok = ac ? setTimeout(() => ac.abort(), ms) : 0;
  let r; try { r = await fetch(schoolUrl(), Object.assign({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }, ac ? { signal: ac.signal } : {})); }
  catch (e) { const f = new Error('Geen verbinding. Probeer het zo nog eens.'); f.status = 0; f.tijd = !!(ac && ac.signal.aborted); throw f; }
  finally { if (klok) clearTimeout(klok); }
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (!r.ok || j.fout) { const f = new Error(j.fout || j.error || ('Fout ' + r.status)); f.status = r.status; throw f; }
  return j;
}

// voor de leerkracht: alleen getallen, geen naam (de server bewaart alleen korte sleutels met een getal)
function schoolSamenvatting() {
  const klaar = LESSEN.filter(l => lesKlaar(l.id)).length, v = OPN_VAK.voortgang() || {};
  const best = S.tests.filter(x => x.nk >= 90).reduce((m, x) => Math.max(m, x.apm), 0);
  const kr = (S.kijkRecent || []).slice(-5), min = Math.round(Object.values(S.tijd || {}).reduce((a, b) => a + b, 0) / 60);
  // diploma in de klas met een examencode (afspraak met het docentendashboard): vooraan, alleen getallen, alleen wat de schoolserver bewaarde (S.toezicht)
  const tz = S.toezicht || {}, kl = ['C', 'B', 'A'].find(k => tz[k] && tz[k].apm > 0 && tz[k].apm <= 400);
  const o = kl ? { 'Diploma in de klas': 1, 'Diploma in de klas (apm)': tz[kl].apm } : {};
  Object.assign(o, { 'Niveau': v.n || '', 'Lessen gehaald': klaar, 'Lessen totaal': LESSEN.length, 'Beste apm': best || '', 'Minuten': min,
    'Diploma': S.diplomas.C ? 3 : S.diplomas.B ? 2 : S.diplomas.A ? 1 : 0 });
  if (kr.length) o['Zonder twijfelen %'] = Math.round(100 - kr.reduce((a, b) => a + b, 0) / kr.length);
  if (S.instap && S.instap.nv) o['Instapniveau'] = S.instap.nv;
  return o;
}

async function schoolAanmelden(ruw) {
  const code = GEZIN_SCHOON(ruw);
  if (code.replace(/-/g, '').length !== 10) { const f = new Error('Een inlogcode heeft 10 tekens, bijvoorbeeld ABCDE-FGHJK.'); f.status = 400; throw f; }
  const j = await schoolPost({ actie: 'aanmelden', code });
  const zelfde = S.school && S.school.id === j.id, bijnaam = zelfde ? S.naam : '';
  const groep = parseInt(j.klas, 10);
  S = Object.assign(nieuweToestand(), zelfde ? S : {}, j.staat && typeof j.staat === 'object' ? j.staat : {});
  for (const k of ['gezin', 'toegang', 'master', 'opnTest']) delete S[k];
  S.naam = bijnaam;   // de server bewaart geen naam: op een nieuw apparaat kiest de leerling opnieuw een bijnaam
  if (!S.doelgroep && groep) S.doelgroep = groep >= 9 ? 'vo' : 'po';
  S.school = { id: j.id, code: j.code, nr: String(j.nr || ''), klas: String(j.klasnaam || ''), naam: String(j.school || '') };
  try { localStorage.removeItem(GEZIN_SLEUTEL_OUTBOX); } catch (e) { }
  S.upd = Date.now(); bewaar(); _vuil = true;
  return j;
}

function schSchool() {
  band('Op school', 'Inloggen met je inlogcode', 'Je leerkracht geeft je een kaartje met een inlogcode. Daarmee kom je op elk apparaat terug bij je eigen voortgang.');
  const uit = S.school && S.school.uit;
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Op school</span><h2>Typ je inlogcode</h2>' +
    (uit ? '<div class="melding">' + esc(uit) + '</div>' : '<p class="zacht">De code staat op het kaartje van je leerkracht, bijvoorbeeld ABCDE-FGHJK.</p>') +
    '<input class="invoer" id="scCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE-FGHJK" maxlength="13" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase">' +
    '<div class="rij" style="margin-top:12px"><button class="knop" id="scStart">Inloggen</button><button class="terug" id="scTerug">← Terug</button></div><div id="scMelding"></div>' +
    '<p class="klein zacht" style="margin-top:8px">Je naam gaat niet naar de school of naar ons. Na het inloggen kies je zelf een bijnaam; die blijft op dit apparaat.</p></div></div>';
  const doe = async () => {
    const b = $('#scStart'); b.disabled = true; $('#scMelding').innerHTML = '';
    try { await schoolAanmelden($('#scCode').value); sync(); toast('Ingelogd bij ' + (S.school.naam || 'je school') + '.'); go(begonnen() ? 'home' : 'welkom'); }
    catch (e) { $('#scMelding').innerHTML = '<div class="melding fout">' + esc(e.status === 429 ? 'Te vaak geprobeerd. Wacht een kwartiertje.' : e.message || 'Deze inlogcode klopt niet.') + '</div>'; b.disabled = false; }
  };
  $('#scStart').onclick = doe; $('#scCode').addEventListener('keydown', e => { if (e.key === 'Enter') doe(); }); $('#scCode').focus();
  $('#scTerug').onclick = () => go(begonnen() ? 'home' : 'voorpagina');
}

// opslaan bij de school (in plaats van bij de ouderomgeving)
function schoolSync() {
  if (!gezinAan() || !schoolActief()) return Promise.resolve();
  if (_syncBezig) return _syncBezig;
  _syncBezig = (async () => {
    const ev = outbox().slice(0, 300), vak = typeof opnDossierVak === 'function' ? opnDossierVak() : null;
    try {
      const j = await schoolPost(Object.assign({ actie: 'sync2', id: S.school.id, code: S.school.code, staat: teVersturen(), events: ev, samenvatting: schoolSamenvatting() }, vak ? { vak } : {}));
      const klaar = new Set(j.verwerkt || []); zetOutbox(outbox().filter(e => !klaar.has(e.eid)));
      if (j.staat) gezinNeemOver(j.staat);
      _vuil = false; syncStatus = 'ok'; syncFout = '';
    } catch (e) {
      if (e.status === 401 || e.status === 403) {   // uitgelogd of licentie afgelopen: opnieuw inloggen met het kaartje
        S.school.uit = e.message || 'Log opnieuw in met je inlogcode.'; zetOutbox([]); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (_) { }
        syncStatus = 'ok'; syncFout = ''; if (SCHERM !== 'school') go('school');
      } else { syncStatus = 'fout'; syncFout = e.message || ''; }
    } finally { _syncBezig = null; }
  })();
  return _syncBezig;
}

function schoolAccountKaart() {
  if (!S.school) return '';
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Op school</span><p class="klein">' + esc([S.school.naam, S.school.klas, S.school.nr ? 'nummer ' + S.school.nr : ''].filter(Boolean).join(' · ')) +
    '. Je voortgang wordt bewaard bij je school' + (syncStatus === 'fout' ? '; nu even niet: ' + esc(syncFout) : '') + '. Op een ander apparaat log je in met de code van je kaartje.</p></div>';
}

// grote ronde 22-12 punt 4: examen in de klas (alleen als de schoolversie aan staat en het kind met de inlogcode van school is ingelogd)
const schoolAfnameKan = () => schoolAan() && schoolActief();
async function schoolToezicht(examencode, soort, r) {
  await null; // eerst tekent schDiploma het uitslagscherm
  const m0 = document.querySelector('.kaart.einde');
  if (m0) m0.insertAdjacentHTML('beforeend', '<p class="klein zacht" id="tzUitslag" role="status">Je examen gaat naar school…</p>');
  const meld = t => { const m = document.getElementById('tzUitslag'); if (m) m.textContent = t; };
  try {
    const examen = { soort, apm: r.apm, nk: r.nk }; // de server legt de norm per diploma zelf vast
    const j = await schoolPost({ actie: 'toezicht', id: S.school.id, code: S.school.code, examencode, examen }, 15000);
    const tz = j && j.toezicht && typeof j.toezicht === 'object' ? j.toezicht : null;
    if (j && j.gehaald === false) { meld('Op school telt de gewone norm. Daarvoor was je score nog te laag. Je diploma telt wel.'); return; }
    if (tz && tz[soort] && typeof tz[soort].apm === 'number') { S.toezicht = tz; bewaar(); meld('Je examen staat nu bij je school. Je leerkracht ziet het.'); }
    else meld('Het lukte niet om je examen naar school te sturen. Je diploma telt wel.');
  } catch (e) {
    const tekst = String(e.message || '');
    meld(e.status === 403 ? (!tekst || /examencode/i.test(tekst) ? 'De examencode klopt niet of is verlopen. Je diploma telt wel.' : tekst)
      : e.status === 401 && tekst ? tekst
      : e.status === 409 ? 'Dit examen heb je met deze code al ingeleverd. Vraag je leerkracht om een nieuwe code.'
      : e.status === 429 ? 'Te vaak geprobeerd. Vraag je leerkracht om hulp.'
      : e.tijd ? 'Het lukte niet om je examen naar school te sturen. Vraag je leerkracht of het is aangekomen. Je diploma telt wel.'
      : 'Het lukte niet om je examen naar school te sturen. Je diploma telt wel.');
  }
}
// regel op het certificaat: alleen de score en datum die de schoolserver bij de examencode bewaarde (niet de beste score van thuis)
function klasRegel(id) {
  const k = schoolAfnameKan() && S.toezicht && S.toezicht[id];
  if (!k || !(k.apm > 0 && k.apm <= 400) || !(k.nk >= 0 && k.nk <= 100) || (k.t && !(new Date(k.t).getTime() > 0))) return '';
  return ' In de klas gemaakt met een examencode van de leerkracht: ' + k.apm + ' aanslagen per minuut en ' + k.nk + '% goed' + (k.t ? ', op ' + esc(new Date(k.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })) : '') + '.';
}
