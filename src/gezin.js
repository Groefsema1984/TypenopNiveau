/* ===== Ouderomgeving Op Niveau: koppelen met een ouderaccount, voortgang bewaren, abonnement =====
   Staat uit zolang GEZIN.url leeg is (zoals nu): dan werkt de app helemaal op het apparaat, zoals altijd.
   Bij de lancering vul je GEZIN.url in (of zet je window.GEZIN_URL). Dan:
   - koppelt een kind de app met de koppelcode uit het ouderportaal (link ...?koppel=ABCD-EFGH),
   - gaat de voortgang naar de ouderomgeving (functie app?app=typen) en terug naar andere apparaten,
   - stopt het oefenen netjes als het abonnement afloopt; niets gaat verloren. */
const GEZIN = { url: (typeof window !== 'undefined' && window.GEZIN_URL) || '', portaal: 'https://taalenrekenenopniveau.nl/account.html', app: 'typen' };
const GEZIN_SLEUTEL_OUTBOX = 'typenopniveau-outbox';
const GEZIN_KOPPEL = (() => { try { return (new URLSearchParams(location.search).get('koppel') || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12); } catch (e) { return ''; } })();
let syncStatus = '', syncFout = '', _syncBezig = null, _vuil = false;

const gezinAan = () => !!GEZIN.url;
const gezinUrl = () => GEZIN.url.replace(/\/$/, '') + '/functions/v1/app?app=' + GEZIN.app;
function gezinToegang() { if (!S.gezin) return true; const t = S.toegang; return !t || (t.ok !== false && (!t.tot || Date.now() < t.tot)); }
function gezinBlok(naam) { return S.gezin && !gezinToegang() && !['gezinGesloten', 'gezinKoppel', 'welkom'].includes(naam) ? 'gezinGesloten' : naam; }

// ---------- outbox met antwoorden (blijft bewaard tot de server ze heeft) ----------
function outbox() { try { return JSON.parse(localStorage.getItem(GEZIN_SLEUTEL_OUTBOX) || '[]'); } catch (e) { return []; } }
function zetOutbox(l) { try { localStorage.setItem(GEZIN_SLEUTEL_OUTBOX, JSON.stringify(l.slice(-1000))); } catch (e) { } }
function gezinEvent(e) {
  if (!S.gezin) return;
  const l = outbox(); l.push(Object.assign({ eid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), tijd: Date.now() }, e)); zetOutbox(l);
}
function gezinVuil() { _vuil = true; }

// ---------- samenvoegen (zelfde regels als de server: nieuwste wint, tellers het hoogste) ----------
const GZ_MAX = new Set(['pt', 'sterren', 'g', 'f', 'st', 'apm', 'nk', 'n', 'regen']);
function gzMerge(a, b, k) {
  if (a === undefined || a === null) return b; if (b === undefined || b === null) return a;
  if (Array.isArray(a) && Array.isArray(b)) {
    const ab = a.concat(b);
    if (ab.length && ab.every(x => x && typeof x === 'object' && (x.id || x.eid))) { const s = new Set(), u = []; ab.reverse().forEach(x => { const key = x.id || x.eid; if (!s.has(key)) { s.add(key); u.unshift(x); } }); return u; }
    return b;
  }
  if (typeof a === 'object' && typeof b === 'object') { const o = {}; for (const x of Object.keys(a).concat(Object.keys(b))) if (!(x in o)) o[x] = gzMerge(a[x], b[x], x); return o; }
  if (typeof a === 'number' && typeof b === 'number' && GZ_MAX.has(k)) return Math.max(a, b);
  if (k === 'ok' && typeof a === 'boolean' && typeof b === 'boolean') return a || b;   // een gehaalde les blijft gehaald
  return b;
}
function gezinNeemOver(staat) {
  if (!staat || typeof staat !== 'object') return;
  const eigen = { pin: S.pin, stem: S.stem, gezin: S.gezin, toegang: S.toegang };
  const [oud, nieuw] = (S.upd || 0) <= (staat.upd || 0) ? [S, staat] : [staat, S];
  const m = gzMerge(oud, nieuw); m.upd = Math.max(S.upd || 0, staat.upd || 0);
  for (const k of ['id', 'klas']) delete m[k];
  S = Object.assign(nieuweToestand(), m, eigen, { naam: staat.naam || S.naam });
  try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { }
}
function teVersturen() { const o = Object.assign({}, S); for (const k of ['pin', 'gezin', 'toegang', 'stem']) delete o[k]; return o; }

async function gezinPost(d) {
  const r = await fetch(gezinUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (!r.ok || j.fout) { const f = new Error(j.fout || j.error || ('Fout ' + r.status)); f.status = r.status; throw f; }
  return j;
}
function gezinStand(t) { if (!t) return; const was = gezinToegang(); S.toegang = { ok: !!t.ok, tot: t.tot ? +new Date(t.tot) || t.tot : 0, status: t.status || '' }; try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { } return was; }

// ---------- koppelen ----------
async function gezinKoppel(code) {
  const j = await gezinPost({ actie: 'koppel', code });
  S.gezin = { id: j.id, code: j.code, naam: j.naam, klas: j.klas };
  S.naam = j.naam || S.naam;
  if (j.staat) gezinNeemOver(j.staat);
  gezinStand(j.toegang); S.upd = Date.now(); bewaar(); _vuil = true;
  try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
  return j;
}
function schGezinKoppel() {
  band('Ouderaccount', 'Koppel dit apparaat', 'Met de koppelcode uit het ouderportaal bewaar je je voortgang veilig, ook op andere apparaten.');
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Koppelen</span><h2>Typ de koppelcode</h2><p class="zacht">Je ouder maakt de code in het ouderportaal. Hij is 15 minuten geldig.</p>' +
    '<input class="invoer" id="gzCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH" maxlength="12" value="' + esc(GEZIN_KOPPEL) + '">' +
    '<div class="rij" style="margin-top:12px"><button class="knop" id="gzStart">Koppelen</button>' + (S.naam ? '<button class="terug" id="gzTerug">← Terug</button>' : '') + '</div><div id="gzMelding"></div></div></div>';
  const doe = async () => {
    const b = $('#gzStart'); b.disabled = true; $('#gzMelding').innerHTML = '';
    try { await gezinKoppel($('#gzCode').value); toast('Gekoppeld! Welkom, ' + S.naam + '.'); go('home'); }
    catch (e) { $('#gzMelding').innerHTML = '<div class="melding fout">' + esc(e.status === 429 ? 'Te vaak geprobeerd. Wacht een kwartiertje.' : e.message || 'Deze koppelcode klopt niet.') + '</div>'; b.disabled = false; }
  };
  $('#gzStart').onclick = doe; $('#gzCode').addEventListener('keydown', e => { if (e.key === 'Enter') doe(); });
  const t = $('#gzTerug'); if (t) t.onclick = () => go('home');
}

// ---------- abonnement gestopt ----------
function schGezinGesloten() {
  band('Even pauze', 'Het abonnement loopt niet meer', '');
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Even pauze</span><h2>Oefenen kan nu niet</h2><p>Het abonnement van Typen op Niveau loopt niet meer. Vraag je ouder om in het ouderportaal te kijken. Alles wat je geleerd hebt, blijft bewaard.</p>' +
    '<div class="rij" style="margin-top:12px"><button class="knop" id="gzOpnieuw">Opnieuw proberen</button><a class="knop zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Naar het ouderportaal</a></div></div></div>';
  $('#gzOpnieuw').onclick = async () => { await sync(); if (gezinToegang()) go('home'); else toast('Het abonnement loopt nog niet.'); };
}

// ---------- opslaan bij de ouderomgeving ----------
function sync() {
  if (!gezinAan() || !S.gezin) return Promise.resolve();
  if (_syncBezig) return _syncBezig;
  _syncBezig = (async () => {
    const ev = outbox().slice(0, 300);
    try {
      const j = await gezinPost({ actie: 'sync2', id: S.gezin.id, code: S.gezin.code, staat: teVersturen(), events: ev });
      const was = gezinStand(j.toegang);
      if (j.toegang && j.toegang.ok) {
        const klaar = new Set(j.verwerkt || []); zetOutbox(outbox().filter(e => !klaar.has(e.eid)));
        if (j.staat) gezinNeemOver(j.staat);
        _vuil = false;
      }
      syncStatus = 'ok'; syncFout = '';
      if (was && !gezinToegang() && SCHERM !== 'gezinGesloten') go('gezinGesloten');
    } catch (e) { syncStatus = 'fout'; syncFout = e.message || ''; }
    finally { _syncBezig = null; }
  })();
  return _syncBezig;
}

// ---------- ouderhoek: stand van de koppeling ----------
function gezinOuderKaart() {
  if (!gezinAan()) return '';
  if (!S.gezin) return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Ouderaccount</span><p class="klein">Met een ouderaccount bewaart u de voortgang veilig en kunt u op meer apparaten oefenen. Maak in het ouderportaal een koppelcode en typ die hier.</p><div class="rij"><button class="knop klein" id="gzNaarKoppel">Koppelcode invoeren</button><a class="knop klein zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Ouderportaal</a></div></div>';
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Ouderaccount</span><p class="klein">Gekoppeld als <b>' + esc(S.gezin.naam || S.naam) + '</b>' + (S.gezin.klas ? ' (' + esc(S.gezin.klas) + ')' : '') + '. De voortgang wordt bewaard in de ouderomgeving' + (syncStatus === 'fout' ? '; nu even niet: ' + esc(syncFout) : '') + '.</p><a class="knop klein zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Ouderportaal</a></div>';
}
function gezinOuderKnoppen() { const b = $('#gzNaarKoppel'); if (b) b.onclick = () => go('gezinKoppel'); }

// ---------- opstarten ----------
function gezinStart() {
  if (!gezinAan()) return null;
  setInterval(() => { if (_vuil || outbox().length) sync(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sync(); });
  if (GEZIN_KOPPEL) return 'gezinKoppel';
  if (S.gezin) sync().then(() => { if (!gezinToegang() && SCHERM !== 'gezinGesloten') go('gezinGesloten'); });
  return null;
}
