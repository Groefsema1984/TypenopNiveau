const BOUW = 'b4420ed443';
// ===== Master-ontwikkelaarsinlog van Op Niveau (in alle apps precies hetzelfde bestand) =====
// Eén persoonlijke code die in elke app alles opent: alle niveaus en levels, alles bekijken, het docentscherm.
// - In de app staat alleen een PBKDF2-hash van de code (SHA-256, 310.000 rondes, eigen zout). De code zelf staat nergens.
// - Intypen kan in elk docent-inlogveld. Daarna blijft dit apparaat ontgrendeld (localStorage 'gs-master').
//   Alle apps op groefsema1984.github.io delen die opslag: één keer inloggen opent ze allemaal.
// - Leerlinggegevens blijven op de server beveiligd: daar staat dezelfde code als scripteigenschap MASTER_CODE.
// - Nieuwe code? node tools/masterhash.js "nieuwe code" en vervang GS_MASTER hieronder in elke app.
const GS_MASTER = { zout:'53f9cf2edac16f4de9305d71fdc2f092', rondes:310000, hash:'41f70387e1bb11cb9e56b02b26b86c39e4dff6f9023a4f742132232142dabbea' };
const GS_MASTER_KEY = 'gs-master';
const gsMasterNorm = c => String(c||'').trim().toLowerCase();
async function gsMasterCheck(code){
  try{
    const c=gsMasterNorm(code); if(!c||!(window.crypto&&crypto.subtle)) return false;
    const zout=new Uint8Array(GS_MASTER.zout.match(/../g).map(h=>parseInt(h,16)));
    const sleutel=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:zout,iterations:GS_MASTER.rondes},sleutel,256);
    return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')===GS_MASTER.hash;
  }catch(e){ return false }
}
// code op dit apparaat (alleen gezet na een geslaagde controle)
const gsMasterCode = () => { try{ return localStorage.getItem(GS_MASTER_KEY)||'' }catch(e){ return '' } };
const gsMaster = () => !!gsMasterCode();
// controleert de code; klopt hij, dan wordt dit apparaat ontgrendeld en geeft hij true
async function gsMasterIn(code){
  if(!await gsMasterCheck(code)) return false;
  try{ localStorage.setItem(GS_MASTER_KEY,gsMasterNorm(code)) }catch(e){}
  return true;
}
// vergrendelt dit apparaat weer (in alle apps tegelijk)
function gsMasterUit(){ try{ localStorage.removeItem(GS_MASTER_KEY) }catch(e){} }
// Makerstoegang vanaf het startscherm van de Op Niveau-app: het startscherm opent het vak met #gsm=<code>.
// De code gaat meteen uit het adres. Is hij nieuw op dit apparaat, dan stopt de app even (de rest van dit script
// draait niet, zodat het vak niet doorstuurt), wordt de code gecontroleerd tegen GS_MASTER en laadt de pagina opnieuw.
if(/^#gsm=/.test(location.hash)){
  const c=gsMasterNorm(decodeURIComponent(location.hash.slice(5)));
  history.replaceState(null,'',location.pathname+location.search);
  if(c!==gsMasterCode()){ gsMasterIn(c).then(()=>location.reload()); throw new Error('De code wordt gecontroleerd'); }
}

// ===== Op Niveau-app (App Store en Google Play) · © 2026 Op Niveau =====
// De winkel-app zet "OpNiveauApp" in de user-agent. Dan: geen uitleg over het beginscherm, geen betaalknoppen (inStoreApp),
// een knop terug naar alle vakken, en na het koppelen terug naar op-niveau.nl (zo koppelt één link alle vakken achter elkaar).
// Ook vanaf het startscherm op op-niveau.nl/app in de browser (?schil=1): knop terug, voortgang mee terug, Slimme Start.
// Zelfde bestand in Rekenen, Taal, Topo en Typen. Wat per vak anders is, staat in OPN_VAK (src/opnvak.js).
const OPN_APP = /OpNiveauApp/.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');
const OPN_START = 'https://op-niveau.nl/app/?winkel=1';
const OPN_SCHIL = OPN_APP || (() => { try {
  if (/[?&]schil=0/.test(location.search)) { ['opn-schil', 'opn-test', 'opn-terug', 'opn-slim-tot', 'opn-slim-start', 'opn-slim-deel', 'opn-slim-volgend', 'opn-slim-dag'].forEach(k => sessionStorage.removeItem(k)); return false; }   // ?schil=0: gewone site (bv. 'Meer over' na de instaptoets)
  if (/[?&](schil|test)=1/.test(location.search)) sessionStorage.setItem('opn-schil', '1');   // ?test=1 (instaptoets) werkt ook zonder ?schil=1
  return sessionStorage.getItem('opn-schil') === '1';
} catch (e) { return false; } })();
const OPN_TERUG = (() => { try {
  const t = new URLSearchParams(location.search).get('terug') || '';
  if (/^https:\/\/op-niveau\.nl\/[^\s<>"']*$/.test(t)) sessionStorage.setItem('opn-terug', t);
  return sessionStorage.getItem('opn-terug') || '';
} catch (e) { return ''; } })();
// ?koppelen=1: de app opent dit vak om een koppelcode in te typen (knop op het startscherm van de app)
let OPN_KOPPELEN = OPN_APP && (() => { try { return /[?&]koppelen=1/.test(location.search); } catch (e) { return false; } })();
// Slimme Start (?slim=15): meteen oefenen, een kwartier lang. Daarna terug naar alle vakken.
// Slimme Start voor alle vakken bestaat uit twee delen van 10 minuten: ?slim=10&deel=herhaal&volgend=Taal (eerst herhalen in dit vak),
// daarna via het startscherm ?slim=10&deel=nieuw in een ander vak (nieuwe stof).
(() => { try {
  const q = new URLSearchParams(location.search), m = /^\d+$/.exec(q.get('slim') || ''), s = (x => x && +x[0] >= 15 ? x : null)(/^[1-9]\d{1,4}$/.exec(q.get('slims') || ''));   /* slims onder 15 is ongeldig, niet ophogen (keuring 16 V2) */
  if (m || s) {   // slims: de resterende seconden van een blok dat eerder vandaag gestopt is (Sander 25-12)
    sessionStorage.setItem('opn-slim-tot', String(Date.now() + (s ? Math.min(q.get('deel') ? 600 : 900, +s[0]) * 1000 : Math.min(30, Math.max(5, +m[0])) * 60000))); sessionStorage.setItem('opn-slim-start', '1');
    const deel = q.get('deel'), volgend = q.get('volgend') || '';
    if (deel === 'herhaal' || deel === 'nieuw') sessionStorage.setItem('opn-slim-deel', deel); else sessionStorage.removeItem('opn-slim-deel');
    // werd dit blok vandaag al eens afgebroken (app helemaal afgesloten)? Dan verder met de bewaarde rest (Sander 25-12)
    // alleen via "Ga verder waar je was" (?slimverder=1); een nieuwe Slimme Start begint met de volle tijd (keuring 16 SR1)
    if (!s && (deel === 'herhaal' || deel === 'nieuw')) { const d = new Date(), vandaag = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      const o = JSON.parse(localStorage.getItem('opn-slimrest-vak') || 'null');
      if (q.get('slimverder') === '1' && o && o.d === vandaag && o.deel === deel) { sessionStorage.setItem('opn-slim-tot', String(Date.now() + (o.rest >= 15 ? Math.min(600, o.rest) * 1000 : 0)));
        if (o.rest < 15) sessionStorage.removeItem('opn-slim-start'); }   /* niets meer over: meteen de klaar-knop, geen nieuwe ronde (SR2b) */   /* minder dan 15 s over telt als klaar (SR2) */
      else localStorage.removeItem('opn-slimrest-vak'); }
    /* Slimme Start van één vak (15 min): app dicht of tabblad weg? Dan verder met de rest, op weg naar de ster (Sander 27-12).
       Gestopt via Stoppen of het menu: dan geeft het startscherm de rest mee als ?slims=. */
    if (!s && !deel) { const d = new Date(), vandaag = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      const o = JSON.parse(localStorage.getItem('opn-slimrest-vak') || 'null');
      if (o && o.d === vandaag && o.deel === 'vak' && o.rest >= 15) sessionStorage.setItem('opn-slim-tot', String(Date.now() + Math.min(900, o.rest) * 1000));
      else localStorage.removeItem('opn-slimrest-vak'); }
    if (deel === 'herhaal' && /^[A-Za-z &]{2,30}$/.test(volgend)) sessionStorage.setItem('opn-slim-volgend', volgend); else sessionStorage.removeItem('opn-slim-volgend');
    /* gelezen: weg uit het adres. De terugknop (Android, iOS vegen) in deel 2 start zo geen nieuw deel 1 (keuring 16 SR18) */
    ['slim', 'slims', 'slimverder', 'deel', 'volgend'].forEach(k => q.delete(k)); const z = q.toString();
    history.replaceState(history.state, '', location.pathname + (z ? '?' + z : '') + location.hash);
  }
} catch (e) { } })();
const opnSlimDeel = () => { try { return sessionStorage.getItem('opn-slim-deel') || ''; } catch (e) { return ''; } };
const opnSlimVolgend = () => { try { return sessionStorage.getItem('opn-slim-volgend') || ''; } catch (e) { return ''; } };
// Een oude Slimme Start (tabblad bleef bv. 's nachts open, tijd al meer dan een uur om) telt niet meer: dan verdwijnt
// het klokje en begint de Slimme Start vanaf het startscherm weer met de volle tijd. Zo kan een oud tabblad ook niet
// meteen "deel 1 klaar" zeggen. Een Slimme Start die over middernacht loopt, loopt gewoon door.
const OPN_SLIM_OUD = 3600000;
const opnSlimTot = () => { try {
  const tot = +sessionStorage.getItem('opn-slim-tot') || 0;
  if (tot && Date.now() - tot > OPN_SLIM_OUD) { ['opn-slim-tot', 'opn-slim-start', 'opn-slim-deel', 'opn-slim-volgend', 'opn-slim-dag'].forEach(k => sessionStorage.removeItem(k)); return 0; }
  return +sessionStorage.getItem('opn-slim-tot') || 0; } catch (e) { return 0; } };
// De resterende tijd van een blok ook op dit apparaat bewaren (Sander 25-12): wordt de app midden in een blok helemaal
// afgesloten, dan gaat dit vak bij de volgende Slimme Start van vandaag verder met die rest ('opn-slimrest-vak', alleen hier).
// 'nog 5 minuten', 'nog 1 minuut', onder een minuut 'nog even' (keuring 16 T1: 'min' kent groep 3 niet, en in Rekenen is het het minteken)
const opnMinuten = tot => { const ms = tot - Date.now(), r = Math.ceil(ms / 60000); return ms < 60000 ? 'even' : r === 1 ? '1 minuut' : r + ' minuten'; };
function opnSlimBewaar() { try {
  const tot = +sessionStorage.getItem('opn-slim-tot') || 0, deel = opnSlimDeel() || (tot ? 'vak' : ''); if (!deel) return;   /* 'vak' = Slimme Start van één vak (Sander 27-12) */
  const d = new Date(), rest = Math.round((tot - Date.now()) / 1000);
  if (tot) localStorage.setItem('opn-slimrest-vak', JSON.stringify({ d: d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), deel, rest: rest >= 15 ? rest : 0 }));   /* 0 = klaar (SR2) */
  else localStorage.removeItem('opn-slimrest-vak'); } catch (e) { } }
if (typeof document !== 'undefined') { const opnWeerInBeeld = () => { if (document.hidden) { opnSlimBewaar(); return; } if (typeof opnSlimBalk === 'function' && document.body) opnSlimBalk(); };
  document.addEventListener('visibilitychange', opnWeerInBeeld); window.addEventListener('pageshow', opnWeerInBeeld); window.addEventListener('pagehide', opnSlimBewaar); }
// Gratis instaptoets (?test=1, vanaf het startscherm bij een vak dat nog niet open is): zonder account één keer per vak
// per apparaat de instaptoets (Typen: de proefles). Daarna gaat het vak dicht: uitslag en "vraag je ouder om te koppelen".
// Er gaat niets naar de server; de uitslag (alleen getallen) staat in localStorage 'opn-test-<vak>'. Zie OPN_VAK.test.
let OPN_TEST = OPN_SCHIL && (() => { try {
  if (/[?&]test=1/.test(location.search)) sessionStorage.setItem('opn-test', '1');
  return sessionStorage.getItem('opn-test') === '1';
} catch (e) { return false; } })();
const opnTestSleutel = () => 'opn-test-' + (typeof OPN_VAK !== 'undefined' ? OPN_VAK.id : '');
function opnTestUitslag() { try { return JSON.parse(localStorage.getItem(opnTestSleutel()) || 'null'); } catch (e) { return null; } }
// true: dit scherm is overgenomen door de instaptoets (beginnen of het dichte vak)
function opnTestStap(scherm) {
  const T = typeof OPN_VAK !== 'undefined' && OPN_VAK.test;
  if (!T || typeof document === 'undefined' || !document.body) return false;
  if (T.heeftAccount()) { if (OPN_TEST) { OPN_TEST = false; try { sessionStorage.removeItem('opn-test'); } catch (e) { } } return false; }
  if (scherm === 'gezinKoppel') return false;   // koppelen mag altijd: dan vervangt het account de test
  // gewone browser zonder startscherm: de voorpagina en inloggen blijven gewoon bereikbaar (bijvoorbeeld voor de ouder)
  if (!OPN_SCHIL && ['voorpagina', 'welkom', 'inloggen', 'installeren', 'kopen'].includes(scherm)) return false;
  if (!T.isTest()) {
    if (!OPN_TEST) return false;
    if (!opnTestUitslag()) { setTimeout(() => T.start(), 0); return true; }
    opnTestDicht(); return true;                  // de test is op dit apparaat al gedaan
  }
  if (T.klaar() && !opnTestUitslag()) {
    const u = T.uitslag(); u.t = Date.now();
    try { localStorage.setItem(opnTestSleutel(), JSON.stringify(u)); } catch (e) { }
    if (scherm === T.uitslagScherm) return false;   // eerst de gewone uitslag van de toets laten zien
  }
  if (opnTestUitslag()) { opnTestDicht(); return true; }
  if (!T.mag(scherm)) {
    // kwaliteitscontrole 1-1-2027: wie tijdens de proefles op Terug, Stoppen of een menuknop tikt, krijgt een uitweg
    // naar het startscherm in plaats van dezelfde les opnieuw (de iPhone-app heeft geen veeggebaar terug)
    if (OPN_TEST_BEZIG) { opnTestStoppen(T); return true; }
    setTimeout(() => T.start(), 0); return true;
  }
  OPN_TEST_BEZIG = true;   // de proefles staat in beeld
  return false;
}
let OPN_TEST_BEZIG = false;
function opnTestStoppen(T) {
  const el = document.getElementById('app') || document.body, wat = T.wat || 'instaptoets';
  el.innerHTML = '<div class="wrap smal"><div class="kaart" style="text-align:center"><h2>Wil je stoppen met de ' + wat + '?</h2>' +
    '<p>Je kunt hem later opnieuw beginnen.</p><div class="rij" style="justify-content:center;flex-wrap:wrap;gap:10px;margin-top:14px">' +
    '<button class="knop oranje" id="opnStopNee">Nee, ga verder</button><a class="knop zacht" id="opnStopJa" href="#">← Alle vakken</a></div></div></div>';
  document.getElementById('opnStopNee').onclick = () => T.start();
  const ja = document.getElementById('opnStopJa'); ja.href = opnStartUrl(); ja.onclick = () => { ja.href = opnStartUrl(); };
}
// Regel voor ouders onder de uitslag van de instaptoets. Alleen in de browser: in de winkel-app geen oproep of link naar
// aanmelden (Apple 3.1.1(a), NL-winkel; Google Play betalingsbeleid). Nieuwjaarsactie t/m 31 januari 2027: 30 dagen gratis.
function opnOuderRegel() {
  if (OPN_APP) return '<p style="margin:0 0 6px;font-size:15px;color:#4A5578">Voor ouders: heeft u al een account? Maak dan in het ouderportaal een QR-code en scan die hier met <b>Ik heb een koppelcode</b>.</p>';
  const d = new Date(), actie = d >= new Date(2026, 11, 31) && d < new Date(2027, 1, 1);
  if (!actie) return '<p style="margin:0 0 6px;font-size:15px;color:#4A5578">Voor ouders: op <a href="https://op-niveau.nl/" style="color:#0C1D48;font-weight:700">op-niveau.nl</a> kunt u alle vakken 7 dagen gratis proberen.</p>';
  return '<div style="margin:14px 0 6px;padding:12px 14px;border-radius:12px;background:#FFF3E6;border:2px solid #F28C28;font-size:15px;text-align:left">' +
    '<b>Voor ouders: nu 30 dagen gratis</b><br>Maak vóór 1 februari een account en probeer alle vakken 30 dagen gratis, zonder betaalgegevens. Daarna stopt het vanzelf. Na het aanmelden koppelt u dit apparaat met een QR-code.' +
    '<br><a href="https://op-niveau.nl/account.html?aanmelden=1&van=instaptoets" style="display:inline-block;margin-top:8px;color:#0C1D48;font-weight:700">Account maken →</a></div>';
}
function opnTestDicht() {
  OPN_TEST_BEZIG = false;   // proefles voorbij: geen stopvraag meer
  const u = opnTestUitslag() || {}, naam = OPN_VAK.naam || '', wat = OPN_VAK.test.wat || 'instaptoets', el = document.getElementById('app') || document.body;
  const esc2 = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const delen = (u.delen || []).map(([d, n]) => '<li style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;border-bottom:1px solid rgba(12,29,72,.1)"><span>' + esc2(d) + '</span><b>' + (typeof n === 'number' ? 'niveau ' + n : esc2(n || '–')) + '</b></li>').join('');
  el.innerHTML = '<div style="max-width:560px;margin:28px auto 90px;padding:0 16px"><div style="background:#fff;border:1px solid rgba(12,29,72,.12);border-radius:18px;padding:24px 20px;text-align:center;box-shadow:0 6px 24px rgba(12,29,72,.08);color:#0C1D48">' +
    '<div style="font:700 12px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C8651A">Gratis ' + wat + '</div>' +
    '<h2 style="margin:10px 0 14px">' + (u.t ? 'Je ' + wat + ' voor ' + esc2(naam) + ' is klaar!' : 'Je hebt de ' + wat + ' voor ' + esc2(naam) + ' al gedaan') + '</h2>' +
    (u.n ? '<div style="display:inline-grid;place-items:center;width:110px;height:110px;border-radius:50%;border:10px solid #F28C28;font:800 40px/1 system-ui,sans-serif">' + u.n + '</div><p style="margin:8px 0 0"><b>Jij zit op niveau ' + u.n + '</b> van de ' + (OPN_VAK.niveaus || 12) + ' niveaus.</p>' : '') +
    (delen ? '<ul style="list-style:none;padding:0;margin:16px auto;max-width:340px;text-align:left">' + delen + '</ul>' : '') +
    '<p style="margin:16px 0 6px">Wil je verder oefenen op jouw niveau? Vraag je ouder of verzorger om ' + esc2(naam) + ' te koppelen.</p>' +
    opnOuderRegel() +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button type="button" id="opnTestKoppel" style="font:700 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:0;background:#F28C28;color:#0C1D48;cursor:pointer">Ik heb een koppelcode</button>' +
    '<a id="opnTestTerug" href="' + esc2(opnStartUrl()) + '" style="font:700 16px/48px system-ui,sans-serif;min-height:48px;border-radius:12px;border:2px solid #0C1D48;color:#0C1D48;text-decoration:none">← Alle vakken</a></div>' +
    '<p style="margin:14px 0 0;font-size:14px;color:#4A5578">De gratis ' + wat + ' kun je één keer per vak doen.</p></div></div>';
  const k = document.getElementById('opnTestKoppel'); if (k) k.onclick = () => { if (typeof go === 'function') go('gezinKoppel'); };
  const a = document.getElementById('opnAlle'); if (a) a.hidden = true;
  window.scrollTo(0, 0);
}
// Het adres van het startscherm, met de voortgang van dit vak erbij (alleen getallen: niveau, procent, per onderdeel).
function opnStartUrl() {
  let u = OPN_APP ? OPN_START : 'https://op-niveau.nl/app/';
  if (location.hostname === 'raw.githack.com') u = 'https://raw.githack.com/Groefsema1984/doorsturen-op-niveau/claude/project-thread-jfgxyj/app/index.html';   // alleen de testlink
  try {
    const v = typeof OPN_VAK !== 'undefined' && OPN_VAK.voortgang && OPN_VAK.voortgang();
    if (v && v.d) u += (u.indexOf('?') > -1 ? '&' : '?') + 'vg=' + [OPN_VAK.id, v.n || 0, Math.round(v.p || 0), v.d.map(x => Math.max(0, Math.min(100, Math.round(x || 0)))).join('.'), Math.max(0, Math.min(999, Math.round(v.h || 0)))].join('~');
  } catch (e) { }
  try {   // nog tijd over in een blok van de Slimme Start? Dan onthoudt het startscherm die rest voor vandaag (Sander 25-12)
    const tot = opnSlimTot(), deel = opnSlimDeel() || (tot ? 'vak' : '');
    /* slimvak: het startscherm geeft rest en ster alleen aan het vak dat ze stuurt (keuring 16 V1) */
    const sv = deel === 'vak' && typeof OPN_VAK !== 'undefined' && /^[a-z]{2,20}$/.test(OPN_VAK.id || '') ? 'slimvak=' + OPN_VAK.id : '';
    if (deel && tot - Date.now() >= 15000) u += (u.indexOf('?') > -1 ? '&' : '?') + 'slimrest=' + Math.round((tot - Date.now()) / 1000) + '&slimdeel=' + deel + (sv ? '&' + sv : '');
    else if (sv) u += (u.indexOf('?') > -1 ? '&' : '?') + sv;
  } catch (e) { }
  return u;
}
// na het koppelen (of als dit apparaat al gekoppeld was): terug naar de koppelpagina op op-niveau.nl voor het volgende vak
function opnNaKoppelen() { if (!OPN_TERUG) return false; try { sessionStorage.removeItem('opn-terug'); } catch (e) { } location.href = OPN_TERUG; return true; }
// knop "Alle vakken" (in de winkel-app en vanaf het startscherm, alleen op het beginscherm van het vak).
// reclame: dit scherm is de voorpagina of het koopscherm van het vak (standaard: schermnaam 'voorpagina' of 'kopen').
function opnKnop(scherm, reclame) {
  // eerst koppelen (?koppelen=1), ook als de proefles al gedaan is: anders opent "Je proefles is klaar!" (kwaliteitscontrole 2-1-2027)
  if (OPN_SCHIL && OPN_KOPPELEN && scherm !== 'gezinKoppel' && typeof document !== 'undefined' && document.body) {
    OPN_KOPPELEN = false;
    const al = typeof S !== 'undefined' && S && S.gezin;
    if (al && opnNaKoppelen()) return;   // al gekoppeld: meteen terug
    if (!al && typeof go === 'function') { setTimeout(() => go('gezinKoppel'), 0); return; }
  }
  if (opnTestStap(scherm)) return;
  if (!OPN_SCHIL || typeof document === 'undefined' || !document.body) return;
  if (OPN_SCHIL) {
    // de voorpagina en het koopscherm van een vak (met prijzen en aanmelden) horen niet in de winkel-app: terug naar alle vakken
    if (reclame === undefined ? (scherm === 'voorpagina' || scherm === 'kopen') : reclame) { location.replace(opnStartUrl()); return; }
    // winkelregels: geen links naar prijzen, het ouderportaal of aanmelden, ook niet in het menu of de voettekst
    document.querySelectorAll('a[href]').forEach(l => { if (/prijzen|account\.html|aanmelden|kopen/.test(l.getAttribute('href') || '')) l.style.display = 'none'; });
  }
  // Slimme Start: zodra het kind op het beginscherm van het vak is (ingelogd), meteen beginnen (herhalen of slim oefenen)
  try {
    if (scherm === 'home' && sessionStorage.getItem('opn-slim-start') && typeof OPN_VAK !== 'undefined' && OPN_VAK.slim) {
      sessionStorage.removeItem('opn-slim-start');
      const herhaal = opnSlimDeel() === 'herhaal' && OPN_VAK.herhaal;
      setTimeout(() => herhaal ? OPN_VAK.herhaal() : OPN_VAK.slim(), 0);
    }
  } catch (e) { }
  let a = document.getElementById('opnAlle');
  if (!a) {
    a = document.createElement('a'); a.id = 'opnAlle'; a.textContent = '← Alle vakken';
    a.style.cssText = 'position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;background:#0C1D48;color:#fff;font:700 15px/1 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    a.onclick = () => { a.href = opnStartUrl(); };
    document.body.appendChild(a);
  }
  a.href = opnStartUrl();
  a.hidden = !['home', 'welkom', 'voorpagina', 'instapIntro'].includes(scherm);
  opnSchermNu = scherm;
  opnSlimBalk();
}
// Klokje bovenaan (strook onder de kop) tijdens Slimme Start: hoeveel minuten nog, daarna terug naar alle vakken (of door naar deel 2).
// Na de tijd is het klokje alleen klikbaar buiten een vraag (keuring 16 SR20); in een vraag maakt het kind die eerst af.
let opnSchermNu = '';
const OPN_SLIM_BEZIG = ['quiz', 'oefentoets', 'examen', 'exTaalQ', 'lokaalQuiz', 'begrippenspel', 'spel', 'les', 'instap', 'typen', 'oefen',
  'herhaal', 'foutloos', 'haas', 'luister', 'paren', 'regen', 'schrijf', 'snel', 'niveautoets', 'opfris', 'echt', 'eigen', 'accent'];   /* alleen op een scherm met een vraag of een opdracht moet het kind eerst afmaken (keuring 16 SR28) */
// Komt de volgende vraag in beeld terwijl het klokje boven uit beeld is gescrold, dan terug naar boven (Topo, keuring 25-12).
function opnSlimInBeeld() {
  const b = document.getElementById('opnSlim');
  if (b && !b.hidden && b.getBoundingClientRect().top < 0) window.scrollTo(0, 0);   /* ook half uit beeld telt (keuring 16) */
}
function opnSlimBalk() {
  opnSlimBewaar();   /* elke 20 seconden (en bij terugkomen) de rest bewaren */
  const tot = opnSlimTot(); let b = document.getElementById('opnSlim');
  if (!tot) { if (b) b.hidden = true; const a = document.getElementById('opnAlle'); if (a) a.style.bottom = 'calc(12px + env(safe-area-inset-bottom))'; return; }
  const deel = opnSlimDeel(), volgend = opnSlimVolgend();
  const klaarUrl = () => { const u = opnStartUrl(); return u + (u.indexOf('?') > -1 ? '&' : '?') + (volgend ? 'verder=1' : 'slimklaar=1'); /* slimklaar: vinkje van vandaag op het startscherm */ };
  if (!b) {
    b = document.createElement('a'); b.id = 'opnSlim'; b.setAttribute('role', 'status');   /* -webkit-touch-callout:none in de stijl hieronder: iPad opent dan geen voorvertoning bij lang indrukken (melding Sander 25-12) */
    b.style.cssText = 'display:block;position:relative;z-index:9;box-sizing:border-box;width:100%;background:#F28C28;color:#0C1D48;font:700 15px/1.25 system-ui,sans-serif;padding:9px 16px;text-align:center;text-decoration:none;-webkit-touch-callout:none';
    /* niet meer zwevend: zwevend viel de klok over de naamknop (iPad) en over antwoorden (iPhone, meldingen 25-12) */
    b.onclick = e => { if (Date.now() < opnSlimTot()) { e.preventDefault(); return; } b.href = klaarUrl(); try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); localStorage.removeItem('opn-slimrest-vak'); } catch (x) { } };
    /* Een strook in de pagina, direct onder de kop: zo dekt het klokje nooit een antwoord af (melding 25-12, iPhone: knop lag over antwoord C) */
    const kop = document.querySelector('body>header,body>.topnav,body>.app-kop');
    if (kop && kop.parentNode === document.body) kop.after(b); else document.body.insertBefore(b, document.body.firstChild);
    setInterval(opnSlimBalk, 20000);
  }
  b.hidden = false;
  const rest = Math.ceil((tot - Date.now()) / 60000);
  const wat = deel === 'herhaal' ? 'Deel 1 · herhalen' : deel === 'nieuw' ? 'Deel 2 · nieuwe stof' : 'Slimme Start';
  if (rest > 0) { b.textContent = '⏱ ' + (deel ? wat + ' · nog ' + opnMinuten(tot) : 'Nog ' + opnMinuten(tot) + ' voor een ster'); b.removeAttribute('href'); b.style.pointerEvents = 'none'; b.style.opacity = '.92'; }
  else {
    const vrij = !OPN_SLIM_BEZIG.includes(opnSchermNu);
    b.textContent = !vrij ? '⏱ Tijd is om · maak dit af' : volgend ? '✓ Klaar! Naar deel 2 →' : '✓ Klaar! Terug naar alle vakken →';   /* kort: 1-2 regels (SR20) */
    if (vrij) { b.href = klaarUrl(); b.style.pointerEvents = 'auto'; b.style.opacity = '1'; } else { b.removeAttribute('href'); b.style.pointerEvents = 'none'; b.style.opacity = '.92'; }
    b.style.fontSize = '17px'; b.style.padding = '12px 16px';
  }
  /* 'Alle vakken' blijft linksonder; het klokje staat nu bovenaan in de pagina en dekt niets af */
  try { const a = document.getElementById('opnAlle'); if (a) a.style.bottom = 'calc(12px + env(safe-area-inset-bottom))'; } catch (e) { }
}

// Slimme Start-blok van 10 minuten (Sander 25-12): is een ronde klaar en loopt de tijd nog, dan gaat het kind in hetzelfde
// vak verder (OPN_VAK.verder: na het herhalen nieuwe stof, bij voorkeur in hetzelfde onderdeel). Er komt dus geen herhaling
// van steeds dezelfde twee of drie vragen. Is de tijd om, dan wijst één grote knop naar deel 2 of terug naar alle vakken.
// el: de kaart met de uitslag van de ronde; vorig: de ronde die net klaar is (alleen om het onderdeel te kiezen).
// Tijd om tijdens een ronde die binnen de Slimme Start begon: de ronde stopt na de vraag van nu (keuring 16 SB2).
// Een ronde die pas na de tijd begint (bijvoorbeeld Nog een ronde) loopt gewoon door.
function opnSlimVoorbij(ses) {
  const t = opnSlimTot(); if (!t || !ses) return false;
  if (ses.slimTot == null) ses.slimTot = Date.now() < t ? t : 0;
  return !!ses.slimTot && Date.now() >= ses.slimTot;
}
function opnSlimNaRonde(el, vorig) {
  try {
    const tot = opnSlimTot(); if (!tot || !el || typeof OPN_VAK === 'undefined' || typeof document === 'undefined') return false;
    const volgend = opnSlimVolgend(), deel = opnSlimDeel(), rest = Math.ceil((tot - Date.now()) / 60000);
    const knop = document.createElement('div'); knop.id = 'opnSlimVerder';
    knop.style.cssText = 'margin:0 0 16px;padding:14px 16px;border-radius:14px;background:#FFF3E6;border:2px solid #F28C28;color:#0C1D48;text-align:center';
    const b = document.createElement(rest > 0 ? 'button' : 'a'); b.type = 'button';
    b.style.cssText = 'display:block;width:100%;font:700 18px/1.2 system-ui,sans-serif;min-height:52px;border-radius:12px;border:0;background:#F28C28;color:#0C1D48;cursor:pointer;text-decoration:none;padding:14px 12px;margin-top:8px';
    b.style.webkitTouchCallout = 'none'; b.setAttribute('draggable', 'false');
    const p = document.createElement('p'); p.style.cssText = 'margin:0;font:600 16px/1.35 system-ui,sans-serif';
    if (rest > 0 && typeof OPN_VAK.verder === 'function') {
      const herh = !!(vorig && (vorig.fouten || (vorig.ctx && (vorig.ctx.modus === 'herhaal' || vorig.ctx.modus === 'fouten'))));
      const nog = 'Nog ' + opnMinuten(tot);   /* minuten voluit, onder een minuut 'Nog even' (keuring 16 SB2b, T1, T3) */
      p.textContent = herh ? 'Goed herhaald! Nu oefen je je lastige toetsen. ' + nog + '.' : 'Goed bezig! ' + nog + ' oefenen.';
      /* Slimme Start van één vak: de knop noemt de minuten tot de ster (Sander 27-12) */
      if (!deel) { p.textContent = herh ? 'Goed herhaald! Nu krijg je nieuwe vragen.' : 'Goed bezig!'; b.textContent = 'Speel nog ' + opnMinuten(tot) + ' voor een ster →'; }
      else b.textContent = 'Verder oefenen →';
      b.onclick = () => { if (Date.now() >= opnSlimTot()) { knop.remove(); opnSlimNaRonde(el, vorig); return; }   /* tijd intussen om: geen nieuwe ronde meer */
        try { OPN_VAK.verder(vorig); } catch (e) { } };
    } else if (rest <= 0) {
      p.textContent = volgend ? 'Deel 1 is klaar!' : 'Je Slimme Start is klaar!';
      b.textContent = volgend ? 'Door naar deel 2: ' + volgend + ' →' : 'Terug naar alle vakken →';
      const u = opnStartUrl(); b.href = u + (u.indexOf('?') > -1 ? '&' : '?') + (volgend ? 'verder=1' : 'slimklaar=1');
      b.onclick = () => { try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); localStorage.removeItem('opn-slimrest-vak'); } catch (e) { } };
      const vanzelf = document.createElement('small'); vanzelf.style.cssText = 'display:block;margin-top:8px;font:500 14px/1.3 system-ui,sans-serif';
      /* vanzelf verder pas na 20 s rust: tikken, scrollen of een toets zet de teller terug, en een open feestvenster (nieuwe ster) of
         een tabblad op de achtergrond houdt hem stil (keuring 16 SR21). De tekst telt zichtbaar af. */
      let n = 20; const zet = () => { vanzelf.textContent = 'Over ' + n + (n === 1 ? ' seconde' : ' seconden') + ' ga je vanzelf verder.'; }; zet(); setTimeout(() => knop.appendChild(vanzelf), 0);
      const rust = () => { n = 20; zet(); }, ev = ['scroll', 'touchstart', 'pointerdown', 'keydown', 'wheel'];
      ev.forEach(x => addEventListener(x, rust, { passive: true }));
      const tik = setInterval(() => { if (!document.body.contains(b)) { clearInterval(tik); ev.forEach(x => removeEventListener(x, rust)); return; }
        if (document.hidden || document.querySelector('.feest')) return; n--; zet();
        if (n <= 0) { clearInterval(tik); ev.forEach(x => removeEventListener(x, rust)); b.onclick(); location.href = b.href; } }, 1000);
    } else return false;
    knop.appendChild(p); knop.appendChild(b);
    if (rest > 0) {   // stoppen mag altijd; het startscherm onthoudt de resterende tijd voor vandaag (Sander 25-12)
      const st = document.createElement('button'); st.type = 'button'; st.textContent = 'Stoppen';
      st.style.cssText = 'display:block;margin:10px auto 0;background:none;border:0;color:#0C1D48;font:600 15px/1.2 system-ui,sans-serif;text-decoration:underline;cursor:pointer;min-height:44px;min-width:120px;padding:8px 16px;border-radius:10px';
      st.onfocus = () => { st.style.outline = '3px solid #0C1D48'; st.style.outlineOffset = '2px'; }; st.onblur = () => { st.style.outline = ''; };
      st.onclick = () => { const u = opnStartUrl(), bijna = opnSlimTot() - Date.now() < 15000;   /* minder dan 15 s over: telt als klaar (keuring 16 SR2) */
        try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend', 'opn-slim-start'].forEach(k => sessionStorage.removeItem(k)); localStorage.removeItem('opn-slimrest-vak'); } catch (e) { }
        location.href = bijna ? u + (u.indexOf('?') > -1 ? '&' : '?') + (volgend ? 'verder=1' : 'slimklaar=1') : u; };
      knop.appendChild(st);
    }
    el.insertBefore(knop, el.firstChild);
    // tijdens het blok geen andere wegen uit de uitslag: de andere knoppen onderaan verdwijnen (stoppen mag; de rest blijft bewaard)
    el.querySelectorAll('.voet button, .voet a, .rij button, .rij a').forEach(x => { if (!knop.contains(x)) x.style.display = 'none'; });
    try { b.focus({ preventScroll: true }); } catch (e) { }
    return true;
  } catch (e) { return false; }
}

// Groep uit de app: op-niveau.nl/app geeft ?groep= mee, alleen een getal 3-14 (3-8 = groep 3-8, 9-14 = klas 1-6).
// Het vak kiest daarmee zelf de groep voor als die nog niet bekend is. Er wordt niets anders bewaard dan dit getal, alleen in deze sessie.
globalThis.OPN_GROEP = (() => { try {
  const q = new URLSearchParams(location.search).get('groep'), n = +(q || sessionStorage.getItem('opn-groep') || 0);
  if (n >= 3 && n <= 14) { if (q) sessionStorage.setItem('opn-groep', String(n)); return n; }
} catch (e) { } return 0; })();

// In de app (winkel-app of het startscherm van op-niveau.nl/app) leidt niets naar buiten: geen andere sites, geen prijzen,
// aanmelden, sociale media of winkels. Alleen links binnen dit scherm, bestanden die de app zelf maakt (blob:/data:)
// en de knop terug naar alle vakken mogen. Ook wat later op het scherm komt, wordt meteen nagekeken.
(function opnLinkWacht() {
  if (typeof OPN_SCHIL === 'undefined' || !OPN_SCHIL || typeof document === 'undefined') return;
  const magLink = h => {
    if (!h || /^(#|javascript:|blob:|data:)/i.test(h)) return true;
    let u; try { u = new URL(h, location.href); } catch (e) { return false; }
    if (u.origin === location.origin && u.pathname === location.pathname) return true;
    try { const s = new URL(opnStartUrl(), location.href); return u.origin === s.origin && u.pathname === s.pathname; } catch (e) { return false; }
  };
  const ruim = () => document.querySelectorAll('a[href]').forEach(a => {
    if (a.id !== 'opnAlle' && a.style.display !== 'none' && !magLink(a.getAttribute('href'))) a.style.display = 'none';
  });
  const begin = () => {
    const st = document.createElement('style'); st.textContent = '.voettekst{display:none!important}';
    (document.head || document.documentElement).appendChild(st);
    ruim(); if (document.body) new MutationObserver(ruim).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a && a.id !== 'opnAlle' && !magLink(a.getAttribute('href'))) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  const open = window.open; window.open = function (u) { return magLink(String(u || '')) ? open.apply(window, arguments) : null; };
})();

/* iPhone/iPad-app: de statusbalk (klok, batterij) krijgt de achtergrond van de pagina, zodat tekst die omhoog schuift
   er niet onderdoor loopt (Sander 25-12, titel "Instaptoets" onder de klok). In een gewone browser is de hoogte 0. */
function opnStatusBalk(){ try { if (document.getElementById('opnStatusBalk') || !document.body) return;
  const kl = x => x && x !== 'transparent' && !/rgba\(0, 0, 0, 0\)/.test(x) ? x : '';
  const d = document.createElement('div'); d.id = 'opnStatusBalk'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top);z-index:9997;pointer-events:none;background:' + (kl(getComputedStyle(document.body).backgroundColor) || kl(getComputedStyle(document.documentElement).backgroundColor) || '#fff');
  document.body.appendChild(d) } catch (e) { } }
if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', opnStatusBalk); else opnStatusBalk() }

/* Socialemediaknoppen Op Niveau: in de voettekst van elke site en app, in deze vaste volgorde.
   DIT IS DE ENIGE PLEK MET DE PROFIELLINKS. Dit bestand is in elke Op Niveau-repo precies hetzelfde:
   pas je een link aan, kopieer het bestand dan naar alle repo's (zie de README van op-niveau.nl).
   - TikTok: de gebruikersnaam kan pas na 31-12-2026 worden gewijzigd; pas daarna de link hieronder aan.
   - LinkedIn: bedrijfspagina Op Niveau.
   - YouTube: kanaal Op Niveau (@opniveau). LEEG = GEEN KNOP. Pas invullen (https://www.youtube.com/@opniveau) als het kanaal
     openbare filmpjes heeft en Sander akkoord gaf; zie YOUTUBE.md. Alleen een gewone link, nooit een ingebed filmpje (cookies).
   Iconen: Simple Icons (CC0). Ze nemen de tekstkleur over (currentColor), dus de rustige kleur van de voettekst.
   - Winkels: adressen van de Op Niveau-app in de App Store en Google Play (OP_NIVEAU_WINKELS hieronder).
     LEEG = GEEN KNOPPEN. Vul een adres pas in als de app in Nederland echt te downloaden is. */
var OP_NIVEAU_SOCIAAL = [
  { naam: 'Instagram', url: 'https://www.instagram.com/op_niveau.nl/',
    pad: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
  { naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597145458784',
    pad: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { naam: 'TikTok', url: 'https://www.tiktok.com/@opniveau.nl',
    pad: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
  { naam: 'LinkedIn', url: 'https://www.linkedin.com/company/op-niveau/',
    pad: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  { naam: 'YouTube', url: 'https://www.youtube.com/@opniveau',
    pad: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' }
];

var OP_NIVEAU_WINKELS = {
  ios: '',       // https://apps.apple.com/nl/app/id6844096679 (in de EU zichtbaar na de controle van de handelaarsgegevens door Apple)
  android: ''    // https://play.google.com/store/apps/details?id=nl.opniveau.app (na goedkeuring door Google)
};

/* De knoppen als HTML, met de winkelknoppen erachter (als die er zijn). Elke link opent in een nieuw tabblad; de naam staat in aria-label en title. */
function sociaalKnoppen() {
  var a = OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
  return (a ? '<nav class="on-sociaal" aria-label="Op Niveau op sociale media">' + a + '</nav>' : '') + winkelKnoppen();
}

/* Kleine rij socials bovenin de banner (element met data-sociaal-kop). Niet in de app zelf. */
function sociaalKop() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/OpNiveauApp/.test(ua)) return '';
  return OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
}

/* Winkelknoppen (App Store, Google Play). Leeg als er nog geen adres is, of als we al in de app zitten
   (de winkels staan in de app geen verwijzing naar een winkel of de site toe). Op een Apple-apparaat de App Store eerst. */
function winkelKnoppen() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/OpNiveauApp/.test(ua)) return '';
  var w = typeof OP_NIVEAU_WINKELS === 'object' ? OP_NIVEAU_WINKELS : {};
  var k = [];
  if (w.ios) k.push('<a class="on-winkel" href="' + w.ios + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in de App Store (opent in een nieuw tabblad)"><small>Download in de</small><b>App Store</b></a>');
  if (w.android) k.push('<a class="on-winkel" href="' + w.android + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in Google Play (opent in een nieuw tabblad)"><small>Ontdek het op</small><b>Google Play</b></a>');
  if (k.length > 1 && /Android/.test(ua)) k.reverse();
  return k.length ? '<span class="on-winkels">' + k.join('') + '</span>' : '';
}

/* Statische pagina's: zet de knoppen in elk leeg element met data-sociaal (socials, met de winkelknoppen erbij)
   en data-winkels (alleen winkelknoppen). Een blok met data-winkels-blok staat verborgen (hidden) en
   verschijnt pas als er een winkeladres is; een blok met data-zonder-winkels verdwijnt dan. */
(function () {
  if (typeof document === 'undefined') return;
  function vul() {
    var winkels = winkelKnoppen(), el = document.querySelectorAll('[data-sociaal]'), i;
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].outerHTML = sociaalKnoppen();
    el = document.querySelectorAll('[data-sociaal-kop]');
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) { el[i].innerHTML = sociaalKop(); el[i].classList.add('on-sociaal', 'on-sociaal-kop'); }
    el = document.querySelectorAll('[data-winkels]');
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].innerHTML = winkels;
    if (!winkels) return;
    el = document.querySelectorAll('[data-winkels-blok]');
    for (i = 0; i < el.length; i++) el[i].hidden = false;
    el = document.querySelectorAll('[data-zonder-winkels]');
    for (i = 0; i < el.length; i++) el[i].hidden = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vul); else vul();
})();

// ===== Uitspraak bij het voorlezen: gelijk in alle vakken van Op Niveau =====
// Dit bestand is in elk vak hetzelfde (Rekenen, Taal, Engels, Topo, Typen, Verkeer, Geschiedenis, N&T, Burgerschap, Begrijpend Lezen).
// Het verandert alleen wat de stem hoort, nooit wat er op het scherm staat. Alleen voor Nederlandse tekst.
// Bron van de regels: luistermoment Sander 22-12 (onderwijskwaliteit/luistermoment/uitslag-sander-22-12.md).
//  - Romeins cijfer na een vorstennaam, ook vlak voor een punt: "Willem V." -> "Willem de Vijfde."
//  - cijfers in subscript gewoon uitspreken: CO₂ -> CO2, H₂O -> H2O
//  - eenheden voluit, ook in breuken: g/cm³ -> gram per kubieke centimeter, 10 N/kg -> 10 newton per kilogram
//  - m²/cm² = vierkante, m³/cm³ = kubieke
//  - een afkorting tussen haakjes direct na het voluit geschreven woord niet voorlezen: kilowattuur (kWh) -> kilowattuur
//  - een eenheid los tussen haakjes: (mm) -> in millimeter (een losse hoofdletter niet: "Verbanden (V)" kan een domeincode zijn)
//  - dubbele punt met spaties tussen getallen = gedeeld door; × (of x tussen getallen) = keer
//  - ",0" achter een geheel getal voor een eenheid niet uitspreken: 1,0 g/cm³ -> 1 gram per kubieke centimeter
//  - luisterronde 2: 1,5 -> anderhalf, andere kommagetallen met "komma" (geld niet), = -> is, H₂O -> H twee O,
//    maat tussen haakjes met een korte pauze, iets dat tussen haakjes herhaald wordt maar één keer
// Kloktijden (12:30), schaal (1:100 zonder spaties) en losse letters zoals "groep 8A" blijven ongemoeid.
const UITSPRAAK_EENHEID = {
  km: 'kilometer', m: 'meter', dm: 'decimeter', cm: 'centimeter', mm: 'millimeter',
  'km²': 'vierkante kilometer', 'm²': 'vierkante meter', 'dm²': 'vierkante decimeter', 'cm²': 'vierkante centimeter', 'mm²': 'vierkante millimeter',
  'km³': 'kubieke kilometer', 'm³': 'kubieke meter', 'dm³': 'kubieke decimeter', 'cm³': 'kubieke centimeter', 'mm³': 'kubieke millimeter',
  kg: 'kilogram', g: 'gram', mg: 'milligram', l: 'liter', dl: 'deciliter', cl: 'centiliter', ml: 'milliliter',
  h: 'uur', u: 'uur', min: 'minuut', s: 'seconde',
  N: 'newton', kN: 'kilonewton', J: 'joule', kJ: 'kilojoule', W: 'watt', kW: 'kilowatt', Wh: 'wattuur', kWh: 'kilowattuur',
  V: 'volt', Pa: 'pascal', hPa: 'hectopascal', kPa: 'kilopascal', Hz: 'hertz', dB: 'decibel', '°C': 'graden Celsius', 'Ω': 'ohm'
};
// eenheden die zonder getal ervoor ook herkenbaar zijn (geen losse letters en geen "Pa": die kunnen ook iets anders zijn)
const UITSPRAAK_LOS = ['km²', 'm²', 'dm²', 'cm²', 'mm²', 'km³', 'm³', 'dm³', 'cm³', 'mm³', 'kWh', 'km', 'cm', 'mm', 'kg', 'mg', 'ml', 'kW', 'Wh', 'hPa', 'kPa', 'Hz', 'dB', '°C'];
const UITSPRAAK_TEL = ['Eerste', 'Tweede', 'Derde', 'Vierde', 'Vijfde', 'Zesde', 'Zevende', 'Achtste', 'Negende', 'Tiende', 'Elfde', 'Twaalfde', 'Dertiende', 'Veertiende', 'Vijftiende', 'Zestiende', 'Zeventiende', 'Achttiende', 'Negentiende', 'Twintigste'];
const UITSPRAAK_VORST = 'Willem|Karel|Filips|Hendrik|Lodewijk|Frederik|Floris|Dirk|Jan|Otto|Eduard|Richard|George|Elizabeth|Elisabeth|Jacobus|Jakob|Leopold|Albert|Boudewijn|Maximiliaan|Ferdinand|Napoleon|Alexander|Nicolaas|Peter|Catharina|Gustaaf|Christiaan|Paulus|Pius|Leo|Gregorius|Innocentius|Bonifatius|Johannes|Benedictus|Constantijn|Rudolf|Maria|Henri|Louis|Charles|Henry';
const UITSPRAAK_GETAL = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'];
function uitspraakGetal(n) { return UITSPRAAK_GETAL[+n] || n; }
function uitspraakRomeins(r) {
  const w = { I: 1, V: 5, X: 10 }; let n = 0;
  for (let i = 0; i < r.length; i++) { const a = w[r[i]], b = w[r[i + 1]] || 0; n += a < b ? -a : a; }
  return n;
}
// tussen haakjes: geen losse kleine letters, want (m), (v) en (o) zijn ook het geslacht van een woord
const UITSPRAAK_HAAKJES = () => Object.keys(UITSPRAAK_EENHEID).filter(e => !/^[a-z]$/.test(e)).sort((a, b) => b.length - a.length).map(UITSPRAAK_ESC).join('|');
const UITSPRAAK_MEER = { s: 'seconden', min: 'minuten' };
const UITSPRAAK_ESC = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// langste eerst, zodat "kWh" niet als "kW" + "h" gelezen wordt
const UITSPRAAK_ALLE = Object.keys(UITSPRAAK_EENHEID).sort((a, b) => b.length - a.length).map(UITSPRAAK_ESC).join('|');
// na een eenheid mag geen letter of cijfer komen (dus "m" in "meter" of "min" in "minder" telt niet)
const UITSPRAAK_NA = '(?![\\p{L}\\p{N}²³-])';
// 1,5 wordt alleen "anderhalf" vóór een tijd, maat of aantal (anderhalf uur, anderhalve meter) of na "door" (90 gedeeld door anderhalf);
// in een vraag over kommagetallen ("Is 1,5 groter dan 1,25?") hoort het kind hetzelfde getal als het ziet
const UITSPRAAK_HALF_HET = ['uur', 'jaar', 'miljoen', 'miljard', 'kilo', 'gram', 'kilogram', 'procent', 'keer'];
const UITSPRAAK_HALF_DE = ['meter', 'kilometer', 'centimeter', 'millimeter', 'liter', 'deciliter', 'milliliter', 'minuut', 'seconde', 'dag', 'week', 'maand', 'eeuw'];
function UITSPRAAK_ANDERHALF(woord, ervoor) {
  const w = String(woord || '').trim().toLowerCase();
  if (UITSPRAAK_HALF_HET.includes(w)) return 'anderhalf';
  if (UITSPRAAK_HALF_DE.includes(w)) return 'anderhalve';
  if (/\bdoor $/.test(ervoor) && w) return 'anderhalf';
  return '';
}
const UITSPRAAK_REGELS = [
  // cijfers in subscript: CO₂ -> CO2
  [/(\p{L})([₀-₉]+)(?=\p{L})/gu, (m, l, c) => l + ' ' + uitspraakGetal([...c].map(x => x.charCodeAt(0) - 0x2080).join('')) + ' '],   // H₂O -> H twee O
  [/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080)],   // CO₂ -> CO2 (zo goedgekeurd)
  // Romeins cijfer na een vorstennaam vlak voor een leesteken: Willem V. -> Willem de Vijfde.
  [new RegExp('\\b(' + UITSPRAAK_VORST + ') (X{0,2}(?:IX|IV|V?I{0,3}))(?=[.,;:!?)])', 'g'), (m, naam, r) => { const n = r ? uitspraakRomeins(r) : 0; return n >= 1 && n <= 20 ? naam + ' de ' + UITSPRAAK_TEL[n - 1] : m; }],
  // ",0" achter een geheel getal vlak voor een eenheid: 1,0 g/cm³ -> 1 g/cm³
  [new RegExp('(\\d),0 ?(?=(?:' + UITSPRAAK_ALLE + ')' + UITSPRAAK_NA + ')', 'gu'), '$1 '],
  // breuk van eenheden: g/cm³, km/h, N/kg -> gram per kubieke centimeter, kilometer per uur, newton per kilogram
  [new RegExp('(^|[^\\p{L}])(' + UITSPRAAK_ALLE + ')\\/(' + UITSPRAAK_ALLE + ')' + UITSPRAAK_NA, 'gu'), (m, voor, a, b) => voor + UITSPRAAK_EENHEID[a] + ' per ' + UITSPRAAK_EENHEID[b]],
  // afkorting tussen haakjes direct na het voluit geschreven woord: kilowattuur (kWh), pascal (Pa) -> weg
  [new RegExp('(\\p{L}+) \\((' + UITSPRAAK_HAAKJES() + ')\\)', 'gu'), (m, woord, e) => UITSPRAAK_EENHEID[e].toLowerCase().endsWith(woord.toLowerCase()) ? woord : /^[A-Z]$/.test(e) ? m : woord + ', in ' + (UITSPRAAK_MEER[e] || UITSPRAAK_EENHEID[e]) + ','] ,
  // eenheid na een getal: 50 mm, 10 N, 3 h -> 50 millimeter, 10 newton, 3 uur (een losse kleine letter alleen met een spatie: 1920s of 18s blijft)
  [new RegExp('(\\d+(?:,\\d+)?)( ?)(' + UITSPRAAK_ALLE + ')' + UITSPRAAK_NA, 'gu'), (m, d, sp, e, op, str) => !sp && /^[a-z]$/.test(e) ? m : e === 'min' && /^ ?\d/.test(str.slice(op + m.length)) ? m : d + ' ' + (d !== '1' && UITSPRAAK_MEER[e] || UITSPRAAK_EENHEID[e])],   // "10 min 7" is min (minus), geen minuten
  // losse eenheid die geen gewoon woord kan zijn: per cm³, in kWh -> per kubieke centimeter, in kilowattuur
  [new RegExp('(^|[^\\p{L}])(' + UITSPRAAK_LOS.sort((a, b) => b.length - a.length).map(UITSPRAAK_ESC).join('|') + ')' + UITSPRAAK_NA, 'gu'), (m, voor, e) => voor + UITSPRAAK_EENHEID[e]],
  // rekentekens tussen getallen
  // schaal en verhouding: schaal 1 : 100 -> 1 op 100, verhouding 2 : 3 : 5 -> 2 staat tot 3 staat tot 5 (vóór de deelregel)
  [/\b(schaal\p{L}*|verhouding\p{L}*)([^.?!:]{0,40}?)(\d+(?:[ .]\d{3})*(?: : \d+(?:[ .]\d{3})*)+)/giu, (m, w, tussen, getal) => w + tussen + getal.replace(/ : /g, /^verhouding/i.test(w) ? ' staat tot ' : ' op ')],
  [/(\d) : (?=\d)/g, '$1 gedeeld door '],
  [/ = *(?=[.?!]|$)/g, ' is ' + 'puntje '.repeat(3).trim()],   // open plek na het isteken
  [/ = /g, ' is '],
  // kommagetallen: 1,5 voor een woord = anderhalf ("anderhalf uur", "door anderhalf is"), in een som blijft het 1 komma 5; andere kommagetallen met het woord komma (de stem liet de komma soms weg). Geld blijft zoals het is.
  [/(^|[^\d.,€])(€ ?)?(\d+),(\d+)(?!\d|[.,]\d| ?(?:euro|cent))(?=( \p{L}+)?)/gu, (m, voor, eur, a, b, woord, op, str) => eur ? m : voor + (a === '1' && b === '5' && UITSPRAAK_ANDERHALF(woord, str.slice(Math.max(0, op - 12), op + voor.length)) || (a + ' komma ' + (b[0] === '0' ? b.split('').join(' ') : b)))],
  [/ × /g, ' keer '],
  [/(\d) ?[×x] ?(?=\d)/g, '$1 keer '],
  // staat tussen haakjes nog eens hetzelfde als ervoor (kilometer per uur (km/h)), dan één keer
  [/([^()]{2,60}) \(([^()]{2,60})\)/g, (m, voor, in_) => voor.toLowerCase().endsWith(in_.toLowerCase()) ? voor : m],
  // een maat tussen haakjes krijgt een korte pauze: (1 gram per kubieke centimeter) -> , 1 gram per kubieke centimeter,
  [/ \(((?:\d[\d.]*(?: komma \d+)?|anderhalf) [\p{L} ]+)\)/gu, ', $1,'],
  [/,(\s*,)+/g, ','], [/,\s*([.?!])/g, '$1'], [/,\s*$/, '']
];
// gaat de vraag over hoe je een afkorting of eenheid schrijft (Taal), dan blijven de eenheden zoals ze er staan
const UITSPRAAK_SCHRIJFVRAAG = /afkort|schrijf je|spelling|een punt\b|zonder punt|geen punt/i;
function aoedeUitspraak(t) {
  let x = String(t ?? '');
  const regels = UITSPRAAK_SCHRIJFVRAAG.test(x) ? UITSPRAAK_REGELS.slice(0, 2) : UITSPRAAK_REGELS;   // alleen subscript en Romeinse cijfers
  for (const [r, v] of regels) x = x.replace(r, v);
  return x.replace(/[ \t]{2,}/g, ' ');
}
if (typeof module !== 'undefined') module.exports = { aoedeUitspraak };

// Op Niveau · voorleesstem Aoede (Google Chirp 3 HD). Zelfde bestand in alle vakken: bij een wijziging overal bijwerken.
// De app stuurt alleen de tekst van een zin en de taal naar de server van Op Niveau (functie "stem"), nooit iets over het kind.
// De server neemt elke zin één keer op en geeft een vast geluidsbestand terug. Lukt dat niet (geen internet, dagrem vol, oude browser),
// dan proberen we het nog een keer. Lukt het dan nog niet, dan stopt het voorlezen met een korte melding.
// Vaste regel Sander (12-12): alleen Aoede, NOOIT de computerstem als terugval (aoedeApparaat wordt niet meer gebruikt).
// Is de dagrem vol, dan blijven zinnen die al zijn opgenomen gewoon werken: de server geeft die eerst, vóór de dagrem (14-12).
const AOEDE = { url: 'https://pgdnappzbdlukhtjpkhk.supabase.co/functions/v1/stem', uit: false, vol: false, urls: new Map(), reserve: new Map(), el: null, beurt: 0, klaar: null, bezig: false };
function aoedeOntgrendel() {   // iPhone/iPad: geluid mag pas na een tik; tijdens de tik het audio-element even stil laten spelen
  try { if (AOEDE.el || typeof Audio === 'undefined') return; const a = new Audio(); AOEDE.el = a;
    a.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { }
}
function aoedeUrl(t, taal) {
  t = String(t).replace(/\s+/g, ' ').trim(); const k = taal + '|' + t;
  if (AOEDE.urls.has(k)) return AOEDE.urls.get(k);
  if (AOEDE.uit || !t || t.length > 300 || !/[A-Za-zÀ-ÿ0-9]/.test(t) || typeof fetch !== 'function') return Promise.resolve(null);
  const p = new Promise(ok => {
    const stop = typeof AbortController === 'function' ? new AbortController() : null; const tijd = setTimeout(() => { try { stop && stop.abort(); } catch (e) { } AOEDE.urls.delete(k); ok(null); }, 12000);
    fetch(AOEDE.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t, taal }), signal: stop ? stop.signal : undefined })
      .then(r => r.json()).then(j => { clearTimeout(tijd); if (j && j.ok && j.url) { if (j.reserve) AOEDE.reserve.set(j.url, j.reserve); return ok(j.url); } if (j && j.fout === 'vol') AOEDE.vol = true; AOEDE.urls.delete(k); ok(null); })
      .catch(() => { clearTimeout(tijd); AOEDE.urls.delete(k); ok(null); });
  });
  AOEDE.urls.set(k, p); return p;
}
function aoedeSpeel(url, tempo) {
  return new Promise(klaar => {
    let af = false; const k = x => { if (af) return; af = true; AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    try { const a = AOEDE.el || (AOEDE.el = new Audio()); a.onended = () => k(true); a.onerror = () => k(false); a.src = url;
      try { a.preservesPitch = true; a.defaultPlaybackRate = tempo; a.playbackRate = tempo; } catch (e) { }
      const p = a.play(); if (p && p.catch) p.catch(() => k(false)); } catch (e) { k(false); }
  });
}
function aoedeApparaat(z, taal, tempo, stem) {   // één zin met de stem van het apparaat, wacht tot hij klaar is
  return new Promise(klaar => {
    if (typeof speechSynthesis === 'undefined') return klaar(false);
    let af = false; const k = x => { if (af) return; af = true; clearTimeout(t); AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    const t = setTimeout(() => k(true), 4000 + z.length * 150);
    try { const u = new SpeechSynthesisUtterance(z); u.lang = stem ? stem.lang : (taal === 'en' ? 'en-GB' : 'nl-NL'); if (stem) u.voice = stem; u.rate = tempo; u.pitch = 1;
      u.onend = () => k(true); u.onerror = () => k(false); speechSynthesis.speak(u); } catch (e) { k(false); }
  });
}
// ----- meeloopbalk: loopt mee met de stem, zodat je ziet hoe ver het voorlezen is (Sander 10-12, zoals bij Engels) -----
// Staat er een .luisterbalk op het scherm, dan loopt die mee; anders verschijnt bovenaan het scherm een dun balkje.
// Voortgang = voorgelezen tekens / alle tekens; binnen een zin met de opname (currentTime/duration) of een schatting.
const ABALK = { aan: false, tot: 1, klaar: 0, zin: 0, frac: 0, start: 0, duur: 1, audio: false, raf: 0 };
function aoedeBalkEls() {
  if (typeof document === 'undefined' || !document.body) return [];
  let els = Array.from(document.querySelectorAll('.luisterbalk'));
  if (!els.length) { const b = document.createElement('div'); b.className = 'luisterbalk vast'; b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Voorlezen');
    b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', '100'); b.appendChild(document.createElement('span')); document.body.appendChild(b); els = [b]; }
  return els;
}
function aoedeBalkZet(p) { const w = Math.max(0, Math.min(1, p)); aoedeBalkEls().forEach(b => { b.classList.toggle('aan', ABALK.aan); const s = b.firstElementChild; if (s) s.style.width = (w * 100).toFixed(1) + '%'; b.setAttribute('aria-valuenow', String(Math.round(w * 100))); }); }
function aoedeBalkTik() {
  try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return;
  let f = ABALK.frac; const a = AOEDE.el;
  if (ABALK.audio && a && a.duration > 0 && isFinite(a.duration)) f = Math.min(1, a.currentTime / a.duration);
  else if (!ABALK.audio && ABALK.start) f = Math.min(.97, (Date.now() - ABALK.start) / ABALK.duur);
  ABALK.frac = f; aoedeBalkZet((ABALK.klaar + ABALK.zin * f) / ABALK.tot);
  try { ABALK.raf = requestAnimationFrame(aoedeBalkTik); } catch (e) { }
}
function aoedeBalkStart(tot) { Object.assign(ABALK, { aan: true, tot: Math.max(1, tot), klaar: 0, zin: 0, frac: 0, start: 0, audio: false }); aoedeBalkZet(0); aoedeBalkTik(); }
function aoedeBalkZin(len, audio, tempo) { Object.assign(ABALK, { zin: len, frac: 0, audio: !!audio, start: audio ? 0 : Date.now(), duur: Math.max(600, len * 75 / (tempo || 1)) }); }
function aoedeBalkZinKlaar() { ABALK.klaar += ABALK.zin; Object.assign(ABALK, { zin: 0, frac: 0, start: 0 }); }
function aoedeBalkStop(af) { try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return; if (af) aoedeBalkZet(1); ABALK.aan = false; setTimeout(() => { if (!ABALK.aan) aoedeBalkZet(af ? 1 : 0); }, af ? 600 : 0); }
const aoedeZinnen = t => String(t).replace(/([.!?])\s+/g, '$1\n').split('\n').map(z => z.trim()).filter(Boolean);
function aoedeStop() { AOEDE.beurt++; AOEDE.bezig = false; aoedeBalkStop(false); try { if (AOEDE.el) AOEDE.el.pause(); } catch (e) { } try { if (AOEDE.klaar) AOEDE.klaar(false); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
// stukken: [{taal:'nl'|'en', t:'tekst'}]. Nederlandse tekst gaat eerst langs aoedeUitspraak (uitspraak.js, gelijk in alle vakken). o.tempo: tempo voor de apparaatstem; o.aoedeTempo: afspeeltempo van de opname; o.stem(taal): stem van het apparaat
async function aoedeLees(stukken, o = {}) {
  aoedeStop(); aoedeOntgrendel(); const beurt = AOEDE.beurt; AOEDE.bezig = true;
  const rij = []; stukken.forEach(x => aoedeZinnen((x.taal || 'nl') === 'nl' && typeof aoedeUitspraak === 'function' ? aoedeUitspraak(x.t) : x.t).forEach(z => rij.push({ z, taal: x.taal || 'nl' })));
  rij.slice(0, 3).forEach(x => aoedeUrl(x.z, x.taal));   // alvast ophalen
  aoedeBalkStart(rij.reduce((n, x) => n + x.z.length, 0));
  for (let i = 0; i < rij.length; i++) {
    if (beurt !== AOEDE.beurt) return;
    if (rij[i + 3]) aoedeUrl(rij[i + 3].z, rij[i + 3].taal);
    const { z, taal } = rij[i]; let url = await aoedeUrl(z, taal);
    if (!url && !AOEDE.vol && beurt === AOEDE.beurt) url = await aoedeUrl(z, taal);   // een nieuwe zin opnemen duurt soms even: nog één keer proberen
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, !!url);
    if (url && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }
    if (url && beurt === AOEDE.beurt && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }   // afspelen geweigerd (bijv. nog geen tik gehad): nog één keer
    // laadt stem.op-niveau.nl of stem2.op-niveau.nl niet (404, netwerk, CSP)? Dan dezelfde opname van Supabase (keuring 16, 1-1-2027)
    const res = url && AOEDE.reserve.get(url);
    if (res && beurt === AOEDE.beurt && await aoedeSpeel(res, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }
    if (beurt !== AOEDE.beurt) return;
    if (!url && !AOEDE.vol) { await new Promise(r => setTimeout(r, 1500)); if (beurt !== AOEDE.beurt) return; url = await aoedeUrl(z, taal);   // derde poging na een korte pauze
      if (url && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; } }
    if (beurt !== AOEDE.beurt) return;
    // geen computerstem: stoppen met een korte melding
    AOEDE.bezig = false; aoedeBalkStop(false);
    try { if (typeof melding === 'function') melding('Voorlezen lukt nu even niet. Probeer het zo nog eens.', 4000); } catch (e) { }
    return;
  }
  if (beurt === AOEDE.beurt) { AOEDE.bezig = false; aoedeBalkStop(true); }
}
// iPhone/iPad: geluid mag pas na een tik. Ontgrendel het audio-element bij de eerste tik op de pagina,
// zodat ook het vanzelf voorlezen bij de volgende vraag met Aoede gaat (en niet met de stem van het apparaat).
try { if (typeof document !== 'undefined') ['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, aoedeOntgrendel, { capture: true, passive: true })); } catch (e) { }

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
  'Ik woon op nummer 27.', 'De les begint om 8:30 uur.', 'Het boek kost 12 euro.', 'In de klas zitten 28 kinderen.',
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

/* ===== Extra oefenteksten, luisterzinnen en schrijfonderwerpen (verbeterronde 2, 11-12) =====
   Doel: minder herhaling in de lessen vanaf niveau 6. Vooral verhalen en dagelijkse situaties; feiten alleen als ze
   algemeen bekend en gecontroleerd zijn (bron in VERANTWOORDING.md). Nooit dezelfde tekst als een examentekst (motortest). */
TEKSTEN.push(
  // ---- niveau 6, basisschool ----
  { nv: 6, titel: 'De nieuwe hond', tekst: 'Sinds zaterdag hebben we een hond. Hij heet Bram en hij is nog maar tien weken oud. Bram slaapt in een mand naast de verwarming. Elke ochtend laten we hem uit in het park. Hij rent achter alles aan wat beweegt, zelfs achter blaadjes.' },
  { nv: 6, titel: 'Pannenkoekendag', tekst: 'Op vrijdag bakken we pannenkoeken met de klas. Iedereen neemt iets mee: meel, eieren, melk of stroop. De meester bakt en wij dekken de tafels. Sommige kinderen eten er drie, anderen maar eentje. Na afloop ruimen we samen alles op.' },
  { nv: 6, titel: 'Sneeuw', tekst: 'Toen we vanochtend wakker werden, lag alles wit. Op straat lag een dikke laag sneeuw. Mijn broertje en ik trokken snel onze laarzen aan. We maakten een sneeuwpop met een wortel als neus. Na een uur hadden we koude handen, maar we wilden niet naar binnen.' },
  { nv: 6, titel: 'Een spreekbeurt over de egel', tekst: 'Voor mijn spreekbeurt koos ik de egel. Een egel heeft wel duizenden stekels op zijn rug. Als hij bang is, rolt hij zich op tot een bal. In de winter slaapt hij in een hoop bladeren. Je kunt egels helpen door een hoekje van je tuin wild te laten.' },
  { nv: 6, titel: 'Naar de tandarts', tekst: 'Vandaag moest ik naar de tandarts. Ik was een beetje zenuwachtig. De tandarts keek in mijn mond met een klein spiegeltje. Ze telde mijn tanden en kiezen. Alles zag er goed uit, zei ze. Wel moet ik langer poetsen, twee keer per dag twee minuten.' },
  { nv: 6, titel: 'De verjaardag van opa', tekst: 'Opa werd zeventig en dat vierden we in een zaaltje. Er kwamen ooms, tantes, neven en nichten. Mijn nichtje en ik hadden een lied geschreven. We zongen het voor de hele familie. Opa moest lachen en gaf ons allebei een dikke knuffel.' },
  { nv: 6, titel: 'Een hut in het bos', tekst: 'In het bos achter de school bouwen we een hut. We slepen takken aan en leggen ze tegen een dikke boom. Op de grond leggen we bladeren, zodat het zacht is. Er passen vier kinderen in. Als het regent, blijven we bijna droog.' },
  { nv: 6, titel: 'De bus gemist', tekst: 'Ik rende zo hard als ik kon, maar de bus reed net weg. De volgende kwam pas over een half uur. Ik belde mijn moeder en zei dat ik later zou zijn. Daarna ging ik op het bankje zitten en las een stuk in mijn boek. Zo ging de tijd toch snel.' },
  { nv: 6, titel: 'De bakker', tekst: 'De bakker in onze straat begint al om vier uur in de nacht. Dan kneedt hij het deeg voor brood en broodjes. Om zeven uur gaat de winkel open. Het ruikt er heerlijk. Op zaterdag koop ik daar altijd een krentenbol voor onderweg.' },
  { nv: 6, titel: 'Mijn kamer', tekst: 'Mijn kamer is klein, maar ik vind hem fijn. Mijn bed staat onder het raam, zodat ik de sterren kan zien. Op de plank staan mijn boeken en een zelfgebouwd ruimteschip. Aan de muur zit een kaart van de wereld. Daarop prik ik een speld in elk land waar ik ben geweest.' },
  { nv: 6, titel: 'Zwemles', tekst: 'Op dinsdag heb ik zwemles. Eerst oefenen we de borstcrawl, daarna mogen we van de hoge plank springen. Dat vond ik eerst eng. Nu durf ik het wel, maar ik hou mijn neus nog dicht. Na de les krijgen we soms een ijsje in de kantine.' },
  { nv: 6, titel: 'Het verloren knuffeldier', tekst: 'Op de camping was de knuffelbeer van mijn zusje kwijt. Ze huilde de hele avond. De volgende ochtend zochten we overal: bij de speeltuin, bij de douches en in de tent. Uiteindelijk vond een jongen hem bij de receptie. Iemand had hem daar netjes neergezet.' },
  { nv: 6, titel: 'Wat doet een boswachter?', tekst: 'Een boswachter zorgt voor de natuur. Hij kijkt of de bomen gezond zijn en telt welke dieren er leven. Soms geeft hij een rondleiding aan een groep kinderen. Hij let er ook op dat bezoekers de paden niet verlaten en geen afval achterlaten.' },
  { nv: 6, titel: 'Een brief aan oma', tekst: 'Lieve oma, hoe gaat het met u? Met mij gaat het goed. Ik zit nu op hockey en ik heb al twee keer gescoord. Op school leren we breuken, dat vind ik best moeilijk. Komt u in de vakantie weer logeren? Dan bakken we samen appeltaart. Veel liefs van Noor.' },
  { nv: 6, titel: 'De vogelvoertafel', tekst: 'In de winter is het voor vogels lastig om eten te vinden. Daarom hebben wij een voertafel in de tuin. We leggen er zaadjes, pinda\'s en stukjes appel op. Vanuit de keuken kijken we wie er komt eten: mezen, merels en soms een roodborstje.' },
  { nv: 6, titel: 'Kamperen', tekst: 'Deze zomer gingen we kamperen in de Ardennen. De eerste avond regende het zo hard dat de tent bijna wegspoelde. Gelukkig was het de rest van de week mooi weer. We wandelden langs de rivier en roosterden marshmallows boven een vuurtje.' },
  { nv: 6, titel: 'Een nieuwe klasgenoot', tekst: 'Vandaag kwam er een nieuwe jongen in de klas. Hij heet Mees en komt uit Groningen. De juf vroeg of iemand hem wilde helpen. Ik stak meteen mijn vinger op. In de pauze liet ik hem de school zien. Hij houdt ook van voetbal, net als ik.' },
  { nv: 6, titel: 'De markt', tekst: 'Op woensdag is er markt op het plein. Er staan kramen met groente, fruit, kaas en vis. De marktkoopman roept hoe goedkoop zijn aardbeien zijn. Mijn vader koopt altijd een zak appels en een stuk oude kaas. Ik mag een zakje snoep uitkiezen.' },
  // ---- niveau 7, basisschool ----
  { nv: 7, titel: 'Een interview met de huismeester', tekst: 'Voor de schoolkrant sprak ik met onze huismeester. Hij werkt al vijftien jaar op school. Wat vindt hij het leukst? "Dat elke dag anders is", zegt hij. De ene keer repareert hij een kapotte stoel, de andere keer helpt hij een kind dat zijn sleutel kwijt is.' },
  { nv: 7, titel: 'Hoe maak je een filmpje?', tekst: 'Een goed filmpje begint met een plan. Schrijf eerst op wat je wilt laten zien. Maak daarna een lijstje met de shots die je nodig hebt. Film rustig en houd je telefoon dwars. Monteer daarna de beste stukjes achter elkaar en kies er passende muziek bij.' },
  { nv: 7, titel: 'De bieb op het plein', tekst: 'In ons dorp staat een minibieb: een kastje vol boeken op een paal. Iedereen mag er een boek uit pakken of er een in zetten. Je hoeft je niet in te schrijven en niets te betalen. Zo krijgen oude boeken een tweede leven en lezen meer mensen.' },
  { nv: 7, titel: 'Een plan voor de vakantie', tekst: 'In de herfstvakantie wil ik drie dingen doen: een boek uitlezen, een taart bakken en een fietstocht maken. Op maandag zoek ik een route uit van ongeveer 25 kilometer. Op dinsdag ga ik naar de bibliotheek. De taart bewaar ik voor het weekend.' },
  { nv: 7, titel: 'Onze klassenhuisdieren', tekst: 'In onze klas wonen twee cavia\'s: Pip en Pluis. Elke week zorgen twee kinderen voor ze. Ze geven vers water, hooi en groente en maken het hok schoon. In de vakantie gaan Pip en Pluis om de beurt mee naar huis. Iedereen wil ze graag een keer laten logeren.' },
  { nv: 7, titel: 'Recycling', tekst: 'Veel afval kun je opnieuw gebruiken. Van oud papier wordt nieuw papier gemaakt, en van glas weer nieuwe potten en flessen. Daarom scheiden we thuis het afval: papier, glas, plastic en groente- en fruitafval apart. Wat overblijft, gaat bij het restafval.' },
  { nv: 7, titel: 'Het weerbericht maken', tekst: 'Een weerman kijkt naar metingen van temperatuur, wind en luchtdruk. Ook satellietbeelden helpen. Een computer rekent uit hoe het weer de komende dagen waarschijnlijk wordt. Voor morgen klopt de verwachting vaak, voor volgende week is het lastiger.' },
  { nv: 7, titel: 'Een verslag van het kamp', tekst: 'Groep 8 ging drie dagen op kamp in Drenthe. Op de eerste dag deden we een speurtocht door het bos. De tweede dag fietsten we naar een hunebed. Op de laatste avond was er een bonte avond met toneelstukjes. Bijna niemand heeft die nacht geslapen.' },
  { nv: 7, titel: 'Een goede vriend', tekst: 'Wat maakt iemand een goede vriend? Volgens onze klas: iemand die luistert, eerlijk is en je helpt als het tegenzit. Een goede vriend lacht niet om je, maar met je. En als je ruzie hebt, praat je het samen uit. Dat is niet altijd makkelijk, maar wel belangrijk.' },
  { nv: 7, titel: 'De zonnepanelen', tekst: 'Op het dak van onze school liggen sinds kort zonnepanelen. Ze maken stroom van zonlicht. Op een zonnige dag maken ze meer stroom dan de school gebruikt. Op een scherm in de hal kunnen we zien hoeveel stroom er die dag is opgewekt.' },
  { nv: 7, titel: 'Een boekbespreking', tekst: 'Mijn boek gaat over een meisje dat in een vuurtoren woont. Op een dag vindt ze een fles met een brief erin. Samen met haar vriend probeert ze uit te zoeken wie de brief heeft geschreven. Het boek is spannend en grappig tegelijk. Ik geef het vier sterren.' },
  { nv: 7, titel: 'Het tosti-apparaat', tekst: 'Een tosti maken is niet moeilijk. Leg een plak kaas en een plak ham tussen twee boterhammen. Zet het apparaat aan en wacht tot het lampje uitgaat. Leg de tosti erin en sluit de klep. Na een paar minuten is de kaas gesmolten. Pas op: het apparaat is heet!' },
  { nv: 7, titel: 'Een dagje dierentuin', tekst: 'In de dierentuin begonnen we bij de olifanten. Een jong olifantje speelde met een bal in het water. Daarna keken we bij de zeeleeuwen, die net vis kregen. Het leukst vond ik de apen. Eentje deed precies na wat mijn vader deed. Iedereen moest lachen.' },
  { nv: 7, titel: 'Vragen voor de quiz', tekst: 'Voor de klassenquiz bedachten we tien vragen. Hoeveel poten heeft een spin? Wat is de hoofdstad van Frankrijk? Welke kleur krijg je als je blauw en geel mengt? Elke groep kreeg een bel. Wie het eerst belde, mocht antwoord geven. Groep rood won met 8 punten.' },
  { nv: 7, titel: 'Mijn opa vertelt', tekst: 'Mijn opa vertelt vaak over vroeger. Toen hij klein was, hadden ze thuis nog geen televisie. Na school speelde hij buiten tot het donker werd. Brieven schreef hij met een pen, en een telefoongesprek naar het buitenland was heel duur. Nu belt hij me gewoon met video.' },
  { nv: 7, titel: 'Een moestuinbak', tekst: 'Je hebt geen grote tuin nodig om groente te kweken. Een bak op het balkon is genoeg. Vul hem met potgrond en zaai radijs, sla of kruiden. Geef elke dag een beetje water. Radijsjes kun je na ongeveer vier weken al oogsten. Zelf gekweekt smaakt het lekkerst.' },
  { nv: 7, titel: 'Een afspraak maken', tekst: 'Wil je met een vriend afspreken? Spreek dan duidelijk af wanneer en waar. Bijvoorbeeld: zaterdag om twee uur bij de ingang van het zwembad. Zet het in je agenda of in je telefoon. Lukt het toch niet? Laat het dan op tijd weten, dan hoeft niemand voor niets te wachten.' },
  { nv: 7, titel: 'Waarom slapen we?', tekst: 'Tijdens je slaap rust je lichaam uit en verwerken je hersenen wat je overdag hebt geleerd. Kinderen hebben meer slaap nodig dan volwassenen. Wie te weinig slaapt, kan zich slechter concentreren. Een vaste bedtijd en geen scherm vlak voor het slapen helpen.' },
  // ---- voortgezet onderwijs ----
  { nv: 6, vo: true, titel: 'Een stageplek zoeken', tekst: 'Voor je maatschappelijke stage zoek je zelf een plek. Bedenk eerst wat je leuk vindt: werken met mensen, met dieren of buiten. Bel of mail daarna een paar organisaties. Vertel kort wie je bent en waarom je bij hen wilt. Wie op tijd begint, heeft de meeste keus.' },
  { nv: 6, vo: true, titel: 'Je rooster lezen', tekst: 'Op de middelbare school heb je elk uur een ander vak, vaak in een ander lokaal. Check je rooster elke ochtend in de app: soms valt een uur uit of verandert een lokaal. Zet je huiswerk meteen in je planner. Zo kom je niet voor verrassingen te staan.' },
  { nv: 6, vo: true, titel: 'Plannen voor een toets', tekst: 'Een toets leer je niet in een avond. Verdeel de stof over een paar dagen en begin op tijd. Lees eerst alles door, maak daarna samenvattingen en oefen met vragen. Herhaal de dag voor de toets alleen nog de lastige stukken. En zorg dat je goed slaapt.' },
  { nv: 6, vo: true, titel: 'Een bijbaantje', tekst: 'Veel jongeren hebben een bijbaan: in een supermarkt, als oppas of als krantenbezorger. Zo verdien je eigen geld en leer je samenwerken. Let wel op dat je schoolwerk niet lijdt onder je werk. Spreek met je werkgever af hoeveel uur je per week werkt.' },
  { nv: 6, vo: true, titel: 'Een presentatie geven', tekst: 'Bij een goede presentatie praat je tegen je publiek, niet tegen je dia\'s. Zet weinig tekst op een dia en gebruik liever een plaatje. Oefen een paar keer hardop en let op je tijd. Begin met iets wat de aandacht trekt en eindig met een duidelijke conclusie.' },
  { nv: 6, vo: true, titel: 'Nepnieuws herkennen', tekst: 'Niet alles wat online staat, klopt. Kijk wie het bericht heeft geplaatst. Melden andere betrouwbare bronnen hetzelfde? Let op koppen die heel boos of heel verbaasd klinken. Twijfel je? Deel het bericht dan niet, maar zoek eerst uit of het waar is.' },
  { nv: 6, vo: true, titel: 'De mentorles', tekst: 'Elke week heeft onze klas een mentoruur. We bespreken hoe het gaat met de cijfers, maar ook hoe de sfeer in de klas is. Soms doen we een spel om elkaar beter te leren kennen. Wie ergens mee zit, kan na de les altijd even blijven om te praten.' },
  { nv: 6, vo: true, titel: 'Sporten na school', tekst: 'Na een lange schooldag is bewegen goed voor je hoofd en je lichaam. Het maakt niet uit welke sport je kiest: voetbal, dansen, zwemmen of hardlopen. Probeer gewoon een paar keer per week te bewegen. Samen met vrienden houd je het vaak langer vol.' },
  { nv: 6, vo: true, titel: 'Je eerste rekening', tekst: 'Met een eigen bankrekening leer je omgaan met geld. Houd bij wat er binnenkomt en wat eruit gaat. Zet elke maand een vast bedrag opzij als spaargeld. Pas op met achteraf betalen als je online iets koopt: het voelt gratis, maar je moet het later wel betalen.' },
  { nv: 7, vo: true, titel: 'Een motivatiebrief', tekst: 'In een motivatiebrief leg je uit waarom je ergens geschikt voor bent. Begin met de functie of opleiding waarop je reageert. Noem daarna twee of drie sterke punten, met een voorbeeld erbij. Houd het kort: een halve tot hele pagina is genoeg. Laat iemand de brief nalezen.' },
  { nv: 7, vo: true, titel: 'Bronnen vermelden', tekst: 'Gebruik je informatie van een ander in je werkstuk? Vermeld dan altijd de bron. Noteer de naam van de schrijver, de titel, het jaar en waar je het vond. Bij een website zet je ook de datum waarop je hem bekeek. Zo kan de lezer controleren waar je informatie vandaan komt.' },
  { nv: 7, vo: true, titel: 'Schermtijd', tekst: 'Veel jongeren zitten uren per dag op hun telefoon. Dat is niet altijd erg, maar het kan je slaap en concentratie verstoren. Zet meldingen uit tijdens je huiswerk en leg je telefoon \'s avonds buiten je slaapkamer. Je merkt vaak al snel dat je beter slaapt.' },
  { nv: 7, vo: true, titel: 'Een verslag van een proef', tekst: 'Een verslag van een proef heeft een vaste opbouw: onderzoeksvraag, hypothese, werkwijze, resultaten en conclusie. Schrijf de werkwijze zo op dat een ander de proef precies kan herhalen. Zet de resultaten in een tabel of grafiek. In de conclusie beantwoord je de onderzoeksvraag.' },
  { nv: 7, vo: true, titel: 'Samenwerken in een groep', tekst: 'Bij een groepsopdracht werkt het goed om meteen taken te verdelen. Spreek af wie wat doet en wanneer het af moet. Gebruik een gedeeld document, zodat iedereen kan zien hoe ver de anderen zijn. Gaat iets mis? Bespreek het op tijd met elkaar of met de docent.' },
  { nv: 7, vo: true, titel: 'Een klacht indienen', tekst: 'Heb je iets gekocht dat al snel kapotging? Dan mag je klagen bij de winkel. Neem de bon mee en leg rustig uit wat er mis is. Helpt de winkel je niet, stuur dan een e-mail met een duidelijke beschrijving en een foto. Bewaar een kopie van alles wat je verstuurt.' },
  { nv: 7, vo: true, titel: 'Duurzaam reizen', tekst: 'Wie op vakantie gaat, kan kiezen hoe hij reist. De trein stoot per persoon veel minder broeikasgas uit dan het vliegtuig. Voor korte afstanden is de fiets nog beter. Lukt het niet om vliegen te vermijden? Kies dan voor een rechtstreekse vlucht en blijf liever wat langer op je bestemming.' },
  { nv: 7, vo: true, titel: 'Een sollicitatiegesprek', tekst: 'Bereid een sollicitatiegesprek goed voor. Zoek op wat het bedrijf doet en bedenk waarom je daar wilt werken. Oefen antwoorden op vragen als: wat zijn je sterke punten? Kom op tijd, geef een stevige hand en kijk de ander aan. Stel aan het eind zelf ook een vraag.' },
);
// Luistertypen: korte zinnen, alleen woorden die een kind van groep 6 kan spellen; geen namen met lastige spelling
const LUISTER_EXTRA = [
  'Mijn broer speelt op het plein.', 'Wij eten vanavond soep.', 'De bus komt om acht uur.', 'Ik lees graag een strip.', 'De bakker bakt vers brood.',
  'Het gras is nat van de regen.', 'Waar ligt mijn gum?', 'Morgen gaan we naar het bos.', 'De kat slaapt op de bank.', 'Mag ik een stukje kaas?',
  'Wat is jouw lievelingskleur?', 'We spelen voetbal in de pauze.', 'De juf leest een verhaal voor.', 'Op zaterdag ga ik naar de markt.', 'Mijn fiets heeft een lekke band.',
  'Het is tijd om naar bed te gaan.', 'Ik heb mijn huiswerk af.', 'De vogels vliegen naar het zuiden.', 'Zet je naam bovenaan je blad.', 'Wie heeft mijn pen gezien?',
  'De winkel gaat om negen uur open.', 'We maken een tekening van een huis.', 'Hoeveel kost dit boek?', 'Mijn oma woont in een dorp.', 'De trein heeft vertraging.',
  'Doe je jas maar aan, het is koud.', 'Ik drink een glas melk.', 'De boer melkt de koeien.', 'Na school ga ik naar zwemles.', 'Het water in de zee is zout.',
];
// Zelf schrijven: onderwerpen met een hulpvraag; nooit naar persoonlijke gegevens vragen (geen naam, adres of school)
const SCHRIJF_ONDERWERPEN = [
  { t: 'Je beste dag ooit', hulp: 'Wat deed je, en waarom was het zo leuk?' },
  { t: 'Een dier dat je zou willen zijn', hulp: 'Welk dier, en wat zou je dan doen?' },
  { t: 'Je ideale schoolplein', hulp: 'Wat staat er, en wat mag er?' },
  { t: 'Een uitvinding', hulp: 'Wat zou je uitvinden, en wie heeft er wat aan?' },
  { t: 'Een dag zonder elektriciteit', hulp: 'Wat zou je doen, en wat zou je missen?' },
  { t: 'Je lievelingseten', hulp: 'Wat is het, en hoe maak je het?' },
  { t: 'Een reis naar de maan', hulp: 'Wat neem je mee, en wat zie je daar?' },
  { t: 'Als ik de baas van de school was', hulp: 'Wat zou je veranderen?' },
  { t: 'Een spel dat je graag speelt', hulp: 'Hoe gaat het, en waarom is het leuk?' },
  { t: 'Het weer van vandaag', hulp: 'Hoe is het buiten, en wat doe je ermee?' },
  { t: 'Een boek of film die je goed vond', hulp: 'Waar gaat het over, en waarom vond je het goed?' },
  { t: 'Een beroep voor later', hulp: 'Wat wil je worden, en waarom?' },
  { t: 'Telefoon op school: wel of niet?', hulp: 'Wat vind jij, en waarom?', vo: true },
  { t: 'Je ideale weekend', hulp: 'Wat doe je, en met wie?', vo: true },
  { t: 'Een tip voor nieuwe brugklassers', hulp: 'Wat had jij graag eerder geweten?', vo: true },
];

// Typen in de vakken (grote ronde 22-12): korte teksten uit de andere vakken van Op Niveau. Gekeurd door thread 16 (keuring/typen-pr91-r2-23-12.tsv). Alleen tekens van het gewone toetsenbord; niet in lessen of diploma's.
const VAKTEKSTEN = [
  { vak: 'Rekenen', tekst: 'Een kwart is hetzelfde als 25 procent. Een half is 50 procent. Wil je 25 procent van 80 weten? Deel 80 dan door 4. Dat is 20. En 50 procent van 80? Deel 80 door 2. Dat is 40.' },
  { vak: 'Taal', tekst: 'Een werkwoord zegt wat iemand doet. Lopen, lezen en typen zijn werkwoorden. Een zelfstandig naamwoord is een woord voor een mens, dier of ding. Je kunt er de of het voor zetten, zoals de fiets of het huis.' },
  { vak: 'Topo', tekst: 'Nederland heeft twaalf provincies. De hoofdstad is Amsterdam, maar de regering zit in Den Haag. Het hoogste punt van Europees Nederland is de Vaalserberg in Limburg.' },
  { vak: 'Geschiedenis', tekst: 'In 1953 braken in Zeeland, Zuid-Holland en Noord-Brabant veel dijken door. Dat gebeurde in de nacht van 31 januari op 1 februari, tijdens een zware storm. Dat heet de watersnoodramp. Daarna bouwde Nederland de Deltawerken.' },
  { vak: 'Natuur en techniek', tekst: 'Water kookt bij 100 graden en bevriest bij 0 graden. Als water verdampt, wordt het waterdamp. Die zie je niet. Hoog in de lucht koelt de waterdamp af. Dan ontstaan kleine druppeltjes. Samen vormen ze een wolk.' },
  { vak: 'Engels', tekst: 'In het Engels zeg je hello als je iemand begroet. Thank you betekent dank je wel. Het woord please gebruik je als je iets vraagt. Ga je weg? Dan zeg je goodbye of bye.' },
  { vak: 'Burgerschap', tekst: 'De Tweede Kamer heeft 150 leden. Zij maken samen met de regering de wetten. Ook controleren zij de regering. De Eerste Kamer heeft 75 leden. Die kijkt de wetten nog een keer na.' },
  { vak: 'Verkeer', tekst: 'Bij een rood verkeerslicht moet je stoppen, ook op de fiets. Wacht tot het licht groen is. Steek je over zonder verkeerslicht? Kijk dan eerst links, dan rechts en dan weer links.' },
];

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
    { titel: 'De klassenreis', tekst: 'Op dinsdag vertrekt de bus om 8:15 uur van het schoolplein. Neem een lunchpakket, een regenjas en goede schoenen mee. We fietsen 25 kilometer door het bos en logeren 2 nachten in een kampeerboerderij. Donderdag zijn we rond 16:00 uur weer terug op school.' },
    { titel: 'Sparen voor een fiets', tekst: 'Daan wil een nieuwe fiets. Die kost 240 euro. Hij heeft al 95 euro op zijn spaarrekening. Elke week krijgt hij 5 euro zakgeld, en met de krantenwijk verdient hij 15 euro per week. Als hij alles spaart, heeft hij na 8 weken genoeg geld bij elkaar.' },
    { titel: 'De kerstmarkt', tekst: 'Groep 7 en 8 organiseren een kerstmarkt in de aula. Er staan 14 kraampjes met zelfgemaakte kaarten, koekjes en kerststukjes. Een beker warme chocolademelk kost 1 euro. Aan het eind van de avond telden we de opbrengst: 356 euro voor het goede doel van de school.' },
    { titel: 'Een week weerbericht', tekst: 'Maandag wordt het 6 graden met veel wind. Dinsdag en woensdag blijft het droog en schijnt soms de zon, met 8 tot 9 graden. Donderdag komt er regen: op sommige plaatsen valt 20 millimeter. Vanaf vrijdag wordt het kouder. In de nacht kan het vriezen, tot 3 graden onder nul.' },
    { titel: 'De sponsorloop', tekst: 'Bij de sponsorloop liepen 186 kinderen mee. Elk rondje om het park is 800 meter. Lotte liep 9 rondjes en haalde 45 euro op. De hele school liep samen bijna 1400 rondjes. Met het geld kopen we nieuwe spullen voor het schoolplein, zoals een tafeltennistafel en 6 hockeysticks.' },
    { titel: 'Een recept voor pannenkoeken', tekst: 'Voor 4 personen heb je 250 gram bloem, 2 eieren en een halve liter melk nodig. Doe de bloem in een kom en maak een kuiltje in het midden. Breek de eieren erin en roer er beetje bij beetje de melk door. Bak de pannenkoeken in ongeveer 3 minuten goudbruin.' },
    { titel: 'De bibliotheek', tekst: 'De bibliotheek in onze wijk is open van dinsdag tot en met zaterdag, van 10:00 tot 17:00 uur. Je mag 8 boeken tegelijk lenen, voor 3 weken. Kinderen tot 18 jaar betalen niets. Op woensdagmiddag leest iemand voor in de kinderhoek. Iedereen is welkom.' },
    { titel: 'Het zwemdiploma', tekst: 'Voor zwemdiploma A leer je onder andere op je buik en op je rug zwemmen. Je zwemt ook een stuk met kleren aan, zodat je weet hoe dat voelt. Sem had 42 lessen nodig. Op 1 juni deed hij examen, samen met 11 andere kinderen. Ze slaagden allemaal.' },
    { titel: 'De verhuizing', tekst: 'Over 3 weken verhuizen we naar een huis met 4 slaapkamers. Mijn kamer is 3 meter breed en 4 meter lang. Mama heeft 60 dozen gekocht. Elke avond pakken we er een paar in. Op de dag zelf komen 5 vrienden helpen. Om 9 uur staat de verhuiswagen voor de deur.' },
  ],
  C: [
    { titel: 'Een e-mail aan de schoolkrant', tekst: 'Beste redactie, ik wil graag een stuk schrijven voor de schoolkrant (ongeveer 300 woorden). Het gaat over de sponsorloop van 12 april: we haalden samen 2.150 euro op! U kunt mij bereiken via schoolkrant@voorbeeldschool.nl. Met vriendelijke groet, Fleur uit groep 8.' },
    { titel: 'Rekenen met procenten', tekst: 'In de klas zitten 25 leerlingen. Van hen komt 40% met de fiets naar school, dat zijn er 10. Nog eens 12% komt lopend (3 leerlingen) en de rest komt met de bus of de auto. Reken maar na: 10 + 3 = 13, dus 25 - 13 = 12 leerlingen gebruiken de bus of de auto.' },
    { titel: 'De spelregels', tekst: 'Spelregels voor het bordspel (2 tot 4 spelers, vanaf 8 jaar): elke speler krijgt 5 kaarten. Gooi je een 6, dan mag je nog een keer. Kom je op een vakje met een * (sterretje), dan pak je een extra kaart. Wie als eerste het eindvak haalt, wint. Met 2 spelers duurt een spel ongeveer 30 minuten.' },
    { titel: 'Een wachtwoord maken', tekst: 'Een sterk wachtwoord is lang en moeilijk te raden. Gebruik minstens 12 tekens, met hoofdletters, cijfers en tekens zoals # of &. Een goed patroon is Woord#Woord_Woord12, met je eigen woorden. Gebruik nooit je naam of je geboortedatum. Deel het met niemand, ook niet met je beste vriend.' },
    { titel: 'Het werkstuk', tekst: 'Mijn werkstuk gaat over walvissen. Het heeft 4 hoofdstukken: (1) soorten, (2) voedsel, (3) leefgebied en (4) bedreigingen. Ik gebruik minstens 3 bronnen, zoals boeken en betrouwbare websites. Op de laatste pagina komt mijn bronnenlijst. Inleveren mag tot en met vrijdag 16:00 uur.' },
    { titel: 'De klassenkas', tekst: 'Iedere leerling doet 2 euro in de klassenkas voor het eindfeest. Met 28 leerlingen is dat 28 x 2 = 56 euro. De versiering kost 18 euro en het drinken 24 euro. Er blijft dus 56 - 18 - 24 = 14 euro over. Daarvan kopen we een cadeau voor de juf (dat is een geheim!).' },
    { titel: 'Een korte handleiding', tekst: 'Zo maak je een nieuw document: open het programma, klik op Bestand en kies Nieuw. Geef het een duidelijke naam, bijvoorbeeld werkstuk_walvissen_v1. Sla je werk vaak op met Ctrl + S. Wil je een woord dikgedrukt maken? Selecteer het en druk op Ctrl + B. Handig, toch?' },
    { titel: 'Het sportverslag', tekst: 'Uitslag schoolhockey (zaterdag): Groep 7A - Groep 7B werd 4-2. Topscorer was Noor met 3 doelpunten (& 1 assist). In de tweede helft regende het hard, maar beide teams bleven sportief. De volgende wedstrijd is op 18 maart om 10:30 uur. Kom je ook kijken? Neem een paraplu mee!' },
    { titel: 'Een uitnodiging', tekst: 'Uitnodiging! Op vrijdag 21 juni geven we een afscheidsfeest voor groep 8. Tijd: 19:00 - 22:00 uur. Plaats: de aula van school. Neem iets lekkers mee voor het buffet (geen noten, want 2 kinderen zijn allergisch). Laat uiterlijk 14 juni weten of je komt via feest@voorbeeldschool.nl.' },
    { titel: 'Een proef met water', tekst: 'Proef: hoe snel smelt ijs? Leg 3 ijsblokjes van 20 gram op 3 plekken: in de zon, in de schaduw en in de koelkast. Kijk elke 10 minuten. Noteer de tijd in een tabel, bijvoorbeeld zon = 25 min. Voorspelling: in de zon smelt het ijs het snelst (want daar is het het warmst).' },
    { titel: 'Een bericht aan de klas', tekst: 'Hoi allemaal! Morgen hebben we de 1e les van het project #duurzaam. Neem een lege pot of fles mee (schoon graag). We gaan er een plantenbak van maken. Vergeet ook je gymspullen niet: gym is om 13:15 uur. Vragen? Stuur een berichtje naar de juf of naar mij. Groetjes, Sem :-)' },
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

/* ===== Motor: toetsenbord, lessen, voortgang en slim oefenen ===== */

// ---------- toetsenbord (QWERTY, zoals op Chromebooks en de meeste schoolcomputers in Nederland) ----------
// vingers: 0 linkerpink · 1 linkerringvinger · 2 linkermiddelvinger · 3 linkerwijsvinger · 4 rechterwijsvinger · 5 rechtermiddelvinger · 6 rechterringvinger · 7 rechterpink · 8 duim
const VINGERS = ['linkerpink', 'linkerringvinger', 'linkermiddelvinger', 'linkerwijsvinger', 'rechterwijsvinger', 'rechtermiddelvinger', 'rechterringvinger', 'rechterpink', 'duim'];
const RIJEN = [
  { links: 0, keys: [['`', '~', 0], ['1', '!', 0], ['2', '@', 1], ['3', '#', 2], ['4', '$', 3], ['5', '%', 3], ['6', '^', 4], ['7', '&', 4], ['8', '*', 5], ['9', '(', 6], ['0', ')', 7], ['-', '_', 7], ['=', '+', 7]], rechts: ['Backspace', '⌫', 2, 7] },
  { links: ['Tab', 'Tab', 1.5, 0], keys: [['q', 'Q', 0], ['w', 'W', 1], ['e', 'E', 2], ['r', 'R', 3], ['t', 'T', 3], ['y', 'Y', 4], ['u', 'U', 4], ['i', 'I', 5], ['o', 'O', 6], ['p', 'P', 7], ['[', '{', 7], [']', '}', 7], ['\\', '|', 7, 1.5]] },
  { links: ['Caps', 'Caps Lock', 1.75, 0], keys: [['a', 'A', 0], ['s', 'S', 1], ['d', 'D', 2], ['f', 'F', 3], ['g', 'G', 3], ['h', 'H', 4], ['j', 'J', 4], ['k', 'K', 5], ['l', 'L', 6], [';', ':', 7], ["'", '"', 7]], rechts: ['Enter', 'Enter ↵', 2.25, 7] },
  { links: ['ShiftL', 'Shift', 2.25, 0], keys: [['z', 'Z', 0], ['x', 'X', 1], ['c', 'C', 2], ['v', 'V', 3], ['b', 'B', 3], ['n', 'N', 4], ['m', 'M', 4], [',', '<', 5], ['.', '>', 6], ['/', '?', 7]], rechts: ['ShiftR', 'Shift', 2.75, 7] },
];
// welke toets en vinger hoort bij een teken; hoofdletters en tekens bovenop een toets gaan met Shift van de andere hand
const TEKEN = {};
for (const r of RIJEN) for (const [laag, hoog, v] of r.keys) { TEKEN[laag] = { k: laag, v, shift: false }; TEKEN[hoog] = { k: laag, v, shift: true }; }
TEKEN[' '] = { k: ' ', v: 8, shift: false };
TEKEN['\n'] = { k: 'Enter', v: 7, shift: false };
function shiftVoor(t) { const x = TEKEN[t]; return x && x.shift ? (x.v <= 3 ? 'ShiftR' : 'ShiftL') : null; }
function vingerVan(t) { const x = TEKEN[t]; return x ? x.v : 8; }
const THUIS = { a: 0, s: 1, d: 2, f: 3, j: 4, k: 5, l: 6, ';': 7 };
function rijVan(k) { for (let i = 0; i < RIJEN.length; i++) if (RIJEN[i].keys.some(x => x[0] === k)) return i; return 4; }
function uitlegToets(t) {
  const x = TEKEN[t]; if (!x) return '';
  if (x.accent && typeof accentUitleg === 'function') return accentUitleg(t);
  if (t === ' ') return 'De spatiebalk druk je in met je duim.';
  if (t === '\n') return 'Enter druk je in met je rechterpink.';
  const naam = x.shift ? (/[A-Z]/.test(t) ? 'De hoofdletter ' + t : 'Het teken ' + t) : (/[a-z]/.test(t) ? 'De ' + t : 'Het teken ' + t);
  return naam + ' typ je met je ' + VINGERS[x.v] + (x.shift ? ', en met je andere pink houd je Shift ingedrukt' : '') + '.';
}
// uitleg bij een fout: is het dezelfde letter maar groot of klein, dan noemt de uitleg de echte oorzaak (Caps Lock of Shift; kwaliteitscontrole 2-1-2027)
function foutUitleg(verwacht, ch) {
  if (ch && ch !== verwacht && /^[a-zà-ÿ]$/i.test(verwacht) && ch.toLowerCase() === verwacht.toLowerCase()) {
    if (ch === ch.toUpperCase() && verwacht === verwacht.toLowerCase()) return 'Dat was een hoofdletter. Staat Caps Lock aan? Druk er één keer op.';
    return 'Dit moet een hoofdletter zijn. ' + uitlegToets(verwacht);
  }
  return uitlegToets(verwacht);
}

// ---------- lessen ----------
// Elke les leert een paar nieuwe tekens. Doel = aanslagen per minuut (goed getypt) bij de lestoets; nauwkeurigheid minstens 90%.
const NIVEAUS = [
  { nr: 1, naam: 'De thuisrij', groep: 'vanaf groep 5', uitleg: 'Je vingers krijgen een vaste plek: de thuisrij. Vanaf hier gaan ze naar alle andere toetsen.' },
  { nr: 2, naam: 'De bovenste rij', groep: 'groep 5 en 6', uitleg: 'De letters boven de thuisrij. Na elke letter gaat je vinger terug naar huis.' },
  { nr: 3, naam: 'De onderste rij', groep: 'groep 5 en 6', uitleg: 'Hierna ken je alle letters van het alfabet.' },
  { nr: 4, naam: 'Hoofdletters en leestekens', groep: 'groep 6 en 7', uitleg: 'Met Shift maak je hoofdletters en leestekens. Echte zinnen typen!' },
  { nr: 5, naam: 'De cijfers', groep: 'groep 6 en 7', uitleg: 'De bovenste rij met cijfers: voor data, tijden en bedragen.' },
  { nr: 6, naam: 'Vlot typen', groep: 'groep 7 en 8', uitleg: 'Je kent alle toetsen. Nu word je sneller en zekerder, met woorden, zinnen en teksten.' },
  { nr: 7, naam: 'Typen voor school', groep: 'groep 8 en de brugklas', uitleg: 'Speciale tekens, sneltoetsen en nette teksten, zoals je die nodig hebt op de middelbare school.' },
];
const LESSEN = [
  { id: 'l1', nv: 1, naam: 'f en j', nieuw: 'fj ', doel: 20, tip: 'Voel je de streepjes op de f en de j? Daar horen je wijsvingers. Zo vind je de thuisrij zonder te kijken.' },
  { id: 'l2', nv: 1, naam: 'd en k', nieuw: 'dk', doel: 24, tip: 'Je middelvingers liggen naast je wijsvingers, op de d en de k.' },
  { id: 'l3', nv: 1, naam: 's en l', nieuw: 'sl', doel: 26, tip: 'Je ringvingers liggen op de s en de l.' },
  { id: 'l4', nv: 1, naam: 'a en ;', nieuw: 'a;', doel: 28, tip: 'Je pinken liggen op de a en de puntkomma. Nu liggen al je vingers op de thuisrij.' },
  { id: 'l5', nv: 1, naam: 'g en h', nieuw: 'gh', doel: 30, tip: 'Je wijsvingers schuiven een stapje naar het midden. Daar liggen de g en de h. Daarna gaan ze terug naar de f en de j.' },
  { id: 'l6', nv: 1, naam: 'Herhaling thuisrij', nieuw: '', doel: 34, tip: 'Alle letters van de thuisrij door elkaar, en de eerste woorden.' },
  { id: 'l7', nv: 2, naam: 'e en i', nieuw: 'ei', doel: 34, tip: 'De e typ je met je linkermiddelvinger, de i met je rechtermiddelvinger. Een klein stapje omhoog.' },
  { id: 'l8', nv: 2, naam: 'r en u', nieuw: 'ru', doel: 36, tip: 'De r en de u zijn voor je wijsvingers. Ze liggen schuin boven de f en de j.' },
  { id: 'l9', nv: 2, naam: 't en o', nieuw: 'to', doel: 38, tip: 'De t is voor je linkerwijsvinger, de o voor je rechterringvinger.' },
  { id: 'l10', nv: 2, naam: 'w en p', nieuw: 'wp', doel: 40, tip: 'De w typ je met je linkerringvinger, de p met je rechterpink.' },
  { id: 'l11', nv: 2, naam: 'q en y', nieuw: 'qy', doel: 40, tip: 'De q is voor je linkerpink, de y voor je rechterwijsvinger. Ze komen niet zo vaak voor.' },
  { id: 'l12', nv: 2, naam: 'Herhaling bovenste rij', nieuw: '', doel: 45, tip: 'Thuisrij en bovenste rij samen. Zo kun je al heel veel woorden typen.' },
  { id: 'l13', nv: 3, naam: 'n en m', nieuw: 'nm', doel: 45, tip: 'De n en de m zijn voor je rechterwijsvinger. Ze liggen onder de h en de j.' },
  { id: 'l14', nv: 3, naam: 'v en b', nieuw: 'vb', doel: 48, tip: 'De v en de b zijn voor je linkerwijsvinger. Ze liggen onder de f en de g.' },
  { id: 'l15', nv: 3, naam: 'c en de komma', nieuw: 'c,', doel: 50, tip: 'De c typ je met je linkermiddelvinger, de komma met je rechtermiddelvinger. Na een komma komt een spatie.' },
  { id: 'l16', nv: 3, naam: 'x en de punt', nieuw: 'x.', doel: 50, tip: 'De x is voor je linkerringvinger, de punt voor je rechterringvinger.' },
  { id: 'l17', nv: 3, naam: 'z en /', nieuw: 'z/', doel: 52, tip: 'De z is voor je linkerpink, de schuine streep voor je rechterpink.' },
  { id: 'l18', nv: 3, naam: 'Herhaling alle letters', nieuw: '', doel: 60, tip: 'Alle letters van het alfabet. Knap!' },
  { id: 'l19', nv: 4, naam: 'Hoofdletters met de rechterhand', nieuw: 'YUIOPHJKLNM', doel: 55, tip: 'Hoofdletter met je rechterhand? Houd met je linkerpink de linker-Shift ingedrukt.' },
  { id: 'l20', nv: 4, naam: 'Hoofdletters met de linkerhand', nieuw: 'QWERTASDFGZXCVB', doel: 58, tip: 'Hoofdletter met je linkerhand? Houd met je rechterpink de rechter-Shift ingedrukt. Altijd de Shift van de andere hand.' },
  { id: 'l21', nv: 4, naam: 'Vraagteken en uitroepteken', nieuw: '?!', doel: 60, tip: 'Het vraagteken zit boven de schuine streep. Houd met je linkerpink de Shift ingedrukt. Het uitroepteken zit boven de 1. Houd dan met je rechterpink de Shift ingedrukt.' },
  { id: 'l22', nv: 4, naam: 'Aanhalingstekens, dubbele punt en streepje', nieuw: "'\":-", doel: 60, tip: 'Deze tekens zitten allemaal rechts, bij je rechterpink. Zie je na een aanhalingsteken niets verschijnen? Typ dan nog een spatie: sommige toetsenborden wachten even.' },
  { id: 'l23', nv: 4, naam: 'Echte zinnen', nieuw: '', doel: 65, tip: 'Een zin begint met een hoofdletter. Hij eindigt met een punt, vraagteken of uitroepteken.' },
  { id: 'l24', nv: 5, naam: '4, 5, 6 en 7', nieuw: '4567', doel: 45, tip: 'De 4 en 5 typ je met je linkerwijsvinger. De 6 en 7 typ je met je rechterwijsvinger. Een flinke stap omhoog!' },
  { id: 'l25', nv: 5, naam: '3 en 8', nieuw: '38', doel: 48, tip: 'De 3 is voor je linkermiddelvinger, de 8 voor je rechtermiddelvinger.' },
  { id: 'l26', nv: 5, naam: '2 en 9', nieuw: '29', doel: 50, tip: 'De 2 is voor je linkerringvinger, de 9 voor je rechterringvinger.' },
  { id: 'l27', nv: 5, naam: '1 en 0', nieuw: '10', doel: 52, tip: 'De 1 is voor je linkerpink, de 0 voor je rechterpink.' },
  { id: 'l28', nv: 5, naam: 'Cijfers in zinnen', nieuw: '', doel: 60, tip: 'Data, tijden, bedragen en huisnummers.' },
  { id: 'l29', nv: 6, naam: 'Veelgebruikte woorden', nieuw: '', doel: 75, tip: 'Deze woorden typ je zo vaak dat je vingers ze straks vanzelf kennen.' },
  { id: 'l30', nv: 6, naam: 'Lange woorden', nieuw: '', doel: 80, tip: 'Lange woorden: blijf rustig en regelmatig typen.' },
  { id: 'l31', nv: 6, naam: 'Zinnen in een vast ritme', nieuw: '', doel: 85, tip: 'Typ in een rustig, gelijk tempo. Liever goed dan snel: snelheid komt vanzelf.' },
  { id: 'l32', nv: 6, naam: 'Korte teksten', nieuw: '', doel: 90, tip: 'Een hele tekst achter elkaar. Kijk naar het scherm, niet naar je handen.' },
  { id: 'l33', nv: 7, naam: '@, #, & en haakjes', nieuw: '@#&()', doel: 70, tip: 'Het apenstaartje heb je nodig voor e-mailadressen: Shift en de 2.' },
  { id: 'l34', nv: 7, naam: 'Rekentekens', nieuw: '%+=*_', doel: 70, tip: 'Plus en is-gelijk zitten rechtsboven, procent boven de 5 en het sterretje boven de 8.' },
  { id: 'l35', nv: 7, naam: 'Sneltoetsen', nieuw: '', doel: 0, sneltoets: true, tip: 'Met sneltoetsen werk je veel sneller in Word, Google Docs en op je Chromebook. Houd Ctrl ingedrukt (op een Mac: Cmd) en tik de letter.' },
  { id: 'l36', nv: 7, naam: 'Een nette e-mail', nieuw: '\n', doel: 80, tip: 'Een e-mail heeft een aanhef, een paar zinnen en een afsluiting. Met Enter begin je een nieuwe regel.' },
  { id: 'l37', nv: 7, naam: 'Lange teksten', nieuw: '', doel: 110, tip: 'Teksten zoals in een werkstuk of verslag. Houd vol en blijf ontspannen zitten.' },
];
const LES = Object.fromEntries(LESSEN.map((l, i) => [l.id, Object.assign(l, { i })]));
// alle tekens die je kent na een les (inclusief die les)
function bekend(lesId) { const n = LES[lesId].i; let s = ''; for (let i = 0; i <= n; i++) s += LESSEN[i].nieuw; return new Set(s); }
function heeftShift(set) { return [...set].some(c => /[A-Z]/.test(c)); }
const DIPLOMAS = [
  { id: 'A', naam: 'Typdiploma A', na: 'l23', minuten: 2, apm: 75, nk: 90, uitleg: 'Alle letters, hoofdletters en leestekens. Past bij groep 6 en 7.', vo: 'Certificaat A', voUitleg: 'Alle letters, hoofdletters en leestekens, blind getypt.' },
  { id: 'B', naam: 'Typdiploma B', na: 'l32', minuten: 3, apm: 120, nk: 93, uitleg: 'Vlot en blind typen, ook met cijfers. Past bij groep 8.', vo: 'Certificaat B', voUitleg: 'Vlot en blind typen, ook met cijfers.' },
  { id: 'C', naam: 'Typdiploma C', na: 'l37', minuten: 3, apm: 170, nk: 95, uitleg: 'Het eindexamen: snel en nauwkeurig, met alle tekens. Klaar voor de middelbare school.', vo: 'Certificaat C: eindexamen', voUitleg: 'Het eindexamen: snel en nauwkeurig blind typen met alle tekens.' },
];

// ---------- toestand ----------
const SLEUTEL = 'typenopniveau-v1', DAG = 864e5;
function nieuweToestand() { return { v: 1, naam: '', pt: 0, meter: 0, sterren: 0, les: {}, k: {}, best: {}, tests: [], diplomas: {}, dag: {}, tijd: {}, missie: {}, hulp: 'altijd', regen: 0, pin: '', stem: true, doelgroep: '', open: false, nt: {}, medailles: {}, foutloos: 0, haas: 0, herhaald: 0, reeksMax: 0, lp: {}, onderhoud: {} }; }
let S = nieuweToestand();
function laadToestand() { try { const r = localStorage.getItem(SLEUTEL); if (r) { const o = JSON.parse(r); if (o && o.v) S = Object.assign(nieuweToestand(), o); } } catch (e) { } }
function bewaar() { S.upd = Date.now(); gezinVuil(); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { } }
function vandaag(t) { const d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

// ---------- voortgang per les en per toets ----------
// begonnen: het kind koos op het welkomscherm groep of klas (sinds 14-12 zonder bijnaam; oude toestellen hebben nog een bijnaam)
function begonnen() { return !!(S.naam || S.gestart); }
function lesKlaar(id) { return !!(S.les[id] && S.les[id].ok); }
function lesSterren(id) { return (S.les[id] && S.les[id].st) || 0; }
function volgendeLes() { return LESSEN.find(l => !lesKlaar(l.id)) || null; }
function laatsteKlaar() { let x = null; for (const l of LESSEN) if (lesKlaar(l.id)) x = l; return x; }
// tekens die het kind al kent: alles tot en met de laatst gehaalde les (minstens les 1)
function mijnTekens() { const l = laatsteKlaar(); return bekend(l ? l.id : 'l1'); }
function ks(t) { return S.k[t] || (S.k[t] = { g: 0, f: 0, ms: 0, n: 0 }); }
function noteerToets(t, goed, ms) {
  if (t === ' ' || t === '\n') return; const x = ks(t);
  if (goed) { x.g++; if (ms > 0 && ms < 4000) { x.ms += ms; x.n++; x.s = x.s ? x.s * .85 + ms * .15 : ms; } } else x.f++;
  // recente fouten wegen zwaarder dan oude: zo zie je vooruitgang en komt een toets die weer fout gaat snel terug
  x.e = (x.e == null ? (goed ? 0 : .3) : x.e * .9 + (goed ? 0 : .1)); x.t = Date.now();
}
// beheersing van een toets, 0 tot 100: nauwkeurigheid (60) + vlotheid (40), pas volledig na genoeg aanslagen
function beheersing(t) {
  const x = S.k[t]; if (!x || x.g + x.f === 0) return 0;
  const e = x.e == null ? x.f / (x.g + x.f) : x.e;
  const nauw = Math.max(0, 1 - e / .15);
  const ms = x.s || (x.n ? x.ms / x.n : 900);
  const vlot = Math.max(0, Math.min(1, (900 - ms) / 600));
  const zeker = Math.min(1, (x.g + x.f) / 40);
  return Math.round(100 * zeker * (.6 * nauw + .4 * vlot));
}
// herhalen op tijd (gespreide herhaling): hoe beter je een toets kent, hoe langer hij mag rusten (1 tot 8 dagen)
function rustDagen(t) { return 1 + Math.floor(beheersing(t) / 14); }
function moetHerhalen(t) { const x = S.k[t]; return !!(x && x.t && Date.now() - x.t > rustDagen(t) * DAG); }
// hoe lastig is een toets voor dit kind (0 = gaat goed, hoger = meer oefenen)
function lastig(t) { const x = S.k[t]; if (!x || x.g + x.f < 5) return 1; return (100 - beheersing(t)) / 25 + (moetHerhalen(t) ? 1 : 0); }
function zwaksteToetsen(set, n) { return [...set].filter(t => t !== ' ' && t !== '\n').sort((a, b) => lastig(b) - lastig(a)).slice(0, n); }
function lesResultaat(id, r) {
  const l = LES[id]; const o = S.les[id] || (S.les[id] = { ok: false, st: 0, apm: 0, nk: 0, n: 0 });
  o.n++; o.apm = Math.max(o.apm, r.apm); o.nk = Math.max(o.nk, r.nk); o.t = Date.now();
  const gehaald = r.nk >= 90 && r.apm >= apmDoel(l.doel);
  const st = !gehaald ? 0 : (r.nk >= 98 && r.apm >= apmDoel(l.doel) * 1.3) ? 3 : r.nk >= 95 ? 2 : 1;
  const nieuw = gehaald && !o.ok; if (gehaald) { o.ok = true; delete o.instap; } o.st = Math.max(o.st, st);
  gezinEvent({ t: 'les', les: id, apm: r.apm, nk: r.nk, ok: gehaald });
  bewaar(); return { gehaald, st, nieuw };
}

// ---------- punten, sterren, oefendagen ----------
const PER_STER = 100;
let STERWACHT = 0;
function punten(n) { if (n <= 0) return; S.pt += n; S.meter += n; while (S.meter >= PER_STER) { S.meter -= PER_STER; S.sterren++; STERWACHT++; } bewaar(); }
// geen dagmissie meer (groei boven doelen, 11-12); S.dag telt alleen de oefendagen
function rondeKlaar() { const d = vandaag(); S.dag[d] = (S.dag[d] || 0) + 1; bewaar(); sync(); }

// ---------- teksten maken ----------
function schud(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function kies(a) { return a[Math.floor(Math.random() * a.length)]; }
function past(s, set) { for (const c of s) if (!set.has(c)) return false; return true; }
// woorden die je met deze tekens kunt typen (kleine letters)
function woordenMet(set) { return WOORDEN.filter(w => past(w, set)); }
// zinnen aangepast aan wat je kent: zonder Shift alles klein, onbekende leestekens weg
function zinVoor(z, set) {
  // met hoofdletters zijn het echte zinnen: dan alleen zinnen waarvan je alle leestekens al kent (anders "Saras" of een vraag zonder vraagteken; kwaliteitscontrole 1-1-2027)
  if (heeftShift(set) && /[.,?!:;'"\-()]/.test(z) && [...z].some(c => /[.,?!:;'"\-()]/.test(c) && !set.has(c))) return null;
  // ook zonder Shift: een zin met ' " : ; ( ) - of een komma in het midden die het kind nog niet kent, valt weg
  // ("het is saras verjaardag", "hij zei kom je ook"); alleen een punt, vraag- of uitroepteken aan het eind mag ontbreken (kwaliteitscontrole 2-1-2027)
  if ([...z].some(c => /[:;'"\-()]/.test(c) && !set.has(c))) return null;
  if (!set.has(',') && /,\s*\S/.test(z)) return null;
  let s = heeftShift(set) ? z : z.toLowerCase();
  s = s.replace(/[.,?!:;'"\-()]/g, c => set.has(c) ? c : '').replace(/\s+/g, ' ').trim();
  return past(s, set) && s.length > 6 ? s : null;
}
function zinnenMet(set) { return ZINNEN.map(z => zinVoor(z, set)).filter(Boolean); }
// Eén ronde (les, niveautoets, instaptoets, snelheidstest): dezelfde zin of tekst komt hooguit één keer,
// ook niet in een andere vorm (met of zonder hoofdletters en leestekens). Regel van 12-12, check: tools/uniekcheck.js
let RONDE = null;
function zinSleutel(z) { return String(z).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim(); }
function rondeVrij(z) { return !RONDE || !RONDE.has(zinSleutel(z)); }
function rondeNeem(z) { if (RONDE) RONDE.add(zinSleutel(z)); return z; }
function inRonde(f, set) { const oud = RONDE; RONDE = set || RONDE || new Set(); try { return f(); } finally { RONDE = oud; } }
// zinnen zonder tweelingen: twee bronzinnen die na aanpassen gelijk worden, tellen als één
function vrijeZinnen(zs) { const gezien = new Set(); return zs.filter(z => { const k = zinSleutel(z); if (gezien.has(k) || !rondeVrij(z)) return false; gezien.add(k); return true; }); }
// oefenrij met losse letters, zoals "fff jjj fjf jfj"
const SCHELD = /kak|kut|lul|pik|sex|seks|neuk|fuck|shit|hoer|poep|pies/i;
function drill(tekens, lengte) {
  const t = [...tekens].filter(c => c !== ' ' && c !== '\n'); if (!t.length) return '';
  const delen = [];
  for (const c of t) delen.push(c.repeat(3));
  while (delen.join(' ').length < lengte) {
    const n = 2 + Math.floor(Math.random() * 3); let w = '';
    for (let i = 0; i < n; i++) w += kies(t);
    if (SCHELD.test(w)) continue;   // geen scheldwoorden in losse letters
    delen.push(w);
  }
  return delen.join(' ').slice(0, lengte).trim();
}
// rij met letters en woorden waarin de nadruk ligt op bepaalde tekens
function mix(set, nadruk, lengte) {
  const ws = woordenMet(set), met = nadruk.length ? ws.filter(w => [...nadruk].some(c => w.includes(c))) : ws;
  const pool = met.length >= 4 ? met : ws;
  // elk woord hooguit één keer per tekst; zijn de woorden op, dan losse lettercombinaties (oefenrij, geen vraag)
  const uit = [], gebruikt = new Set(); let lengteNu = 0, zak = schud(pool);
  while (lengteNu < lengte) {
    let w = null;
    if (pool.length >= 3 && (pool.length >= 12 || Math.random() < .8)) { while (zak.length && !w) { const x = zak.pop(); if (!gebruikt.has(x)) w = x; } }
    if (!w) { const t = [...(nadruk.length ? nadruk : set)].filter(c => c !== ' ' && c !== '\n'); for (let p = 0; p < 20 && (!w || gebruikt.has(w)); p++) { w = ''; const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) w += kies(t); } }
    gebruikt.add(w); uit.push(w); lengteNu += w.length + 1;
  }
  return uit.join(' ');
}
function zinnenTekst(set, lengte) {
  const zs = schud(vrijeZinnen(zinnenMet(set))); let s = '';
  for (const z of zs) { if (s.length >= lengte) break; s += (s ? ' ' : '') + rondeNeem(z); }
  return s || mix(set, '', lengte);
}
function tekstVoor(nv) { const x = tekstKies(nv); rondeNeem(x.tekst); return x; }
function tekstKies(nv) { const vo = typeof isVO === 'function' && isVO(); let t = TEKSTEN.filter(x => x.nv <= nv && (vo || !x.vo) && rondeVrij(x.tekst)); if (vo) { const a = t.filter(x => x.vo); if (a.length && Math.random() < .6) t = a; } return kies(t.length ? t : TEKSTEN); }
// de stappen van een les; elke stap is een stukje tekst om te typen
// ronde 12: een les duurt hooguit ongeveer 10 minuten (tekens / lesdoel x 1,3); zijn de oefenstappen langer, dan worden ze korter
function lesMinuten(st, l) { return l.doel ? st.reduce((a, s) => a + (s.tekst || '').length, 0) / l.doel * 1.3 : 0; }
function lesStappen(id) {
  const l = LES[id]; let f = 1, st = inRonde(() => lesStappenRonde(id, f));
  for (let i = 0; i < 4 && lesMinuten(st, l) > 9.8; i++) {
    const toets = st.filter(s => s.soort === 'toets').reduce((a, s) => a + (s.tekst || '').length, 0), alles = st.reduce((a, s) => a + (s.tekst || '').length, 0);
    const doel = 9.5 * l.doel / 1.3; f *= Math.max(.4, (doel - toets) / Math.max(1, alles - toets));
    st = inRonde(() => lesStappenRonde(id, f));
  }
  return st;
}
function lesStappenRonde(id, f) {
  const l = LES[id], set = bekend(id), nieuw = [...l.nieuw].filter(c => c !== ' ' && c !== '\n');
  const n = (x, min) => Math.max(min || 25, Math.round(x * (f || 1)));   // eerste stap minstens 40 tekens: genoeg voor de kijkmeter (20 metingen)
  const ws = woordenMet(set), st = [];
  // proefles (ronde 11): kort, ongeveer 6 minuten, zodat een beginner snel een succesmoment heeft
  if (id === 'l1') return [
    { soort: 'typ', titel: 'Nieuwe toetsen', tekst: drill(l.nieuw, 30) },
    { soort: 'typ', titel: 'Nog een keer', tekst: drill(l.nieuw, 40) },
    { soort: 'toets', titel: 'Lestoets', tekst: drill(l.nieuw, 40) }];
  if (l.sneltoets) return [{ soort: 'sneltoets', titel: 'Sneltoetsen', items: schud(SNELTOETSEN) }];
  if (nieuw.length) {
    st.push({ soort: 'typ', titel: 'Nieuwe toetsen', tekst: drill(l.nieuw, Math.max(n(50, 40), nieuw.length * 4)) });   // elke nieuwe toets komt aan bod (kwaliteitscontrole 1-1-2027)
    if (nieuw.length > 2) st.push({ soort: 'typ', titel: 'Nog een keer', tekst: drill(l.nieuw, n(60)) });
  }
  if (l.nv <= 3) {
    st.push({ soort: 'typ', titel: 'Oude en nieuwe toetsen', tekst: drill(nieuw.length ? nieuw.concat([...set].filter(c => /[a-z;,.\/]/.test(c))) : [...set], n(60)) });
    if (ws.length >= 6) st.push({ soort: 'typ', titel: 'Woorden', tekst: mix(set, nieuw, n(70)) });
    if (zinnenMet(set).length >= 3) st.push({ soort: 'typ', titel: 'Zinnen', tekst: zinnenTekst(set, n(90)) });
    // adaptief: oude toetsen die voor dit kind nog lastig zijn komen in elke les terug
    const oud = [...set].filter(c => /[a-z;,.\/]/.test(c) && !nieuw.includes(c) && S.k[c] && S.k[c].g + S.k[c].f >= 5 && lastig(c) > 1.2);
    if (oud.length) { const zw = oud.sort((a, b) => lastig(b) - lastig(a)).slice(0, 3); st.push({ soort: 'typ', titel: 'Jouw lastige toetsen', tekst: ws.length >= 6 ? mix(set, zw, n(60)) : drill(zw, n(50)) }); }
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: vulNieuw(ws.length >= 6 ? mix(set, nieuw, 90) : drill([...set], 80), nieuw, set) });
  } else if (l.nv === 4 || l.nv === 5) {
    if (l.nv === 5 && nieuw.length) st.push({ soort: 'typ', titel: 'Getallen', tekst: getallen(nieuw, n(60)) });
    if (l.id === 'l19' || l.id === 'l20') st.push({ soort: 'typ', titel: 'Namen en woorden', tekst: hoofdWoorden(nieuw, n(70)) });
    st.push({ soort: 'typ', titel: 'Zinnen', tekst: zinnenNadruk(set, nieuw, n(110)) });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: vulNieuw(zinnenNadruk(set, nieuw, 130), nieuw, set) });
  } else if (l.id === 'l29') {
    const v = schud(VAAK);
    st.push({ soort: 'typ', titel: 'Korte woorden', tekst: v.slice(0, 25).join(' ') });
    st.push({ soort: 'typ', titel: 'Nog meer', tekst: v.slice(25, 50).join(' ') });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: v.slice(50, 80).join(' ') });
  } else if (l.id === 'l30') {
    const lang = schud(WOORDEN.filter(w => w.length >= 9));
    st.push({ soort: 'typ', titel: 'Lange woorden', tekst: lang.slice(0, 10).join(' ') });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: lang.slice(10, 22).join(' ') });
  } else if (l.id === 'l33' || l.id === 'l34') {
    const r = l.id === 'l33' ? SPECIAAL_A : SPECIAAL_B;
    st.push({ soort: 'typ', titel: 'Nieuwe tekens', tekst: drill(l.nieuw, n(50)) });
    const rs = schud(r);
    st.push({ soort: 'typ', titel: 'Zo gebruik je ze', tekst: rs.slice(0, 4).join(' ') });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: rs.slice(4, 9).join(' ') });
  } else if (l.id === 'l36') {
    const m = schud(MAILS);
    st.push({ soort: 'typ', titel: 'E-mail', tekst: m[0] });
    st.push({ soort: 'toets', titel: 'Lestoets', tekst: m[1] });
  } else {
    const nv = l.id === 'l37' ? 7 : 6;
    if (l.id === 'l31') { st.push({ soort: 'typ', titel: 'Zinnen', tekst: zinnenTekst(set, 160) }); st.push({ soort: 'toets', titel: 'Lestoets', tekst: zinnenTekst(set, 200) }); }
    else { const t = schud(TEKSTEN.filter(x => x.nv <= nv && rondeVrij(x.tekst) && (l.id !== 'l37' || x.nv >= 6) && (!x.vo || (typeof isVO === 'function' && isVO())))); st.push({ soort: 'typ', titel: t[0].titel, tekst: t[0].tekst }); st.push({ soort: 'toets', titel: 'Lestoets: ' + t[1].titel, tekst: t[1].tekst }); }
  }
  for (const s of st) if (s.soort === 'toets' && s.tekst) s.tekst = vulNieuw(s.tekst, nieuw, set);   // elke lestoets toetst de nieuwe toetsen
  return st;
}
function getallen(nieuw, lengte) {
  const uit = []; let n = 0;
  while (n < lengte) { let w = ''; const k = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) w += kies(nieuw); uit.push(w); n += w.length + 1; }
  return uit.join(' ');
}
function hoofdWoorden(nieuw, lengte) {
  const ws = NAMEN.filter(w => nieuw.includes(w[0])); const uit = []; let n = 0;
  for (const w of schud(ws)) { if (n >= lengte) break; uit.push(w); n += w.length + 1; }   // elke naam hooguit één keer
  return uit.join(' ');
}
// lestoets toetst altijd de nieuwe toetsen (kwaliteitscontrole 1-1-2027): ontbreekt een nieuw teken, dan komt er een kort rijtje bij
function vulNieuw(t, nieuw, set) {
  const mist = [...new Set([...(nieuw || '')])].filter(c => c !== ' ' && c !== '\n' && !t.includes(c)); if (!mist.length) return t;
  const al = new Set(t.split(' ')), erbij = [];
  for (const c of mist) {   // liefst echte woorden met die toets, anders het teken drie keer; nooit een woord dubbel
    const ws = set ? schud(woordenMet(set).filter(w => w.includes(c) && !al.has(w))).slice(0, 2) : [];
    for (const w of (ws.length ? ws : [c.repeat(3)])) if (!al.has(w)) { al.add(w); erbij.push(w); }
  }
  return t + ' ' + erbij.join(' ');
}
function zinnenNadruk(set, nieuw, lengte) {
  const zs = zinnenMet(set); const met = zs.filter(z => nieuw.some(c => z.includes(c)));
  const vrij = vrijeZinnen(met.length >= 3 ? met : zs), pool = schud(vrij.length >= 2 ? vrij : vrijeZinnen(zs)); let s = '';
  for (const z of pool) { if (s.length >= lengte) break; s += (s ? ' ' : '') + rondeNeem(z); }
  return s || mix(set, nieuw, lengte);
}
// slim oefenen: de toetsen die nog lastig zijn
function slimTekst(lengte) {
  const set = mijnTekens(), zwak = zwaksteToetsen(set, 4);
  return { zwak, tekst: mix(set, zwak, lengte || 120) };
}
function snelTekst(seconden) {
  const set = mijnTekens(), lengte = Math.max(200, seconden * 6);
  if (heeftShift(set) && set.has('.')) return inRonde(() => { let s = ''; while (s.length < lengte) s += (s ? ' ' : '') + tekstVoor(set.has('1') ? 7 : 6).tekst; return s; });
  return mix(set, '', lengte);
}
// lastige toetsen van één les (ronde 9): de toetsen die het vaakst fout gingen, hoofdletter en kleine letter samen; spatie en Enter niet
function lastigeToetsen(tekst, fout, n) {
  const tel = {};
  for (const i of fout) { const x = TEKEN[tekst[i]]; if (!x || x.k === ' ' || x.k === 'Enter') continue; tel[x.k] = (tel[x.k] || 0) + 1; }
  return Object.keys(tel).sort((a, b) => tel[b] - tel[a] || a.localeCompare(b)).slice(0, n || 3);
}
// ---------- foutenanalyse voor het ouderaccount (wens 13, 1-1-2027) ----------
// Per oefening één event t:'fout' met de soort toets en de soort fout die het vaakst misging. Alleen woorden uit deze vaste
// lijsten, nooit de getypte of de voorgedane tekst. domein: A Toetsen, B Vlot typen, C Voor school (de ringen op het startscherm).
const FOUT_DOMEINEN = { A: 'Toetsen', B: 'Vlot typen', C: 'Voor school' };
const FOUT_TYPES = ['Middelste rij (thuisrij)', 'Bovenrij', 'Onderrij', 'Cijfers', 'Hoofdletters', 'Leestekens', 'Accenten', 'Spatie', 'Enter'];
const FOUT_SOORTEN = ['Shift vergeten', 'Shift gebruikt waar het niet hoefde', 'Goede vinger, verkeerde toets', 'Toets ernaast geraakt', 'Verkeerde vinger'];
function foutType(t, getypt) {
  const x = TEKEN[t]; if (t === ' ') return 'Spatie'; if (t === '\n') return 'Enter'; if (!x) return 'Leestekens';
  if (x.accent) return 'Accenten';
  // een hoofdletter telt alleen als Hoofdletters als het om Shift ging (W in plaats van E is een fout in de bovenrij)
  const y = getypt === undefined ? null : TEKEN[getypt];
  if (/^[A-Z]$/.test(t) && (!y || y.k === x.k)) return 'Hoofdletters';
  if (/^[a-zA-Z]$/.test(t)) return ['Cijfers', 'Bovenrij', 'Middelste rij (thuisrij)', 'Onderrij'][rijVan(x.k)] || 'Middelste rij (thuisrij)';
  if (/^[0-9]$/.test(t)) return 'Cijfers';
  return 'Leestekens';
}
function foutSoort(verwacht, getypt) {
  const x = TEKEN[verwacht], y = TEKEN[getypt]; if (!x || !y || x.accent || y.accent) return null;
  if (x.k === y.k) return x.shift ? 'Shift vergeten' : (y.shift ? 'Shift gebruikt waar het niet hoefde' : null);
  if (x.v === y.v) return 'Goede vinger, verkeerde toets';
  const rx = rijVan(x.k), ry = rijVan(y.k);
  if (rx === ry && rx < 4) { const l = RIJEN[rx].keys.map(k => k[0]); if (Math.abs(l.indexOf(x.k) - l.indexOf(y.k)) === 1) return 'Toets ernaast geraakt'; }
  return 'Verkeerde vinger';
}
// zoals de ringen: A Toetsen (niveau 1-5), B Vlot typen (niveau 6), C Voor school (niveau 7). Echt typen met Backspace en typen in de vakken horen bij school.
const FOUT_DOMEIN_SOORT = { snel: 'B', haas: 'B', echt: 'C', eigen: 'B', vakken: 'C', luister: 'B', onderhoud: 'B', diploma: 'B', proefexamen: 'B' };
function foutDomein(opt) { return opt && /^[ABC]$/.test(opt.domein || '') ? opt.domein : (FOUT_DOMEIN_SOORT[opt && opt.soort] || 'A'); }
const lesDomein = l => l.nv <= 5 ? 'A' : l.nv === 6 ? 'B' : 'C';
const telTopp = o => Object.keys(o).sort((a, b) => o[b] - o[a] || a.localeCompare(b))[0] || null;
// het event zelf: null als er niets misging. ft/fs zijn tellers per type en per foutsoort.
function foutEvent(ft, fs, opt) {
  const type = telTopp(ft); if (!type) return null;
  const e = { t: 'fout', domein: foutDomein(opt), type }, misc = telTopp(fs); if (misc) e.misc = misc; return e;
}
function apmVan(tekens, ms) { return ms > 0 ? Math.round(tekens / (ms / 60000)) : 0; }

// ---------- hulpjes ----------
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
let STEM = null, AC = null;
function kiesStem() { try { const v = speechSynthesis.getVoices(); STEM = v.find(x => /^nl[-_]NL/i.test(x.lang)) || v.find(x => /^nl/i.test(x.lang)) || null; } catch (e) { } }
try { speechSynthesis.onvoiceschanged = kiesStem; kiesStem(); } catch (e) { }
// voorlezen met de stem Aoede (aoede.js, via de server van Op Niveau); lukt dat niet, dan de stem van het apparaat.
// alleenApparaat: tekst met iets persoonlijks (zoals de naam van het kind) gaat nooit naar de server.
// uitspraak voor de stem (Sander 15-12): op het scherm staat de toetsnaam, de stem zegt het hele woord
// Woorden per minuut = aanslagen per minuut / 5 (de gangbare maat). Onder de 10 woorden tonen we het niet.
const wpmZin = apm => { const w = Math.round((+apm || 0) / 5); return w >= 10 ? ' <small class="wpm">ongeveer ' + w + ' woorden per minuut</small>' : ''; };
const uitspraak = t => String(t).replace(/\bCtrl\b/g, 'Control').replace(/\bCmd\b/g, 'Command');
function zeg(t, alleenApparaat) { if (!S.stem) return;
  if (!alleenApparaat && typeof aoedeLees === 'function') { aoedeLees([{ taal: 'nl', t }], { tempo: .92, aoedeTempo: 1, stem: () => STEM }); return; }
  try { aoedeStop(); } catch (e) { } try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'nl-NL'; if (STEM) u.voice = STEM; u.rate = .92; speechSynthesis.speak(u); } catch (e) { } }
function piep(s) { if (!S.stem && s === 'fout') return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, n = s === 'goed' ? [660, 990] : s === 'ster' ? [523, 659, 784, 1047] : s === 'tik' ? [880] : [300, 220]; n.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = s === 'fout' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .08); g.gain.exponentialRampToValueAtTime(s === 'fout' ? .06 : .14, t + i * .08 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .08 + .2); o.connect(g); g.connect(AC.destination); o.start(t + i * .08); o.stop(t + i * .08 + .22); }); } catch (e) { } }
// korte melding voor gedeelde code (aoede.js: "Voorlezen lukt nu even niet"); in Typen is dat een toast
function melding(t) { toast(t); }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
const $ = s => document.querySelector(s);

/* ===== De typreis: vrijspelen, niveautoetsen, trainingen, medailles en twee doelgroepen =====
   Didactiek (zie VERANTWOORDING.md): eerst nauwkeurig, dan vlot; korte rondes verspreid over dagen;
   wat fout gaat komt vaker terug (adaptief) en wat je kent komt op tijd terug (gespreide herhaling). */

// ---------- doelgroep: basisschool (po) of middelbare school en volwassenen (vo) ----------
const isVO = () => S.doelgroep === 'vo';
const tg = (po, vo) => isVO() ? vo : po;

// ---------- vrijspelen ----------
// Een les gaat open als de vorige les gehaald is. Een nieuw niveau gaat open met de niveautoets van het vorige niveau.
// In de ouderhoek kan alles open (voor wie al een beetje kan typen).
function eersteVanNiveau(nv) { return LESSEN.find(l => l.nv === nv); }
function lessenVan(nv) { return LESSEN.filter(l => l.nv === nv); }
function lesOpen(id) {
  if (S.open) return true;
  const l = LES[id]; if (l.i === 0) return true;
  const vorige = LESSEN[l.i - 1];
  if (!lesKlaar(vorige.id)) return false;
  if (l.nv !== vorige.nv && NIVEAUTOETS[vorige.nv]) return ntGehaald(vorige.nv);
  return true;
}
function niveauOpen(nv) { return lesOpen(eersteVanNiveau(nv).id); }

// ---------- niveautoetsen ----------
// Na elk niveau (behalve het laatste, dat eindigt met het eindexamen) een toets zonder toetsenbord op het scherm.
const NIVEAUTOETS = {};
for (const nv of NIVEAUS) {
  if (nv.nr === NIVEAUS.length) continue;
  const ls = lessenVan(nv.nr).filter(l => !l.sneltoets), laatste = ls[ls.length - 1];
  NIVEAUTOETS[nv.nr] = { nv: nv.nr, na: laatste.id, apm: laatste.doel, nk: 92, hulp: nv.nr === 1 ? 'pauze' : 'nooit' };
}
function ntGehaald(nv) { return !!(S.nt[nv] && S.nt[nv].ok); }
// medailles tellen alleen echt gemaakte niveautoetsen, niet de niveaus die de instaptoets overslaat
function ntZelf(nv) { return ntGehaald(nv) && !S.nt[nv].instap; }
function ntOpen(nv) { return S.open || lessenVan(nv).every(l => lesKlaar(l.id)); }
function ntTekst(nv) { return inRonde(() => ntTekstRonde(nv)); }
function ntTekstRonde(nv) {
  const set = bekend(NIVEAUTOETS[nv].na);
  if (nv <= 3) return mix(set, '', 120) + (zinnenMet(set).length >= 3 ? ' ' + zinnenTekst(set, 60) : '');
  if (nv === 6) return tekstVoor(6).tekst;
  // de toets van een niveau toetst ook de nieuwe tekens van dat niveau (kwaliteitscontrole 1-1-2027: niveau 5 had vaak geen cijfer)
  const nieuw = [...new Set(lessenVan(nv).filter(l => !l.sneltoets).flatMap(l => [...l.nieuw]))].filter(c => set.has(c));
  return vulNieuw(zinnenTekst(set, 180), nieuw, set);
}
function ntResultaat(nv, r) {
  const t = NIVEAUTOETS[nv], o = S.nt[nv] || (S.nt[nv] = { ok: false, apm: 0, nk: 0, n: 0 });
  const ok = r.nk >= t.nk && r.apm >= apmDoel(t.apm); const nieuw = ok && !o.ok;
  o.n++; o.apm = Math.max(o.apm, r.apm); o.nk = Math.max(o.nk, r.nk); if (ok) { o.ok = true; o.t = Date.now(); delete o.instap; }
  gezinEvent({ t: 'niveautoets', nv, apm: r.apm, nk: r.nk, ok }); bewaar();
  return { ok, nieuw };
}

// ---------- vaardigheid per toets en per niveau ----------
function letterToetsen(set) { return [...set].filter(c => /[a-z0-9;,.\/]/.test(c)); }
function nieuwVan(nv) { return new Set(lessenVan(nv).flatMap(l => [...l.nieuw]).filter(c => c !== ' ' && c !== '\n')); }
// vaardigheid van een niveau: gemiddelde beheersing van de toetsen van dat niveau (niveau 6 en 7: snelheid en lessen)
function niveauVaardigheid(nv) {
  const ts = [...nieuwVan(nv)];
  if (!ts.length) { const ls = lessenVan(nv); return Math.round(100 * ls.reduce((a, l) => a + lesSterren(l.id), 0) / (3 * ls.length)); }
  return Math.round(ts.reduce((a, t) => a + beheersing(t), 0) / ts.length);
}
function teHerhalen() { return letterToetsen(mijnTekens()).filter(moetHerhalen); }

// ---------- trainingen ----------
function herhaalTekst(lengte) {
  const set = mijnTekens(); let doel = teHerhalen().sort((a, b) => lastig(b) - lastig(a)).slice(0, 5);
  if (doel.length < 2) doel = zwaksteToetsen(set, 4);
  return { doel, tekst: mix(set, doel, lengte || 140) };
}
// foutloos typen: korte regels; één fout en alleen die regel begint opnieuw
function foutloosRegel() {
  const set = mijnTekens(), zs = zinnenMet(set).filter(z => z.length <= 70 && z.length >= 18);
  return zs.length >= 3 ? kies(zs) : mix(set, zwaksteToetsen(set, 3), 40);
}
const FOUTLOOS_DOEL = 5;
// snelheidstrainer: race tegen de haas, die net iets sneller is dan jij
function haasTempo() {
  const vl = volgendeLes(), recent = S.tests.slice(-5).map(x => x.apm), best = recent.length ? Math.max(...recent) : 0;
  const basis = Math.max(best, vl ? vl.doel : 120, 20);
  return Math.round(basis * (1.05 + .05 * Math.min(4, S.haas || 0)));
}
function haasTekst() {
  const set = mijnTekens(); if (heeftShift(set) && set.has('.')) return zinnenTekst(set, 160);
  // alleen echte woorden: bij tempo-training geen losse lettercombinaties
  const ws = schud(woordenMet(set).filter(w => w.length >= 2)); if (ws.length < 8) return mix(set, '', 120);
  let s = ''; for (const w of ws) { if (s.length >= 120) break; s += (s ? ' ' : '') + w; } return s;
}


// ---------- medailles ----------
const MEDAILLES = [
  { id: 'start', po: 'Eerste stap', vo: 'Gestart', uitleg: 'Je eerste les gehaald', ok: () => LESSEN.some(l => lesKlaar(l.id) && !S.les[l.id].instap) },
  { id: 'instap', po: 'Ingestapt', vo: 'Ingestapt', uitleg: 'De instaptoets gedaan en op je eigen niveau begonnen', ok: () => !!(S.instap && S.instap.nv > 0) },
  { id: 'thuis', po: 'Thuisrij-held', vo: 'Thuisrij', uitleg: 'Niveautoets 1 gehaald', ok: () => ntZelf(1) },
  { id: 'abc', po: 'Alfabet-kampioen', vo: 'Alle letters', uitleg: 'Niveautoets 3 gehaald: alle letters blind', ok: () => ntZelf(3) },
  { id: 'shift', po: 'Hoofdletter-meester', vo: 'Hoofdletters en leestekens', uitleg: 'Niveautoets 4 gehaald', ok: () => ntZelf(4) },
  { id: 'cijfers', po: 'Cijferkoning', vo: 'Cijfers', uitleg: 'Niveautoets 5 gehaald', ok: () => ntZelf(5) },
  { id: 'vlot', po: 'Vlotte vingers', vo: 'Vlot typen', uitleg: 'Niveautoets 6 gehaald', ok: () => ntZelf(6) },
  { id: 'foutloos', po: 'Foutloos!', vo: 'Foutloos', uitleg: FOUTLOOS_DOEL + ' regels zonder één fout getypt', ok: () => (S.foutloos || 0) >= FOUTLOOS_DOEL },
  { id: 'haas', po: 'Haas verslagen', vo: 'Tempo gehaald', uitleg: 'De snelheidstrainer gewonnen', ok: () => (S.haas || 0) >= 1 },
  { id: 'haas5', po: 'Supersnelle haas', vo: 'Vijf keer tempo gehaald', uitleg: 'Vijf keer de snelheidstrainer gewonnen', ok: () => (S.haas || 0) >= 5 },
  { id: 'reeks3', po: 'Drie oefendagen', vo: 'Drie oefendagen', uitleg: 'Op drie verschillende dagen geoefend', ok: () => Object.keys(S.dag || {}).length >= 3 || dagenGeoefend() >= 3 },
  { id: 'reeks7', po: 'Zeven oefendagen', vo: 'Zeven oefendagen', uitleg: 'Op zeven verschillende dagen geoefend', ok: () => Object.keys(S.dag || {}).length >= 7 || dagenGeoefend() >= 7 },
  { id: 'herhaal', po: 'Niets vergeten', vo: 'Herhaling', uitleg: 'Vijf herhalingsrondes gedaan', ok: () => (S.herhaald || 0) >= 5 },
  { id: 'letters', po: 'Lettermeester', vo: 'Alle letters vlot', uitleg: 'Alle 26 letters minstens 80% vaardig', ok: () => [...'abcdefghijklmnopqrstuvwxyz'].every(t => beheersing(t) >= 80) },
  { id: 'apm100', po: '100 per minuut', vo: '100 aanslagen per minuut', uitleg: '100 aanslagen per minuut in de snelheidstest', ok: () => S.tests.some(x => x.apm >= 100 && x.nk >= 90) },
  { id: 'apm150', po: '150 per minuut', vo: '150 aanslagen per minuut', uitleg: '150 aanslagen per minuut in de snelheidstest', ok: () => S.tests.some(x => x.apm >= 150 && x.nk >= 90) },
  { id: 'apm200', po: '200 per minuut', vo: '200 aanslagen per minuut', uitleg: '200 aanslagen per minuut in de snelheidstest', ok: () => S.tests.some(x => x.apm >= 200 && x.nk >= 90) },
  { id: 'echt5', po: 'Zelf verbeterd', vo: 'Echt typen', uitleg: 'Vijf rondes Echt typen gedaan', ok: () => (S.echt || 0) >= 5 },
  { id: 'luister5', po: 'Goed geluisterd', vo: 'Luistertypen', uitleg: 'Vijf rondes Luistertypen gedaan', ok: () => (S.luister || 0) >= 5 },
  { id: 'schrijf100', po: 'Schrijver', vo: 'Zelf geschreven', uitleg: '100 woorden in één keer Zelf schrijven', ok: () => (S.schrijfMax || 0) >= 100 },
  { id: 'dipA', po: 'Diploma A', vo: 'Certificaat A', uitleg: 'Typdiploma A gehaald', ok: () => !!S.diplomas.A },
  { id: 'dipB', po: 'Diploma B', vo: 'Certificaat B', uitleg: 'Typdiploma B gehaald', ok: () => !!S.diplomas.B },
  { id: 'dipC', po: 'Blind typen!', vo: 'Eindexamen blind typen', uitleg: 'Het eindexamen (diploma C) gehaald', ok: () => !!S.diplomas.C },
];
function medailleNaam(m) { return isVO() ? m.vo : m.po; }
// controleer na elke ronde; nieuwe medailles krijgen een melding
function checkMedailles() {
  const nieuw = MEDAILLES.filter(m => !S.medailles[m.id] && m.ok());
  for (const m of nieuw) S.medailles[m.id] = Date.now();
  if (nieuw.length) { bewaar(); nieuw.forEach((m, i) => setTimeout(() => { toast(tg('Nieuwe medaille: ', 'Behaald: ') + medailleNaam(m)); piep('ster'); }, 600 + i * 2600)); }
  return nieuw;
}

// ---------- "Klopt er iets niet in deze tekst?" (zie KWALITEIT.md) ----------
// Een melding gaat als event mee met de gewone opslag in de ouderomgeving (alleen als de app gekoppeld is).
// Geen vrije tekst, geen persoonsgegevens: alleen de tekst, de les en de reden.
const MELD_REDENEN = [['taal', 'Er staat een spelfout in de tekst'], ['teken', 'Er staat een teken in dat ik nog niet geleerd heb'], ['uitleg', 'De uitleg over de vingers klopt niet'], ['anders', 'Iets anders klopt niet']];
const meldKan = () => true;   // sinds 14-12 voor iedereen, ook zonder koppeling
// vraagcode van een tekst: 'ty:' + korte hash, zodat meldingen over dezelfde tekst in het maandrapport samenkomen
function meldCode(t) { t = String(t || ''); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return 'ty:' + (h >>> 0).toString(36); }
// Meldknop zonder koppeling (Sander 14-12-2026, thread 20): voor elk kind en elke ouder, ook in de demo. Gekoppeld gaat
// de melding zoals altijd mee met de opslag; zonder koppeling anoniem naar de server. Geen tekstveld, geen account,
// niets wat het kind intypt: alleen app, vraagcode, vaste reden en de vraag zoals de app hem toonde.
function meldAnoniem(m) {
  const basis = (typeof GEZIN !== 'undefined' && GEZIN && GEZIN.url) ? GEZIN.url.replace(/\/$/, '') : 'https://pgdnappzbdlukhtjpkhk.supabase.co';
  const d = { actie: 'melding', app: typeof GEZIN_APP !== 'undefined' ? GEZIN_APP : (typeof GEZIN !== 'undefined' && GEZIN && GEZIN.app) || 'onbekend' };
  ['vc', 'sj', 'ld', 'niv', 'reden', 'vraag', 'opties'].forEach(k => { if (m[k] != null && m[k] !== '') d[k] = String(m[k]); });
  try { fetch(basis + '/functions/v1/teller', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), keepalive: true }).catch(() => {}); } catch (e) {}
}
function meldVerstuur(e) {
  if (typeof S !== 'undefined' && S && S.gezin && typeof gezinEvent === 'function') { gezinEvent(e); if (typeof bewaar === 'function') bewaar(); }
  else meldAnoniem(e);
}
function meldKnop(houder, tekst, waar) {
  if (!meldKan() || !houder) return;
  const v = document.createElement('div'); v.className = 'meldvak';
  const dicht = () => { v.innerHTML = '<button type="button" class="knop zacht klein meldopen">Klopt er iets niet in deze tekst?</button>'; v.querySelector('.meldopen').onclick = open; };
  const open = () => {
    v.innerHTML = '<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>' + MELD_REDENEN.map(([k, t], i) => '<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="' + k + '"' + (i ? '' : ' checked') + '> ' + t + '</label>').join('') +
      '<div class="rij" style="margin-top:12px;gap:8px"><button type="button" class="knop klein meldstuur">Versturen</button><button type="button" class="knop zacht klein meldterug">Annuleren</button></div></div>';
    v.querySelector('.meldterug').onclick = dicht;
    v.querySelector('.meldstuur').onclick = () => {
      const r = v.querySelector('input[name="meldReden"]:checked');
      meldVerstuur({ t: 'melding', vc: meldCode(tekst), ld: waar || '', reden: r ? r.value : 'taal', vraag: String(tekst || '').slice(0, 400) });
      v.innerHTML = '<p class="klein zacht" style="margin:0">Dank je! We kijken deze tekst na.</p>';
    };
  };
  dicht(); houder.appendChild(v);
}

/* ===== Vier extra's (10-12): instaptoets, Nederlandse letterparen, kijkmeter en onderhoud na het diploma =====
   Didactiek (zie VERANTWOORDING.md):
   - Instaptoets "Wat kun je al?": wie al een beetje typt, begint op het juiste niveau en hoeft niet opnieuw de thuisrij te doen.
   - Letterparen: snelheid zit in vaste letterreeksen (ij, ui, oe, sch, ng ...), niet alleen in losse toetsen.
   - Kijkmeter: een aarzeling van meer dan een seconde bij een toets die je al kent, is waarschijnlijk even kijken.
     Lessen met veel aarzelingen krijgen een blindronde zonder toetsenbord op het scherm.
   - Onderhoud: na de laatste les een korte weekronde, en oefenen met een eigen tekst van school.
   Alles blijft op het apparaat; een eigen tekst wordt nergens bewaard of verstuurd. */

// ---------- Nederlandse letterparen ----------
const LETTERPAREN = ['ij', 'ui', 'oe', 'eu', 'ou', 'au', 'ie', 'ei', 'aa', 'ee', 'oo', 'ch', 'sch', 'ng', 'nk', 'st'];
const lpS = () => S.lp || (S.lp = {});
// na elke goed getypte letter: eindigt hier een letterpaar? Dan meten we de tijd tussen de letters van dat paar.
function lpMeet(tekst, i, dt, fout) {
  for (const p of LETTERPAREN) {
    const b = i - p.length + 1; if (b < 0 || tekst.slice(b, i + 1) !== p) continue;
    let ms = 0, goed = true, telt = true;
    for (let j = b; j <= i; j++) { if (fout.has(j)) goed = false; if (j > b) { if (!(dt[j] > 0 && dt[j] < 4000)) telt = false; ms += dt[j] || 0; } }
    const x = lpS()[p] || (lpS()[p] = { g: 0, f: 0 });
    if (goed) { x.g++; if (telt) { const per = ms / (p.length - 1); x.s = x.s ? x.s * .8 + per * .2 : per; } } else x.f++;
    x.e = x.e == null ? (goed ? 0 : .3) : x.e * .9 + (goed ? 0 : .1); x.t = Date.now();
  }
}
// beheersing van een letterpaar, 0 tot 100: nauwkeurig (60) + vlot tussen de letters (40)
function lpBeheersing(p) {
  const x = (S.lp || {})[p]; if (!x || x.g + x.f === 0) return 0;
  const nauw = Math.max(0, 1 - (x.e || 0) / .15), ms = x.s || 700;
  const vlot = Math.max(0, Math.min(1, (700 - ms) / 500)), zeker = Math.min(1, (x.g + x.f) / 20);
  return Math.round(100 * zeker * (.6 * nauw + .4 * vlot));
}
function lpBekend() { const set = mijnTekens(); return LETTERPAREN.filter(p => past(p, set)); }
function zwaksteParen(n) { return lpBekend().sort((a, b) => lpBeheersing(a) - lpBeheersing(b)).slice(0, n); }
// oefentekst: eerst het paar los ("ij ij ij"), daarna echte woorden met die paren
function lpTekst(paren, lengte) {
  const set = mijnTekens(), ws = woordenMet(set).filter(w => paren.some(p => w.includes(p)));
  let s = paren.map(p => [p, p, p].join(' ')).join(' ');
  const pool = schud(ws.length ? ws : woordenMet(set));   // elk woord hooguit één keer (regel 12-12)
  while (s.length < lengte && pool.length) s += ' ' + pool.pop();
  return s;
}
function parenHtml() {
  const ps = lpBekend(); if (ps.length < 3) return '';
  return '<div class="kaart"><span class="eyebrow">Letterparen</span><p class="klein zacht" style="margin:6px 0 8px">Typische Nederlandse lettercombinaties. Hoe voller, hoe vlotter je ze typt.</p><div class="parenrij">' +
    ps.map(p => { const b = lpBeheersing(p); return '<span class="lpaar" title="' + esc(p) + ': ' + b + '% vaardig"><b>' + esc(p) + '</b><i style="--b:' + b + '%"></i></span>'; }).join('') +
    '</div><button class="terug" id="naarParen">Oefen je lastigste letterparen →</button></div>';
}
function schParen() {
  const paren = zwaksteParen(3), tekst = lpTekst(paren, 130);
  band('Training', 'Letterparen', 'Lettercombinaties die je in het Nederlands steeds typt. Vlot typen zit in deze vaste rijtjes.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Letterparen</span><h2>Oefen: ' + paren.map(p => '<span class="kbd">' + esc(p) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = tekst;
  typSessie($('#typ'), tekst, { soort: 'paren', klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('paren'), () => go('home')); $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); }, stop: () => go('home') });
}

// ---------- kijkmeter ----------
// Persoonlijke grens (verbeterslag 10-12): drie keer je eigen gewone tijd voor die toets, minstens 0,8 seconde
// (dyslexiemodus 1,2 s). Zo telt bij een rustige typer gewoon nadenken niet mee. Het begin van een woord telt niet:
// daar lees je het volgende woord.
const KIJK_MIN = () => leesSteun() ? 1200 : 800;
function kijkGrens(t) { const x = S.k[t], s = x && (x.s || (x.n ? x.ms / x.n : 0)); return Math.max(KIJK_MIN(), 3 * (s || 400)); }
// een toets telt als "bekend" als je hem al minstens 15 keer getypt hebt
function kijkMeet(T, t, dt) {
  if (t === ' ' || t === '\n' || T.i === 0 || T.fout.has(T.i)) return;
  const voor = T.tekst ? T.tekst[T.i - 1] : ''; if (voor === ' ' || voor === '\n') return;
  const x = S.k[t]; if (!x || x.g + x.f < 15) return;
  T.kijkKans = (T.kijkKans || 0) + 1;
  if (dt > kijkGrens(t) && dt < 8000) { T.kijk = (T.kijk || 0) + 1; (T.kijkT || (T.kijkT = [])).push(t); }
}
// de laatste tien kijkmeters (alleen getallen), voor het overzicht van de leerkracht
function kijkBewaar(r) { if (!kijkToon(r)) return; S.kijkRecent = (S.kijkRecent || []).concat(100 - kijkPct(r)).slice(-10); }
// de kijkmeter meet aarzelingen, geen kijken; bij een laag tempo zegt hij niets (kwaliteitscontrole 1-1-2027)
const kijkTelt = r => (r.kijkKans || 0) >= 20;
const kijkToon = r => kijkTelt(r) && (r.apm || 0) >= 60;
const kijkPct = r => kijkTelt(r) ? Math.round(100 * r.kijk / r.kijkKans) : null;
const kijkVeel = r => kijkTelt(r) && r.kijk >= 3 && kijkPct(r) >= 8;
function kijkHtml(r) {
  if (!kijkToon(r)) return '';
  const p = kijkPct(r), blind = Math.max(0, 100 - p);
  const tekst = !r.kijk ? tg('Je typte zonder lange aarzelingen. Goed zo!', 'Geen lange aarzelingen. Goed zo.')
    : kijkVeel(r) ? 'Je twijfelde ' + r.kijk + ' keer bij een toets die je al kent. ' + tg('Keek je even naar je handen? Voel de streepjes op de f en de j.', 'Misschien keek je even naar het toetsenbord. Houd je ogen op het scherm.')
    : 'Je twijfelde ' + r.kijk + ' keer heel even. Goed zo!';
  return '<div class="kijkmeter"><span class="klein"><b>Kijkmeter</b> · ' + blind + '% zonder twijfelen</span><div class="balk"><i style="width:' + blind + '%;background:' + (kijkVeel(r) ? 'var(--goud)' : 'var(--goed)') + '"></i></div><p class="klein zacht" style="margin:4px 0 0">' + esc(tekst) + '</p></div>';
}
// tekst voor de blindronde: de toetsen waarbij je twijfelde
function blindRondeTekst(lesId, toetsen) {
  const set = bekend(lesId), uniek = [...new Set(toetsen)].filter(c => set.has(c)).slice(0, 4);
  if (heeftShift(set) && set.has('.') && zinnenMet(set).length >= 3) return zinnenNadruk(set, uniek, 90) || zinnenTekst(set, 90);
  return woordenMet(set).length >= 6 ? mix(set, uniek, 70) : drill(uniek.length ? uniek : [...set], 60);
}

// ---------- instaptoets "Wat kun je al?" ----------
// Per niveau een korte blinde tekst. Haal je de norm van de niveautoets, dan gaat het volgende niveau; zo niet, dan stopt de toets.
const INSTAP_NIVEAUS = [1, 2, 3, 4, 5];
// Strenger dan de niveautoets (verbeterslag 10-12): wie lessen overslaat, moet echt nauwkeurig typen.
const INSTAP_NK = 95;
const instapNorm = nv => ({ nk: Math.max(INSTAP_NK, NIVEAUTOETS[nv].nk), apm: NIVEAUTOETS[nv].apm });
// de stukjes van één instaptoets samen zijn één ronde: geen zin twee keer
let INSTAP_RONDE = new Set();
function instapRonde() { INSTAP_RONDE = new Set(); }
function instapTekst(nv) {
  const set = bekend(NIVEAUTOETS[nv].na);
  if (nv <= 3) return mix(set, [...nieuwVan(nv)], 70);
  return inRonde(() => zinnenNadruk(set, [...nieuwVan(nv)], 90) || zinnenTekst(set, 90), INSTAP_RONDE);
}
// Instaptoets opnieuw (Sander 28-12, gelijk in alle vakken): met een account (gezin of school) één keer per maand. Ging het
// niveau de vorige keer omhoog, dan mag het meteen weer; een ouder kan het eerder toestaan (S.instapVrij, een tijdstip dat
// alleen de server schrijft). Zonder account en met de ontwikkelaarscode altijd. Het niveau gaat er nooit door omlaag.
const INSTAP_WACHT = 30 * 864e5;
function instapNiveauNu() { let n = 0; for (let k = 1; k <= NIVEAUS.length; k++) if (NIVEAUTOETS[k] && ntGehaald(k)) n = k; return Math.max(n, (S.instap && S.instap.nv) || 0); }
function instapMag() {
  const p = S.instap; if (!p) return { mag: true };
  if (!(S.gezin || S.school) || S.master) return { mag: true };
  if (S.instapVrij && S.instapVrij > (p.t || 0)) return { mag: true, ouder: true };
  if (p.omhoog) return { mag: true };
  const vanaf = (p.t || 0) + INSTAP_WACHT; return { mag: Date.now() >= vanaf, vanaf };
}
function instapOpnieuwHtml() {
  if (!S.instap || (typeof gratisModus === 'function' && gratisModus())) return '';
  const m = instapMag();
  setTimeout(() => { const b = document.getElementById('instapOpnieuw'); if (b) b.onclick = () => go('instap'); }, 0);
  return '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Instaptoets opnieuw</h3><p class="klein" style="margin:0 0 10px">Kun je al meer? Doe de instaptoets nog een keer. Je niveau gaat er nooit door omlaag.</p>' +
    (m.mag ? '<button class="knop klein zacht" id="instapOpnieuw">Doe de instaptoets</button>' : '<p class="klein zacht" style="margin:0">Dat kan weer vanaf ' + new Date(m.vanaf).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }) + '. Een ouder kan het eerder toestaan.</p>') + '</div>';
}
const instapKan = () => !S.instap && !S.open && LESSEN.filter(l => lesKlaar(l.id)).length <= 1 && !(typeof gratisModus === 'function' && gratisModus());
function instapHtml() {
  if (!instapKan()) return '';
  return '<div class="kaart verder instapkaart"><div><span class="eyebrow">' + tg('Kun je al een beetje typen?', 'Al ervaring met typen?') + '</span><h2>Doe de instaptoets</h2><p class="zacht klein" style="margin:4px 0 0">Een paar korte stukjes blind typen. Daarna begin je op jouw niveau. Kun je nog niet blind typen? Begin dan gewoon bij les 1.</p></div><button class="knop groot" id="naarInstap">Start de instaptoets</button></div>';
}
function schInstap() {
  if (S.instap && !instapMag().mag) { go('account'); return; }
  band(tg('Wat kun je al?', 'Startniveau bepalen'), 'Instaptoets', 'Typ een paar korte stukjes zonder toetsenbord op het scherm. Na elk stukje gaat het een niveau verder, zolang het goed gaat.');
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Instaptoets</span><h1>Wat kun je al?</h1></div></div><div class="kaart"><ul class="tips"><li>Er zijn hoogstens ' + INSTAP_NIVEAUS.length + ' korte stukjes, van de thuisrij tot de cijfers.</li><li>Het toetsenbord op het scherm staat uit. Kijk naar het scherm, niet naar je handen.</li><li>' + (leesSteun() ? 'Typ rustig: alleen nauwkeurig typen telt.' : 'Typ rustig en precies: nauwkeurig telt het zwaarst.') + '</li><li>Na de toets kies je zelf: op jouw niveau verder, of toch bij les 1 beginnen.</li></ul>' +
    '<p style="margin:14px 0 8px"><b>Typ je al met tien vingers, zonder naar je handen te kijken?</b></p><div class="rij"><button class="knop oranje groot" id="inStart">Ja, start de toets</button><button class="knop zacht" id="inNee">Nee, nog niet</button></div>' +
    '<p class="klein zacht" style="margin:10px 0 0">Typ je met een paar vingers? Begin dan bij les 1. Snel typen met twee vingers is lastig af te leren. Met tien vingers word je straks veel sneller.</p></div></div>';
  knoppenTerug(); $('#inStart').onclick = () => { instapPlekWeg(); instapRonde(); instapStap(0, 0); };
  const plek = instapPlek();
  if (plek) { $('#inStart').insertAdjacentHTML('beforebegin', '<button class="knop oranje groot" id="inVerder">Verder bij stukje ' + (plek.k + 1) + '</button>'); $('#inStart').className = 'knop zacht'; $('#inStart').textContent = 'Opnieuw beginnen'; $('#inVerder').onclick = () => { instapRonde(); instapStap(plek.k, plek.gehaald); }; }
  const opnieuw = !!S.instap; if (opnieuw) { $('#inNee').textContent = 'Toch niet'; $('#inNee').onclick = () => go('home'); }
  else $('#inNee').onclick = () => { S.instap = { t: Date.now(), nv: 0 }; gezinEvent({ t: 'instap', nv: 0 }); bewaar(); go('les', 'l1'); };
}
// Toets hervatten na herladen (kwaliteitscontrole 1-1-2027): alleen op dit toestel, hoogstens één dag, geen persoonsgegevens.
// Een les hervat al per stap (typen-lesplek); de instaptoets hervat bij het stukje waar je was.
const INSTAP_PLEK = 'typen-instapplek';
function instapPlek() { try { const p = JSON.parse(localStorage.getItem(INSTAP_PLEK) || 'null'); if (p && p.k > 0 && p.k < INSTAP_NIVEAUS.length && Date.now() - p.t < 864e5) return p; } catch (e) { } return null; }
function instapPlekWeg() { try { localStorage.removeItem(INSTAP_PLEK); } catch (e) { } }
function instapStap(k, gehaald, vorig) {
  try { localStorage.setItem(INSTAP_PLEK, JSON.stringify({ k, gehaald, t: Date.now() })); } catch (e) { }
  const nv = INSTAP_NIVEAUS[k], tekst = instapTekst(nv), t = instapNorm(nv);
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Instaptoets · stukje ' + (k + 1) + ' van ' + INSTAP_NIVEAUS.length + '</span><h2>' + esc(NIVEAUS[nv - 1].naam) + '</h2></div></div>' +
    '<div class="stappen">' + INSTAP_NIVEAUS.map((n, i) => '<span class="' + (i < k ? 'ok' : i === k ? 'nu' : '') + '"' + (i < k ? ' title="gemaakt"' : '') + '>Niveau ' + n + '</span>').join('') + '</div><div id="typ"></div></div>';
  $('#stop').onclick = () => instapUitslag(gehaald);
  typSessie($('#typ'), tekst, { soort: 'instap', hulp: 'nooit', stop: () => instapUitslag(gehaald), klaar: r => {
    // net onder de norm (90-94% goed)? Dan eerst nog een stukje van hetzelfde niveau en tellen we beide samen: één ongelukje
    // bepaalt de uitslag niet (kwaliteitscontrole 1-1-2027)
    if (!vorig && r.nk < t.nk && r.nk >= t.nk - 5 && r.apm >= apmDoel(t.apm)) { toast('Bijna! Nog een stukje van dit niveau.'); setTimeout(() => instapStap(k, gehaald, r), 700); return; }
    if (vorig) r = Object.assign({}, r, { nk: Math.round((r.nk + vorig.nk) / 2), apm: Math.round((r.apm + vorig.apm) / 2) });
    const ok = r.nk >= t.nk && r.apm >= apmDoel(t.apm);
    if (ok && k + 1 < INSTAP_NIVEAUS.length) { toast('Goed zo! Op naar niveau ' + INSTAP_NIVEAUS[k + 1] + '.'); setTimeout(() => instapStap(k + 1, nv), 700); }
    else instapUitslag(ok ? nv : gehaald, ok ? null : r, nv);
  } });
}
function instapUitslag(gehaald, r, nv) {
  instapPlekWeg(); stopTyp(); document.body.dataset.scherm = 'instap';
  if (S.instap && gehaald <= instapNiveauNu()) {   // instaptoets opnieuw zonder hoger niveau: alles blijft zoals het was
    const vorig = instapNiveauNu(); S.instap = { t: Date.now(), nv: vorig, omhoog: false }; gezinEvent({ t: 'instap', nv: vorig }); bewaar();
    app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Instaptoets</span><h1>Je niveau blijft gelijk</h1><p>' + (vorig ? 'Je blijft bij niveau ' + vorig + '. ' : '') + 'Oefen verder met je lessen. Over een maand kun je het weer proberen.</p><div class="rij" style="justify-content:center"><button class="knop oranje groot" id="inThuis">Naar het overzicht</button></div></div></div>';
    $('#inThuis').onclick = () => go('home'); return;
  }
  const start = gehaald ? NIVEAUS[gehaald] : NIVEAUS[0], eerste = eersteVanNiveau(start.nr);
  const reden = r && nv ? (r.nk < instapNorm(nv).nk ? 'Bij niveau ' + nv + ' had je ' + r.nk + '% goed (nodig: ' + instapNorm(nv).nk + '%).' : 'Bij niveau ' + nv + ' typte je ' + r.apm + ' aanslagen per minuut (nodig: ' + instapNorm(nv).apm + ').') : '';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde' + (gehaald ? ' gehaald' : '') + '"><span class="eyebrow">Instaptoets</span><h1>' + (gehaald ? 'Jij begint bij niveau ' + start.nr : 'Begin bij les 1') + '</h1>' +
    '<p>' + (gehaald ? 'Je kunt de toetsen van niveau 1' + (gehaald > 1 ? ' tot en met ' + gehaald : '') + ' al blind typen. Die lessen zetten we voor je op gehaald, met één ster. Je gaat verder met <b>' + esc(start.naam) + '</b>, les ' + (eerste.i + 1) + '.' : 'Dat is de beste start: in les 1 leer je waar je vingers horen. Zo leer je het meteen goed.') + '</p>' +
    (reden ? '<p class="zacht klein">' + esc(reden) + '</p>' : '') +
    '<div class="rij" style="justify-content:center">' + (gehaald ? '<button class="knop oranje groot" id="inNeem">Verder met les ' + (eerste.i + 1) + '</button><button class="knop zacht" id="inBegin">Toch bij les 1 beginnen</button>' : '<button class="knop oranje groot" id="inBegin">Naar les 1</button>') + '</div></div></div>';
  const opnieuw = !!S.instap, vorig = instapNiveauNu();
  const klaar = neem => { const nv = neem ? Math.max(gehaald, opnieuw ? vorig : 0) : (opnieuw ? vorig : 0); S.instap = { t: Date.now(), nv, omhoog: neem && gehaald > vorig }; if (neem) instapToepassen(gehaald); gezinEvent({ t: 'instap', nv }); bewaar(); };
  const nm = $('#inNeem'); if (nm) nm.onclick = () => { klaar(true); checkMedailles(); go('les', eerste.id); };
  $('#inBegin').onclick = () => { klaar(false); go(opnieuw ? 'home' : 'les', opnieuw ? undefined : 'l1'); }; if (opnieuw) $('#inBegin').textContent = 'Laat mijn niveau zo';
  if (gehaald) { piep('goed'); zeg('Jij begint bij niveau ' + start.nr + '.'); }
}
// lessen en niveautoetsen tot en met niveau nv op gehaald zetten (bestaande resultaten blijven staan)
function instapToepassen(nv) {
  for (const l of LESSEN) if (l.nv <= nv && !lesKlaar(l.id)) S.les[l.id] = Object.assign(S.les[l.id] || { apm: 0, nk: 0, n: 0 }, { ok: true, st: Math.max(1, (S.les[l.id] || {}).st || 0), instap: true });
  for (let n = 1; n <= nv; n++) if (NIVEAUTOETS[n] && !ntGehaald(n)) S.nt[n] = Object.assign(S.nt[n] || { apm: 0, nk: 0, n: 0 }, { ok: true, t: Date.now(), instap: true });
}

// ---------- onderhoud na het diploma ----------
// De weekronde van ongeveer 5 minuten: lastige toetsen, letterparen, een tekst en een snelheidstest van een minuut.
function weekSleutel(t) {
  const d = new Date(t || Date.now()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const w1 = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + '-w' + String(1 + Math.round(((d - w1) / DAG - 3 + (w1.getDay() + 6) % 7) / 7)).padStart(2, '0');
}
const onderhoudOpen = () => lesKlaar('l37') || !!S.diplomas.C;
const eigenOpen = () => lesKlaar('l23');
function onderhoudLijst() { const o = S.onderhoud || {}; return Object.keys(o).sort().map(k => Object.assign({ week: k }, o[k])); }
function onderhoudHtml() {
  if (!onderhoudOpen()) return '';
  const l = onderhoudLijst(), deze = (S.onderhoud || {})[weekSleutel()], vorige = l.filter(x => x.week !== weekSleutel()).slice(-1)[0];
  return '<div class="kaart verder weekkaart"><div><span class="eyebrow">' + tg('Blijf in vorm', 'Onderhoud') + '</span><h2>Weekronde van 5 minuten</h2><p class="zacht klein" style="margin:4px 0 0">' +
    (deze ? '✓ Deze week gedaan: ' + deze.apm + ' aanslagen per minuut, ' + deze.nk + '% goed. Volgende week weer!' : 'Je kunt blind typen. Met één korte ronde per week blijft dat zo.' + (vorige ? ' Vorige keer: ' + vorige.apm + ' aanslagen per minuut.' : '')) +
    '</p></div><button class="knop ' + (deze ? 'zacht' : 'oranje') + ' groot" id="naarWeek">' + (deze ? 'Nog een keer' : 'Start de weekronde') + '</button></div>';
}
function onderhoudStappen() { return inRonde(onderhoudRonde); }
function onderhoudRonde() {
  const h = herhaalTekst(), p = zwaksteParen(3);
  return [
    { titel: 'Opwarmen', uitleg: 'Jouw lastigste toetsen: ' + h.doel.join(' '), tekst: h.tekst },
    { titel: 'Letterparen', uitleg: 'Vaste rijtjes: ' + p.join(', '), tekst: lpTekst(p, 110) },
    { titel: 'Een tekst', uitleg: 'Rustig en regelmatig', tekst: tekstVoor(7).tekst },
    { titel: 'Snelheidstest', uitleg: 'Eén minuut zo snel en goed mogelijk', tekst: snelTekst(60), seconden: 60 },
  ];
}
function schOnderhoud() { band(tg('Blijf in vorm', 'Onderhoud'), 'Weekronde', 'Vier korte stukjes, samen ongeveer vijf minuten.'); weekStap(onderhoudStappen(), 0); }
function weekStap(stappen, n) {
  const st = stappen[n]; LAATSTE_TEKST = st.tekst;
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Weekronde · ' + esc(st.uitleg) + '</span><h2>' + esc(st.titel) + '</h2></div></div>' + stapBalk(stappen, n) + '<div id="typ"></div></div>';
  $('#stop').onclick = () => go('home');
  typSessie($('#typ'), st.tekst, { soort: 'onderhoud', seconden: st.seconden, hulp: 'nooit', stop: () => go('home'), klaar: r => {
    punten(Math.round(r.tekens / 8));
    if (n + 1 < stappen.length) { tussenstand(r, () => weekStap(stappen, n + 1), () => weekStap(stappen, n)); return; }
    weekEinde(r);
  } });
}
function weekEinde(r) {
  const w = weekSleutel(), vorige = onderhoudLijst().filter(x => x.week !== w).slice(-1)[0];
  S.onderhoud = S.onderhoud || {}; const oud = S.onderhoud[w];
  S.onderhoud[w] = { apm: Math.max(r.apm, oud ? oud.apm : 0), nk: oud && oud.apm > r.apm ? oud.nk : r.nk, t: Date.now() };
  S.tests.push({ id: Date.now().toString(36), t: Date.now(), apm: r.apm, nk: r.nk }); S.tests = S.tests.slice(-100);
  gezinEvent({ t: 'onderhoud', apm: r.apm, nk: r.nk }); rondeKlaar(); bewaar();
  const oordeel = !vorige ? 'Dit is je eerste weekronde. Volgende week zie je hier of je snelheid op peil blijft.'
    : r.apm >= vorige.apm * 1.03 ? 'Sneller dan vorige keer (' + vorige.apm + '). Knap!'
    : r.apm >= vorige.apm * .95 ? 'Je snelheid blijft op peil. Zo houd je het vast.'
    : 'Iets langzamer dan vorige keer (' + vorige.apm + '). Doe deze week een extra ronde of een snelheidstest.';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde gehaald"><span class="eyebrow">Weekronde</span><h1>Klaar voor deze week!</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed</span></div></div><p>' + esc(oordeel) + '</p>' + kijkHtml(r) + '<div class="rij" style="justify-content:center"><button class="knop oranje" id="wkThuis">Naar het overzicht</button>' + (eigenOpen() ? '<button class="knop zacht" id="wkEigen">Oefen met een eigen tekst</button>' : '') + '</div></div></div>';
  piep('goed'); $('#wkThuis').onclick = () => go('home'); const e = $('#wkEigen'); if (e) e.onclick = () => go('eigen');
  sterFeest(); checkMedailles();
}

// ---------- eigen tekst oefenen ----------
// Een stuk van je spreekbeurt, werkstuk of verslag. De tekst blijft in het geheugen van deze pagina: niet bewaard, niet verstuurd.
const EIGEN_MAX = 1200;
function eigenSchoon(ruw, set, accenten) {
  const houd = accenten ? new Set(Object.keys(ACCENT)) : new Set();
  let s = [...String(ruw || '').normalize('NFC')].map(c => houd.has(c) ? c : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join('')
    .replace(/[‘’‚′]/g, "'").replace(/[“”„″]/g, '"').replace(/[–—−]/g, '-').replace(/…/g, '...').replace(/[ \t]/g, ' ')
    .replace(/\r\n?/g, '\n').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/Æ/g, 'AE').replace(/[øØ]/g, c => c === 'ø' ? 'o' : 'O');
  if (!set.has('\n')) s = s.replace(/\n+/g, ' ');
  s = [...s].filter(c => set.has(c) || houd.has(c) || c === '\n' && set.has('\n')).join('');
  return s.replace(/ +/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim().slice(0, EIGEN_MAX).trim();
}
function schEigen() {
  band('Training', 'Eigen tekst', tg('Oefen met een tekst van school, zoals je spreekbeurt of werkstuk.', 'Oefen met een eigen tekst: een verslag, werkstuk of e-mail.'));
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Eigen tekst</span><h1>Typ je eigen tekst</h1></div></div><div class="kaart">' +
    '<p class="zacht" style="margin-top:0">Plak of typ hier een stuk tekst' + tg(' van je spreekbeurt, werkstuk of boekverslag', '') + '. Daarna typ je hem over, blind. Hoogstens ' + EIGEN_MAX + ' tekens.</p>' +
    '<textarea id="eigenTekst" class="eigenvak" rows="7" maxlength="' + (EIGEN_MAX * 2) + '" spellcheck="false" aria-label="Je eigen tekst"></textarea>' +
    '<p class="klein zacht">Je tekst blijft alleen op dit scherm. We bewaren hem niet en sturen hem nergens heen.' + (eigenOpen() && !lesKlaar('l36') ? ' Enters worden spaties: die leer je in les 36.' : '') + '</p><div id="eigenMelding"></div>' +
    '<div class="rij"><button class="knop oranje groot" id="eigenStart">Start met typen</button></div></div></div>';
  knoppenTerug();
  $('#eigenStart').onclick = () => {
    const set = bekend(laatsteKlaar() ? laatsteKlaar().id : 'l1'), tekst = eigenSchoon($('#eigenTekst').value, set, accentOpen());
    if (tekst.length < 20) { $('#eigenMelding').innerHTML = '<div class="melding fout">Plak eerst een tekst van minstens een paar zinnen.</div>'; return; }
    document.body.dataset.scherm = 'typen'; LAATSTE_TEKST = '';
    app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Andere tekst</button><div><span class="eyebrow">Eigen tekst</span><h2>' + tekst.length + ' tekens</h2></div></div><div id="typ"></div></div>';
    $('#stop').onclick = () => go('eigen');
    typSessie($('#typ'), tekst, { soort: 'eigen', stop: () => go('home'), klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('eigen'), () => go('home')); $('#tsVerder').textContent = 'Andere tekst (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); } });
  };
}

// ---------- accenten en trema (verbeterslag 10-12) ----------
// Nederlands heeft é, è, ë, ï, ö en ü nodig (één, ideeën, België, reünie). Op de meeste schoolcomputers en Chromebooks
// typ je die met een "dode toets": eerst ' (accent aigu), ` (accent grave) of " (trema), daarna de letter.
// Op een toetsenbord zonder dode toetsen komen de twee tekens los binnen; ook dat telt als goed (zie typ.js).
const ACCENT = { 'é': { dood: "'", basis: 'e' }, 'è': { dood: '`', basis: 'e' }, 'ë': { dood: '"', basis: 'e' }, 'ï': { dood: '"', basis: 'i' }, 'ö': { dood: '"', basis: 'o' }, 'ü': { dood: '"', basis: 'u' }, 'Ü': { dood: '"', basis: 'U' } };
for (const [c, a] of Object.entries(ACCENT)) if (!TEKEN[c]) TEKEN[c] = { k: a.dood === '`' ? '`' : "'", v: a.dood === '`' ? 0 : 7, shift: a.dood === '"', accent: a };
const accentOpen = () => lesKlaar('l23');
function accentUitleg(t) { const a = ACCENT[t]; return a ? 'De ' + t + ' typ je zo: eerst ' + (a.dood === '"' ? 'het aanhalingsteken " (Shift + \')' : a.dood === '`' ? 'de ` (linksboven)' : "de ' (rechterpink)") + ', dan de ' + a.basis + '.' : ''; }
const ACCENT_WOORDEN = ['één', 'café', 'ideeën', 'België', 'reünie', 'knieën', 'zeeën', 'ruïne', 'coördinator', 'crème', 'scène', 'patiënt', 'naïef', 'beëindigen', 'geïnteresseerd', 'financiën'];
// namen met een trema (verbeterronde 3): ook die moet je goed kunnen typen
const ACCENT_NAMEN = ['Zoë', 'Chloë', 'Noël', 'Joël', 'Ünal'];
const ACCENT_ZINNEN = ['Zoë en Ünal fietsen samen naar school.', 'Noël woont in België.', 'Chloë drinkt thee in het café.', 'Joël heeft één broer en twee zussen.', 'Ik heb één idee, maar jij hebt twee ideeën.', 'Wij gaan op vakantie naar België.', 'In het café drinken we thee.', 'Morgen is de reünie van de klas.', 'De patiënt zit in de wachtkamer.', 'Op de heuvel staat de ruïne van een kasteel.', 'Mijn knieën doen pijn van het voetballen.', 'Ben jij geïnteresseerd in sterren?', 'De film heeft een spannende scène.', 'Hè, wat jammer!'];
function accentTekst(lengte) {
  let s = 'é é é ë ë ë ' + schud(ACCENT_WOORDEN).slice(0, 6).concat(schud(ACCENT_NAMEN).slice(0, 2)).join(' ');
  for (const z of schud(ACCENT_ZINNEN)) { if (s.length >= lengte) break; s += ' ' + z; }
  return s;
}
function schAccent() {
  band('Training', 'Accenten en trema', 'Voor woorden als één, café, ideeën en België.');
  document.body.dataset.scherm = 'typen';
  const tekst = accentTekst(150); LAATSTE_TEKST = tekst;
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Accenten en trema</span><h2>é, ë en meer</h2></div></div>' +
    '<div class="kaart" style="margin-bottom:12px"><p style="margin-top:0"><b>Zo werkt het:</b> typ eerst het teken, dan de letter.</p><ul class="tips"><li>é: eerst <span class="kbd">\'</span>, dan <span class="kbd">e</span></li><li>ë, ï, ö en ü: eerst <span class="kbd">"</span> (Shift en \'), dan de letter</li><li>è: eerst <span class="kbd">`</span> (linksboven), dan <span class="kbd">e</span></li></ul>' +
    '<p class="klein zacht" style="margin:0">Staat het teken meteen los op je scherm? Dat maakt hier niet uit: typ gewoon de letter erachter. Wil je echte accenten in Word of Google Docs? Kies dan in de instellingen van je computer het toetsenbord <b>Verenigde Staten (internationaal)</b>.</p></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'accent', klaar: r => { S.accent = (S.accent || 0) + 1; punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('accent'), () => go('home')); $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); }, stop: () => go('home') });
}

// ---------- pauzemelding (verbeterslag 10-12) ----------
// Na 20 minuten typen (met korte tussenpozen) een vriendelijke herinnering: opstaan, rekken, ver weg kijken.
const PAUZE_NA = 20 * 60000, PAUZE = { start: 0, laatst: 0, gemeld: false };
function pauzeCheck(ms) {
  const nu = Date.now();
  if (!PAUZE.laatst || nu - PAUZE.laatst > 10 * 60000) { PAUZE.start = nu - (ms || 0); PAUZE.gemeld = false; }
  PAUZE.laatst = nu;
  if (PAUZE.gemeld || nu - PAUZE.start < PAUZE_NA || typeof document === 'undefined' || !document.body) return false;
  PAUZE.gemeld = true;
  setTimeout(() => {
    const f = document.createElement('div'); f.className = 'feest pauze';
    f.innerHTML = '<div class="kaart"><span class="eyebrow">Even pauze</span><h2>' + tg('Je typt al 20 minuten. Knap!', 'Al 20 minuten getypt') + '</h2><p>Sta even op, rek je uit en kijk een halve minuut ver weg. Daarna gaat het weer beter.</p><p><b>Voor je handen (20 tellen):</b> maak 5 keer een vuist en spreid je vingers wijd. Draai daarna je polsen rustig 5 keer rond.</p><button class="knop" id="pzOk">Ik heb pauze gehad</button></div>';
    document.body.appendChild(f); const b = f.querySelector('#pzOk'); b.onclick = () => { f.remove(); PAUZE.start = Date.now(); const v = document.getElementById('tsVerder'); if (v) v.focus(); }; b.focus();
  }, 0);   // meteen over de tussenstand; Enter sluit eerst alleen deze melding (kwaliteitscontrole 1-1-2027)
  return true;
}

// Kwaliteitsadvies 12-12: blind typen leer je alleen op een echt toetsenbord. Op een tablet of telefoon zonder los
// toetsenbord typt een kind met het schermtoetsenbord; dan tonen we een melding. Het kind kan gewoon verder.
function alleenTouch() { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch (e) { return false; } }
function toetsenbordMelding(houder, vang) {
  if (S.tbOk) return;
  const toon = (sterk) => {
    if (houder.querySelector('.tbmelding')) return;
    const d = document.createElement('div'); d.className = 'tbmelding kaart'; d.setAttribute('role', 'status');
    d.innerHTML = '<p><b>' + (sterk ? 'Je typt met het toetsenbord op het scherm.' : 'Typ je op een tablet?') + '</b> Sluit een los toetsenbord aan. Met het toetsenbord op het scherm leer je geen blind typen.</p><button class="knop zacht" type="button">Ik heb een los toetsenbord</button>';
    d.querySelector('button').onclick = () => { S.tbOk = true; bewaar(); d.remove(); if (vang) vang.focus(); };
    houder.insertBefore(d, houder.firstChild);
  };
  // een echte toets van een los toetsenbord (iPad Pro, Magic Keyboard): het scherm wordt dan niet kleiner, dus geen
  // schermtoetsenbord. Dan de melding weg en onthouden voor dit apparaat (dubbelcheck 14-12).
  const echt = e => {
    if (e.isComposing || !(e.key && (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace'))) return;
    const vv = window.visualViewport; if (vv && vv.height < window.innerHeight * 0.85) return;
    S.tbOk = true; bewaar(); const m = houder.querySelector('.tbmelding'); if (m) m.remove();
    document.removeEventListener('keydown', echt, true);
  };
  document.addEventListener('keydown', echt, true);
  if (alleenTouch()) toon(false);
  // schermtoetsenbord open: het zichtbare deel van het scherm wordt veel kleiner zodra het typvak de focus krijgt
  if (vang && window.visualViewport) vang.addEventListener('focus', () => setTimeout(() => { if (!S.tbOk && window.visualViewport.height < window.innerHeight * 0.7) toon(true); }, 600));
}

// Kwaliteitsadvies 12-12: na diploma A een duidelijke route naar B (groep 7): elke week één les Echt typen of luistertypen.
// Kwaliteitsronde 28-12: ook een route naar C, en een tussendoel in stappen van 10 aanslagen per minuut tussen je record en de norm,
// want na de laatste les ligt de diplomanorm een flink stuk hoger dan het lesdoel. Het tussendoel is een stap, geen eis.
function opWegNaar() {
  const dp = !S.diplomas || !S.diplomas.A ? null : !S.diplomas.B ? DIPLOMAS.find(d => d.id === 'B') : !S.diplomas.C && lesKlaar(DIPLOMAS.find(d => d.id === 'C').na) ? DIPLOMAS.find(d => d.id === 'C') : null;
  if (!dp) return '';
  const rec = S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : 0, norm = dpApm(dp), stap = Math.min(norm, (Math.floor(rec / 10) + 1) * 10);
  const kn = '<button class="knop zacht" id="wegSnel">Snelheidstest</button><button class="knop zacht" id="wegHaas">Race tegen de haas</button>' + (typeof echtOpen === 'function' && echtOpen() ? '<button class="knop zacht" id="wegEcht">Echt typen</button>' : '') + (typeof luisterOpen === 'function' && luisterOpen() ? '<button class="knop zacht" id="wegLuister">Luistertypen</button>' : '');
  setTimeout(() => { for (const [i, r] of [['wegSnel', 'snel'], ['wegHaas', 'haas'], ['wegEcht', 'echt'], ['wegLuister', 'luister']]) { const e = document.getElementById(i); if (e) e.onclick = () => go(r); } }, 0);
  const nm = tg('diploma', 'certificaat') + ' ' + dp.id;
  return '<div class="kaart"><span class="eyebrow">' + tg('Op weg naar diploma ', 'Op weg naar certificaat ') + dp.id + '</span><p style="margin:6px 0 8px">' + (rec ? 'Je record is <b>' + rec + '</b> aanslagen per minuut. ' : '') + 'Voor ' + nm + ' typ je ' + norm + ' aanslagen per minuut met ' + dp.nk + '% goed.' + (rec && rec < norm ? ' Jouw volgende tussendoel: <b>' + stap + '</b> aanslagen per minuut in de snelheidstest.' : '') + ' Doe naast je lessen elke week één keer Echt typen of luistertypen. Zo oefen je typen zoals in het echt.</p><div class="rij">' + kn + '</div></div>';
}
// Kwaliteitsronde 28-12: een plan voor de volgende dag. Na een les onthoudt de app de lastige toetsen van die dag (alleen op het apparaat,
// hoogstens 6). Een volgende dag begint het overzicht met een minuut oefenen met precies die toetsen.
// S.fb = { dag: [toetsen] }: vandaag en hoogstens één eerdere dag. Een les vandaag overschrijft het plan van gisteren dus niet.
function fbDagen() { if (S.fb && S.fb.d) S.fb = { [S.fb.d]: S.fb.k || [] }; return S.fb || (S.fb = {}); }
function planDag() { const fb = fbDagen(), v = vandaag(); return Object.keys(fb).filter(d => d < v && fb[d].length).sort().pop() || ''; }
function foutenbank(lastig) {
  if (!Array.isArray(lastig) || !lastig.length) return;
  const fb = fbDagen(), v = vandaag(), p = planDag();
  for (const d of Object.keys(fb)) if (d !== v && d !== p) delete fb[d];
  fb[v] = [...new Set([...lastig, ...(fb[v] || [])])].slice(0, 6);
}
function planToetsen() { const d = planDag(); return d ? S.fb[d].slice() : []; }
function planGedaan(lastig) { const d = planDag(); if (d && S.fb[d].join() === lastig.join()) { delete S.fb[d]; bewaar(); } }
function planHtml() {
  const k = planToetsen(); if (!k.length) return '';
  setTimeout(() => { const b = document.getElementById('planOef'); if (b) b.onclick = () => go('oefen', planToetsen()); }, 0);
  return '<div class="kaart"><span class="eyebrow">Plan voor vandaag</span><p style="margin:6px 0 8px">De vorige keer waren deze toetsen lastig: ' + k.map(t => '<span class="kbd v' + vingerVan(t) + '">' + esc(t) + '</span>').join(' ') + '. Begin met een minuut oefenen. Daarna gaat je les vaak beter.</p><button class="knop oranje" id="planOef">Oefen deze toetsen (1 minuut)</button></div>';
}
// ---------- verbeterronde 4 (11-12): dagdoel en "Echt typen" ----------
// Dagdoel: een kwartier typen per dag, als ring. Geen straf als het niet lukt; kort en vaak oefenen werkt het best
// (Typetuin adviseert 2x per dag een kwartier; Donovan & Radosevich 1999: gespreid oefenen werkt beter dan alles in één keer).
// Op Niveau kiest groei boven doelen (Sander, 11-12): geen dagdoel om te halen en geen reeks die terug naar nul gaat.
// Dit blok toont alleen hoeveel je vandaag typte; de teller van oefendagen gaat nooit omlaag.
function dagdoelHtml() {
  const min = Math.floor(((S.tijd || {})[vandaag()] || 0) / 60);
  return '<div class="dagdoel"><span>' + (min ? 'Vandaag <b>' + min + (min === 1 ? ' minuut' : ' minuten') + '</b> getypt.' : 'Vandaag nog niet getypt.') + '</span></div>';
}
// zelfde telling als het leerlingdossier (opnDossierVak: od): een dag telt vanaf 5 minuten typen
function dagenGeoefend() { return Object.values(S.tijd || {}).filter(s => s >= 300).length; }
// Echt typen (vanaf niveau 6): zoals in Word of een mail. Een fout blijft rood staan en je typt door;
// je verbetert hem zelf met Backspace. Zo leer je fouten zien én herstellen, zonder dat het programma stopt.
const echtOpen = () => lesKlaar('l28');
function schEcht() {
  band('Training', 'Echt typen', 'Typ door en verbeter je fouten zelf, zoals in Word.');
  document.body.dataset.scherm = 'typen';
  const tekst = snelTekst(45); LAATSTE_TEKST = tekst;
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Training</span><h2>Echt typen</h2></div></div>' +
    '<div class="kaart" style="margin-bottom:12px"><p style="margin:0">Typ je een verkeerde letter? Dan typ je gewoon door en wordt de letter rood. Verbeter hem met <span class="kbd">Backspace</span> (de pijl naar links, rechtsboven). Je bent klaar als er geen rode letters meer staan.</p></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'echt', echt: true, stop: () => go('home'), klaar: r => { S.echt = (S.echt || 0) + 1; punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('echt'), () => go('home'));
    const p = document.querySelector('.tussen p'); if (p) p.textContent = r.verbeterd ? 'Je hebt ' + r.verbeterd + (r.verbeterd === 1 ? ' fout' : ' fouten') + ' zelf verbeterd. Zo gaat het ook in een echte tekst.' : 'Geen enkele fout. Knap!';
    $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); } });
}

// ---------- ouderhoek (verbeterronde 7, 11-12) ----------
// Alles uit getallen die al op dit apparaat staan; er wordt niets nieuws bewaard of verstuurd.
function ouderStapHtml() {
  const dp = DIPLOMAS.find(d => lesKlaar(d.na) && !S.diplomas[d.id]), vl = volgendeLes();
  const t = dp ? 'Klaar voor het examen van ' + dpNaam(dp) + '.' : vl ? 'Volgende stap: les ' + (vl.i + 1) + ', ' + vl.naam.toLowerCase() + '.' : 'Alle lessen en diploma\'s gehaald. Met de weekronde blijft het typen vlot.';
  return '<p class="ouderstap"><b>' + esc(t) + '</b></p>';
}
function ouderOefenKaart() {
  const k = (S.kijkRecent || []), blind = k.filter(x => x >= 92).length;
  const rij = [['Echt typen', S.echt], ['Luistertypen', S.luister], ['Zelf schrijven', S.schrijf], ['Accenten en trema', S.accent], ['Herhalingsrondes', S.herhaald]].filter(([, n]) => n);
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Blind typen en trainingen</span>' +
    '<p style="margin:8px 0">' + (k.length ? 'In <b>' + blind + ' van de ' + k.length + '</b> laatste rondes typte uw kind zonder lange aarzelingen.' : 'Na een paar rondes ziet u hier of uw kind zonder lange aarzelingen typt.') + '</p>' +
    (rij.length ? '<ul class="klein" style="margin:0">' + rij.map(([t, n]) => '<li>' + esc(t) + ': ' + n + (n === 1 ? ' ronde' : ' rondes') + '</li>').join('') + '</ul>' : '<p class="klein zacht" style="margin:0">Nog geen extra trainingen gedaan.</p>') + '</div>';
}
// tips: steun die zelfstandigheid helpt, werkt beter dan controleren (Patall, Cooper & Robinson, 2008)
function ouderTipsKaart() {
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Zo helpt u thuis</span><ul class="klein" style="margin:8px 0 0">' +
    '<li><b>Laat uw kind iets voordoen.</b> Vraag wat het nu kan, in plaats van mee te kijken en te verbeteren.</li>' +
    '<li><b>Laat de fouten aan de app over.</b> De app laat zien welke vinger en toets het moet zijn.</li>' +
    '<li><b>Kort en vaak.</b> Een kwartier op een vast moment van de dag werkt beter dan een lange keer per week.</li></ul></div>';
}

// ---------- grote ronde 22-12: korte zelfcheck houding, één keer per dag vóór een les (alleen op dit apparaat) ----------
function ergoKaart() {
  return '<div class="melding ergo" id="ergo" style="margin-top:12px"><b>Zit je goed?</b><ul class="ergolijst"><li>Je voeten staan plat op de grond.</li><li>Je polsen zijn recht.</li><li>De bovenkant van het scherm is op ooghoogte.</li></ul>' +
    '<div class="rij"><button class="knop klein" id="ergoOk">Ik zit goed</button><button class="terug" id="ergoHoe">Hoe zit ik goed? →</button></div></div>';
}
function ergoKnoppen() {
  const ok = $('#ergoOk'); if (ok) ok.onclick = () => { S.ergo = vandaag(); bewaar(); const e = $('#ergo'); if (e) e.remove(); };
  const hoe = $('#ergoHoe'); if (hoe) hoe.onclick = () => go('houding');
}
// ---------- grote ronde 22-12: sneltoetsen op iPad (toetsenbordhoes) en Chromebook ----------
function sneltoetsApparaat() {
  const ua = navigator.userAgent || '', ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), cros = /CrOS/.test(ua);
  if (ipad) return 'Op een iPad met toetsenbord gebruik je ⌘ Cmd, net als op een Mac.';
  if (cros) return 'Op een Chromebook gebruik je Ctrl, net als op een Windows-computer.';
  return '';
}

// ---------- grote ronde 22-12: typen in de vakken (vanaf les 23) ----------
// Korte zakelijke teksten uit de andere vakken van Op Niveau. Het kind kiest een vak; er wordt alleen de gewone oefentelling bewaard.
const vakOpen = () => lesKlaar('l23');
function schVakken(vak) {
  band('Training', 'Typen in de vakken', 'Typ een korte tekst uit een ander vak.');
  const v = VAKTEKSTEN.find(x => x.vak === vak);
  if (!v) {
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Training</span><h2>Typen in de vakken</h2></div></div>' +
      '<div class="kaart"><p style="margin-top:0">Kies een vak. Je typt een korte tekst over iets uit dat vak.</p><div class="vakkeuze">' +
      VAKTEKSTEN.map((x, i) => '<button class="knop zacht" data-vak="' + i + '">' + esc(x.vak) + '</button>').join('') + '</div></div></div>';
    knoppenTerug();
    document.querySelectorAll('.vakkeuze [data-vak]').forEach(b => b.onclick = () => go('vakken', VAKTEKSTEN[+b.dataset.vak].vak));
    return;
  }
  document.body.dataset.scherm = 'typen'; LAATSTE_TEKST = v.tekst;
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Typen in de vakken</span><h2>' + esc(v.vak) + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), v.tekst, { soort: 'vakken', stop: () => go('vakken'), klaar: r => {
    punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('vakken'), () => go('home'));
    $('#tsVerder').textContent = 'Ander vak (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; sterFeest(); checkMedailles(); } });
}

// ===== Uitlegfilmpjes (14-12, samen met 17 Uitlegfilmpjes) =====
// De filmpjes staan op media.op-niveau.nl/uitleg/films (eigen media-site sinds 29-12, één plek voor alle vakken): films.json geeft {id,vak,groep,titel},
// koppeling.json per vak: film-id -> lijst les-id's (Typen: ty5-thuisrij = l1-l6, ty6-bovenrij = l7-l12).
// Lukt het laden niet of zijn er nog geen Typen-films, dan toont de app niets. Nooit verplicht.
// Wat het kind bekeken heeft, blijft alleen op dit apparaat (localStorage, nooit naar de server).
// Bij de eerste les van een blok: "Bekijk eerst de uitleg"; bij de andere lessen een kleine link; op het overzicht een lijst.
const FILM_BASIS = 'https://media.op-niveau.nl/uitleg/films/', FILM_VAK = 'typen', FILM_SLEUTEL = 'opn-films-typen';
let FILMS = null;   // null = nog niet geladen, false = niet beschikbaar, anders {lijst, perLes, perId}
function filmsLaden() {
  if (FILMS !== null || filmsLaden.bezig || typeof fetch !== 'function') return; filmsLaden.bezig = true;
  const haal = f => fetch(FILM_BASIS + f, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(r.status));
  Promise.all([haal('films.json'), haal('koppeling.json')]).then(([lijst, kop]) => {
    const k = (kop && kop[FILM_VAK]) || {}, perLes = {}, perId = {};
    const eigen = (Array.isArray(lijst) ? lijst : []).filter(f => f && f.vak === FILM_VAK && /^[a-z0-9-]+$/.test(f.id || '') && f.titel);
    eigen.forEach(f => { perId[f.id] = f; const ls = (Array.isArray(k[f.id]) ? k[f.id] : []).filter(id => LES[id]); f.lessen = ls; ls.forEach(id => { perLes[id] = perLes[id] || f; }); });
    FILMS = eigen.length ? { lijst: eigen, perLes, perId } : false;
  }).catch(() => { FILMS = false; }).finally(() => {
    filmsLaden.bezig = false;
    // alleen opnieuw tekenen op het lesbegin of het overzicht, nooit tijdens een les of de tussenstand (14-12: kind sprong terug naar het lesbegin)
    if (FILMS && !document.querySelector('#typ') && ((SCHERM === 'les' && document.querySelector('#lesStart')) || SCHERM === 'home')) go(SCHERM, SCHERM === 'les' ? LES_NU : undefined);
  });
}
let LES_NU = null;
const filmLocal = () => { try { return JSON.parse(localStorage.getItem(FILM_SLEUTEL)) || {}; } catch (e) { return {}; } };
function filmGezien(id) { const d = filmLocal(); d[id] = 1; try { localStorage.setItem(FILM_SLEUTEL, JSON.stringify(d)); } catch (e) { } }
const filmUrl = (f, ext) => FILM_BASIS + FILM_VAK + '/' + f.id + ext;
// Het filmpje staat meteen als beeld (poster): één tik en het speelt af (wens Sander 25-12). Geen knop of venster meer.
const filmVideo = f => '<video class="filmvideo" controls playsinline preload="none" crossorigin="anonymous" data-uitleg="' + f.id + '" aria-label="Uitlegfilmpje: ' + esc(f.titel) + '" poster="' + filmUrl(f, '-poster.jpg') + '"><source src="' + filmUrl(f, '.mp4') + '" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="' + filmUrl(f, '.vtt') + '"></video>';
document.addEventListener('play', e => {
  const v = e.target; if (!v || !v.dataset || !v.dataset.uitleg) return;
  try { aoedeStop(); } catch (x) { } // voorlezen stopt als de film start
  document.querySelectorAll('video').forEach(w => { if (w !== v) try { w.pause(); } catch (x) { } });
  filmGezien(v.dataset.uitleg);
}, true);
// lesscherm: eerste les van het blok = kaartje met uitleg en filmpje, andere lessen = alleen het filmpje
function filmBijLes(id) {
  LES_NU = id;
  const f = FILMS && FILMS.perLes[id]; if (!f) return '';
  const eerste = f.lessen[0] === id, gezien = !!filmLocal()[f.id];
  return eerste && !gezien
    ? '<div class="filmkaart"><span class="eyebrow">Uitlegfilmpje</span><p>Bekijk eerst de uitleg: "' + esc(f.titel) + '". Het hoeft niet, het helpt wel.</p><div class="filmbeeld">' + filmVideo(f) + '</div></div>'
    : '<div class="filmbeeld"><p class="klein" style="margin:10px 0 6px">Uitlegfilmpje: ' + esc(f.titel) + '</p>' + filmVideo(f) + '</div>';
}
// overzicht: alle Typen-filmpjes als beeld
function filmLijstHtml() {
  if (!FILMS) return '';
  const d = filmLocal();
  return '<div class="kaart filmlijst"><span class="eyebrow">Uitlegfilmpjes</span><div class="filmrij">' + FILMS.lijst.map(f => '<div class="filmtegel">' + filmVideo(f) + '<span><b>' + esc(f.titel) + '</b>' + (d[f.id] ? '<small>✓ bekeken</small>' : '') + '</span></div>').join('') + '</div></div>';
}
function filmKnoppen(houder) { (houder || document).querySelectorAll('[data-film]').forEach(b => { b.onclick = () => filmOpen(b.dataset.film); }); }
function filmOpen(id) {
  const f = FILMS && FILMS.perId[id]; if (!f) return;
  filmSluit(); const terug = document.activeElement;
  try { aoedeStop(); } catch (e) { } // voorlezen stopt als de film start
  const laag = document.createElement('div'); laag.className = 'filmlaag'; laag.id = 'filmLaag';
  laag.setAttribute('role', 'dialog'); laag.setAttribute('aria-modal', 'true'); laag.setAttribute('aria-label', f.titel);
  laag.innerHTML = '<div class="filmvak"><h2>' + esc(f.titel) + '</h2><video controls playsinline preload="metadata" crossorigin="anonymous" poster="' + filmUrl(f, '-poster.jpg') + '"><source src="' + filmUrl(f, '.mp4') + '" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="' + filmUrl(f, '.vtt') + '"></video><div class="rij" style="margin-top:12px"><button class="knop zacht" type="button" id="filmDicht">Sluiten</button></div></div>';
  laag.addEventListener('click', e => { if (e.target === laag) filmSluit(); });
  laag.querySelector('#filmDicht').onclick = filmSluit;
  laag._terug = terug; document.body.appendChild(laag);
  const v = laag.querySelector('video'); v.addEventListener('play', () => filmGezien(id), { once: true });
  try { laag.querySelector('#filmDicht').focus(); } catch (e) { }
}
function filmSluit() {
  const l = document.getElementById('filmLaag'); if (!l) return;
  try { l.querySelector('video').pause(); } catch (e) { }
  l.remove(); try { l._terug && l._terug.focus(); } catch (e) { }
  if (SCHERM === 'les' && LES_NU) go('les', LES_NU);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('filmLaag')) { e.preventDefault(); filmSluit(); } }, true);

// ===== Kijkvraag na het filmpje (Sander 29-12, "Ja, alle drie"; zoals src/kijkvraag.js in de motorvakken) =====
// Is een filmpje uitgekeken en heeft het vragen (films.json, veld vragen: 'vraag|goed|fout[|fout[|fout]]|seconde|uitleg'),
// dan volgt één vraag over wat er te zien was. Bij een fout: een knop om terug te kijken vanaf die seconde.
// Vragen vlak na een filmpje helpen beter onthouden en minder wegdromen (Szpunar, Khan en Schacter 2013).
// Wat het kind antwoordt, blijft op dit apparaat; er gaat niets naar de server.
function kvLees(s) {
  const p = String(s == null ? '' : s).split('|').map(x => x.trim()), n = p.length;
  if (n < 5 || n > 7 || !p[0] || !p[1]) return null;
  const sec = Number(p[n - 2]), fout = p.slice(2, n - 2).filter(Boolean);
  if (!fout.length || fout.length !== n - 4 || !(sec >= 0) || fout.includes(p[1])) return null;
  return { vraag: p[0], goed: p[1], fout, sec: Math.floor(sec), uitleg: p[n - 1] };
}
const kvVragen = f => (f && Array.isArray(f.vragen) ? f.vragen : []).map(kvLees).filter(Boolean);
const kvTijd = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// om de beurt (per filmpje op dit apparaat geteld), zodat opnieuw kijken een andere vraag geeft als er meer zijn
function kvKies(f) {
  const l = kvVragen(f); if (!l.length) return null;
  const d = filmLocal(), k = (d.kv && d.kv[f.id]) || 0; d.kv = Object.assign({}, d.kv, { [f.id]: k + 1 });
  try { localStorage.setItem(FILM_SLEUTEL, JSON.stringify(d)); } catch (e) { }
  return l[k % l.length];
}
document.addEventListener('ended', e => {
  const v = e.target; if (!v || !v.dataset || !v.dataset.uitleg) return;
  const plek = v.closest('.filmbeeld'); if (!plek || plek.querySelector('.kijkvraag')) return;
  const f = FILMS && FILMS.perId[v.dataset.uitleg], q = f && kvKies(f); if (!q) return;
  const mix = [q.goed, ...q.fout].map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const blok = document.createElement('div'); blok.className = 'kijkvraag'; blok.setAttribute('role', 'group'); blok.setAttribute('aria-label', 'Kijkvraag');
  blok.innerHTML = '<span class="eyebrow">Kijkvraag</span><p class="kvvraag">' + esc(q.vraag) + '</p><div class="kvopties">' + mix.map((t, i) => '<button class="knop zacht klein kvoptie" type="button" data-kv="' + i + '"><b>' + 'ABCD'[i] + '</b> ' + esc(t) + '</button>').join('') + '</div><div class="kvfb" aria-live="polite"></div>';
  plek.appendChild(blok);
  blok.querySelectorAll('.kvoptie').forEach(b => b.onclick = () => {
    if (blok.dataset.klaar) return; blok.dataset.klaar = '1';
    const t = mix[+b.dataset.kv], goed = t === q.goed;
    blok.querySelectorAll('.kvoptie').forEach(k => { k.disabled = true; if (mix[+k.dataset.kv] === q.goed) k.classList.add('kvgoed'); else if (k === b) k.classList.add('kvfout'); });
    const fb = blok.querySelector('.kvfb');
    fb.innerHTML = goed ? '<p><b>Goed gezien!</b> ' + esc(q.uitleg) + '</p>' : '<p><b>Het goede antwoord is: ' + esc(q.goed) + '.</b> ' + esc(q.uitleg) + '</p><p><button class="knop zacht klein kvterug" type="button">Kijk terug vanaf ' + kvTijd(q.sec) + '</button></p>';
    const tr = fb.querySelector('.kvterug'); if (tr) tr.onclick = () => { try { v.currentTime = q.sec; v.play(); } catch (y) { } };
  });
  try { blok.querySelector('.kvoptie').focus({ preventScroll: true }); } catch (x) { }
}, true);
// Herhaling: lukt een les met een filmpje niet, dan staat het filmpje als hulp achter een knop op de uitslag (hoogstens 1x per dag per filmpje).
// Eerst zelf opnieuw proberen werkt beter dan opnieuw kijken (Roediger en Karpicke 2006); daarom geen filmpje bij de les zelf opnieuw.
function filmHulpHtml(id) {
  const f = FILMS && FILMS.perLes[id]; if (!f) return '';
  const d = filmLocal(), v = vandaag(); if (d.hulp && d.hulp[f.id] === v) return '';
  d.hulp = Object.assign({}, d.hulp, { [f.id]: v }); try { localStorage.setItem(FILM_SLEUTEL, JSON.stringify(d)); } catch (e) { }
  return '<details class="filmhulp"><summary class="knop zacht klein">Bekijk de uitleg nog eens</summary><div class="filmbeeld">' + filmVideo(f) + '</div></details>';
}

// ===== Zelfcheck: open opdracht zelf nakijken (gedeeld bestand, in elk vak gelijk) =====
// Regel (Sander 12-12): open schrijf-, spreek- en uitlegopdrachten blijven. De app geeft een gratis check
// (kernwoorden, lengte, checklist) en een kort advies. Het telt NOOIT mee voor het niveau.
// De tekst van het kind wordt NOOIT opgeslagen of verstuurd: geen S-veld, geen localStorage, geen server, geen AI.
//
// Gebruik:
//   html = zcHtml('uniek-id', {
//     vraag: 'Leg uit hoe een plant voedsel maakt.',
//     kern: ['fotosynthese', 'zonlicht|licht', 'bladgroen|chlorofyl'],   // | = één van deze woorden is goed
//     begrippen: ['fotosynthese'],          // optioneel: uitleg uit begrippen.json bij een gemist woord
//     min: 30, max: 120,                    // aantal woorden (optioneel)
//     checklist: ['Ik begin met een duidelijke zin.', 'Ik noem een voorbeeld.'],
//     voorbeeld: 'Een plant maakt voedsel met ...',  // optioneel, pas zichtbaar na de check
//     spreken: false,                       // true: kind spreekt het uit en vinkt alleen de checklist af (geen tekstvak)
//     klaar: r => {}                        // optioneel: krijgt alleen getallen {woorden, kern, kernGoed, vinkjes, vinkjesTotaal}
//   });
//   Zet html in de pagina; de knop roept zcNakijken('uniek-id') aan.
//   Begrippen laden (eenmalig, optioneel): zcLaadBegrippen('begrippen/begrippen.json').

const ZC = { opdr: {}, begrip: {} };

function zcLaadBegrippen(url) {
  return fetch(url).then(r => r.ok ? r.json() : null).then(j => { if (j && j.begrippen) Object.assign(ZC.begrip, j.begrippen); }).catch(() => {});
}

// kleine letters, zonder accenten en leestekens
function zcNorm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s-]/g, ' '); }
function zcWoorden(t) { return zcNorm(t).split(/\s+/).filter(Boolean); }

// Komt een kernwoord voor? Ook verbogen vormen tellen (planten, plantje, verdampt): de stam moet aan het begin van een woord staan.
function zcBevat(woorden, kern) {
  return String(kern).split('|').some(k => {
    const delen = zcWoorden(k); if (!delen.length) return false;
    const stam = w => w.length >= 6 ? w.slice(0, w.length - 2) : w;
    if (delen.length === 1) { const s = stam(delen[0]); return woorden.some(w => w === delen[0] || (s.length >= 4 && w.startsWith(s))); }
    const zin = ' ' + woorden.join(' ') + ' ';
    return zin.includes(' ' + delen.join(' ') + ' ');   // woordgroep: precies zo
  });
}

// De check zelf: alleen getallen en lijsten met kernwoorden, nooit de tekst
function zcBeoordeel(tekst, o) {
  const w = zcWoorden(tekst), n = w.length;
  const kern = o.kern || [], mist = kern.filter(k => !zcBevat(w, k));
  const r = { woorden: n, kern: kern.length, kernGoed: kern.length - mist.length, mist: mist.map(k => String(k).split('|')[0]) };
  r.teKort = !o.spreken && o.min ? n < o.min : false;
  r.teLang = !o.spreken && o.max ? n > o.max : false;
  return r;
}

// Kort advies, hoogstens drie zinnen, het belangrijkste eerst
function zcAdvies(r, o, open) {
  const zinnen = [];
  if (!o.spreken && r.woorden === 0) return ['Schrijf eerst je antwoord in het vak.'];
  if (r.teKort) zinnen.push(`Schrijf nog wat meer: minstens ${o.min} woorden. Nu zijn het er ${r.woorden}.`);
  if (r.mist.length) {
    const m = r.mist.slice(0, 2), b = m.map(k => ZC.begrip[k] && ZC.begrip[k].uitleg).find(Boolean);
    zinnen.push(`Je noemde ${m.map(k => '"' + k + '"').join(' en ')} nog niet.` + (b && (o.begrippen || []).includes(m[0]) ? ` Weet je nog? ${m[0]}: ${b}` : ''));
  }
  if (open.length) zinnen.push('Kijk nog eens naar dit punt van de lijst: "' + open[0].replace(/\.$/, '') + '".');
  if (r.teLang && zinnen.length < 3) zinnen.push(`Maak het wat korter: hoogstens ${o.max} woorden.`);
  if (!zinnen.length) zinnen.push(o.spreken ? 'Goed gedaan! Je hebt alles van de lijst gedaan.' : 'Sterk! Je gebruikte de belangrijke woorden en je antwoord is goed van lengte.');
  return zinnen.slice(0, 3);
}

const zcEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function zcHtml(id, o) {
  ZC.opdr[id] = o;
  const lijst = (o.checklist || []).map((c, i) => `<label class="zcvink"><input type="checkbox" id="zc-${zcEsc(id)}-v${i}"> ${zcEsc(c)}</label>`).join('');
  const lengte = !o.spreken && (o.min || o.max) ? `<p class="klein zacht">${o.min && o.max ? `${o.min} tot ${o.max} woorden` : o.min ? `minstens ${o.min} woorden` : `hoogstens ${o.max} woorden`} · <span id="zc-${zcEsc(id)}-n">0 woorden</span></p>` : '';
  return `<div class="zelfcheck kaart" id="zc-${zcEsc(id)}">
    ${o.vraag ? `<p><b>${zcEsc(o.vraag)}</b></p>` : ''}
    ${o.spreken ? '<p class="klein zacht">Zeg je antwoord hardop, tegen iemand thuis of tegen jezelf. Vink daarna af wat je gedaan hebt.</p>'
      : `<textarea id="zc-${zcEsc(id)}-t" rows="6" autocomplete="off" aria-label="Jouw antwoord" data-zc-tel="${zcEsc(id)}"></textarea>${lengte}`}
    ${lijst ? `<div class="zclijst"><p class="klein"><b>Controleer zelf:</b></p>${lijst}</div>` : ''}
    <button class="knop" type="button" data-zc-na="${zcEsc(id)}">Kijk mijn antwoord na</button>
    <div class="zcadvies" id="zc-${zcEsc(id)}-a" aria-live="polite"></div>
    <p class="klein zacht">Je antwoord blijft op dit scherm. We bewaren het niet en sturen het nergens heen. Dit telt niet mee voor je niveau.</p>
  </div>`;
}

function zcTel(id) {
  const t = document.getElementById('zc-' + id + '-t'), n = document.getElementById('zc-' + id + '-n');
  if (t && n) { const k = zcWoorden(t.value).length; n.textContent = k + (k === 1 ? ' woord' : ' woorden'); }
}

function zcNakijken(id) {
  const o = ZC.opdr[id]; if (!o) return;
  const t = document.getElementById('zc-' + id + '-t'), tekst = t ? t.value : '';
  const r = zcBeoordeel(tekst, o);
  const vinkjes = (o.checklist || []).map((c, i) => { const v = document.getElementById('zc-' + id + '-v' + i); return v && v.checked; });
  const open = (o.checklist || []).filter((c, i) => !vinkjes[i]);
  const zinnen = zcAdvies(r, o, open);
  const a = document.getElementById('zc-' + id + '-a');
  if (a) a.innerHTML = `<div class="zcuitkomst">${zinnen.map(z => `<p>${zcEsc(z)}</p>`).join('')}</div>`
    + (o.voorbeeld && (o.spreken || r.woorden) ? `<details class="zcvoorbeeld"><summary>Bekijk een voorbeeldantwoord</summary><p>${zcEsc(o.voorbeeld)}</p></details>` : '');
  if (typeof o.klaar === 'function') o.klaar({ woorden: r.woorden, kern: r.kern, kernGoed: r.kernGoed, vinkjes: vinkjes.filter(Boolean).length, vinkjesTotaal: vinkjes.length });
}

// Geen onclick/oninput in de HTML (strenge CSP met alleen gehashte scripts): één luisteraar voor alle zelfchecks
if (typeof document !== 'undefined' && !ZC.luistert) {
  ZC.luistert = true;
  document.addEventListener('input', e => { const id = e.target && e.target.dataset && e.target.dataset.zcTel; if (id) zcTel(id); });
  document.addEventListener('click', e => { const k = e.target && e.target.closest && e.target.closest('[data-zc-na]'); if (k) zcNakijken(k.dataset.zcNa); });
}

if (typeof module !== 'undefined') module.exports = { zcNorm, zcWoorden, zcBevat, zcBeoordeel, zcAdvies, zcHtml, ZC };

/* ===== Luistertypen en Zelf schrijven (verbeterronde 2, gebouwd 11-12) =====
   Luistertypen: de stem (Aoede) zegt een zin, het kind typt hem blind zonder hem te zien.
   Voorleesregel (VOORLEZEN-STANDAARD): de stem zegt precies de zin die het kind moet typen, één keer per tik op
   "Luister", zonder spelling, zonder plaatjes en zonder extra woorden. De zin staat pas na het nakijken op het scherm.
   Zelf schrijven: twee minuten vrij typen over een onderwerp. De tekst blijft alleen op het scherm: we bewaren hem niet
   en sturen hem nergens heen. We tellen alleen tekens en woorden. */
const LUISTER_RONDE = 5, SCHRIJF_SEC = 120;
// zinnen voor luistertypen: alle tekens moeten bekend zijn; zonder plaatjes (wordt ook in de motortest gecontroleerd)
// alleen zinnen die je goed kunt horen (nachtcheck 14-12): geen cijfers (hoor je "drie" of "3"?),
// geen dubbele punt, aanhalingstekens of haakjes (die hoor je niet). Een komma hoor je als korte pauze.
const luisterHoorbaar = z => !/[0-9:"'()\/@#&]/.test(z);
function luisterZinnen() {
  const l = laatsteKlaar(); if (!l) return [];
  const set = bekend(l.id), alle = ZINNEN.concat(typeof LUISTER_EXTRA !== 'undefined' ? LUISTER_EXTRA : []);
  const gezien = new Set();   // geen tweelingen (regel 12-12): dezelfde zin uit twee lijsten telt één keer
  return alle.filter(z => { const k = zinSleutel(z); if (gezien.has(k) || !luisterHoorbaar(z) || ![...z].every(c => set.has(c))) return false; gezien.add(k); return true; });
}
const luisterOpen = () => luisterZinnen().length >= 8;
// vergelijken per woord; hoofdletters en leestekens tellen mee, dubbele spaties niet
// mild (dyslexiemodus, ronde 6): alleen de spelling telt; een vergeten hoofdletter of leesteken is een aparte tip
const luisterKaal = w => (w || '').toLowerCase().replace(/[^a-zà-ÿ0-9]/g, '');
// punt of uitroepteken aan het eind hoor je niet: allebei goed (kwaliteitscontrole 1-1-2027)
function luisterEind(w) { return w.replace(/[.!]$/, '.'); }
// woorden uitlijnen met de langste gemeenschappelijke reeks: één vergeten of extra woord maakt de rest niet fout
// de uitleg onder een luisterzin past bij de fout: alleen een woord te veel is niet "Rood" (kwaliteitscontrole 2-1-2027)
function luisterMelding(v) { return (v.goed === v.woorden && !v.extra ? (v.vorm ? 'Alles goed gespeld! Let nog op de hoofdletters en leestekens.' : 'Helemaal goed!') : (v.goed === v.woorden ? 'Alle woorden zijn goed. Je typte alleen ' + (v.extra > 1 ? v.extra + ' woorden' : 'een woord') + ' te veel.' : v.goed + ' van de ' + v.woorden + ' woorden goed. Rood: kijk nog eens hoe je dat woord schrijft.') + (v.vorm ? ' Let ook op de hoofdletters en leestekens.' : '')); }
function luisterVergelijk(doel, getypt, mild) {
  const a = doel.trim().split(/\s+/), b = getypt.trim().split(/\s+/).filter(Boolean);
  const zelfde = (w, x) => x === w || luisterEind(x) === luisterEind(w);
  const lijkt = (w, x) => zelfde(w, x) || (!!mild && luisterKaal(x) === luisterKaal(w) && luisterKaal(w) !== '');
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = lijkt(a[i], b[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const goed = new Array(n).fill(false); let vorm = 0, i = 0, j = 0;
  while (i < n && j < m) {
    if (lijkt(a[i], b[j]) && T[i][j] === T[i + 1][j + 1] + 1) { goed[i] = true; if (!zelfde(a[i], b[j])) vorm++; i++; j++; }
    else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  }
  const aantal = goed.filter(Boolean).length;
  return { woorden: n, goed: aantal, perWoord: goed, extra: Math.max(0, m - n), vorm };
}
function luisterZeg(zin) { try { aoedeLees([{ taal: 'nl', t: zin }], { tempo: .85, aoedeTempo: .95, stem: () => STEM }); } catch (e) { } }
function schLuister() {
  band('Training', 'Luistertypen', 'Luister naar een zin en typ hem blind.');
  document.body.dataset.scherm = 'typen';
  const zinnen = schud(luisterZinnen()).slice(0, LUISTER_RONDE), L = { i: 0, woorden: 0, goed: 0, tekens: 0, ms: 0, start: 0 };
  const toon = () => {
    const zin = zinnen[L.i];
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Luistertypen · zin ' + (L.i + 1) + ' van ' + zinnen.length + '</span><h2>Luister en typ</h2></div></div>' +
      '<div class="kaart"><p style="margin-top:0">Tik op <b>Luister</b>. Typ de zin met hoofdletters en leestekens. Klaar? Druk op <span class="kbd">Enter</span>.</p>' +
      '<div class="rij"><button class="knop oranje" id="lsLuister">🔊 Luister</button></div>' +
      '<textarea id="lsVak" class="eigenvak" rows="3" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier de zin die je hoort"></textarea>' +
      '<div id="lsUitslag" aria-live="polite"></div></div></div>';
    knoppenTerug();
    const vak = $('#lsVak');
    $('#lsLuister').onclick = () => { luisterZeg(zin); vak.focus(); };
    vak.addEventListener('input', () => { if (!L.start && vak.value) L.start = Date.now(); });
    vak.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return; e.preventDefault();
      if (vak.dataset.klaar) { volgende(); return; }
      if (!vak.value.trim()) return;
      const v = luisterVergelijk(zin, vak.value, leesSteun()); vak.dataset.klaar = '1'; vak.readOnly = true;
      L.woorden += v.woorden; L.goed += v.goed; L.tekens += vak.value.trim().length; if (L.start) { L.ms += Date.now() - L.start; L.start = 0; }
      const woorden = zin.split(/\s+/).map((w, i) => '<span class="' + (v.perWoord[i] ? 'lsgoed' : 'lsfout') + '">' + esc(w) + '</span>').join(' ');
      $('#lsUitslag').innerHTML = '<p class="lszin">' + woorden + '</p><p class="klein zacht">' + luisterMelding(v) + '</p>' +
        '<button class="knop" id="lsVolgende">' + (L.i + 1 < zinnen.length ? 'Volgende zin (Enter)' : 'Klaar (Enter)') + '</button>';
      $('#lsVolgende').onclick = volgende; piep(v.goed === v.woorden ? 'goed' : 'fout');
    });
    vak.focus();
  };
  const volgende = () => { L.i++; if (L.i < zinnen.length) { toon(); return; } einde(); };
  const einde = () => {
    try { aoedeStop(); } catch (e) { }
    const d = vandaag(), sec = Math.round(L.ms / 1000); S.tijd[d] = (S.tijd[d] || 0) + sec; S.luister = (S.luister || 0) + 1;
    const pct = L.woorden ? Math.round(100 * L.goed / L.woorden) : 0;
    punten(Math.round(L.tekens / 8)); rondeKlaar(); bewaar();
    if (sec) gezinEvent({ t: 'item', soort: 'luister', goed: pct >= 90, sec, apm: L.ms ? apmVan(L.tekens, L.ms) : 0, nk: pct });
    app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Luistertypen</span><h1>' + (pct >= 90 ? 'Knap gedaan!' : 'Goed geoefend') + '</h1><div class="cijfers"><div><b>' + L.goed + '</b><span>van de ' + L.woorden + ' woorden goed</span></div><div><b>' + pct + '%</b><span>goed</span></div></div>' +
      '<div class="rij" style="justify-content:center"><button class="knop oranje groot" id="lsNog">Nog een ronde</button><button class="knop zacht" id="lsThuis">Naar het overzicht</button></div></div></div>';
    $('#lsNog').onclick = () => go('luister'); $('#lsThuis').onclick = () => go('home'); $('#lsNog').focus(); sterFeest(); checkMedailles();
  };
  toon();
}
// ---------- Zelf schrijven (vanaf niveau 6) ----------
const schrijfOpen = () => lesKlaar('l28');
// Zelf nakijken met de gedeelde zelfcheck (regel Sander 12-12): de tekst staat alleen op dit scherm, wordt niet bewaard
// en telt niet mee. zcKoppel zet de getypte tekst in het vak van de zelfcheck (de knoppen koppelt zelfcheck.js zelf).
const SCHRIJF_CHECK = ['Elke zin begint met een hoofdletter.', 'Elke zin eindigt met een punt, vraagteken of uitroepteken.', 'Ik heb mijn tikfouten verbeterd.', 'Mijn tekst gaat over het onderwerp.'];
function zcKoppel(id, tekst) {
  const k = document.getElementById('zc-' + id); if (!k) return;
  const t = document.getElementById('zc-' + id + '-t');
  if (t) { t.value = tekst || ''; zcTel(id); }
}
function schSchrijf() {
  band('Training', 'Zelf schrijven', 'Typ twee minuten over een onderwerp, zonder voorbeeld.');
  document.body.dataset.scherm = 'typen';
  const ond = schud(SCHRIJF_ONDERWERPEN.filter(o => !o.vo || (typeof isVO === 'function' && isVO()))).slice(0, 3);
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Zelf schrijven</span><h2>Kies een onderwerp</h2></div></div><div class="kaart">' +
    '<p style="margin-top:0">Je typt twee minuten over het onderwerp. De klok start bij je eerste letter. Denk niet te lang na: gewoon typen wat in je opkomt.</p>' +
    '<div class="oefenrij">' + ond.map((o, i) => '<button class="spel" data-ond="' + i + '"><b>' + esc(o.t) + '</b><span>' + esc(o.hulp) + '</span></button>').join('') + '</div>' +
    '<p class="klein zacht">Je tekst blijft alleen op dit scherm. We bewaren hem niet en sturen hem nergens heen.</p></div></div>';
  knoppenTerug();
  document.querySelectorAll('[data-ond]').forEach(b => b.onclick = () => schrijven(ond[+b.dataset.ond]));
}
function schrijven(o) {
  const W = { start: 0, klok: 0, klaar: false };
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="swStop">← Ander onderwerp</button><div><span class="eyebrow">Zelf schrijven</span><h2>' + esc(o.t) + '</h2></div></div><div class="kaart">' +
    '<div class="typstat"><span class="klok" id="swKlok">' + klokTekst(SCHRIJF_SEC) + '</span><span><b id="swW">0</b> woorden</span></div>' +
    '<textarea id="swVak" class="eigenvak" rows="9" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier je tekst"></textarea></div></div>';
  const vak = $('#swVak'), telW = () => (vak.value.trim().match(/[A-Za-zÀ-ÿ0-9]+/g) || []).length;
  $('#swStop').onclick = () => { clearInterval(W.klok); go('schrijf'); };
  const einde = () => {
    if (W.klaar) return; W.klaar = true; clearInterval(W.klok); vak.readOnly = true;
    const tekens = vak.value.trim().length, woorden = telW(), apm = apmVan(tekens, SCHRIJF_SEC * 1000), tekst = vak.value;
    vak.value = '';   // niets bewaren: de tekst staat alleen nog even op het scherm om zelf na te kijken
    const d = vandaag(); S.tijd[d] = (S.tijd[d] || 0) + SCHRIJF_SEC; S.schrijf = (S.schrijf || 0) + 1; S.schrijfMax = Math.max(S.schrijfMax || 0, woorden);
    punten(Math.round(tekens / 8)); rondeKlaar(); bewaar();
    gezinEvent({ t: 'item', soort: 'schrijf', goed: true, sec: SCHRIJF_SEC, apm, nk: 100 });
    app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Zelf schrijven · ' + esc(o.t) + '</span><h1>Tijd is om!</h1><div class="cijfers"><div><b>' + woorden + '</b><span>woorden</span></div><div><b>' + apm + '</b><span>aanslagen per minuut' + wpmZin(apm) + '</span></div></div>' +
      '<p class="klein zacht">Zelf bedenken én typen gaat langzamer dan overtypen. Dat is normaal. Je tekst is niet bewaard.</p>' +
      '<div class="rij" style="justify-content:center"><button class="knop oranje groot" id="swNog">Nog een onderwerp</button><button class="knop zacht" id="swThuis">Naar het overzicht</button></div></div>' +
      (tekst.trim() ? zcHtml('schrijf', { vraag: 'Kijk je tekst zelf na', checklist: SCHRIJF_CHECK }) : '') + '</div>';
    zcKoppel('schrijf', tekst);
    $('#swNog').onclick = () => go('schrijf'); $('#swThuis').onclick = () => go('home'); $('#swNog').focus(); sterFeest(); checkMedailles();
  };
  vak.addEventListener('input', () => {
    $('#swW').textContent = telW();
    if (!W.start && vak.value) { W.start = Date.now(); W.klok = setInterval(() => { const over = Math.max(0, SCHRIJF_SEC * 1000 - (Date.now() - W.start)); const k = $('#swKlok'); if (k) k.textContent = klokTekst(Math.ceil(over / 1000)); if (over <= 0) einde(); }, 250); }
  });
  W.einde = einde; TYP = { stop: () => { W.klaar = true; clearInterval(W.klok); }, verwerk: () => { }, W };
  vak.focus();
}

/* ===== Toetsenbord op het scherm, handen en de typmachine ===== */
const VKLEUR = ['v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'];
function toetsenbordHTML(nadruk) {
  const n = new Set(nadruk || []);
  const toets = (id, label, b, v, extra) => '<span class="toets ' + VKLEUR[v] + (n.has(id) ? ' nieuw' : '') + (extra || '') + '" data-k="' + esc(id) + '" style="flex:' + b + ' 1 0">' + label + '</span>';
  let h = '<div class="tb" aria-hidden="true">';
  for (const r of RIJEN) {
    h += '<div class="tbrij">';
    if (Array.isArray(r.links)) h += toets(r.links[0], r.links[1], r.links[2], r.links[3], ' mod');
    for (const [laag, hoog, v, b] of r.keys) {
      const label = /[a-z]/.test(laag) ? laag.toUpperCase() : '<small>' + esc(hoog) + '</small>' + esc(laag);
      h += toets(laag, label, b || 1, v, (laag === 'f' || laag === 'j' ? ' streep' : '') + (THUIS[laag] !== undefined ? ' thuis' : ''));
    }
    if (r.rechts) h += toets(r.rechts[0], r.rechts[1], r.rechts[2], r.rechts[3], ' mod');
    h += '</div>';
  }
  h += '<div class="tbrij">' + toets('CtrlL', 'Ctrl', 1.5, 0, ' mod') + toets('Fn', '', 1.25, 0, ' mod leeg') + toets('AltL', 'Alt', 1.25, 0, ' mod') + toets(' ', '', 6.5, 8, ' spatie') + toets('AltR', 'Alt', 1.25, 7, ' mod') + toets('CtrlR', 'Ctrl', 1.5, 7, ' mod') + toets('x2', '', 1.75, 7, ' mod leeg') + '</div>';
  return h + '</div>';
}
function handenSVG() {
  // twee eenvoudige handen; elke vinger heeft de kleur van zijn toetsen
  const vinger = (x, y, h, v, hoek) => '<rect class="vg ' + VKLEUR[v] + '" data-v="' + v + '" x="' + (x - 9) + '" y="' + y + '" width="18" height="' + h + '" rx="9" transform="rotate(' + (hoek || 0) + ' ' + x + ' ' + (y + h) + ')"/>';
  const hand = (sp, dx) => {
    const X = x => sp ? dx + 200 - x : dx + x;
    const vs = sp ? [7, 6, 5, 4] : [0, 1, 2, 3];
    return '<g>' + '<path class="palm" d="M' + X(30) + ' 92 Q' + X(28) + ' 150 ' + X(70) + ' 160 L' + X(130) + ' 160 Q' + X(165) + ' 150 ' + X(160) + ' 92 Z"/>' +
      vinger(X(40), 44, 58, vs[0], sp ? 6 : -6) + vinger(X(70), 22, 76, vs[1], sp ? 2 : -2) + vinger(X(100), 14, 84, vs[2]) + vinger(X(130), 24, 74, vs[3], sp ? -3 : 3) +
      vinger(X(172), 96, 46, 8, sp ? -52 : 52) + '</g>';
  };
  return '<svg class="handen" viewBox="0 0 440 170" aria-hidden="true">' + hand(false, 0) + hand(true, 240) + '</svg>';
}
function markeer(houder, t, aan) {
  if (!houder) return;
  houder.querySelectorAll('.toets.doel,.vg.doel').forEach(x => x.classList.remove('doel'));
  if (!aan || t == null) return;
  const x = TEKEN[t]; if (!x) return;
  const k = houder.querySelector('.toets[data-k="' + CSS.escape(x.k) + '"]'); if (k) k.classList.add('doel');
  const sh = shiftVoor(t); if (sh) { const s = houder.querySelector('.toets[data-k="' + sh + '"]'); if (s) s.classList.add('doel'); }
  houder.querySelectorAll('.vg[data-v="' + x.v + '"]' + (sh ? ',.vg[data-v="' + (sh === 'ShiftL' ? 0 : 7) + '"]' : '')).forEach(v => v.classList.add('doel'));
}
function tekenHTML(c) { return c === ' ' ? '<span class="c sp"> </span>' : c === '\n' ? '<span class="c nl">↵</span><br>' : '<span class="c">' + esc(c) + '</span>'; }

// ---------- de typmachine ----------
// opt: { hulp: 'altijd'|'pauze'|'nooit', seconden, klaar(resultaat), kop }
let TYP = null;
function typSessie(houder, tekst, opt) {
  stopTyp();
  opt = opt || {};
  const hulp = opt.hulp || S.hulp || 'altijd';
  houder.innerHTML = '<div class="typvak' + (hulp === 'nooit' ? ' blind' : '') + '">' +
    '<div class="typstat"><span><b id="tsApm">0</b> aanslagen per minuut</span><span><b id="tsNk">100</b>% goed</span>' + (opt.haas ? '<span class="haasstat" title="Het tempo van de haas">Haas: <b>' + opt.haas + '</b></span>' : '') + (opt.foutloos ? '<span class="haasstat">Fout? Alleen deze regel opnieuw</span>' : '') + (opt.seconden ? '<span class="klok" id="tsKlok">' + klokTekst(opt.seconden) + '</span>' : '<span class="zacht" id="tsVoort">0%</span>') + '</div>' +
    '<div class="typtekst" id="tt" tabindex="-1">' + [...tekst].map(tekenHTML).join('') + '</div>' +
    '<div class="typhint" id="tsHint"></div>' +
    '<div class="typhulp" id="tsHulp"' + (hulp === 'nooit' ? ' hidden' : '') + '>' + toetsenbordHTML() + handenSVG() + '</div>' +
    '<textarea id="vang" class="vang" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier"></textarea>' +
    '<button class="weg" id="tsFocus" hidden>Klik hier en typ verder</button></div>';
  const spans = [...houder.querySelectorAll('#tt .c')], vang = houder.querySelector('#vang'), tt = houder.querySelector('#tt');
  const hulpvak = houder.querySelector('#tsHulp'), hint = houder.querySelector('#tsHint'), knopFocus = houder.querySelector('#tsFocus');
  if (typeof toetsenbordMelding === 'function') toetsenbordMelding(houder, vang);
  const T = TYP = { tekst, i: 0, dt: [], kijk: 0, kijkKans: 0, kijkT: [], fout: new Set(), start: 0, laatste: 0, misslagen: 0, klaar: false, stil: null, klok: null, mis: new Set(), verbeterd: 0, ft: {}, fs: {} };
  const toonHulp = (direct) => {
    clearTimeout(T.stil);
    const t = tekst[T.i];
    if (hulp === 'altijd' || direct) markeer(hulpvak, t, true); else markeer(hulpvak, t, false);
    if (hulp === 'pauze' && !direct) T.stil = setTimeout(() => markeer(hulpvak, tekst[T.i], true), 1500);
  };
  const zetHuidig = () => {
    spans.forEach(s => s.classList.remove('nu')); const s = spans[T.i]; if (!s) return; s.classList.add('nu');
    const top = s.offsetTop - tt.offsetTop; if (top > tt.scrollTop + tt.clientHeight - 60 || top < tt.scrollTop) tt.scrollTop = Math.max(0, top - 40);
  };
  const stats = () => {
    const nu = T.klaar ? T.laatste : Date.now(), ms = T.start ? nu - T.start : 0;
    const netto = () => Math.max(0, T.i - (opt.netto ? T.mis.size : 0));   // netto: rode letters die je niet verbeterde tellen niet mee
    const apm = T.start && T.i > 2 ? apmVan(netto(), ms) : 0;
    const gedaan = Math.min(tekst.length, T.i + (T.fout.has(T.i) ? 1 : 0)), fouten = [...T.fout].filter(i => i < gedaan).length,
      blijft = opt.netto ? [...T.mis].filter(i => i < gedaan).length : 0,   // netto: een fout die je laat staan telt dubbel
      nk = gedaan ? Math.max(0, Math.round(100 * (gedaan - fouten - blijft) / gedaan)) : 100;
    return { apm, nk, ms, tekens: T.i, misslagen: T.misslagen, lengte: tekst.length, kijk: T.kijk, kijkKans: T.kijkKans, kijkToetsen: T.kijkT.slice(), verbeterd: T.verbeterd, open: T.mis.size, lastig: lastigeToetsen(tekst, T.fout) };
  };
  const toonStats = () => { const s = stats(); houder.querySelector('#tsApm').textContent = s.apm; houder.querySelector('#tsNk').textContent = s.nk; const v = houder.querySelector('#tsVoort'); if (v) v.textContent = Math.round(100 * T.i / tekst.length) + '%'; };
  const einde = () => {
    if (T.klaar) return; T.klaar = true; clearInterval(T.klok); clearTimeout(T.stil);
    if (!T.laatste) T.laatste = Date.now();
    if (opt.seconden && T.start) T.laatste = Math.min(T.laatste, T.start + opt.seconden * 1000);
    clearInterval(T.haasKlok);
    const s = stats();
    if (opt.seconden && T.start) { s.ms = opt.seconden * 1000; s.apm = apmVan(Math.max(0, T.i - (opt.netto ? T.mis.size : 0)), s.ms); }
    if (opt.haas) s.haasWint = !(T.i >= tekst.length && s.ms <= tekst.length / opt.haas * 60000);
    const d = vandaag(); S.tijd[d] = (S.tijd[d] || 0) + Math.round(s.ms / 1000);
    // groeilijn voor ouders: de hoogste snelheid van vandaag (alleen een getal per dag)
    if (T.start && s.ms >= 20000 && s.nk >= 85 && s.apm > 0) { S.apmDag = S.apmDag || {}; S.apmDag[d] = Math.max(S.apmDag[d] || 0, s.apm); }
    if (T.start) pauzeCheck(s.ms);   // na 20 minuten typen: even pauze (extra.js)
    if (T.start) gezinEvent({ t: 'item', soort: opt.soort || 'typ', goed: s.nk >= 90, sec: Math.round(s.ms / 1000), apm: s.apm, nk: s.nk });
    if (T.start) { const fe = foutEvent(T.ft, T.fs, opt); if (fe) gezinEvent(fe); }   // foutenanalyse ouderaccount: alleen vaste woorden
    bewaar();
    vang.blur(); markeer(hulpvak, null);
    if (opt.klaar) opt.klaar(s);
  };
  const verwerk = (ch) => {
    if (T.klaar) return;
    if (ch === '\r') ch = '\n'; if (ch === ' ') ch = ' ';
    if (ch === '‘' || ch === '’') ch = "'"; if (ch === '“' || ch === '”') ch = '"';
    const nu = Date.now(); if (!T.start) { T.start = nu; T.laatste = nu; if (opt.seconden) T.klok = setInterval(tik, 250); if (opt.haas) T.haasKlok = setInterval(haasStap, 100); }
    if (T.i >= tekst.length) return;   // tekst is op (echt typen met rode letters): alleen Backspace werkt nog
    const verwacht = tekst[T.i];
    // dode toets (accenten): eerst ' " of `, dan de letter. Komt het teken los binnen, dan wachten we op de letter.
    const acc = TEKEN[verwacht] && TEKEN[verwacht].accent;
    if (acc && !T.dood && ch === acc.dood) { T.dood = true; return; }
    if (acc && T.dood && ch === acc.basis) ch = verwacht;
    T.dood = false;
    if (ch === verwacht) {
      const dt = nu - T.laatste; T.dt[T.i] = dt;
      kijkMeet(T, verwacht, dt);   // kijkmeter: lange aarzeling bij een bekende toets (extra.js); vóór noteerToets
      noteerToets(verwacht, !T.fout.has(T.i), dt); T.laatste = nu;
      lpMeet(tekst, T.i, T.dt, T.fout);   // Nederlandse letterparen (extra.js)
      const s = spans[T.i]; s.classList.add(T.fout.has(T.i) ? 'fx' : 'ok'); s.classList.remove('mis');
      T.i++; hint.textContent = '';
      if (T.i >= tekst.length) { if (opt.echt && T.mis.size) { hint.textContent = 'Er staan nog rode letters in je tekst. Ga terug met Backspace en verbeter ze.'; toonStats(); return; } toonStats(); einde(); return; }
      zetHuidig(); toonHulp(false);
    } else {
      if (!T.fout.has(T.i)) { T.fout.add(T.i); noteerToets(verwacht, false, 0); const ft = foutType(verwacht, ch), fs = foutSoort(verwacht, ch); T.ft[ft] = (T.ft[ft] || 0) + 1; if (fs) T.fs[fs] = (T.fs[fs] || 0) + 1; }
      if (opt.echt) {   // "Echt typen": de fout blijft rood staan en je typt door; verbeteren doe je zelf met Backspace
        T.misslagen++; T.mis.add(T.i); const s = spans[T.i]; s.classList.add('echtfout'); piep('fout'); T.i++;
        hint.textContent = 'Rode letter? Ga terug met Backspace en verbeter hem.';
        if (T.i >= tekst.length) hint.textContent = 'Er staan nog rode letters in je tekst. Ga terug met Backspace en verbeter ze.';
        else { zetHuidig(); toonHulp(false); }
        toonStats(); return;
      }
      if (opt.foutloos) { T.misslagen++; spans[T.i].classList.add('mis'); piep('fout'); hint.innerHTML = esc(foutUitleg(verwacht, ch) || ''); T.klaar = true; clearInterval(T.haasKlok); vang.blur(); markeer(hulpvak, null); bewaar(); if (opt.mis) setTimeout(() => opt.mis(stats()), 700); return; }
      T.misslagen++; const s = spans[T.i]; s.classList.remove('mis'); void s.offsetWidth; s.classList.add('mis');
      piep('fout');
      hint.innerHTML = esc(foutUitleg(verwacht, ch) || '');
      if (hulp !== 'altijd') { hulpvak.hidden = false; toonHulp(true); }
    }
    toonStats();
  };
  const terug = () => {   // Backspace in "Echt typen": één teken terug; was het rood, dan telt het als verbeterd
    if (T.klaar || !T.i) return; T.dood = false; T.i--; const s = spans[T.i];
    if (T.mis.delete(T.i)) T.verbeterd++; s.classList.remove('ok', 'fx', 'echtfout'); hint.textContent = ''; zetHuidig(); toonHulp(false); toonStats();
  };
  const haasStap = () => {
    if (T.klaar) return; const p = Math.min(tekst.length - 1, Math.floor((Date.now() - T.start) / 60000 * opt.haas));
    if (p !== T.haasPos) { if (spans[T.haasPos]) spans[T.haasPos].classList.remove('haas'); T.haasPos = p; spans[p].classList.add('haas'); }
  };
  const tik = () => {
    const over = Math.max(0, opt.seconden * 1000 - (Date.now() - T.start));
    const k = houder.querySelector('#tsKlok'); if (k) k.textContent = klokTekst(Math.ceil(over / 1000));
    toonStats(); if (over <= 0) einde();
  };
  vang.addEventListener('input', e => { if (e.isComposing) return; const v = vang.value; vang.value = ''; for (const c of v) verwerk(c); });
  vang.addEventListener('compositionend', () => { const v = vang.value; vang.value = ''; for (const c of v) verwerk(c); });
  vang.addEventListener('keydown', e => { if (e.key === 'Tab') e.preventDefault(); if (e.key === 'Escape' && opt.stop) opt.stop();
    if (e.key === 'Backspace' && opt.echt) { e.preventDefault(); terug(); } });
  const focus = () => { if (!T.klaar) { try { vang.focus({ preventScroll: true }); } catch (e) { vang.focus(); } } };
  vang.addEventListener('blur', () => { if (!T.klaar && TYP === T) knopFocus.hidden = false; });
  vang.addEventListener('focus', () => { knopFocus.hidden = true; });
  houder.querySelector('.typvak').addEventListener('click', focus);
  const losAf = losToetsenbord(vang, () => !T.klaar && TYP === T, c => verwerk(c), opt.echt ? () => terug() : null);
  T.focus = focus; T.stop = () => { T.klaar = true; losAf(); clearInterval(T.klok); clearTimeout(T.stil); clearInterval(T.haasKlok); };
  T.verwerk = verwerk; T.stats = stats; T.terug = terug;
  zetHuidig(); toonHulp(false); setTimeout(focus, 30);
  // lukte de focus niet (iPad), toon dan meteen de knop om in het typvak te tikken
  setTimeout(() => { if (!T.klaar && TYP === T && document.activeElement !== vang) knopFocus.hidden = false; }, 400);
  return T;
}
// Los toetsenbord op de iPad (12-12): Safari op iPad zet de focus niet vanzelf in het verborgen typvak
// (alleen na een tik). Dan komen de toetsen van een los toetsenbord (iPad Pro, Magic Keyboard) nergens aan.
// Vangnet: een toets die niet in het typvak landt, verwerken we hier, en daarna zetten we de focus alsnog goed.
function losToetsenbord(vang, actief, teken, terug) {
  const f = e => {
    if (!actief() || document.activeElement === vang || e.isComposing || e.ctrlKey || e.metaKey) return;
    const el = document.activeElement, tag = el && el.tagName;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (el && el.isContentEditable)) return;
    if (/^(BUTTON|A)$/.test(tag) && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.key.length === 1 || e.key === 'Enter') { e.preventDefault(); teken(e.key === 'Enter' ? '\n' : e.key); }
    else if (e.key === 'Backspace' && terug) { e.preventDefault(); terug(); }
    else return;
    try { vang.focus({ preventScroll: true }); } catch (x) { vang.focus(); }
  };
  document.addEventListener('keydown', f);
  return () => document.removeEventListener('keydown', f);
}
function stopTyp() { if (TUSSEN_AF) { TUSSEN_AF(); TUSSEN_AF = null; } if (TYP) { TYP.stop(); TYP = null; } }
function klokTekst(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

// ---------- sneltoetsen (les 35) ----------
function sneltoetsSessie(houder, items, klaar) {
  stopTyp();
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  // op een Mac, iPad en Chromebook is opnieuw doen Cmd/Ctrl + Shift + Z (niet + Y)
  if (mac || /CrOS/.test(navigator.userAgent || '')) items = items.map(it => it.k === 'y' ? { k: 'z', shift: true, wat: it.wat } : it);
  const combi = it => (mac ? '⌘ Cmd' : 'Ctrl') + (it.shift ? ' + Shift' : '') + ' + ' + it.k.toUpperCase();
  let i = 0, goed = 0, fout = 0, eerst = true; const start = Date.now();
  houder.innerHTML = '<div class="typvak"><div class="typstat"><span><b id="snN">0</b> van ' + items.length + '</span><span class="zacht">Houd ' + (mac ? 'Cmd (⌘)' : 'Ctrl') + ' ingedrukt en tik de letter</span></div>' +
    '<div class="snelvraag" id="snV"></div><div class="typhint" id="snH"></div>' + (sneltoetsApparaat() ? '<p class="klein zacht snelapparaat">' + esc(sneltoetsApparaat()) + '</p>' : '') + '<div class="typhulp">' + toetsenbordHTML() + '</div></div>';
  const vak = houder.querySelector('.typhulp');
  const toon = () => {
    const it = items[i]; houder.querySelector('#snN').textContent = i;
    houder.querySelector('#snV').innerHTML = '<b>' + esc(it.wat) + '</b><span>' + combi(it) + '</span>';
    vak.querySelectorAll('.doel').forEach(x => x.classList.remove('doel'));
    if (S.hulp !== 'nooit') { vak.querySelector('[data-k="CtrlL"]').classList.add('doel'); vak.querySelector('[data-k="' + it.k + '"]').classList.add('doel'); }
  };
  const luister = e => {
    if (!(e.ctrlKey || e.metaKey) || ['Control', 'Meta', 'Shift', 'Alt'].includes(e.key)) return;
    e.preventDefault(); const it = items[i];
    if ((e.key || '').toLowerCase() === it.k && (it.k !== 'z' || !!it.shift === e.shiftKey)) {
      if (eerst) goed++; i++; eerst = true; piep('tik'); houder.querySelector('#snH').textContent = '';
      if (i >= items.length) { document.removeEventListener('keydown', luister, true); TYP = null; klaar({ apm: 0, nk: Math.round(100 * goed / items.length), ms: Date.now() - start, tekens: items.length }); return; }
      toon();
    } else { if (eerst) fout++; eerst = false; piep('fout'); houder.querySelector('#snH').textContent = 'Dat was ' + (mac ? 'Cmd' : 'Ctrl') + ' + ' + (e.key || '').toUpperCase() + '. Voor ' + it.wat.toLowerCase() + ' is het ' + combi(it) + '.'; vak.querySelector('[data-k="' + it.k + '"]').classList.add('doel'); }
  };
  document.addEventListener('keydown', luister, true);
  TYP = { stop: () => document.removeEventListener('keydown', luister, true), verwerk: () => { } };
  toon();
}

// ---------- spel: woordenregen ----------
function regenSpel(houder, klaar) {
  stopTyp();
  const set = mijnTekens(); let ws = woordenMet(set).filter(w => w.length >= 2); if (ws.length < 8) ws = ws.concat(Array.from({ length: 12 }, () => drill([...set].filter(c => /[a-z]/.test(c)), 3).replace(/ /g, '')));
  // "minder beweging" aan: woorden vallen niet, maar staan stil en vervagen langzaam (Sander 11-12, ronde 5)
  const rustig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  houder.innerHTML = '<div class="regen"><div class="typstat"><span>Punten <b id="rgP">0</b></span><span>Levens <b id="rgL" aria-hidden="true">♥♥♥</b><span class="srtekst" id="rgLtal">3</span></span><span class="zacht">' + (rustig ? 'Typ het woord voordat het verdwijnt' : 'Typ het woord voordat het de grond raakt') + '</span><button class="knop zacht klein" id="rgPauze" type="button">Pauze (Esc)</button></div><div class="regenveld' + (rustig ? ' rustig' : '') + '" id="rgV"><div class="rgpauze" id="rgPz" hidden><p>Pauze</p><button class="knop" id="rgVerder" type="button">Verder</button></div><div class="rgbuf" id="rgB"></div></div><textarea id="vang" class="vang" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ hier"></textarea><button class="weg" id="rgFocus" hidden>Klik hier en typ verder</button></div>';
  const veld = houder.querySelector('#rgV'), vang = houder.querySelector('#vang'), buf = houder.querySelector('#rgB');
  const G = { woorden: [], buf: '', punten: 0, levens: 3, tempo: 28, volgende: 0, t0: performance.now(), vorige: performance.now(), raak: 0, klaar: false, raf: 0 };
  const nieuwWoord = () => { const w = kies(ws); const el = document.createElement('span'); el.className = 'rgw'; el.textContent = w; el.style.left = (5 + Math.random() * 70) + '%'; veld.appendChild(el); if (rustig) el.style.top = (8 + Math.random() * 62) + '%'; G.woorden.push({ w, el, y: -30 }); };
  const stop = () => { if (G.klaar) return; G.klaar = true; cancelAnimationFrame(G.raf); vang.blur(); S.regen = Math.max(S.regen || 0, G.punten); bewaar(); klaar({ punten: G.punten, woorden: G.raak }); };
  const stap = (nu) => {
    if (G.klaar || G.pauze) return; const dt = Math.min(100, nu - G.vorige) / 1000; G.vorige = nu;
    if (nu >= G.volgende) { nieuwWoord(); G.volgende = nu + Math.max(900, 2600 - G.raak * 60); }
    const h = veld.clientHeight;
    for (const x of G.woorden.slice()) {
      x.y += G.tempo * dt; if (rustig) x.el.style.opacity = String(Math.max(.15, 1 - .85 * Math.max(0, x.y) / (h - 40))); else x.el.style.transform = 'translateY(' + x.y + 'px)';
      if (x.y > h - 40) { x.el.remove(); G.woorden.splice(G.woorden.indexOf(x), 1); G.levens--; piep('fout'); houder.querySelector('#rgL').textContent = '♥'.repeat(Math.max(0, G.levens)) || '-'; houder.querySelector('#rgLtal').textContent = String(Math.max(0, G.levens)); if (G.levens <= 0) { stop(); return; } }
    }
    G.raf = requestAnimationFrame(stap);
  };
  const doelWoord = () => G.woorden.filter(x => x.w.startsWith(G.buf)).sort((a, b) => b.y - a.y)[0];
  const teken = c => {
    if (G.klaar) return; if (c === ' ' || c === '\n') { if (!G.buf) return; }
    const nieuw = G.buf + c; G.buf = nieuw;
    const d = doelWoord();
    if (!d) { G.buf = ''; piep('fout'); veld.classList.remove('mis'); void veld.offsetWidth; veld.classList.add('mis'); }
    G.woorden.forEach(x => x.el.classList.toggle('bezig', !!G.buf && x === d));
    if (d && d.w === G.buf) { d.el.remove(); G.woorden.splice(G.woorden.indexOf(d), 1); G.punten += d.w.length * 10; G.raak++; G.buf = ''; G.tempo = 28 + G.raak * 2.2; piep('goed'); houder.querySelector('#rgP').textContent = G.punten; }
    buf.textContent = G.buf;
  };
  vang.addEventListener('input', e => { if (e.isComposing) return; const v = vang.value; vang.value = ''; for (const c of v) teken(c); });
  const pz = houder.querySelector('#rgPz');
  const pauze = () => { if (G.klaar || G.pauze) return; G.pauze = performance.now(); cancelAnimationFrame(G.raf); pz.hidden = false; houder.querySelector('#rgVerder').focus(); };
  const verder = () => { if (G.klaar || !G.pauze) return; const nu = performance.now(); G.volgende += nu - G.pauze; G.vorige = nu; G.pauze = 0; pz.hidden = true; vang.focus(); G.raf = requestAnimationFrame(stap); };
  houder.querySelector('#rgPauze').onclick = e => { e.stopPropagation(); pauze(); };
  houder.querySelector('#rgVerder').onclick = e => { e.stopPropagation(); verder(); };
  houder.querySelector('#rgVerder').addEventListener('keydown', e => { if (e.key === 'Escape') verder(); });
  vang.addEventListener('keydown', e => { if (e.key === 'Backspace') { G.buf = G.buf.slice(0, -1); buf.textContent = G.buf; } if (e.key === 'Tab') e.preventDefault(); if (e.key === 'Escape') { e.preventDefault(); pauze(); } });
  const knop = houder.querySelector('#rgFocus');
  vang.addEventListener('blur', () => { if (!G.klaar && !G.pauze) knop.hidden = false; });
  vang.addEventListener('focus', () => { knop.hidden = true; });
  houder.querySelector('.regen').addEventListener('click', () => { if (!G.pauze) vang.focus(); });
  const losAf = losToetsenbord(vang, () => !G.klaar && !G.pauze, teken, () => { G.buf = G.buf.slice(0, -1); buf.textContent = G.buf; });
  TYP = { stop: () => { G.klaar = true; losAf(); cancelAnimationFrame(G.raf); }, verwerk: c => { if (!G.pauze) teken(c); }, G, pauze, verder, rustig };
  vang.focus(); G.raf = requestAnimationFrame(stap);
}

// ---------- toetsenbordindeling (grote ronde 22-12) ----------
// De app gaat uit van QWERTY. Op AZERTY (België) of QWERTZ (Duitsland) klopt het teken wel, maar wijzen de vingerhint
// en het toetsenbord op het scherm een andere toets aan. We vergelijken de plek van de toets (e.code) met het teken (e.key);
// na drie keer verschil komt één melding. Er wordt niets bewaard of verstuurd.
const INDELING = { mis: 0, gemeld: false };
function indelingAnders(code, key) {
  const m = /^Key([A-Z])$/.exec(code || ''); if (!m || !key || key.length !== 1 || !/[a-z]/i.test(key)) return false;
  return m[1].toLowerCase() !== key.toLowerCase();
}
function indelingMeld() {
  if (INDELING.gemeld || typeof document === 'undefined' || !document.body) return; INDELING.gemeld = true;
  const d = document.createElement('div'); d.className = 'indelingmelding'; d.setAttribute('role', 'status');
  d.innerHTML = '<p><b>Je toetsenbord is geen QWERTY.</b> Typen op Niveau gebruikt de indeling QWERTY. Op jouw toetsenbord liggen sommige letters ergens anders. De vingerhints kloppen daarom niet. ' + tg('Vraag een volwassene om het toetsenbord op "Verenigde Staten (internationaal)" te zetten.', 'Zet het toetsenbord in de instellingen op "Verenigde Staten (internationaal)".') + '</p><button class="knop klein" type="button">Oké</button>';
  d.querySelector('button').onclick = () => d.remove();
  document.body.appendChild(d);
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('keydown', e => {
  if (INDELING.gemeld || e.ctrlKey || e.metaKey || e.altKey) return;
  if (indelingAnders(e.code, e.key)) { if (++INDELING.mis >= 3) indelingMeld(); }
}, true);

/* ===== Schermen ===== */
let SCHERM = 'home', TUSSEN_AF = null;
function ster(vul) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z" fill="' + (vul ? 'var(--goud)' : 'none') + '" stroke="' + (vul ? '#a8800f' : '#c8c4ba') + '" stroke-width="1.6" stroke-linejoin="round"/></svg>'; }
function drieSterren(n) { return '<span class="drie">' + [0, 1, 2].map(i => ster(i < n)).join('') + '</span>'; }
function go(s, a, b) {
  s = gezinBlok(s, a); stopTyp(); SCHERM = s; document.querySelectorAll('.feest').forEach(f => f.remove()); try { aoedeStop(); } catch (e) { }
  window.scrollTo(0, 0); document.body.dataset.scherm = s; document.body.dataset.doelgroep = S.doelgroep || 'po'; profiel(); band('');
  ({ kopen: schKopen, voorpagina: schVoorpagina, niveautoets: schNiveautoets, niveaus: schNiveaus, account: schAccount, docent: schDocent, herhaal: schHerhaal, foutloos: schFoutloos, haas: schHaas, medailles: schMedailles, welkom: schWelkom, home: schHome, les: schLes, oefen: schOefen, opfris: schOpfris, snel: schSnel, regen: schRegen, diploma: schDiploma, certificaat: schCertificaat, houding: schHouding, ouder: schOuder, gezinKoppel: schGezinKoppel, gezinGesloten: schGezinGesloten, installeren: schInstalleren, instap: schInstap, paren: schParen, onderhoud: schOnderhoud, eigen: schEigen, accent: schAccent, echt: schEcht, vakken: schVakken, luister: schLuister, schrijf: schSchrijf, school: schSchool })[s](a, b); opnKnop(s);
}
function profiel() {
  const p = $('#profiel'); if (!p) return;
  const m = $('#menu');
  if (m) m.innerHTML = SCHERM === 'voorpagina' ? '<a href="' + VP.basis + '#apps">De apps</a><a href="#zo-werkt-het" id="menuZo">Zo werkt het</a><a href="' + VP.basis + 'prijzen.html">Prijzen</a><a href="typen-op-school/">Voor scholen</a>' : '';
  const mz = $('#menuZo'); if (mz) mz.onclick = e => { e.preventDefault(); vpNaar('zo-werkt-het'); };
  if (SCHERM === 'voorpagina') { kopBalk(); p.innerHTML = '<a class="kopnavlink" href="' + VP.basis + 'account.html">Inloggen</a><a class="knop oranje kopaanmeld" href="' + VP.basis + 'account.html?aanmelden=1">Aanmelden</a>'; return; }
  p.innerHTML = ''; kopBalk();
}
const app = () => $('#app');
function band(eyb, titel, tekst) { const b = $('#bandhero'); if (!b) return; b.innerHTML = titel ? '<div class="eyb">' + eyb + '</div><h1>' + titel + '</h1>' + (tekst ? '<p>' + tekst + '</p>' : '') : ''; }
function terugKnop(naar) { return '<button class="terug" data-terug="' + (naar || 'home') + '">← Terug</button>'; }
function knoppenTerug() { document.querySelectorAll('[data-terug]').forEach(b => b.onclick = () => go(b.dataset.terug)); }
const geenToetsenbord = () => matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;

function schWelkom() {
  band('Groep 5 tot volwassen', 'Blind typen met tien vingers', 'Stap voor stap alle toetsen leren, sneller worden en je typdiploma halen.');
  // Groep al gekozen in de app (OPN_GROEP 3-14, zie opnapp.js): klas 1 of hoger = middelbare school
  let doel = globalThis.OPN_GROEP >= 9 ? 'vo' : 'po';
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Welkom</span><h1>Typen op Niveau</h1><p class="zacht">Leer typen met tien vingers zonder naar je handen te kijken. Elke les leer je een paar nieuwe toetsen.</p><div class="kiezer doelkies" id="doelkies"><button class="chip knopje' + (doel === 'po' ? ' aan' : '') + '" data-doel="po">Ik zit op de basisschool</button><button class="chip knopje' + (doel === 'vo' ? ' aan' : '') + '" data-doel="vo">Middelbare school of volwassen</button></div><div style="margin-top:14px"><button class="knop groot" id="ok">Start</button></div>' +
    (gezinAan() && !S.school ? '<button class="terug" id="gzWelkom" style="margin-top:8px">Ik heb een koppelcode van mijn ouder</button>' : '') +
    (schoolAan() && !S.school ? '<button class="terug" id="scWelkom" style="margin-top:4px">Ik heb een inlogcode van school</button>' : '') +
    (geenToetsenbord() ? '<div class="melding">Typen leer je op een computer, laptop of Chromebook met een echt toetsenbord. Op een tablet kan het alleen met een los toetsenbord.</div>' : '') + '</div></div>';
  document.querySelectorAll('[data-doel]').forEach(b => b.onclick = () => { doel = b.dataset.doel; document.querySelectorAll('[data-doel]').forEach(x => x.classList.toggle('aan', x === b)); $('#ok').focus(); });
  // geen naam of bijnaam meer (14-12, net als Verkeer): alleen basisschool of middelbare school kiezen
  const ok = () => { S.gestart = true; S.doelgroep = doel; if (doel === 'vo' && S.hulp === 'altijd') S.hulp = 'pauze'; bewaar(); zeg('Hallo!', true); go('home'); };
  $('#ok').onclick = ok; const gzw = $('#gzWelkom'); if (gzw) gzw.onclick = () => go('gezinKoppel'); const scw = $('#scWelkom'); if (scw) scw.onclick = () => go('school'); $('#ok').focus();
}

// ---------- dashboard ----------
function snelheden() { return S.tests.slice(-12); }
function grafiek(lijst) {
  if (lijst.length < 2) return '<p class="klein zacht" style="margin:0">' + (SCHERM === 'ouder' ? 'Na een paar snelheidstests ziet u hier hoe uw kind sneller wordt.' : 'Doe een paar snelheidstests, dan zie je hier hoe je sneller wordt.') + '</p>';
  const max = Math.max(60, ...lijst.map(x => x.apm)) * 1.1, W = 300, H = 110;
  const pt = lijst.map((x, i) => [10 + i * (W - 20) / (lijst.length - 1), H - 12 - (H - 24) * x.apm / max]);
  return '<svg class="grafiek" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Snelheid per test"><polyline points="' + pt.map(p => p.join(',')).join(' ') + '" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>' + pt.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="var(--acc)"><title>' + lijst[i].apm + ' aanslagen per minuut, ' + lijst[i].nk + '% goed</title></circle>').join('') + '<text x="10" y="12" class="gl">' + Math.round(Math.max(...lijst.map(x => x.apm))) + ' apm</text></svg>';
}
// de niveaus met hun lessen en niveautoetsen (op het dashboard en op het scherm Niveaus)
function lessenHtml(vl) {
  let h = '';
  for (const nv of NIVEAUS) {
    const ls = LESSEN.filter(l => l.nv === nv.nr), k = ls.filter(l => lesKlaar(l.id)).length;
    const open = niveauOpen(nv.nr), vg = niveauVaardigheid(nv.nr), nt = NIVEAUTOETS[nv.nr];
    h += '<div class="kaart niveau' + (open ? '' : ' dicht') + '"><h3><span class="nr">' + (open ? nv.nr : '🔒') + '</span>' + esc(nv.naam) + '<span class="sp"></span><span class="zacht klein">' + (isVO() ? 'deel ' + nv.nr : esc(nv.groep)) + '</span></h3>' +
      '<div class="vaardig"><span class="klein zacht">Lessen ' + k + '/' + ls.length + '</span><div class="balk"><i class="s3" style="width:' + (100 * k / ls.length) + '%"></i></div><span class="klein zacht">Vaardigheid ' + vg + '%</span><div class="balk"><i class="vg" style="width:' + vg + '%"></i></div></div><div class="lessen">' +
      ls.map(l => { const lo = lesOpen(l.id); return '<button class="les' + (lesKlaar(l.id) ? ' gehaald' : '') + (vl && vl.id === l.id && lo ? ' volgende' : '') + (lo ? '' : ' dicht') + '" data-les="' + l.id + '"' + (lo ? '' : ' aria-disabled="true"') + '><small>Les ' + (l.i + 1) + '</small><b>' + esc(l.naam) + '</b>' + (lesKlaar(l.id) ? drieSterren(lesSterren(l.id)) : '<span class="zacht klein">' + (!lo ? '🔒 nog op slot' : l.sneltoets ? 'sneltoetsen' : leesSteun() ? 'doel 90% goed' : 'doel ' + l.doel + ' apm') + '</span>') + '</button>'; }).join('') +
      (nt ? '<button class="les nt' + (ntGehaald(nv.nr) ? ' gehaald' : '') + (ntOpen(nv.nr) ? '' : ' dicht') + '" data-nt="' + nv.nr + '"><small>Niveautoets</small><b>' + tg('Speel niveau ' + (nv.nr + 1) + ' vrij', 'Toets deel ' + nv.nr) + '</b><span class="zacht klein">' + (ntGehaald(nv.nr) ? '✓ gehaald · ' + S.nt[nv.nr].apm + ' apm' : ntOpen(nv.nr) ? 'blind · ' + nt.apm + ' apm, ' + nt.nk + '% goed' : '🔒 na alle lessen') + '</span></button>' : '') + '</div></div>';
  }
  return h;
}
function schHome() {
  if (!begonnen()) { go('welkom'); return; }
  const d = vandaag(), gedaan = Math.min(3, S.dag[d] || 0), vl = volgendeLes(), klaar = LESSEN.filter(l => lesKlaar(l.id)).length;
  const best = S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : 0;
  const due = teHerhalen(), med = MEDAILLES.filter(m => S.medailles[m.id]);
  band(tg('Jouw typcursus', 'Typen op Niveau'), S.naam ? tg('Hallo ' + esc(S.naam) + '!', 'Welkom terug, ' + esc(S.naam)) : tg('Hallo!', 'Welkom terug'), vl ? 'Je bent bij les ' + (vl.i + 1) + ' van ' + LESSEN.length + '. Kijk naar het scherm, niet naar je handen.' : tg('Je hebt alle lessen gehaald. Ga voor je typdiploma!', 'Alle lessen gehaald. Tijd voor het eindexamen.'));
  let h = '<div class="wrap"><div class="dash"><div>';
  if (vl && !lesOpen(vl.id)) { const nt = NIVEAUTOETS[vl.nv - 1]; h += '<div class="kaart verder"><div><span class="eyebrow">' + tg('Speel niveau ' + vl.nv + ' vrij', 'Volgende stap') + '</span><h2>Niveautoets ' + nt.nv + ': ' + esc(NIVEAUS[nt.nv - 1].naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">Zonder toetsenbord op het scherm · ' + nt.apm + ' aanslagen per minuut en ' + nt.nk + '% goed</p></div><button class="knop oranje groot" data-nt="' + nt.nv + '">Start de toets</button></div>'; }
  else if (vl) h += '<div class="kaart verder"><div><span class="eyebrow">Verder met</span><h2>Les ' + (vl.i + 1) + ': ' + esc(vl.naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">' + esc(NIVEAUS[vl.nv - 1].naam) + (vl.nieuw.trim() ? ' · nieuwe toetsen: ' + [...vl.nieuw].filter(c => c !== ' ').map(c => c === '\n' ? 'Enter' : c).join(' ') : '') + '</p></div><button class="knop oranje groot" data-les="' + vl.id + '">Start de les</button></div>';
  h += planHtml() + onderhoudHtml() + instapHtml();
  if (!klaar) h += '<div class="kaart houdingtip"><b>Eerst goed zitten.</b> Voeten plat op de grond, rug tegen de leuning, scherm recht voor je. <button class="terug" id="naarHouding">Zo zit je goed →</button></div>';
  h += '<div class="sectie">De lessen <small>' + klaar + ' van ' + LESSEN.length + ' gehaald</small></div><div class="niveaus">';
  h += lessenHtml(vl);
  h += '</div><div class="sectie">' + tg('Diploma\'s', 'Certificaten') + '</div><div class="diplomas">' + DIPLOMAS.map(dp => { const g = S.diplomas[dp.id], open_ = lesKlaar(dp.na); return '<button class="diploma' + (g ? ' gehaald' : '') + '" data-dipl="' + dp.id + '"><b>' + dpNaam(dp) + '</b><span class="klein zacht">' + esc(dpUitleg(dp)) + '</span><span class="klein">' + (g ? 'Gehaald op ' + new Date(g.t).toLocaleDateString('nl-NL') + ' · ' + g.apm + ' apm' : dpApm(dp) + ' aanslagen per minuut, ' + dp.nk + '% goed' + (open_ ? '' : ' · na les ' + (LES[dp.na].i + 1))) + '</span>' + (g ? '<span class="stempel">GEHAALD</span>' : '') + '</button>'; }).join('') + '</div>';
  h += '</div><aside class="zij">' +
    '<div class="kaart"><span class="eyebrow">Trainingen</span><div class="oefenrij"><button class="spel hoofd" id="naarSlim"><b>Slim oefenen</b><span>De toetsen die jij nog lastig vindt</span></button><button class="spel" id="naarHerhaal"><b>Herhalingsronde' + (due.length ? ' <span class="teller">' + due.length + '</span>' : '') + '</b><span>' + (due.length ? due.length + ' toetsen zijn toe aan herhaling' : 'Houd vast wat je al kunt') + '</span></button><button class="spel" id="naarFoutloos"><b>Foutloos typen</b><span>' + FOUTLOOS_DOEL + ' regels zonder één fout</span></button><button class="spel" id="naarHaas"><b>Snelheidstrainer</b><span>' + tg('Race tegen de haas', 'Houd het tempo bij') + '</span></button><button class="spel" id="naarSnel"><b>Snelheidstest</b><span>Eén minuut zo snel en goed mogelijk</span></button><button class="spel" id="naarRegen"><b>Woordenregen</b><span>Typ de vallende woorden' + (S.regen ? ' · record ' + S.regen : '') + '</span></button>' +
      (lpBekend().length >= 3 ? '<button class="spel" id="naarParen2"><b>Letterparen</b><span>ij, ui, oe, sch en meer</span></button>' : '') +
      (luisterOpen() ? '<button class="spel" id="naarLuister"><b>Luistertypen</b><span>Hoor een zin en typ hem</span></button>' : '') +
      (schrijfOpen() ? '<button class="spel" id="naarSchrijf"><b>Zelf schrijven</b><span>Twee minuten over een onderwerp</span></button>' : '') +
      (vakOpen() ? '<button class="spel" id="naarVakken"><b>Typen in de vakken</b><span>Teksten uit rekenen, taal, topo en meer</span></button>' : '') +
      (echtOpen() ? '<button class="spel" id="naarEcht"><b>Echt typen</b><span>Fouten zelf verbeteren</span></button>' : '') +
      (accentOpen() ? '<button class="spel" id="naarAccent"><b>Accenten en trema</b><span>één, café, België</span></button>' : '') +
      (eigenOpen() ? '<button class="spel" id="naarEigen"><b>Eigen tekst</b><span>' + tg('Je spreekbeurt of werkstuk', 'Een tekst van jezelf') + '</span></button>' : '') + '</div></div>' +
    '<div class="kaart"><span class="eyebrow">Jouw snelheid</span><div class="pctrij" style="margin:6px 0"><b>' + best + '</b><span class="zacht">aanslagen per minuut (record)</span></div>' + grafiek(snelheden()) + '</div>' +
    '<div class="kaart"><span class="eyebrow">Jouw toetsen</span><p class="klein zacht" style="margin:6px 0 8px">Hoe voller de toets, hoe beter je hem kent. Een stip: tijd om te herhalen.</p><div id="vaardigKaart"></div></div>' + parenHtml() +
    '<div class="kaart"><span class="eyebrow">' + tg('Medailles', 'Prestaties') + '</span><p style="margin:6px 0 8px"><b>' + med.length + '</b> van de ' + MEDAILLES.length + tg(' medailles', ' behaald') + '</p><div class="medrij">' + med.slice(-6).map(m => '<span class="med" title="' + esc(medailleNaam(m)) + '">' + medIcoon(m) + '</span>').join('') + '</div><button class="terug" id="naarMed">Bekijk alles →</button></div>' +
    opWegNaar() + filmLijstHtml() + '<div class="kaart"><span class="eyebrow">Jouw oefendagen</span><p style="margin:6px 0 4px">' + (dagenGeoefend() > 1 ? 'Je hebt al op <b>' + dagenGeoefend() + ' dagen</b> getypt.' : 'Kort en vaak oefenen werkt het best.') + '</p>' + dagdoelHtml() + '</div>' +
    '<div class="kaart"><span class="eyebrow">Typ-sterren</span><div class="sterren" style="margin:8px 0">' + Array.from({ length: 10 }, (_, i) => ster(i < S.sterren % 10 || (S.sterren && S.sterren % 10 === 0))).join('') + '</div><p class="klein zacht" style="margin:0">' + S.meter + ' van de ' + PER_STER + ' punten tot je volgende ster.</p></div>' +
    '<div class="kaart"><span class="eyebrow">Toetsenbord op het scherm</span><p class="klein zacht" style="margin:6px 0 8px">Hoe minder je kijkt, hoe beter je blind leert typen.</p><div class="kiezer" id="hulpkies">' + [['altijd', 'Altijd'], ['pauze', 'Als ik twijfel'], ['nooit', 'Nooit']].map(([k, n]) => '<button class="chip knopje' + (S.hulp === k ? ' aan' : '') + '" data-hulp="' + k + '">' + n + '</button>').join('') + '</div></div>' +
    '</aside></div></div>';
  app().innerHTML = h; filmKnoppen(); filmsLaden();
  opfrisKaart();
  document.querySelectorAll('[data-les]').forEach(b => b.onclick = () => { piep('tik'); go('les', b.dataset.les); });
  document.querySelectorAll('[data-dipl]').forEach(b => b.onclick = () => go('diploma', b.dataset.dipl));
  document.querySelectorAll('[data-hulp]').forEach(b => b.onclick = () => { S.hulp = b.dataset.hulp; bewaar(); go('home'); });
  vaardigKaart($('#vaardigKaart'));
  document.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => go('niveautoets', +b.dataset.nt));
  $('#naarHerhaal').onclick = () => go('herhaal'); $('#naarFoutloos').onclick = () => go('foutloos'); $('#naarHaas').onclick = () => go('haas'); $('#naarMed').onclick = () => go('medailles');
  $('#naarSlim').onclick = () => go('oefen'); $('#naarSnel').onclick = () => go('snel'); $('#naarRegen').onclick = () => go('regen');
  const nh = $('#naarHouding'); if (nh) nh.onclick = () => go('houding');
  for (const [id, sch] of [['naarInstap', 'instap'], ['naarParen', 'paren'], ['naarParen2', 'paren'], ['naarWeek', 'onderhoud'], ['naarEigen', 'eigen'], ['naarAccent', 'accent'], ['naarEcht', 'echt'], ['naarVakken', 'vakken'], ['naarLuister', 'luister'], ['naarSchrijf', 'schrijf']]) { const b = document.getElementById(id); if (b) b.onclick = () => go(sch); }
}

// ---------- les ----------
function schLes(id) {
  const l = LES[id], nv = NIVEAUS[l.nv - 1], nieuw = [...l.nieuw].filter(c => c !== ' ');
  if (!lesOpen(id)) {
    const vl = volgendeLes(), ntv = vl && NIVEAUTOETS[vl.nv - 1], viaToets = vl && !lesOpen(vl.id) && ntv;
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Les ' + (l.i + 1) + '</span><h1>' + esc(l.naam) + '</h1></div></div><div class="kaart"><p class="groot">🔒 Deze les is nog op slot.</p><p class="zacht">' + (viaToets ? 'Haal eerst niveautoets ' + ntv.nv + '. Dan speel je het volgende niveau vrij.' : 'Haal eerst de lessen ervoor. Zo leer je de toetsen in de goede volgorde.') + '</p><div class="rij">' + (viaToets ? '<button class="knop oranje" data-nt="' + ntv.nv + '">Naar niveautoets ' + ntv.nv + '</button>' : vl ? '<button class="knop oranje" id="naarVl">Naar les ' + (vl.i + 1) + '</button>' : '') + '</div></div></div>';
    knoppenTerug(); const nb = $('#naarVl'); if (nb) nb.onclick = () => go('les', vl.id);
    document.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => go('niveautoets', +b.dataset.nt));
    return;
  }
  let h = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Niveau ' + nv.nr + ' · ' + esc(nv.naam) + ' · les ' + (l.i + 1) + '</span><h1>' + esc(l.naam) + '</h1></div></div>' +
    '<div class="kaart lesintro"><p class="groot">' + esc(l.tip) + ' <button class="chip knopje leesvoor" id="tipVoor" aria-label="Lees de tip voor">🔊 Lees voor</button></p>' +
    (nieuw.length ? '<div class="nieuwe' + (nieuw.length > 4 ? ' veel' : '') + '">' + nieuw.map(c => '<div class="nt"><span class="toets groot ' + VKLEUR[vingerVan(c)] + '">' + (c === '\n' ? 'Enter' : esc(c)) + '</span>' + (nieuw.length > 4 ? '' : '<span class="klein">' + esc(VINGERS[vingerVan(c)]) + (shiftVoor(c) ? ' + Shift' : '') + '</span>') + '</div>').join('') + '</div>' : '') +
    (l.sneltoets ? '' : '<div class="typhulp">' + toetsenbordHTML(l.id === 'l1' ? ['f', 'j', ' '] : nieuw.map(c => TEKEN[c] ? TEKEN[c].k : c)) + handenSVG() + '</div>') +
    (l.id === 'l1' ? '<div class="melding" style="margin-top:12px">Leg je vingers op de thuisrij: links op <b>a s d f</b>, rechts op <b>j k l ;</b>. Je duimen rusten op de spatiebalk. <button class="terug" id="naarHouding">Zo zit je goed →</button></div>' : '') +
    (l.id !== 'l1' && S.ergo !== vandaag() ? ergoKaart() : '') +
    filmBijLes(id) + '<div class="rij" style="margin-top:16px"><button class="knop oranje groot" id="lesStart">Start de les</button>' + (lesKlaar(id) && S.les[id].instap ? '<span class="zacht klein">Overgeslagen door de instaptoets.</span>' : lesKlaar(id) ? '<span class="zacht klein">Je beste resultaat: ' + drieSterren(lesSterren(id)) + ' ' + (S.les[id].apm || '') + (l.sneltoets ? '' : ' apm') + '</span>' : '<span class="zacht klein">' + (l.sneltoets ? 'Doel: ' + Math.ceil(SNELTOETSEN.length * 0.9) + ' van de ' + SNELTOETSEN.length + ' in één keer goed' : leesSteun() ? 'Doel voor de lestoets: 90% goed, in je eigen tempo' : 'Doel voor de lestoets: ' + l.doel + ' aanslagen per minuut en 90% goed') + '</span>') + '</div></div></div>';
  app().innerHTML = h; knoppenTerug(); filmKnoppen(); filmsLaden();
  const nh = $('#naarHouding'); if (nh) nh.onclick = () => go('houding');
  ergoKnoppen();
  const plek = lesPlek(id);
  if (plek) { const k = $('#lesStart'); k.textContent = 'Verder bij stap ' + (plek.n + 1); k.insertAdjacentHTML('afterend', '<button class="knop zacht" id="lesOpnieuw">Opnieuw beginnen</button>'); $('#lesOpnieuw').onclick = () => { lesPlekWeg(); lesStap(id, lesStappen(id), 0); }; }
  // kwaliteitsronde 14-12: de tip van de les wordt voorgelezen met Aoede
  const tv = $('#tipVoor'); if (tv) tv.onclick = () => { try { aoedeOntgrendel(); aoedeStop(); aoedeLees([{ taal: 'nl', t: uitspraak(l.tip) }], { tempo: .92, aoedeTempo: 1, stem: () => STEM }); } catch (e) { } };
  $('#lesStart').onclick = () => plek ? lesStap(id, plek.stappen, plek.n) : lesStap(id, lesStappen(id), 0);
  if (l.id === 'l1') markeer(app(), 'f', true);
}
function stapBalk(stappen, nu) { return '<div class="stappen">' + stappen.map((s, i) => '<span class="' + (i < nu ? 'ok' : i === nu ? 'nu' : '') + '">' + esc(s.titel) + '</span>').join('') + '</div>'; }
// ronde 12: verder waar je bleef. Alleen op dit apparaat (niet in de voortgang, niet naar de server), een dag geldig.
const PLEK_SLEUTEL = 'typen-lesplek';
function lesPlek(id) { try { const p = JSON.parse(localStorage.getItem(PLEK_SLEUTEL) || 'null'); if (p && p.id === id && p.n > 0 && Array.isArray(p.stappen) && p.n < p.stappen.length && Date.now() - p.t < 864e5) return p; } catch (e) { } return null; }
function lesPlekBewaar(id, stappen, n) { try { localStorage.setItem(PLEK_SLEUTEL, JSON.stringify({ id, n, stappen, t: Date.now() })); } catch (e) { } }
function lesPlekWeg() { try { localStorage.removeItem(PLEK_SLEUTEL); } catch (e) { } }
let LAATSTE_TEKST = '';
function lesStap(id, stappen, n) {
  const l = LES[id], st = stappen[n]; LAATSTE_TEKST = st.tekst || '';
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">Les ' + (l.i + 1) + ' · ' + esc(l.naam) + '</span><h2>' + esc(st.titel) + '</h2></div></div>' + stapBalk(stappen, n) + '<div id="typ"></div></div>';
  $('#stop').onclick = () => go('les', id);
  const verder = r => {
    kijkBewaar(r);
    if (st.soort === 'toets') { lesPlekWeg(); lesEinde(id, r); return; }
    punten(Math.round(r.tekens / 10));
    // kijkmeter: veel aarzelingen bij bekende toetsen? Dan komt er één blindronde bij, zonder toetsenbord op het scherm
    let blind = false;
    if (!st.blind && kijkVeel(r) && !stappen.some(x => x.blind)) { stappen.splice(n + 1, 0, { soort: 'typ', titel: 'Blindronde', blind: true, tekst: blindRondeTekst(id, r.kijkToetsen) }); blind = true; }
    lesPlekBewaar(id, stappen, n + 1);
    tussenstand(r, () => lesStap(id, stappen, n + 1), () => lesStap(id, stappen, n));
    if (l.i === 0 && stappen[n + 1] && stappen[n + 1].soort === 'toets') { const m = document.createElement('p'); m.className = 'melding'; m.textContent = 'Goed bezig, nog één stukje!'; const tv = document.querySelector('.tussen .rij'); if (tv) tv.before(m); }
    if (blind) { const m = document.createElement('p'); m.className = 'melding blindmelding'; m.textContent = 'Er komt nu een blindronde: typ zonder toetsenbord op het scherm. Je vingers weten de weg.'; const tv = document.querySelector('.tussen .rij'); if (tv) tv.before(m); }
  };
  if (st.soort === 'sneltoets') sneltoetsSessie($('#typ'), st.items, r => lesEinde(id, r));
  else typSessie($('#typ'), st.tekst, { soort: 'les', domein: lesDomein(l), hulp: st.blind ? 'nooit' : st.soort === 'toets' && S.hulp === 'altijd' && l.nv >= 3 ? 'pauze' : S.hulp, klaar: verder, stop: () => go('les', id) });
}
function tussenstand(r, verder, opnieuw) {
  const vak = document.createElement('div'); vak.className = 'tussen kaart';
  vak.innerHTML = '<div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed</span></div></div><p class="zacht klein" style="margin:0">' + (r.nk >= 95 ? 'Heel netjes!' : r.nk >= 90 ? 'Goed zo.' : 'Rustig aan: liever goed dan snel.') + '</p>' + kijkHtml(r) + '<div class="rij"><button class="knop" id="tsVerder">Verder (Enter)</button><button class="knop zacht" id="tsOpnieuw">Nog een keer</button></div>';
  $('#typ').appendChild(vak);
  let weg = false;
  const af = () => { weg = true; document.removeEventListener('keydown', kb); };
  const kb = e => { if (e.key === 'Enter') { if (document.querySelector('.feest')) return; e.preventDefault(); af(); verder(); } };   // een open melding (pauze, medaille) vangt Enter eerst
  setTimeout(() => { if (!weg && vak.isConnected) document.addEventListener('keydown', kb); }, 250);
  TUSSEN_AF = af;
  $('#tsVerder').onclick = () => { if (document.querySelector('.feest.pauze')) return; af(); verder(); };
  $('#tsOpnieuw').onclick = () => { af(); opnieuw(); };
  if (!document.querySelector('.feest')) $('#tsVerder').focus();
}
function lesEinde(id, r) {
  const l = LES[id]; if (!l.sneltoets) foutenbank(r.lastig);
  // sneltoetsen: nauwkeurigheid telt, snelheid niet
  const uit = l.sneltoets ? (() => { const o = S.les[id] || (S.les[id] = { ok: false, st: 0, apm: 0, nk: 0, n: 0 }); o.n++; o.nk = Math.max(o.nk, r.nk); const g = r.nk >= 90; const st = !g ? 0 : r.nk >= 100 ? 3 : r.nk >= 95 ? 2 : 1; const nieuw = g && !o.ok; if (g) o.ok = true; o.st = Math.max(o.st, st); gezinEvent({ t: 'les', les: id, apm: 0, nk: r.nk, ok: g }); bewaar(); return { gehaald: g, st, nieuw }; })() : lesResultaat(id, r);
  punten(uit.gehaald ? 20 + uit.st * 10 : 5); rondeKlaar();
  const vl = LESSEN[l.i + 1], rem = noodremLes(id, uit.gehaald);
  // kwaliteitsronde 28-12: "Bijna!" alleen als het echt bijna is (minstens 90% van het doel); na drie mislukte pogingen een tussendoel
  const bijna = !uit.gehaald && r.nk >= 85 && (l.sneltoets || leesSteun() || r.apm >= 0.9 * l.doel), td = uit.gehaald ? null : tussendoelLes(id, r);
  const reden = uit.gehaald ? '' : r.nk < 90 ? (l.sneltoets ? 'Je had ' + r.nk + '% in één keer goed. Oefen de combinaties die je miste.' : 'Je had ' + r.nk + '% goed. Probeer rustiger te typen, dan maak je minder fouten.') : bijna ? 'Je typte ' + r.apm + ' aanslagen per minuut. Het doel is ' + l.doel + '. Oefen nog een keer, je komt er bijna!' : 'Je typte ' + r.apm + ' aanslagen per minuut. Het doel is ' + l.doel + '. Elke keer dat je oefent, worden je vingers sneller.';
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde ' + (uit.gehaald ? 'gehaald' : '') + '"><span class="eyebrow">Les ' + (l.i + 1) + ' · ' + esc(l.naam) + '</span><h1>' + (uit.gehaald ? 'Les gehaald!' : td && td.gehaald ? 'Tussendoel gehaald!' : bijna ? 'Bijna!' : 'Nog niet gehaald') + '</h1>' + (uit.gehaald ? drieSterren(uit.st) : '') +
    '<div class="cijfers">' + (l.sneltoets ? '' : '<div><b>' + r.apm + '</b><span>aanslagen per minuut' + wpmZin(r.apm) + '</span></div>') + '<div><b>' + r.nk + '%</b><span>goed</span></div></div>' +
    (td ? td.html : '') + (rem ? rem.html : reden ? '<p>' + esc(reden) + '</p>' : '<p class="zacht">' + (uit.st < 3 ? (l.sneltoets ? 'Alles in één keer goed geeft drie sterren.' : leesSteun() ? 'Drie sterren? Typ 98% goed.' : 'Drie sterren? Typ 98% goed en ' + Math.round(l.doel * 1.3) + ' aanslagen per minuut.') : 'Perfect, drie sterren!') + '</p>') +
    (l.sneltoets ? '' : lastigHtml(r)) + (l.sneltoets ? '' : kijkHtml(r)) + (uit.gehaald ? '' : filmHulpHtml(id)) + '<div class="rij" style="justify-content:center">' + (uit.gehaald && vl ? '<button class="knop oranje groot" id="volg">Naar les ' + (vl.i + 1) + '</button>' : '') + (rem ? rem.knop : '') + '<button class="knop ' + (uit.gehaald || rem ? 'zacht' : 'oranje groot') + '" id="nog">Les opnieuw</button><button class="knop zacht" id="thuis">Naar het overzicht</button></div></div></div>';
  if (uit.gehaald) { piep('goed'); zeg(uit.nieuw ? 'Les gehaald. Goed gedaan!' : 'Goed gedaan!'); }
  const v = $('#volg'); if (v) v.onclick = () => go('les', vl.id);
  $('#nog').onclick = () => go('les', id); $('#thuis').onclick = () => go('home');
  const ol = $('#oefLastig'); if (ol) ol.onclick = () => go('oefen', r.lastig, id);
  const nr = $('#noodrem'); if (nr && rem) nr.onclick = rem.klik;
  if (uit.gehaald && vl && !lesOpen(vl.id) && v) { v.textContent = 'Naar niveautoets ' + l.nv; v.onclick = () => go('niveautoets', l.nv); }
  meldKnop($('.einde'), LAATSTE_TEKST, id);
  sterFeest(); checkMedailles();
}
function sterFeest() {
  if (!STERWACHT) return; STERWACHT = 0; piep('ster');
  const f = document.createElement('div'); f.className = 'feest'; f.innerHTML = '<div class="kaart"><span class="eyebrow">Nieuwe ster</span>' + ster(1) + '<h2>Je hebt nu ' + S.sterren + ' typ-sterren!</h2><button class="knop" id="fv">Verder</button></div>';
  document.body.appendChild(f); $('#fv').onclick = () => f.remove(); $('#fv').focus();
}

// ---------- slim oefenen, snelheidstest, woordenregen ----------
// ronde 9: na een les de lastige toetsen tonen, met de vinger erbij en een knop om ze meteen te oefenen
// Frustratie-noodrem (platformadvies 12-12, V5; zoals de leermotor van de andere vakken): twee keer achter elkaar een les
// niet gehaald? Dan niet nóg een keer dezelfde les als eerste knop, maar eerst iets wat het kind al kan: de vorige gehaalde
// les, of anders een minuut de lastige toetsen. De les blijft gewoon open; er wordt niets geblokkeerd of afgepakt.
function noodremLes(id, gehaald) {
  const o = S.les[id]; if (!o) return null;
  if (gehaald) { if (o.mr || o.td) { delete o.mr; delete o.td; bewaar(); } return null; }
  // kwaliteitsronde 28-12: de telling loopt door tot de les gehaald is, zodat het kind na de tweede keer steeds "Even iets anders" ziet en niet weer "Bijna!"
  o.mr = (o.mr || 0) + 1; bewaar(); if (o.mr < 2 || (typeof gratisModus === 'function' && gratisModus())) return null;   // proefles: geen knop naar een betaald scherm
  const l = LES[id], terug = [...LESSEN].slice(0, l.i).reverse().find(x => lesKlaar(x.id));
  if (o.mr === 2) gezinEvent({ t: 'signaal', soort: 'noodrem', les: id });
  const html = '<p><b>Even iets anders.</b> Deze les lukt nu ' + (o.mr === 2 ? 'twee keer' : 'een paar keer') + ' niet. Dat hoort bij leren: je vingers hebben tijd nodig. ' + (terug ? 'Typ eerst les ' + (terug.i + 1) + ', die kun je al. Daarna gaat deze les vaak beter.' : 'Oefen eerst een minuut je lastige toetsen. Daarna gaat deze les vaak beter.') + '</p>';
  return { html, knop: '<button class="knop oranje groot" id="noodrem">' + (terug ? 'Eerst les ' + (terug.i + 1) : 'Oefen je lastige toetsen') + '</button>', klik: () => terug ? go('les', terug.id) : go('oefen') };
}
// kwaliteitsronde 28-12: vanaf de derde mislukte poging een tussendoel, zodat ook een kind dat het lestempo nog niet haalt een succes heeft.
// Het tussendoel telt niet als les gehaald; daarna geldt weer het gewone doel.
function tussendoelLes(id, r) {
  const o = S.les[id], l = LES[id]; if (!o || (o.mr || 0) < 3 || o.td) return null;
  const opApm = !l.sneltoets && !leesSteun() && r.nk >= 90;
  const doel = opApm ? Math.round(l.doel * 0.8) : 85, waarde = opApm ? r.apm : r.nk;
  const tekst = opApm ? doel + ' aanslagen per minuut met 90% goed' : doel + '% goed';
  if (waarde >= doel) {
    o.td = true; bewaar(); piep('goed'); zeg('Tussendoel gehaald. Goed gedaan!');
    return { gehaald: true, html: '<p><b>Je haalde je tussendoel: ' + tekst + '.</b> Dat is een echte stap vooruit. Het doel van de les is ' + (opApm ? l.doel + ' aanslagen per minuut' : '90% goed') + '.</p>' };
  }
  return { gehaald: false, html: '<p><b>Jouw tussendoel: ' + tekst + '.</b> Haal je dat, dan ben je al een flink stuk op weg.</p>' };
}
function lastigHtml(r) {
  if (!r.lastig || !r.lastig.length) return r.nk === 100 ? '<p class="lastig zacht">Geen lastige toetsen. Knap!</p>' : '';
  return '<div class="lastig"><p><b>Lastige toetsen in deze les</b></p><ul>' + r.lastig.map(k => '<li><span class="kbd v' + vingerVan(k) + '">' + esc(k) + '</span> ' + VINGERS[vingerVan(k)] + '</li>').join('') +
    '</ul><button class="knop zacht" id="oefLastig">Oefen deze toetsen (1 minuut)</button></div>';
}
function schOefen(lastig, terugLes) {
  if (Array.isArray(lastig) && lastig.length) return schOefenLastig(lastig, terugLes);
  const { zwak, tekst } = slimTekst(typeof opnSlimTekens === 'function' ? opnSlimTekens(140) : 140);
  band('Extra oefenen', 'Slim oefenen', 'Je oefent de toetsen die jij nog lastig vindt: ' + zwak.map(c => c === ' ' ? 'spatie' : c).join(' ') + '.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Slim oefenen</span><h2>Lastige toetsen: ' + zwak.map(c => '<span class="kbd">' + esc(c) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'slim', klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('oefen'), () => go('oefen')); $('#tsVerder').textContent = 'Nog een rondje (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; $('#tsOpnieuw').onclick = () => go('home'); opnSlimNaTyp(false); sterFeest(); checkMedailles(); }, stop: () => go('home') });
}
// ronde 13: opfrissen na een pauze. Na 7 dagen of meer zonder oefenen eerst een rondje van 2 minuten met je eigen lastige toetsen.
// Overslaan wordt alleen voor deze sessie onthouden; er wordt niets extra's bewaard.
function dagenNietGeoefend() {
  const d = Object.keys(S.tijd || {}).filter(k => S.tijd[k] > 0 && k < vandaag()).sort().pop();
  if (!d || (S.tijd || {})[vandaag()]) return 0;
  const [j, m, dg] = d.split('-').map(Number), nu = new Date();
  return Math.round((new Date(nu.getFullYear(), nu.getMonth(), nu.getDate()) - new Date(j, m - 1, dg)) / 864e5);
}
function opfrisKaart() {
  let weg = false; try { weg = sessionStorage.getItem('typen-opfris-weg') === vandaag(); } catch (e) { }
  if (weg || dagenNietGeoefend() < 7) return;
  const w = document.querySelector('#app .wrap'); if (!w) return;
  w.insertAdjacentHTML('afterbegin', '<div class="kaart opfris"><span class="eyebrow">Welkom terug</span><h2>Even opfrissen?</h2><p>Je hebt een tijdje niet getypt. Met 2 minuten oefenen op jouw lastige toetsen zitten je vingers weer goed.</p><div class="rij"><button class="knop oranje" id="opfrisStart">Opfrissen (2 minuten)</button><button class="knop zacht" id="opfrisWeg">Overslaan</button></div></div>');
  $('#opfrisStart').onclick = () => go('opfris');
  $('#opfrisWeg').onclick = () => { try { sessionStorage.setItem('typen-opfris-weg', vandaag()); } catch (e) { } const k = document.querySelector('.opfris'); if (k) k.remove(); };
}
function schOpfris() {
  const { zwak, tekst } = slimTekst(400), vl = volgendeLes();
  band('Welkom terug', 'Even opfrissen', 'Twee minuten met jouw lastige toetsen: ' + zwak.map(c => c === ' ' ? 'spatie' : c).join(' ') + '.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Opfrissen</span><h2>Twee minuten opwarmen</h2></div></div><p class="zacht">De klok start bij je eerste letter. Rustig aan: liever goed dan snel.</p><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'slim', seconden: 120, klaar: r => { punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => vl ? go('les', vl.id) : go('home'), () => go('opfris')); $('#tsVerder').textContent = vl ? 'Naar les ' + (vl.i + 1) + ' (Enter)' : 'Naar het overzicht (Enter)'; $('#tsOpnieuw').textContent = 'Nog een keer'; checkMedailles(); }, stop: () => go('home') });
}
function schOefenLastig(lastig, terugLes) {
  const tekst = mix(mijnTekens(), lastig.join(''), 80), terug = () => terugLes ? go('les', terugLes) : go('home');
  band('Extra oefenen', 'Lastige toetsen', 'Je oefent de toetsen die in je les vaak fout gingen: ' + lastig.join(' ') + '.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Oefen deze toetsen</span><h2>Lastige toetsen: ' + lastig.map(c => '<span class="kbd">' + esc(c) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), tekst, { soort: 'slim', klaar: r => { planGedaan(lastig); punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, terug, () => go('oefen', lastig, terugLes)); $('#tsVerder').textContent = terugLes ? 'Terug naar de les (Enter)' : 'Naar het overzicht (Enter)'; $('#tsOpnieuw').textContent = 'Nog een rondje'; checkMedailles(); }, stop: terug });
}
function schSnel() {
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Snelheidstest</span><h2>Eén minuut typen</h2></div></div><p class="zacht">De klok start zodra je de eerste letter typt. Typ zo snel als je kunt, maar maak zo min mogelijk fouten.</p><div id="typ"></div></div>';
  knoppenTerug();
  typSessie($('#typ'), snelTekst(60), { soort: 'snel', seconden: 60, hulp: S.hulp === 'altijd' ? 'pauze' : S.hulp, klaar: r => {
    const rec = !S.tests.length || r.apm > Math.max(...S.tests.map(x => x.apm));
    S.tests.push({ id: Date.now().toString(36), t: Date.now(), apm: r.apm, nk: r.nk }); S.tests = S.tests.slice(-100); gezinEvent({ t: 'snel', apm: r.apm, nk: r.nk }); punten(Math.round(r.tekens / 8)); rondeKlaar();
    tussenstand(r, () => go('snel'), () => go('home')); $('#tsVerder').textContent = 'Nog een test (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht';
    if (rec && S.tests.length > 1) { toast('Nieuw record: ' + r.apm + ' aanslagen per minuut!'); piep('ster'); }
    sterFeest(); checkMedailles();
  }, stop: () => go('home') });
}
function schRegen() {
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Spel</span><h2>Woordenregen</h2></div></div><div id="typ"></div></div>';
  knoppenTerug();
  regenSpel($('#typ'), r => {
    punten(Math.round(r.punten / 20)); rondeKlaar();
    const v = document.createElement('div'); v.className = 'feest';
    v.innerHTML = '<div class="kaart"><span class="eyebrow">Woordenregen</span><h2>' + r.punten + ' punten</h2><p>Je typte ' + r.woorden + ' woorden weg.' + (r.punten >= S.regen && r.punten ? ' Dat is je record!' : ' Je record is ' + S.regen + '.') + '</p><div class="rij" style="justify-content:center"><button class="knop" id="rgNog">Nog een keer</button><button class="knop zacht" id="rgThuis">Naar het overzicht</button></div></div>';
    document.body.appendChild(v); $('#rgNog').onclick = () => { v.remove(); go('regen'); }; $('#rgThuis').onclick = () => { v.remove(); go('home'); }; $('#rgNog').focus(); checkMedailles();
  });
}

// ---------- diploma ----------
// examen: eigen examenteksten (examen.js), nooit teksten uit de lessen
function diplomaTekst(dp) { return examenTekst(dp.id, dp.minuten * dp.apm * 2); }
function schDiploma(id, proef) {
  const dp = DIPLOMAS.find(x => x.id === id), g = S.diplomas[id], open_ = lesKlaar(dp.na);
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Diploma-examen</span><h1>' + dpNaam(dp) + '</h1></div></div><div class="kaart"><p>' + esc(dpUitleg(dp)) + '</p><ul class="eisen"><li>Je typt ' + dp.minuten + ' minuten een tekst over.</li><li>Het toetsenbord op het scherm is verborgen: je typt blind.</li>' + (dp.id === 'C' ? '<li>Typ je een fout? Dan wordt de letter rood en typ je door. Verbeter hem met <span class="kbd">Backspace</span> (⌫). Een fout die je verbetert, telt één keer mee bij % goed. Laat je hem staan, dan telt hij dubbel en niet mee voor je snelheid.</li>' : '') + '<li>Je haalt het diploma met minstens <b>' + dpApm(dp) + ' aanslagen per minuut</b> en <b>' + dp.nk + '% goed</b>.</li><li class="zacht">' + (dpAangepast(dp) ? 'Dit is de aangepaste norm van Op Niveau (gewone norm: ' + dp.apm + '). Dat staat ook op je diploma.' : 'Dit is de norm van Op Niveau. Een landelijke norm voor typen bestaat niet.') + '</li></ul>' +
    (open_ ? '' : '<div class="melding">We raden dit examen aan na les ' + (LES[dp.na].i + 1) + ' (' + esc(LES[dp.na].naam) + '). Je mag het wel al proberen.</div>') +
    '<div class="rij" style="margin-top:14px"><button class="knop oranje groot" id="dpStart">Start het examen</button><button class="knop zacht" id="dpProef">Proefexamen</button>' + (schoolAfnameKan() ? '<button class="knop zacht" id="dpKlas">Examen in de klas</button>' : '') + (g ? '<button class="knop zacht" id="dpCert">Bekijk je diploma</button>' : '') + '</div>' +
    '<p class="klein zacht" style="margin:10px 0 0">Een proefexamen gaat precies zo, met een andere tekst. Het telt niet mee en niemand anders ziet de uitslag.</p></div><div id="typ"></div></div>';
  knoppenTerug();
  const c = $('#dpCert'); if (c) c.onclick = () => go('certificaat', id);
  let examencode = '';
  const start = proef => {
    document.body.dataset.scherm = 'typen'; $('.kaart').hidden = true; const tz = $('#dpTz'); if (tz) tz.remove();
    typSessie($('#typ'), diplomaTekst(dp), { soort: proef ? 'proefexamen' : 'diploma', seconden: dp.minuten * 60, hulp: 'nooit', echt: dp.id === 'C', netto: dp.id === 'C', stop: () => go('diploma', id), klaar: r => {
      const ok = r.apm >= dpApm(dp) && r.nk >= dp.nk;
      if (proef) { proefUitslag(dp, r, ok); return; }
      gezinEvent({ t: 'diploma', id, apm: r.apm, nk: r.nk, ok });
      if (ok && (!g || r.apm > g.apm)) { S.diplomas[id] = { t: Date.now(), apm: r.apm, nk: r.nk, naam: S.naam }; if (dpAangepast(dp)) S.diplomas[id].norm = dpApm(dp); punten(100); bewaar(); }
      rondeKlaar();
      if (ok && examencode) schoolToezicht(examencode, id, r);
      app().innerHTML = '<div class="wrap smal"><div class="kaart einde ' + (ok ? 'gehaald' : '') + '"><span class="eyebrow">' + dpNaam(dp) + '</span><h1>' + (ok ? 'Geslaagd!' : 'Nog niet gehaald') + '</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut (nodig: ' + dpApm(dp) + ')' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed (nodig: ' + dp.nk + '%)</span></div></div>' + openZin(r) +
        (ok ? '' : '<p>' + (r.nk < dp.nk ? 'Je maakte nog te veel fouten. Typ iets rustiger.' : 'Je bent nog niet snel genoeg. Oefen met de snelheidstest en Slim oefenen.') + '</p>') +
        '<div class="rij" style="justify-content:center">' + (ok ? '<button class="knop oranje groot" id="dpCert2">Bekijk je diploma</button>' : '<button class="knop oranje groot" id="dpNog">Opnieuw proberen</button>') + '<button class="knop zacht" id="dpThuis">Naar het overzicht</button></div></div></div>';
      if (ok) { piep('ster'); zeg('Gefeliciteerd! Je hebt je diploma.'); $('#dpCert2').onclick = () => go('certificaat', id); } else $('#dpNog').onclick = () => go('diploma', id);
      $('#dpThuis').onclick = () => go('home'); sterFeest(); checkMedailles();
    } });
  };
  $('#dpStart').onclick = () => start(false); $('#dpProef').onclick = () => start(true);
  // grote ronde 22-12 punt 4: examen in de klas. De leerkracht geeft een examencode van 6 tekens (2 uur geldig, alleen voor de eigen klas).
  // De server controleert de code en bewaart de klasscore (staat.toezicht); de app neemt die alleen uit het antwoord van de server over.
  const kl = $('#dpKlas'); if (kl) kl.onclick = () => {
    if ($('#dpTz')) return;
    $('#dpStart').hidden = true; $('#dpProef').hidden = true; kl.hidden = true;
    $('.kaart').insertAdjacentHTML('afterend', '<div class="kaart" id="dpTz"><span class="eyebrow">Examen in de klas</span><p>Je leerkracht geeft je een examencode. Typ die hier. Haal je het examen? Dan staat op je diploma dat je het op school hebt gemaakt.</p>' +
      '<input class="invoer" id="tzCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" aria-label="Examencode" placeholder="ABC123" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.15em">' +
      '<div class="rij" style="margin-top:10px"><button class="knop" id="tzStart">Start het examen</button></div><div id="tzMelding"></div></div>');
    const doe = () => {
      const c = $('#tzCode').value.replace(/[^0-9a-z]/gi, '').toUpperCase();
      if (c.length !== 6) { $('#tzMelding').innerHTML = '<div class="melding fout">Een examencode heeft 6 tekens.</div>'; return; }
      examencode = c; start(false);
    };
    $('#tzStart').onclick = doe; $('#tzCode').addEventListener('keydown', e => { if (e.key === 'Enter') doe(); }); $('#tzCode').focus();
  };
  if (proef) start(true);
}
// proefexamen: alleen de uitslag op het scherm; niets bewaard, niets verstuurd (geen extra toetsdruk)
// diploma C: hoeveel rode letters bleven staan (die telden niet mee voor de snelheid en dubbel bij % goed)
const openZin = r => r.open ? '<p class="zacht klein">Je liet ' + r.open + (r.open === 1 ? ' rode letter' : ' rode letters') + ' staan. Die tellen niet mee voor je snelheid en dubbel bij % goed.</p>' : '';
function proefUitslag(dp, r, ok) {
  rondeKlaar();
  app().innerHTML = '<div class="wrap smal"><div class="kaart einde"><span class="eyebrow">Proefexamen · ' + dpNaam(dp) + '</span><h1>' + (ok ? 'Je zou geslaagd zijn!' : 'Nog even oefenen') + '</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut (nodig: ' + dpApm(dp) + ')' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed (nodig: ' + dp.nk + '%)</span></div></div>' + openZin(r) +
    '<p>' + (ok ? 'Je bent klaar voor het echte examen. Dat krijgt weer een andere tekst.' : r.nk < dp.nk ? 'Typ iets rustiger: zo maak je minder fouten.' : 'Oefen nog wat met Slim oefenen en de snelheidstest.') + '</p><p class="klein zacht">Een proefexamen telt niet mee en wordt niet bewaard.</p>' +
    '<div class="rij" style="justify-content:center">' + (ok ? '<button class="knop oranje groot" id="pfEcht">Naar het echte examen</button>' : '') + '<button class="knop zacht" id="pfNog">Nog een proefexamen</button><button class="knop zacht" id="pfThuis">Naar het overzicht</button></div></div></div>';
  const e = $('#pfEcht'); if (e) e.onclick = () => go('diploma', dp.id);
  $('#pfNog').onclick = () => go('diploma', dp.id, true); $('#pfThuis').onclick = () => go('home');
}
function schCertificaat(id) {
  const dp = DIPLOMAS.find(x => x.id === id), g = S.diplomas[id]; if (!g) { go('diploma', id); return; }
  document.body.dataset.scherm = 'certificaat';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop geenprint">' + terugKnop() + '<span class="sp"></span><button class="knop" id="print">Afdrukken of opslaan als pdf</button></div>' +
    '<div class="certificaat"><img class="cwm" src="huisstijl/logo/woordmerk-typen-donker.svg" alt="Typen op Niveau"><div class="cdraad"></div><span class="eyebrow">' + tg('Diploma', 'Certificaat') + '</span><h1>' + dpNaam(dp) + '</h1><p>Hierbij verklaren wij dat</p><div class="cnaam">' + (g.naam || S.naam ? esc(g.naam || S.naam) : '<span class="cleeg" aria-label="Schrijf hier je naam"></span>') + '</div><p>blind kan typen met tien vingers, met</p><div class="cijfers"><div><b>' + g.apm + '</b><span>aanslagen per minuut' + wpmZin(g.apm) + '</span></div><div><b>' + g.nk + '%</b><span>goed</span></div></div><p class="zacht">' + esc(dpUitleg(dp)) + '</p><p class="klein zacht">' + (g.norm ? 'Aangepaste norm van Op Niveau: ' + g.norm : 'Eigen norm van Op Niveau: ' + dp.apm) + ' aanslagen per minuut en ' + dp.nk + '% goed. Gemaakt zonder officieel toezicht.' + klasRegel(id) + '</p><p class="cdatum">' + new Date(g.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p><img class="cwm2" src="huisstijl/logo/woordmerk-algemeen-donker.svg" alt="Op Niveau"></div></div>';
  knoppenTerug(); $('#print').onclick = () => window.print();
}

// aangepaste norm in de dyslexiemodus (ronde 4, Typetuin-norm 75): B 75 en C 110 aanslagen per minuut, A blijft 75.
// Op het diploma staat dan "aangepaste norm", zonder reden: we bewaren en tonen geen gegevens over dyslexie.
const DP_AANGEPAST = { B: 75, C: 110 };
const dpAangepast = dp => leesSteun() && !!DP_AANGEPAST[dp.id];
const dpApm = dp => dpAangepast(dp) ? DP_AANGEPAST[dp.id] : dp.apm;
function dpNaam(dp) { return isVO() ? dp.vo : dp.naam; }
function dpUitleg(dp) { return isVO() ? dp.voUitleg : dp.uitleg; }
// ---------- vaardigheid per toets: een toetsenbord dat volloopt ----------
function vaardigKaart(houder) {
  if (!houder) return;
  houder.innerHTML = toetsenbordHTML(); const tb = houder.querySelector('.tb'); tb.classList.add('vaardigtb');
  const ken = mijnTekens(), due = new Set(teHerhalen());
  tb.querySelectorAll('.toets[data-k]').forEach(el => {
    const k = el.dataset.k;
    if (el.classList.contains('mod') || k === ' ') { el.classList.add('uit'); return; }
    if (!ken.has(k)) { el.classList.add('uit'); el.title = 'Nog niet geleerd'; return; }
    const b = beheersing(k); el.style.setProperty('--b', b + '%'); el.classList.add('gevuld');
    if (due.has(k)) el.classList.add('herhaal');
    el.title = k + ': ' + b + '% vaardig';
  });
}
function medIcoon(m) {
  const kl = m.id.startsWith('dip') ? 'goud' : m.id.startsWith('apm') || m.id.startsWith('haas') ? 'roze' : m.id.startsWith('reeks') || m.id === 'herhaal' ? 'teal' : 'navy';
  return '<svg viewBox="0 0 40 40" class="medsvg ' + kl + '" aria-hidden="true"><path d="M13 2h6l-3 12h-6z M21 2h6l-3 12h-6z" class="lint"/><circle cx="20" cy="25" r="12" class="schijf"/><path d="M20 17.5l2.3 4.7 5.2.8-3.8 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.8-3.6 5.2-.8z" class="st"/></svg>';
}
function schMedailles() {
  band(tg('Jouw typcursus', 'Typen op Niveau'), tg('Medailles', 'Prestaties'), tg('Verdien medailles met lessen, toetsen, trainingen en door vaak te oefenen.', 'Mijlpalen die je onderweg haalt.'));
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '</div><div class="medailles">' + MEDAILLES.map(m => { const t = S.medailles[m.id]; return '<div class="kaart medaille' + (t ? ' gehaald' : '') + '">' + medIcoon(m) + '<div><b>' + esc(medailleNaam(m)) + '</b><span class="klein zacht">' + esc(m.uitleg) + '</span>' + (t ? '<span class="klein">Behaald op ' + new Date(t).toLocaleDateString('nl-NL') + '</span>' : '') + '</div></div>'; }).join('') + '</div></div>';
  knoppenTerug();
}
// ---------- niveautoets ----------
function schNiveautoets(nv) {
  const t = NIVEAUTOETS[nv], niv = NIVEAUS[nv - 1], o = S.nt[nv], open_ = ntOpen(nv);
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Niveautoets ' + nv + '</span><h1>' + esc(niv.naam) + '</h1></div></div><div class="kaart"><p>' + tg('Laat zien dat je dit niveau echt kunt. Haal je de toets, dan speel je niveau ' + (nv + 1) + ' vrij: ' + esc(NIVEAUS[nv].naam) + '.', 'Een korte toets over deel ' + nv + '. Gehaald? Dan gaat deel ' + (nv + 1) + ' open: ' + esc(NIVEAUS[nv].naam) + '.') + '</p><ul class="eisen"><li>' + (t.hulp === 'nooit' ? 'Het toetsenbord op het scherm is verborgen: je typt blind.' : 'Het toetsenbord verschijnt alleen als je twijfelt.') + '</li><li>Je haalt de toets met minstens <b>' + t.apm + ' aanslagen per minuut</b> en <b>' + t.nk + '% goed</b>.</li><li>Je mag hem zo vaak proberen als je wilt.</li></ul>' +
    (o && o.ok ? (o.instap ? '<div class="melding goed">Overgeslagen door de instaptoets. Je mag de toets altijd zelf doen.</div>' : '<div class="melding goed">Gehaald! Je beste resultaat: ' + o.apm + ' apm en ' + o.nk + '% goed.</div>') : '') +
    (open_ ? '' : '<div class="melding">Haal eerst alle lessen van dit niveau. Dan gaat de toets open.</div>') +
    '<div class="rij" style="margin-top:14px">' + (open_ ? '<button class="knop oranje groot" id="ntStart">Start de toets</button>' : '') + '</div></div><div id="typ"></div></div>';
  knoppenTerug(); if (!open_) return;
  $('#ntStart').onclick = () => {
    document.body.dataset.scherm = 'typen'; $('.kaart').hidden = true; const tekst = ntTekst(nv); LAATSTE_TEKST = tekst;
    typSessie($('#typ'), tekst, { soort: 'niveautoets', domein: lesDomein({ nv }), hulp: t.hulp, stop: () => go('niveautoets', nv), klaar: r => {
      const u = ntResultaat(nv, r); punten(u.ok ? 50 : 5); rondeKlaar();
      const volg = eersteVanNiveau(nv + 1);
      app().innerHTML = '<div class="wrap smal"><div class="kaart einde' + (u.ok ? ' gehaald' : '') + '"><span class="eyebrow">Niveautoets ' + nv + '</span><h1>' + (u.ok ? (u.nieuw ? tg('Niveau ' + (nv + 1) + ' vrijgespeeld!', 'Deel ' + (nv + 1) + ' is open') : 'Weer gehaald!') : 'Nog niet gehaald') + '</h1><div class="cijfers"><div><b>' + r.apm + '</b><span>aanslagen per minuut (nodig: ' + t.apm + ')' + wpmZin(r.apm) + '</span></div><div><b>' + r.nk + '%</b><span>goed (nodig: ' + t.nk + '%)</span></div></div>' +
        (u.ok ? '' : '<p>' + (r.nk < t.nk ? 'Je maakte nog te veel fouten. Typ rustiger: eerst goed, dan snel.' : (r.apm >= apmDoel(t.apm) * 0.9 ? 'Je bent er bijna. ' : 'Je typte ' + r.apm + ' aanslagen per minuut, het doel is ' + apmDoel(t.apm) + '. ') + 'Oefen met Slim oefenen of de snelheidstrainer en probeer het opnieuw.') + '</p>' + lastigHtml(r)) +
        '<div class="rij" style="justify-content:center">' + (u.ok ? '<button class="knop oranje groot" id="ntVolg">Naar les ' + (volg.i + 1) + '</button>' : '<button class="knop oranje groot" id="ntNog">Opnieuw</button><button class="knop zacht" id="ntSlim">Slim oefenen</button>') + '<button class="knop zacht" id="ntThuis">Naar het overzicht</button></div></div></div>';
      if (u.ok) { piep('ster'); zeg(u.nieuw ? tg('Gefeliciteerd! Je hebt niveau ' + (nv + 1) + ' vrijgespeeld.', 'Gehaald.') : 'Goed gedaan!'); $('#ntVolg').onclick = () => go('les', volg.id); }
      else { $('#ntNog').onclick = () => go('niveautoets', nv); $('#ntSlim').onclick = () => go('oefen'); const ol = $('#oefLastig'); if (ol) ol.onclick = () => go('oefen', r.lastig); }
      $('#ntThuis').onclick = () => go('home'); meldKnop($('.einde'), tekst, 'nt' + nv); sterFeest(); checkMedailles();
    } });
  };
}
// ---------- herhalingsronde ----------
function schHerhaal() {
  const { doel, tekst } = herhaalTekst(typeof opnSlimTekens === 'function' ? opnSlimTekens(140) : 140);
  band('Training', 'Herhalingsronde', 'Wat je een tijdje niet geoefend hebt, komt nu terug. Zo vergeet je het niet.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Herhalingsronde</span><h2>Toetsen: ' + doel.map(c => '<span class="kbd">' + esc(c) + '</span>').join(' ') + '</h2></div></div><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = tekst;
  typSessie($('#typ'), tekst, { soort: 'herhaal', klaar: r => { S.herhaald = (S.herhaald || 0) + 1; punten(Math.round(r.tekens / 8)); rondeKlaar(); tussenstand(r, () => go('herhaal'), () => go('home')); $('#tsVerder').textContent = 'Nog een ronde (Enter)'; $('#tsOpnieuw').textContent = 'Naar het overzicht'; opnSlimNaTyp(true); sterFeest(); checkMedailles(); }, stop: () => go('home') });
}
// ---------- foutloos typen ----------
let FOUTLOOS_REEKS = 0;
let FOUTLOOS_OPNIEUW = '';
function schFoutloos() {
  const regel = FOUTLOOS_OPNIEUW || foutloosRegel(); FOUTLOOS_OPNIEUW = '';
  band('Training', 'Foutloos typen', 'Typ ' + FOUTLOOS_DOEL + ' regels zonder één fout. Maak je een fout, dan typ je alleen die regel opnieuw.');
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Foutloos typen</span><h2>Regel ' + (FOUTLOOS_REEKS + 1) + ' van ' + FOUTLOOS_DOEL + '</h2></div><span class="sp"></span><div class="stip">' + Array.from({ length: FOUTLOOS_DOEL }, (_, i) => '<i class="' + (i < FOUTLOOS_REEKS ? 'aan' : '') + '"></i>').join('') + '</div></div><p class="zacht klein">Rustig en precies. Snelheid telt hier niet.</p><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = regel;
  typSessie($('#typ'), regel, { soort: 'foutloos', foutloos: true, stop: () => { FOUTLOOS_REEKS = 0; FOUTLOOS_OPNIEUW = ''; go('home'); },
    // een fout kost alleen deze regel; de goede regels blijven staan (kwaliteitscontrole 1-1-2027)
    mis: () => { if (SCHERM !== 'foutloos') return; FOUTLOOS_OPNIEUW = regel; toast('Bijna. Typ deze regel nog een keer.'); go('foutloos'); },
    klaar: r => {
      FOUTLOOS_REEKS++; punten(Math.round(r.tekens / 6)); S.foutloos = Math.max(S.foutloos || 0, FOUTLOOS_REEKS); bewaar();
      if (FOUTLOOS_REEKS >= FOUTLOOS_DOEL) {
        FOUTLOOS_REEKS = 0; rondeKlaar(); piep('ster'); zeg(tg('Super! Vijf regels zonder fouten.', 'Vijf regels foutloos.'));
        app().innerHTML = '<div class="wrap smal"><div class="kaart einde gehaald"><span class="eyebrow">Foutloos typen</span><h1>' + FOUTLOOS_DOEL + ' regels zonder fouten!</h1><p class="zacht">Precies typen is de basis. Snelheid komt vanzelf.</p><div class="rij" style="justify-content:center"><button class="knop oranje groot" id="flNog">Nog een keer</button><button class="knop zacht" id="flThuis">Naar het overzicht</button></div></div></div>';
        $('#flNog').onclick = () => go('foutloos'); $('#flThuis').onclick = () => go('home'); sterFeest(); checkMedailles();
      } else { piep('goed'); go('foutloos'); }
    } });
}
// ---------- snelheidstrainer ----------
function schHaas() {
  const tempo = haasTempo(), tekst = haasTekst();
  band('Training', 'Snelheidstrainer', tg('De haas typt ' + tempo + ' aanslagen per minuut. Ben jij eerder klaar?', 'Het tempo staat op ' + tempo + ' aanslagen per minuut. Blijf het tempo voor.'));
  document.body.dataset.scherm = 'typen';
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<div><span class="eyebrow">Snelheidstrainer</span><h2>' + tg('Race tegen de haas', 'Houd het tempo bij') + ' · ' + tempo + ' apm</h2></div></div><p class="zacht klein">' + tg('Het roze streepje is de haas. Blijf hem voor!', 'Het roze streepje loopt mee in het doeltempo. Blijf het voor.') + ' De haas start bij je eerste letter.</p><div id="typ"></div></div>';
  knoppenTerug(); LAATSTE_TEKST = tekst;
  typSessie($('#typ'), tekst, { soort: 'haas', haas: tempo, hulp: S.hulp === 'altijd' ? 'pauze' : S.hulp, stop: () => go('home'), klaar: r => {
    const win = !r.haasWint && r.nk >= 90; if (win) S.haas = (S.haas || 0) + 1; bewaar();
    punten(Math.round(r.tekens / 8) + (win ? 15 : 0)); rondeKlaar();
    tussenstand(r, () => go('haas'), () => go('home'));
    $('#tsVerder').textContent = (win ? 'Sneller tempo (Enter)' : 'Nog een keer (Enter)'); $('#tsOpnieuw').textContent = 'Naar het overzicht';
    const p = document.querySelector('.tussen p'); if (p) p.textContent = win ? tg('Gewonnen! Volgende keer is de haas iets sneller.', 'Tempo gehaald. Het doeltempo gaat iets omhoog.') : r.nk < 90 ? 'Te veel fouten: snelheid telt alleen als je ook netjes typt (90% goed).' : tg('De haas was eerder. Probeer het nog eens!', 'Net niet. Probeer het nog eens.');
    if (win) piep('ster'); sterFeest(); checkMedailles();
  } });
}

// ---------- goed zitten ----------
function schHouding() {
  band('Gezond typen', 'Zo zit je goed', 'Wie goed zit, typt beter en houdt het langer vol.');
  app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '</div><div class="kaart houding"><svg viewBox="0 0 220 200" class="zit" aria-hidden="true"><rect x="10" y="182" width="200" height="6" rx="3" fill="#C9D2EA"/><rect x="120" y="96" width="90" height="8" rx="3" fill="#8D97B5"/><rect x="196" y="104" width="6" height="78" fill="#8D97B5"/><rect x="150" y="40" width="50" height="34" rx="4" fill="#0C1D48"/><rect x="172" y="74" width="6" height="22" fill="#0C1D48"/><path d="M40 120 h50 v8 h-50z M46 128 v54 M84 128 v54" stroke="#8D97B5" stroke-width="6" fill="#8D97B5"/><path d="M40 70 v52" stroke="#8D97B5" stroke-width="6"/><circle cx="70" cy="40" r="15" fill="#F7C948"/><path d="M68 56 v58" stroke="#22B8A7" stroke-width="16" stroke-linecap="round"/><path d="M70 70 l22 26 l34 -2" stroke="#22B8A7" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 114 h46 v66" stroke="#7B55D6" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M114 180 h14" stroke="#17213C" stroke-width="8" stroke-linecap="round"/><path d="M76 40 L150 56" stroke="#F28C28" stroke-width="1.5" stroke-dasharray="4 3"/></svg>' +
    '<ol class="tips"><li><b>Voeten plat op de grond.</b> Kom je er niet bij? Zet ze op een kistje of een stapel boeken.</li><li><b>Rug recht tegen de leuning.</b> Niet onderuitzakken.</li><li><b>Ellebogen in een hoek van ongeveer 90 graden</b>, ontspannen langs je lichaam.</li><li><b>Polsen recht en los</b>, niet op de tafel laten rusten. Je vingers rusten licht op de thuisrij. Typ je op een laptop? Zet hem dan iets verder van je af, zodat je polsen niet knikken.</li><li><b>Het scherm recht voor je</b>, op een armlengte afstand. De bovenkant ongeveer op ooghoogte.</li><li><b>Kijk naar het scherm, niet naar je handen.</b> Je vingers weten de weg.</li><li><b>Neem pauze.</b> Na een half uur even opstaan, rekken en ver weg kijken.</li></ol></div></div>';
  knoppenTerug();
}

// ---------- ouderhoek ----------
let OUDER_OK = false;
function schOuder() {
  band('Voor ouders', 'Ouderhoek', 'Bekijk de voortgang en pas instellingen aan.');
  if (!OUDER_OK) {
    const nieuw = !S.pin; let inv = '';
    app().innerHTML = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '</div><div class="kaart pinvak"><span class="eyebrow">' + (nieuw ? 'Kies een pincode' : 'Pincode') + '</span><p class="zacht klein">' + (nieuw ? 'Kies vier cijfers. Zo komt uw kind niet per ongeluk in de ouderhoek.' : 'Typ de pincode van de ouderhoek.') + '</p><div class="pinpunten" id="pp"></div><div class="pin">' + '123456789'.split('').concat(['', '0', '⌫']).map(k => k ? '<button data-p="' + k + '">' + k + '</button>' : '<span></span>').join('') + '</div><div id="pm"></div></div></div>';
    knoppenTerug();
    const toon = () => { $('#pp').innerHTML = [0, 1, 2, 3].map(i => '<i class="' + (i < inv.length ? 'aan' : '') + '"></i>').join(''); };
    document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const k = b.dataset.p; if (k === '⌫') inv = inv.slice(0, -1); else if (inv.length < 4) inv += k; toon();
      if (inv.length === 4) { if (nieuw) { S.pin = inv; bewaar(); OUDER_OK = true; go('ouder'); } else if (inv === S.pin) { OUDER_OK = true; go('ouder'); } else { inv = ''; toon(); $('#pm').innerHTML = '<div class="melding fout">Die pincode klopt niet.</div>'; } }
    });
    toon(); return;
  }
  const totaal = Object.values(S.tijd).reduce((a, b) => a + b, 0);
  const zwak = zwaksteToetsen(mijnTekens(), 6).filter(t => S.k[t] && S.k[t].g + S.k[t].f >= 5);
  let h = '<div class="wrap smal"><div class="rij kop">' + terugKnop() + '<h1>' + (S.naam ? 'Voortgang van ' + esc(S.naam) : 'Voortgang van uw kind') + '</h1></div>' + ouderStapHtml() +
    '<div class="kaart"><div class="cijfers links"><div><b>' + LESSEN.filter(l => lesKlaar(l.id)).length + '/' + LESSEN.length + '</b><span>lessen gehaald</span></div><div><b>' + (S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : '-') + '</b><span>beste snelheid (apm)</span></div><div><b>' + Math.round(totaal / 60) + '</b><span>minuten getypt</span></div><div><b>' + DIPLOMAS.filter(d => S.diplomas[d.id]).map(d => d.id).join(', ') + (DIPLOMAS.some(d => S.diplomas[d.id]) ? '' : '-') + '</b><span>diploma\'s</span></div></div></div>' +
    ogKaart(S.naam || 'uw kind') +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Snelheid per test</span>' + grafiek(S.tests.slice(-20)) + '<p class="klein zacht" style="margin:8px 0 0">Aanslagen per minuut tellen alleen goed getypte tekens. Ter vergelijking: voor typdiploma A heb je 75 aanslagen per minuut nodig. Voor B is dat 120 en voor C 170 (de norm van Op Niveau).</p></div>' +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Lessen</span><table><thead><tr><th>Les</th><th>Gehaald</th><th>Beste apm</th><th>Beste % goed</th></tr></thead><tbody>' + LESSEN.filter(l => S.les[l.id]).map(l => '<tr><td>' + (l.i + 1) + '. ' + esc(l.naam) + '</td><td>' + (lesKlaar(l.id) ? drieSterren(lesSterren(l.id)) : 'nog niet') + '</td><td>' + (l.sneltoets ? '-' : S.les[l.id].apm) + '</td><td>' + S.les[l.id].nk + '%</td></tr>').join('') + '</tbody></table>' + (Object.keys(S.les).length ? '' : '<p class="zacht klein">Nog geen lessen gedaan.</p>') + '</div>' +
    (zwak.length ? '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Toetsen die nog lastig zijn</span><p class="klein" style="margin:8px 0 0">' + zwak.map(t => '<span class="kbd">' + esc(t) + '</span> ' + Math.round(100 * S.k[t].f / (S.k[t].g + S.k[t].f)) + '% fout').join(' · ') + '</p><p class="klein zacht" style="margin:6px 0 0">Met Slim oefenen komen deze toetsen vaker terug.</p></div>' : '') +
    ouderOefenKaart() + ouderTipsKaart() +
    (S.school ? schoolAccountKaart() : gezinOuderKaart()) +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Instellingen</span><p class="klein" style="margin:10px 0 6px"><b>Voor wie?</b> Dit verandert de toon en de look.</p><div class="kiezer"><button class="chip knopje' + (isVO() ? '' : ' aan') + '" data-zetdoel="po">Basisschool</button><button class="chip knopje' + (isVO() ? ' aan' : '') + '" data-zetdoel="vo">Middelbare school of volwassen</button></div>' +
    '<p class="klein" style="margin:14px 0 6px"><b>Lessen op slot?</b> Normaal gaat een les open als de vorige gehaald is. Kan uw kind al een beetje typen, dan kunt u alles openzetten.</p><div class="kiezer"><button class="chip knopje' + (S.open ? '' : ' aan') + '" data-open="0">Stap voor stap vrijspelen</button><button class="chip knopje' + (S.open ? ' aan' : '') + '" data-open="1">Alles open</button></div>' +
    '<div class="rij" style="margin-top:14px"><button class="knop zacht klein" id="pinWeg">Pincode wijzigen</button><button class="knop zacht klein" id="wis">Alle voortgang wissen</button></div><div id="wisvak"></div></div></div>';
  app().innerHTML = h; knoppenTerug(); gezinOuderKnoppen(); ogKnoppen();
  document.querySelectorAll('[data-zetdoel]').forEach(b => b.onclick = () => { S.doelgroep = b.dataset.zetdoel; bewaar(); go('ouder'); });
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { S.open = b.dataset.open === '1'; bewaar(); go('ouder'); });
  $('#pinWeg').onclick = () => { S.pin = ''; bewaar(); OUDER_OK = false; go('ouder'); };
  $('#wis').onclick = () => { $('#wisvak').innerHTML = '<div class="melding fout" style="margin-top:10px">Weet u het zeker? Alle lessen, snelheden en diploma\'s van ' + (S.naam ? esc(S.naam) : 'uw kind') + ' op dit apparaat worden gewist. <button class="knop klein" id="wisJa" style="margin-left:8px">Ja, wissen</button></div>'; $('#wisJa').onclick = () => { const g = S.gezin, t = S.toegang; S = nieuweToestand(); S.gezin = g; S.toegang = t; bewaar(); OUDER_OK = false; go('welkom'); }; };
}

// ---------- start ----------
function start() {
  laadToestand(); hulpstandToepassen();
  const vj = document.getElementById('voetJaar'); if (vj) vj.textContent = new Date().getFullYear();   // jaartal in de voettekst (kwaliteitscontrole 2-1-2027)
  $('#logo').onclick = () => go(begonnen() ? 'home' : 'voorpagina');
  const gz = gezinStart();
  // "Meer over Typen" op op-niveau.nl linkt naar ?uitleg=1: dan altijd de uitlegpagina, ook als dit apparaat al een bijnaam heeft
  if (/[?&]uitleg=1/.test(location.search) || location.hash === '#uitleg') { go('voorpagina'); return; }
  go(gz || (location.hash === '#installeren' ? 'installeren' : begonnen() ? 'home' : 'voorpagina'));
}

/* ===== Bovenbalk: zelfde opbouw als Rekenen, Taal en Topo op Niveau (4-12-2026) =====
   Menu: Dashboard, Niveaus, Ouders, Account en rechts Docent. Rechtsboven de bijnaam en het niveau.
   Geen persoonsgegevens: het kind is alleen een bijnaam (S.naam). */
const KOP = {
  vak: 'Blind typen met tien vingers',
  menu: [['home', 'Dashboard'], ['niveaus', 'Niveaus'], ['ouder', 'Ouders'], ['account', 'Account']],
  bij: { les: 'niveaus', niveautoets: 'niveaus' },   // onder welk menu-item een scherm valt
  zonder: ['voorpagina', 'welkom', 'gezinKoppel', 'gezinGesloten', 'kopen'],
};
const voornaam = () => String(S.naam || '').trim().split(/\s+/)[0] || '';
const huidigNiveau = () => (volgendeLes() || LESSEN[LESSEN.length - 1]).nv;
function kopBalk() {
  const m = $('#appmenu'), v = $('#kopvak'), p = $('#profiel');
  const binnen = begonnen() && !KOP.zonder.includes(SCHERM);
  if (v) v.textContent = binnen ? KOP.vak : '';
  if (m) {
    const aan = KOP.bij[SCHERM] || SCHERM;
    m.innerHTML = binnen ? KOP.menu.map(([k, t]) => '<button data-kop="' + k + '"' + (aan === k ? ' class="aan" aria-current="page"' : '') + '>' + t + '</button>').join('') +
      '<button data-kop="docent" class="rechtsaf' + (aan === 'docent' ? ' aan" aria-current="page' : '') + '">Docent</button>' : '';
    m.querySelectorAll('[data-kop]').forEach(b => b.onclick = () => { if (b.dataset.kop !== 'ouder') OUDER_OK = false; go(b.dataset.kop); });
  }
  if (p && begonnen() && !KOP.zonder.includes(SCHERM)) {
    p.innerHTML = '<button class="chip knopje" id="stemknop" aria-pressed="' + S.stem + '" title="Geluid aan of uit">' + (S.stem ? '🔊' : '🔇') + '</button>' +
      '<button class="profiel" id="profielknop" title="Jouw account"><span class="avatar">' + esc((voornaam()[0] || '★').toUpperCase()) + '</span><span>' + (voornaam() ? esc(voornaam()) + ' · ' : '') + tg('Niveau ', 'Deel ') + huidigNiveau() + '</span></button>';
    $('#stemknop').onclick = () => { S.stem = !S.stem; bewaar(); kopBalk(); };
    $('#profielknop').onclick = () => go('account');
  }
}

// ---------- Niveaus: alle lessen en niveautoetsen ----------
function schNiveaus() {
  const vl = volgendeLes(), klaar = LESSEN.filter(l => lesKlaar(l.id)).length;
  band(tg('Jouw typcursus', 'Typen op Niveau'), 'Niveaus', 'Elk niveau heeft een paar lessen. Haal de niveautoets en het volgende niveau gaat open.');
  app().innerHTML = '<div class="wrap smal"><div class="sectie">De lessen <small>' + klaar + ' van ' + LESSEN.length + ' gehaald</small></div><div class="niveaus">' + lessenHtml(vl) + '</div></div>';
  document.querySelectorAll('[data-les]').forEach(b => b.onclick = () => { piep('tik'); go('les', b.dataset.les); });
  document.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => go('niveautoets', +b.dataset.nt));
}

// ---------- Account: bijnaam, stand en koppeling (geen persoonsgegevens) ----------
function schAccount() {
  band('Jouw account', (voornaam() ? tg('Hallo ' + esc(voornaam()) + '!', 'Welkom terug, ' + esc(voornaam())) : tg('Hallo!', 'Welkom terug')), 'Hier zie je hoe ver je bent en hoe je typcursus bewaard wordt.');
  const klaar = LESSEN.filter(l => lesKlaar(l.id)).length, best = S.tests.length ? Math.max(...S.tests.map(x => x.apm)) : 0;
  const min = Math.round(Object.values(S.tijd).reduce((a, b) => a + b, 0) / 60);
  let h = '<div class="wrap smal"><div class="kaart accountkaart"><div class="rij"><span class="avatar groot">' + esc((voornaam()[0] || '★').toUpperCase()) + '</span><div><h2>' + (S.naam ? esc(S.naam) : 'Jij') + '</h2>' +
    (S.gezin && S.gezin.klas ? '<p class="klein zacht" style="margin:2px 0 0">' + esc(S.gezin.klas) + '</p>' : '') + '</div></div>' +
    '<div class="acijfers"><div><b>' + klaar + '</b><small>lessen gehaald</small></div><div><b>' + best + '</b><small>record per minuut</small></div><div><b>' + S.sterren + '</b><small>sterren</small></div><div><b>' + min + '</b><small>minuten</small></div></div></div>';
  h += S.school ? schoolAccountKaart().replace('<span class="eyebrow">Op school</span>', '<h3 class="kaartkop">Op school</h3>') : gezinOuderKaart().replace('<span class="eyebrow">Ouderaccount</span>', '<h3 class="kaartkop">Ouderaccount</h3>');
  if (!gezinAan() || !S.gezin) h += '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Bewaard op dit apparaat</h3><p class="klein" style="margin:0">Je voortgang staat alleen op dit apparaat.</p></div>';
  h += instapOpnieuwHtml() + steunKaartHtml();
  h += '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Als app gebruiken</h3><p class="klein" style="margin:0 0 10px">Zet Typen op Niveau op je beginscherm. Dan open je hem net als een gewone app.</p><button class="knop klein zacht" id="naarInst">Zo werkt het</button></div></div>';
  app().innerHTML = h; gezinOuderKnoppen(); steunKaartKnoppen();
  $('#naarInst').onclick = () => go('installeren');
}

// ---------- Docent: nog geen schoolversie van Typen ----------
function schDocent() {
  band('Voor leerkrachten', 'Docent', 'Typen op Niveau op school.');
  app().innerHTML = '<div class="wrap smal"><div class="kaart"><h3 class="kaartkop">Uw groep in het dashboard</h3><p style="margin:0 0 12px">U ziet uw groep in het dashboard van Rekenen op Niveau, met alle vakken bij elkaar.</p><p class="klein zacht" style="margin:0 0 14px">Wilt u Typen op Niveau op school gebruiken? Bekijk het filmpje en het schoolpakket.</p><a class="knop klein" href="typen-op-school/">Typen op school</a></div></div>';
}

// © 2026 Op Niveau · De app installeren: op de iPad (Safari: Zet op beginscherm), Chromebook, Android en computer.
// Overgenomen uit Rekenen op Niveau (src/installeren.js); hier als los scherm 'installeren'. Geen tracking: alleen een vlag op het apparaat.
const INST={prompt:null,klaar:false};
const INST_APP=(document.querySelector('meta[name="apple-mobile-web-app-title"]')||{}).content||document.title;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); INST.prompt=e; if(typeof SCHERM!=='undefined'&&SCHERM==='installeren') go('installeren') });
window.addEventListener('appinstalled',()=>{ INST.prompt=null; INST.klaar=true; if(typeof SCHERM!=='undefined'&&SCHERM==='installeren') go('installeren') });
// Geopend vanuit de Google Play-app (Trusted Web Activity start met ?bron=play): onthouden op dit apparaat,
// zodat de app daar geen betaalscherm toont (Google Play staat betalen buiten Play om niet toe).
(function(){ try{ const b=new URLSearchParams(location.search).get('bron'); if(b==='play') localStorage.setItem('opniveau-bron','play'); if(b==='web') localStorage.removeItem('opniveau-bron') }catch(e){} })();
function inStoreApp(){ try{ return OPN_APP||localStorage.getItem('opniveau-bron')==='play'||/^android-app:\/\//.test(document.referrer) }catch(e){ return false } }
function alsApp(){ return OPN_APP||INST.klaar||inStoreApp()||navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches) }
function apparaat(){
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);   // iPadOS doet zich voor als Mac
  if(ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)?'ios-ander':'ios';
  if(/CrOS/.test(ua)) return 'chromebook';
  if(/Android/.test(ua)) return 'android';
  return 'computer';
}
async function installeerNu(){
  if(!INST.prompt) return go('installeren');
  INST.prompt.prompt(); const k=await INST.prompt.userChoice.catch(()=>({})); INST.prompt=null;
  if(k&&k.outcome==='accepted'){ INST.klaar=true }
  go('installeren');
}
// korte link voor het welkomstscherm, het pilotscherm en Account (niet tonen als de app al geïnstalleerd is)
function installLink(){
  if(alsApp()) return '';
  const a=apparaat(), w=a==='ios'||a==='ios-ander'?'op je iPad of iPhone':a==='chromebook'?'op je Chromebook':a==='android'?'op je tablet of telefoon':'op je apparaat';
  return `<p class="zacht mid klein vpinstall">📲 <a href="#installeren" data-inst="scherm">Zet ${esc(INST_APP)} als app ${w}</a></p>`;
}
const INST_DEEL=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
const INST_PLUS=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="plus-icoon" style="vertical-align:-5px"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const INST_STAPPEN={
  ios:['iPad of iPhone (Safari)',[
    `Open deze pagina in <b>Safari</b>.`,
    `Tik op de deelknop ${INST_DEEL} (op de iPad rechtsboven, op de iPhone onderin). Zie je het niet? Tik dan eerst op de drie puntjes ⋯ naast het adres.`,
    `Veeg omlaag en kies <b>Zet op beginscherm</b> ${INST_PLUS}.`,
    `Laat de naam staan en tik op <b>Voeg toe</b>. Het icoon van ${'{APP}'} staat nu tussen je apps en opent zonder adresbalk.`,
    `Open de app via het nieuwe icoon en koppel of log <b>daar</b> in, niet in Safari.`]],
  'ios-ander':['iPad of iPhone (Chrome, Edge of Firefox)',[
    `Tik op de deelknop ${INST_DEEL} in de adresbalk of in het menu.`,
    `Kies <b>Zet op beginscherm</b> ${INST_PLUS}. Staat het er niet tussen? Open de pagina dan in <b>Safari</b> en volg de stappen voor Safari.`,
    `Tik op <b>Voeg toe</b>. Open de app via het nieuwe icoon en koppel of log daar in.`]],
  chromebook:['Chromebook',[
    `Klik rechts in de adresbalk op de installeerknop (een scherm met een pijltje), of open het menu ⋮ en kies <b>Casten, opslaan en delen › Pagina installeren</b> (soms heet het <b>App installeren</b>).`,
    `Klik op <b>Installeren</b>. ${'{APP}'} staat nu in je lijst met apps en kun je vastzetten op de plank.`,
    `Lukt het niet? Op een Chromebook van school kan de beheerder installeren hebben uitgezet. Je kunt de app gewoon in Chrome gebruiken.`]],
  android:['Android-tablet of telefoon',[
    `Open deze pagina in <b>Chrome</b>.`,
    `Tik op het menu ⋮ rechtsboven en kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>.`,
    `Tik op <b>Installeren</b>. ${'{APP}'} staat nu tussen je apps.`]],
  computer:['Computer (Chrome of Edge)',[
    `Klik rechts in de adresbalk op de installeerknop, of open het menu en kies <b>App installeren</b> (Edge: <b>Apps › Deze site als app installeren</b>).`,
    `Klik op <b>Installeren</b>. Op een Mac met Safari: kies <b>Archief › Voeg toe aan Dock</b>.`]],
};
// uitlegfilmpje (zonder geluid) voor ouders: eigen kopie in media/ (de Content-Security-Policy staat geen andere sites toe)
const INST_FILM='media/installeren-v4.mp4', INST_POSTER='media/installeren-poster-v4.jpg';
function INST_FILMBLOK(){ return `<details class="kaart instfilm"><summary><b>Bekijk het filmpje: zo zet u de app op uw apparaat</b> <span class="zacht">(2 min., zonder geluid)</span></summary><video controls playsinline preload="none" poster="${INST_POSTER}" style="width:100%;border-radius:10px;margin-top:12px;background:#0C1D48"><source src="${INST_FILM}" type="video/mp4">Uw browser kan dit filmpje niet afspelen.</video></details>` }
function instKaart(k,open){
  const [titel,stappen]=INST_STAPPEN[k];
  const lijst=`<ol class="inststappen">${stappen.map(s=>`<li>${s.split('{APP}').join(esc(INST_APP))}</li>`).join('')}</ol>`;
  return open?`<div class="kaart"><h2 style="margin-top:0">${titel}</h2>${lijst}</div>`:`<details class="kaart"><summary><b>${titel}</b></summary>${lijst}</details>`;
}
// de gratis app Op Niveau uit de App Store en Google Play (adressen in OP_NIVEAU_WINKELS, src/sociaal.js; leeg = niet tonen)
function instWinkel(){
  const w=typeof winkelKnoppen==='function'&&!alsApp()?winkelKnoppen():'';
  return w?`<div class="kaart"><h2 style="margin-top:0">De gratis app Op Niveau</h2><p>Op iPhone, iPad en Android kan het ook met de gratis app Op Niveau uit de App Store of Google Play. Daarin staan al je vakken bij elkaar.</p>${w}</div><h3 style="margin:22px 0 8px">Liever zonder app? Zet de website op je beginscherm</h3>`:'';
}
function schInstalleren(){
  band('');
  const a=apparaat();
  const kop=alsApp()?`<div class="kaart"><h2 style="margin-top:0">✓ ${esc(INST_APP)} staat als app op dit apparaat</h2><p style="margin:0">Je kunt hem openen via het icoon tussen je apps. Je voortgang blijft gewoon bewaard.</p></div>`
    :INST.prompt?`<div class="kaart mid"><h2 style="margin-top:0">Installeren met één klik</h2><p>Dit apparaat kan ${esc(INST_APP)} direct installeren.</p><div class="voet" style="justify-content:center"><button class="knop" type="button" data-inst="nu">Installeer ${esc(INST_APP)}</button></div></div>`
    :instKaart(a,true);
  const rest=Object.keys(INST_STAPPEN).filter(k=>k!==a||alsApp()||INST.prompt);
  app().innerHTML=`<div class="wrap smal"><div class="top"><h1>Als app gebruiken</h1></div>
   ${instWinkel()}
   <p class="zacht">${instWinkel()?'':'Je hebt geen App Store of Play Store nodig. '}Zet ${esc(INST_APP)} op je beginscherm: dan opent hij met één tik, zonder adresbalk, en werkt hij ook als het internet even weg is.</p>
   ${alsApp()?'':INST_FILMBLOK()}${kop}<h3 style="margin:22px 0 8px">Ander apparaat?</h3>${rest.map(k=>instKaart(k,false)).join('')}
   <p class="zacht klein" style="margin-top:18px"><b>Let op bij de iPad en iPhone: eerst op het beginscherm zetten, dan pas koppelen.</b> De app op je beginscherm heeft een eigen geheugen, los van Safari. Koppel daarom <b>in de app op je beginscherm</b>, met de QR-code of koppellink van je ouder (op-niveau.nl). Al in Safari gekoppeld? Maak dan een nieuwe koppelcode op op-niveau.nl en typ die in de app op het beginscherm. Je voortgang staat op de server en komt dan gewoon terug.</p></div>`;
}

// geen onclick in de HTML (strenge Content-Security-Policy): één luisteraar voor de installeerknoppen
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-inst]'); if (!t) return; e.preventDefault(); if (t.dataset.inst === 'nu') installeerNu(); else go('installeren'); });

/* ===== Ouderomgeving Op Niveau: koppelen met een ouderaccount, voortgang bewaren, abonnement =====
   Staat aan (GEZIN.url = het Supabase-project, zoals bij Topo). Met window.GEZIN_URL = '' (tests) staat hij uit
   en werkt alles op het apparaat. Staat hij aan, dan is zonder koppeling alleen les 1 open (proefles) en:
   - koppelt een kind de app met de koppellink of koppelcode van op-niveau.nl (link ...?koppel=ABCD-EFGH),
   - gaat de voortgang naar de ouderomgeving (functie app?app=typen) en terug naar andere apparaten,
   - stopt het oefenen netjes als de toegang afloopt (cursus: eenmalig, twee jaar); niets gaat verloren. */
// Codevelden (data-code="aantal groepen van 4"): hoofdletters vanzelf, het streepje komt vanzelf, plakken van een hele code werkt ook.
if (typeof document !== "undefined") document.addEventListener('input', e => {
  const el = e.target, n = el && el.dataset ? +el.dataset.code : 0; if (!n) return;
  const max = n * 4, schoon = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  let ruw = el.value;
  // geplakt met tekst eromheen (bijvoorbeeld "Koppelcode: ABCD-EFGH")? Pak dan alleen de code.
  if (schoon(ruw).length > max) { const m = ruw.toUpperCase().match(new RegExp('[A-Z0-9]{4}(?:[-\\s]?[A-Z0-9]{4}){' + (n - 1) + '}')); if (m) ruw = m[0]; }
  const pos = el.selectionStart == null ? ruw.length : el.selectionStart, aanEind = pos >= el.value.length;
  const s = schoon(ruw).slice(0, max), voor = Math.min(schoon(el.value.slice(0, pos)).length, s.length);
  let v = (s.match(/.{1,4}/g) || []).join('-');
  if (s.length && s.length % 4 === 0 && s.length < max && !String(e.inputType || '').startsWith('delete')) v += '-';
  if (v === el.value) return;
  el.value = v;
  const p = aanEind ? v.length : voor + Math.floor(Math.max(voor - 1, 0) / 4);
  try { el.setSelectionRange(p, p); } catch (_) {}
});
const GEZIN = { url: typeof window !== 'undefined' && typeof window.GEZIN_URL === 'string' ? window.GEZIN_URL : 'https://pgdnappzbdlukhtjpkhk.supabase.co', portaal: 'https://op-niveau.nl/account.html', app: 'typen' };
const GEZIN_SLEUTEL_OUTBOX = 'typenopniveau-outbox';
const GEZIN_SCHOON = c => String(c || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
// iPad/iPhone in Safari (niet vanaf het beginscherm)
const GEZIN_IOS_SAFARI = (() => { try { const ua = navigator.userAgent || '', ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return ios && !OPN_APP && !(navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); } catch (e) { return false; } })();
const GEZIN_KOPPEL = (() => { try {
  const uitLink = GEZIN_SCHOON(new URLSearchParams(location.search).get('koppel'));
  if (uitLink && GEZIN_IOS_SAFARI) {
    // Koppellink geopend in Safari op de iPad: zonder manifest neemt iOS bij "Zet op beginscherm" dit adres (met de code) als startadres.
    // Zo koppelt de app op het beginscherm zichzelf bij de eerste keer openen. Als reserve bewaren we de code ook 7 dagen in een cookie.
    document.querySelectorAll('link[rel="manifest"]').forEach(l => l.remove());
    document.cookie = 'opn-koppel=' + uitLink + ';max-age=604800;path=/;SameSite=Lax;Secure';
  }
  if (uitLink) return uitLink;
  const m = GEZIN_IOS_SAFARI ? null : document.cookie.match(/(?:^|;\s*)opn-koppel=([A-Z0-9-]{8,12})/);
  return m ? GEZIN_SCHOON(m[1]) : '';
} catch (e) { return ''; } })();
function gezinKoekjeWeg() { try { document.cookie = 'opn-koppel=;max-age=0;path=/;SameSite=Lax;Secure'; } catch (e) { } }
let syncStatus = '', syncFout = '', _syncBezig = null, _vuil = false;

const gezinAan = () => !!GEZIN.url;
const gezinUrl = () => GEZIN.url.replace(/\/$/, '') + '/functions/v1/app?app=' + GEZIN.app;
function gezinToegang() { if (!S.gezin) return true; const t = S.toegang; return !t || (t.ok !== false && (!t.tot || Date.now() < t.tot)); }
// Proefles: zonder gekoppeld ouderaccount is alleen les 1 open (keuze Sander 3-12: "een les gratis").
// De cursus zelf koopt de ouder op op-niveau.nl (eenmalig, twee jaar); daarna koppelt het kind de app met de koppelcode.
const GRATIS_LES = 'l1';
const GRATIS_SCHERMEN = ['voorpagina', 'welkom', 'home', 'houding', 'ouder', 'niveaus', 'account', 'docent', 'gezinKoppel', 'kopen', 'installeren', 'school'];
const gratisModus = () => (gezinAan() || (typeof window !== 'undefined' && window.TYPEN_SLOT === true)) && !S.gezin && !S.master && !(typeof schoolActief === 'function' && schoolActief());
function gezinBlok(naam, arg) {
  if (S.gezin && !gezinToegang() && !['gezinGesloten', 'gezinKoppel', 'welkom', 'voorpagina', 'installeren'].includes(naam)) return 'gezinGesloten';
  if (gratisModus() && !GRATIS_SCHERMEN.includes(naam) && !(naam === 'les' && arg === GRATIS_LES)) return 'kopen';
  return naam;
}
function schKopen() {
  const klaar = typeof lesKlaar === 'function' && lesKlaar(GRATIS_LES);
  band(tg('Je proefles', 'Proefles'), klaar ? tg('Goed gedaan! Les 1 zit erop', 'Les 1 afgerond') : 'De rest van de cursus', '');
  app().innerHTML = '<div class="wrap smal"><div class="kaart kopen"><span class="eyebrow">De hele typcursus</span><h2>' + tg('Wil je verder leren typen?', 'Verder met de cursus?') + '</h2>' +
    '<p>' + tg('Les 1 is gratis. Met de hele cursus leer je alle toetsen in 37 lessen. Je racet tegen de haas en haalt je typdiploma.', 'Les 1 is gratis. De hele cursus heeft 37 lessen, niveautoetsen, trainingen en de typdiploma\'s A, B en C.') + '</p>' +
    // geen koopoproep aan het kind (ACM, zwarte lijst): het kind laat het scherm aan de ouder zien (kwaliteitscontrole 1-1-2027)
    '<p><b>Wil je verder? Laat dit scherm aan je ouder zien.</b></p>' +
    '<div class="voorouders" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--lijn)"><p class="klein" style="margin:0 0 6px"><b>Voor ouders</b></p>' +
    '<ul class="kooplijst"><li>Typen zit in Compleet. U kunt de cursus ook los kopen: één keer betalen, geen abonnement.</li><li>Uw kind heeft geen e-mailadres of wachtwoord nodig.</li><li>De voortgang van les 1 blijft bewaard.</li></ul>' + opnOuderRegel() + '</div>' +
    '<div class="rij" style="margin-top:14px;flex-wrap:wrap;gap:10px"><button class="knop zacht" id="kpKoppel">Ik heb een koppelcode</button><button class="knop zacht" id="kpLes1">' + (klaar ? 'Les 1 nog een keer' : 'Naar les 1') + '</button></div></div></div>';
  $('#kpKoppel').onclick = () => go('gezinKoppel');
  $('#kpLes1').onclick = () => go('les', GRATIS_LES);
}

// ---------- outbox met antwoorden (blijft bewaard tot de server ze heeft) ----------
function outbox() { try { return JSON.parse(localStorage.getItem(GEZIN_SLEUTEL_OUTBOX) || '[]'); } catch (e) { return []; } }
function zetOutbox(l) { try { localStorage.setItem(GEZIN_SLEUTEL_OUTBOX, JSON.stringify(l.slice(-1000))); } catch (e) { } }
function gezinEvent(e) {
  if (!S.gezin && !(S.school && S.school.code)) return;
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
  const eigen = { pin: S.pin, stem: S.stem, gezin: S.gezin, toegang: S.toegang, school: S.school };
  const [oud, nieuw] = (S.upd || 0) <= (staat.upd || 0) ? [S, staat] : [staat, S];
  const m = gzMerge(oud, nieuw); m.upd = Math.max(S.upd || 0, staat.upd || 0);
  for (const k of ['id', 'klas']) delete m[k];
  S = Object.assign(nieuweToestand(), m, eigen, { naam: staat.naam || S.naam });
  // keuring 16 N1: de klasscore (toezicht) komt alleen van de schoolserver, als geheel; nooit per veld samengevoegd of lokaal bewaard
  // instapVrij (ouder staat de instaptoets eerder toe) schrijft alleen de server
  if (staat.instapVrij) S.instapVrij = staat.instapVrij; else delete S.instapVrij;
  if (S.school) S.toezicht = staat.toezicht && typeof staat.toezicht === 'object' ? staat.toezicht : {}; else delete S.toezicht;
  try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { }
}
function teVersturen() { const o = Object.assign({}, S); for (const k of ['pin', 'gezin', 'toegang', 'stem', 'school', 'ergo', 'toezicht', 'instapVrij']) delete o[k];   // toezicht schrijft alleen de schoolserver
  if (S.school) {   // op school gaat de bijnaam niet mee, ook niet op een diploma
    delete o.naam;
    if (S.diplomas) { o.diplomas = {}; for (const [k, v] of Object.entries(S.diplomas)) { const c = Object.assign({}, v); delete c.naam; o.diplomas[k] = c; } }
  }
  return o; }

async function gezinPost(d) {
  const r = await fetch(gezinUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (!r.ok || j.fout) { const f = new Error(j.fout || j.error || ('Fout ' + r.status)); f.status = r.status; throw f; }
  return j;
}
// de server kent dit apparaat niet meer: de ouder ontkoppelde het of verwijderde het account
const gezinOntkoppeld = () => !!(S.gezin && S.toegang && S.toegang.status === 'ontkoppeld');
function gezinStand(t) { if (!t) return; const was = gezinToegang(); S.toegang = { ok: !!t.ok, tot: t.tot ? +new Date(t.tot) || t.tot : 0, status: t.status || '' }; try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { } return was; }

// ---------- koppelen ----------
// Koppelen in één keer: het startscherm op op-niveau.nl geeft de apparaatsleutel van dit vak mee in het #-deel (#opnk=id.sleutel).
// Is dit apparaat nog niet gekoppeld, dan haalt het vak daarmee naam, groep en voortgang op. De sleutel verloopt niet.
let GEZIN_SLEUTEL = (() => { try {
  const m = /[#&]opnk=([0-9a-fA-F-]{8,40})\.([A-Za-z0-9_-]{16,100})/.exec(decodeURIComponent(location.hash || ''));
  if (!m) return null;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  return { i: m[1], t: m[2] };
} catch (e) { return null; } })();
async function gezinKoppel(code) {
  const sl = !String(code || '').trim() && GEZIN_SLEUTEL;
  let j; try { j = await gezinPost(sl ? { actie: 'koppel', id: sl.i, token: sl.t } : { actie: 'koppel', code }); } catch (e) { GEZIN_SLEUTEL = null; throw e; }
  S.gezin = { id: j.id, code: j.code, naam: j.naam, klas: j.klas };
  S.demoAcc = !!j.demo;
  // schooldemo: de schoolleider kiest op het startscherm groep 3-8 (OPN_GROEP); de proefleerling krijgt die groep, anders groep 6
  if (j.demo) { const g = +globalThis.OPN_GROEP; S.gezin.klas = 'groep ' + (g >= 3 && g <= 8 ? g : 6); }
  S.naam = j.naam || S.naam;
  if (j.staat) gezinNeemOver(j.staat);
  if (j.steun) steunVanServer(j.steun);
  gezinStand(j.toegang); S.upd = Date.now(); bewaar(); _vuil = true;
  gezinKoekjeWeg(); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
  return j;
}
// iPad/iPhone in de browser: de app op het beginscherm heeft een eigen geheugen, los van Safari.
// Daarom eerst op het beginscherm zetten en dan in die app koppelen, anders moet het twee keer.
function gezinEerstBeginscherm() { return GEZIN_IOS_SAFARI && !(typeof OPN_TERUG !== 'undefined' && OPN_TERUG) && !(typeof OPN_SCHIL !== 'undefined' && OPN_SCHIL); }
function gezinBeginschermUitleg() {
  const deel = '<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>';
  return '<div class="kaart" id="gzIos" style="border:2px solid var(--knop);text-align:left;margin:12px 0"><h3 style="margin-top:0">📲 Zet Typen op Niveau op je beginscherm</h3><ol>' +
    '<li>Tik op het deel-icoon ' + deel + ' en kies <b>Zet op beginscherm</b>, daarna <b>Voeg toe</b>.</li>' +
    '<li>Open Typen op Niveau vanaf het beginscherm. De app koppelt dan vanzelf. Je hoeft niets te typen.</li></ol>' +
    (GEZIN_KOPPEL ? '<p class="klein zacht">Vraagt de app toch om een code? Typ dan <b style="letter-spacing:1px">' + esc(GEZIN_KOPPEL) + '</b>. De code werkt 7 dagen. U kunt hem één keer gebruiken.</p>' : '') + '</div>';
}
function schGezinKoppel() {
  const ios = gezinEerstBeginscherm();
  band('Ouderaccount', 'Koppel dit apparaat', 'Met de koppelcode van je ouder bewaar je je voortgang veilig, ook op andere apparaten.');
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Koppelen</span><h2>Typ de koppelcode</h2>' + (ios ? gezinBeginschermUitleg() + '<p class="zacht">Liever gewoon hier in de browser oefenen? Dat kan ook: koppel dan hieronder.</p>' : ((GEZIN_KOPPEL || GEZIN_SLEUTEL) ? '<p class="zacht">Even geduld, we koppelen dit apparaat…</p>' : '<p class="zacht">Je ouder maakt de code op op-niveau.nl. Hij is 7 dagen geldig.</p>')) +
    '<input class="invoer" id="gzCode" data-code="2" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH" maxlength="30" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase" value="' + esc(GEZIN_KOPPEL) + '">' +
    '<div class="rij" style="margin-top:12px"><button class="knop' + (ios ? ' zacht' : '') + '" id="gzStart">' + (ios ? 'Toch hier in de browser koppelen' : 'Koppelen') + '</button><button class="terug" id="gzTerug">← Terug</button></div><div id="gzMelding"></div>' +
    (OPN_APP ? '<p class="klein zacht" style="margin-top:8px">Bent u de ouder? Een koppelcode maakt u in uw account op op-niveau.nl.</p></div></div>'
      : '<p class="klein zacht" style="margin-top:8px">Bent u de ouder? <a href="' + GEZIN.portaal + '">Log in op op-niveau.nl</a> om een koppelcode te maken. Nog geen cursus? <a href="' + GEZIN.portaal + '?kopen=typen">Koop de cursus</a>.</p></div></div>');
  const doe = async () => {
    const b = $('#gzStart'); b.disabled = true; $('#gzMelding').innerHTML = '';
    try { await gezinKoppel($('#gzCode').value); if (opnNaKoppelen()) return; toast(S.naam ? 'Gekoppeld! Welkom, ' + S.naam + '.' : 'Gekoppeld! Welkom.'); go('home'); }
    catch (e) { if (navigator.onLine !== false) gezinKoekjeWeg(); $('#gzMelding').innerHTML = '<div class="melding fout">' + esc(e.status === 429 ? 'Te vaak geprobeerd. Wacht een kwartiertje.' : e.message || 'Deze koppelcode klopt niet.') + '</div>'; b.disabled = false; }
  };
  $('#gzStart').onclick = doe; $('#gzCode').addEventListener('keydown', e => { if (e.key === 'Enter') doe(); });
  const t = $('#gzTerug'); if (t) t.onclick = () => go(begonnen() ? 'home' : 'voorpagina');
  // koppellink op een laptop, Android of in de app op het beginscherm: meteen koppelen, niets typen
  if (((GEZIN_KOPPEL && $('#gzCode').value) || GEZIN_SLEUTEL) && !ios && (!S.gezin || gezinOntkoppeld())) setTimeout(doe, 60);
}

// ---------- abonnement gestopt ----------
function schGezinGesloten() {
  if (gezinOntkoppeld()) {
    band('Niet meer gekoppeld', 'Dit apparaat is niet meer gekoppeld', '');
    app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Niet meer gekoppeld</span><h2>Dit apparaat is niet meer gekoppeld</h2><p>Je ouder of verzorger heeft dit apparaat losgekoppeld of het account gestopt. Wil je weer oefenen? Vraag je ouder om een nieuwe koppellink van op-niveau.nl en open die op dit apparaat.</p>' +
      '<div class="rij" style="margin-top:12px"><button class="knop" id="gzNieuw">Ik heb een nieuwe code</button></div></div></div>';
    $('#gzNieuw').onclick = () => go('gezinKoppel'); return;
  }
  band('Even pauze', 'De toegang is verlopen', '');
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Even pauze</span><h2>Oefenen kan nu niet</h2><p>De toegang tot Typen op Niveau is verlopen. Vraag je ouder om in te loggen op op-niveau.nl. Alles wat je geleerd hebt, blijft bewaard.</p>' +
    '<div class="rij" style="margin-top:12px"><button class="knop" id="gzOpnieuw">Opnieuw proberen</button><a class="knop zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Inloggen op op-niveau.nl</a></div></div></div>';
  $('#gzOpnieuw').onclick = async () => { await sync(); if (gezinToegang()) go('home'); else toast('De toegang is nog niet verlengd.'); };
}

// ---------- opslaan bij de ouderomgeving ----------
function sync() {
  if (S.school && typeof schoolSync === 'function') return schoolSync();
  if (!gezinAan() || !S.gezin) return Promise.resolve();
  if (_syncBezig) return _syncBezig;
  _syncBezig = (async () => {
    const ev = outbox().slice(0, 300);
    try {
      const j = await gezinPost(Object.assign({ actie: 'sync2', id: S.gezin.id, code: S.gezin.code, staat: teVersturen(), events: ev }, typeof opnDossierVak === 'function' && opnDossierVak() ? { vak: opnDossierVak() } : {}));
      const was = gezinStand(j.toegang);
      if (j.steun) steunVanServer(j.steun);
      if (j.toegang && j.toegang.ok) {
        const klaar = new Set(j.verwerkt || []); zetOutbox(outbox().filter(e => !klaar.has(e.eid)));
        if (j.staat) {
          const voor = JSON.stringify(teVersturen()); gezinNeemOver(j.staat);
          // Voortgang van een ander apparaat binnengekomen: het startscherm opnieuw tekenen (niet midden in een oefening).
          if (JSON.stringify(teVersturen()) !== voor && SCHERM === 'home') go('home');
        }
        _vuil = false;
      }
      syncStatus = 'ok'; syncFout = '';
      if (was && !gezinToegang() && SCHERM !== 'gezinGesloten') go('gezinGesloten');
    } catch (e) {
      if (e.status === 401) {   // niet (meer) gekoppeld: hier stopt het oefenen
        S.toegang = { ok: false, tot: 0, status: 'ontkoppeld' }; zetOutbox([]); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (_) { }
        syncStatus = 'ok'; syncFout = ''; if (SCHERM !== 'gezinGesloten') go('gezinGesloten');
      } else { syncStatus = 'fout'; syncFout = e.message || ''; }
    }
    finally { _syncBezig = null; }
  })();
  return _syncBezig;
}

// ---------- ouderhoek: stand van de koppeling ----------
function gezinOuderKaart() {
  if (!gezinAan()) return '';
  if (!S.gezin) return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Ouderaccount</span><p class="klein">Met een ouderaccount bewaart u de voortgang veilig en kunt u op meer apparaten oefenen. Log in op op-niveau.nl, maak een koppelcode en typ die hier.</p><div class="rij"><button class="knop klein" id="gzNaarKoppel">Koppelcode invoeren</button><a class="knop klein zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Inloggen</a></div></div>';
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Ouderaccount</span><p class="klein">Gekoppeld als <b>' + esc(S.gezin.naam || S.naam) + '</b>' + (S.gezin.klas ? ' (' + esc(S.gezin.klas) + ')' : '') + '. De voortgang wordt bewaard in de ouderomgeving' + (syncStatus === 'fout' ? '; nu even niet: ' + esc(syncFout) : '') + '.</p><a class="knop klein zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Inloggen op op-niveau.nl</a></div>';
}
function gezinOuderKnoppen() { const b = $('#gzNaarKoppel'); if (b) b.onclick = () => go('gezinKoppel'); }

// ---------- opstarten ----------
function gezinStart() {
  if (!gezinAan()) return null;
  setInterval(() => { if (_vuil || outbox().length) sync(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sync(); });
  // Demo voor scholen: "Opnieuw beginnen" geeft ?opnieuw=1 mee. Alleen bij een proefleerling van een democode
  // (S.demoAcc, of de bijnaam Demo die de server daar geeft) begint Typen dan met een nieuwe proefleerling. Echte leerlingen niet.
  if (GEZIN_KOPPEL && /[?&]opnieuw=1/.test(location.search) && S.gezin && (S.demoAcc || S.naam === 'Demo')) {
    try { [SLEUTEL, GEZIN_SLEUTEL_OUTBOX, 'typen-lesplek', 'typen-instapplek'].forEach(k => localStorage.removeItem(k)); } catch (e) { }
    S = nieuweToestand();
  }
  // al gekoppeld (de app op het beginscherm opent altijd met hetzelfde adres): de code stil negeren
  if (GEZIN_KOPPEL && S.gezin && !gezinOntkoppeld()) { gezinKoekjeWeg(); if (opnNaKoppelen()) return null; try { if (location.search) history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } }
  else if (GEZIN_KOPPEL) return 'gezinKoppel';
  else if (GEZIN_SLEUTEL && (!S.gezin || gezinOntkoppeld())) return 'gezinKoppel';
  if (S.school) { if (S.school.uit) return 'school'; sync(); }
  if (S.gezin) sync().then(() => { if (!gezinToegang() && SCHERM !== 'gezinGesloten') go('gezinGesloten'); });
  return null;
}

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

/* ===== Dyslexiemodus (extra leessteun) =====
   Neutrale schakelaar S.leessteun. De ouder zet hem aan in het portaal op op-niveau.nl (komt mee bij koppelen en
   opslaan), of het kind zet hem aan bij Account. We bewaren alleen aan of uit: geen reden, geen verklaring.
   Alleen hulpmiddelen uit de landelijke richtlijnen voor scholen (Rijksoverheid, Protocol ERWD): in Typen betekent dat
   extra tijd (geen snelheidsdoel, alleen nauwkeurigheid) en meer ruimte in de uitleg. Geen speciaal lettertype. */
const leesSteun = () => !!(typeof S !== 'undefined' && S && S.leessteun);
const HULP_PUNTEN = [
  'Geen snelheidsdoel: je haalt een les met 90% goed, in je eigen tempo.',
  'Sterren krijg je voor nauwkeurig typen, niet voor snel typen.',
  'Meer ruimte tussen letters, woorden en regels in de uitleg.',
];
function hulpstandToepassen() { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('leessteun', leesSteun()); }
function zetLeessteun(aan) { S.leessteun = !!aan; if (aan) S.stem = true; bewaar(); hulpstandToepassen(); toast('Dyslexiemodus staat ' + (aan ? 'aan.' : 'uit.')); if (typeof kopBalk === 'function') try { kopBalk(); } catch (e) { } }
// snelheidsdoel van een les of niveautoets: in de dyslexiemodus geen (alleen 90% goed telt)
const apmDoel = d => leesSteun() ? 0 : d;
// Stand uit het ouderportaal: alleen overnemen als de ouder iets veranderde.
function steunVanServer(st) {
  if (!S || !st || typeof st !== 'object' || typeof st.lezen !== 'boolean') return;
  const was = S.steunSrv || {};
  if (st.lezen !== was.lezen) { S.leessteun = st.lezen; if (st.lezen) S.stem = true; }
  S.steunSrv = { lezen: !!st.lezen, rekenen: !!st.rekenen };
  try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { }
  hulpstandToepassen();
}
function steunKaartHtml() {
  return '<div class="kaart steunkaart" style="margin-top:16px"><h3 class="kaartkop">Extra steun</h3>' +
    '<label class="steunvink"><input type="checkbox" id="leessteunVink"' + (leesSteun() ? ' checked' : '') + '> <b>Dyslexiemodus</b> <span class="zacht">(extra leessteun)</span></label>' +
    '<ul class="klein">' + HULP_PUNTEN.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' +
    '<p class="klein zacht" style="margin:8px 0 0">Deze hulpmiddelen komen uit de landelijke richtlijnen voor scholen. Je hebt geen verklaring nodig. We bewaren alleen of het aan is.' + (S.gezin ? ' Je ouder kan het ook aanzetten op op-niveau.nl.' : '') + '</p></div>';
}
function steunKaartKnoppen() { const v = $('#leessteunVink'); if (v) v.onchange = () => zetLeessteun(v.checked); }

// ===== Voor ouders: oefentijd per dag (deze week of deze maand) en de groeilijn van de typsnelheid =====
// Zelfde blokken als in Rekenen en Taal. Alles komt uit wat al op het apparaat staat: S.tijd (seconden per dag),
// S.apmDag (beste aanslagen per minuut per dag), S.tests (snelheidstests) en S.diplomas. Geen namen of andere persoonsgegevens.
let OG_MODUS = 'week';
function ogDagen(n) {
  const nu = new Date(), l = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() - i); l.push({ d, m: Math.round(((S.tijd || {})[vandaag(d.getTime())] || 0) / 60) }); }
  return l;
}
function ogStaafjes(modus) {
  const n = modus === 'maand' ? 30 : 7, l = ogDagen(n), max = Math.max(15, ...l.map(x => x.m));
  const B = n > 7 ? 10 : 34, G = n > 7 ? 3 : 12, H = 90, W = n * (B + G) - G;
  const label = (x, i) => n === 7 ? x.d.toLocaleDateString('nl-NL', { weekday: 'short' }).replace('.', '') : (x.d.getDay() === 1 || i === n - 1 ? String(x.d.getDate()) : '');
  const o = l.map((x, i) => { const h = x.m ? Math.max(3, Math.round(H * x.m / max)) : 0, X = i * (B + G);
    return '<g><title>' + x.d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }) + ': ' + x.m + ' min</title>'
      + '<rect x="' + X + '" y="' + (H - h + 14) + '" width="' + B + '" height="' + Math.max(h, 1) + '" rx="' + (n > 7 ? 2 : 4) + '" fill="' + (x.m ? (i === n - 1 ? 'var(--knop)' : 'var(--acc)') : 'var(--lijn)') + '"></rect>'
      + (x.m && n === 7 ? '<text x="' + (X + B / 2) + '" y="' + (H - h + 10) + '" text-anchor="middle" class="og-as">' + x.m + '</text>' : '')
      + '<text x="' + (X + B / 2) + '" y="' + (H + 30) + '" text-anchor="middle" class="og-as">' + label(x, i) + '</text></g>'; }).join('');
  const tot = l.reduce((t, x) => t + x.m, 0), dagen = l.filter(x => x.m).length;
  return '<svg class="og-staaf" viewBox="0 0 ' + W + ' ' + (H + 36) + '" role="img" aria-label="Minuten geoefend per dag">' + o + '</svg>' +
    '<p class="klein" style="margin:4px 0 0"><b>' + tot + (tot === 1 ? ' minuut' : ' minuten') + '</b> geoefend, op ' + dagen + ' van de ' + n + ' dagen.' + (n === 30 ? ' Onder de staafjes staan de maandagen.' : '') + '</p>';
}
// per dag de hoogste snelheid uit lessen, trainingen, snelheidstests en diploma's
function ogGroeiPunten() {
  const per = {};
  const zet = (dag, apm) => { if (apm > 0 && (!per[dag] || apm > per[dag])) per[dag] = apm; };
  Object.entries(S.apmDag || {}).forEach(([d, a]) => zet(d, +a));
  (S.tests || []).forEach(x => x && x.t && zet(vandaag(x.t), x.apm));
  Object.values(S.diplomas || {}).forEach(x => x && x.t && zet(vandaag(x.t), x.apm));
  return Object.keys(per).sort().map(d => ({ t: +new Date(d + 'T12:00:00'), y: per[d], d }));
}
function ogGroei(naam) {
  const p = ogGroeiPunten(), DAG_MS = 864e5;
  if (p.length < 2 || p[p.length - 1].t - p[0].t < 3 * DAG_MS) return '<p class="zacht">Na een paar dagen oefenen ziet u hier hoe ' + esc(naam) + ' groeit.</p>';
  const W = 360, H = 190, L = 40, R = 8, T = 8, Bm = 26;
  const t0 = p[0].t, t1 = Math.max(p[p.length - 1].t, t0 + DAG_MS);
  const stap = Math.max(...p.map(q => q.y)) > 120 ? 50 : 25, y1 = Math.max(stap * 2, Math.ceil(Math.max(...p.map(q => q.y)) / stap) * stap);
  const X = t => L + (W - L - R) * (t - t0) / (t1 - t0), Y = y => T + (H - T - Bm) * (1 - y / y1);
  let o = '';
  for (let k = 0; k <= y1; k += stap) o += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(k).toFixed(1) + '" y2="' + Y(k).toFixed(1) + '" stroke="var(--lijn)"></line><text x="' + (L - 6) + '" y="' + (Y(k) + 4).toFixed(1) + '" text-anchor="end" class="og-as">' + k + '</text>';
  const fmt = t => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  o += '<text x="' + L + '" y="' + (H - 8) + '" class="og-as">' + fmt(t0) + '</text><text x="' + (W - R) + '" y="' + (H - 8) + '" text-anchor="end" class="og-as">' + fmt(t1) + '</text>';
  o += '<polyline points="' + p.map(q => X(q.t).toFixed(1) + ',' + Y(q.y).toFixed(1)).join(' ') + '" fill="none" stroke="var(--knop)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>';
  o += p.map(q => '<circle cx="' + X(q.t).toFixed(1) + '" cy="' + Y(q.y).toFixed(1) + '" r="4" fill="var(--knop)"><title>' + esc(fmt(q.t)) + ': ' + q.y + ' aanslagen per minuut</title></circle>').join('');
  return '<svg class="og-groei" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Groeilijn: de typsnelheid van ' + esc(naam) + ' over de tijd">' + o + '</svg>' +
    '<p class="klein zacht" style="margin:4px 0 0">Elke stip is de hoogste snelheid van die dag, in aanslagen per minuut. Alleen goed getypte tekens tellen mee.</p>';
}
function ogModus(m) {
  OG_MODUS = m; const el = $('#ogStaaf'); if (el) el.innerHTML = ogStaafjes(m);
  document.querySelectorAll('.og-knop').forEach(b => b.classList.toggle('aan', b.dataset.m === m));
}
function ogKaart(naam) {
  return '<div class="kaart" style="margin-top:16px"><div class="og-kop"><span class="eyebrow">Zo oefende ' + esc(naam) + '</span>' +
    '<span class="og-wissel"><button class="og-knop' + (OG_MODUS === 'week' ? ' aan' : '') + '" data-m="week" type="button">Week</button><button class="og-knop' + (OG_MODUS === 'maand' ? ' aan' : '') + '" data-m="maand" type="button">Maand</button></span></div>' +
    '<div id="ogStaaf">' + ogStaafjes(OG_MODUS) + '</div></div>' +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Zo groeit ' + esc(naam) + '</span>' + ogGroei(naam) + '</div>';
}
// geen onclick in de HTML (strenge Content-Security-Policy)
function ogKnoppen() { document.querySelectorAll('.og-knop').forEach(b => b.onclick = () => ogModus(b.dataset.m)); }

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

// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// d = procent gehaalde lessen: Toetsen (niveau 1 t/m 5 van de typecursus), Vlot typen (6), Voor school (7).
// Niveau op de schaal 1 t/m 12 van Op Niveau, via de groep van elk cursusniveau (NIVEAUS): groep 5 = 3, groep 5-6 = 4,
// groep 6-7 = 5, groep 7-8 = 6, groep 8 en brugklas = 7. p = hoeveel lessen van dat niveau gehaald zijn.
const OPN_VAK = {
  id: 'typen', naam: 'Typen', niveaus: 7,
  OP: { 1: 3, 2: 4, 3: 4, 4: 5, 5: 5, 6: 6, 7: 7 },
  voortgang() {
    if (typeof S === 'undefined' || !S || !begonnen() || !S.les) return null;
    const pct = f => { const l = LESSEN.filter(f); return l.length ? 100 * l.filter(x => lesKlaar(x.id)).length / l.length : 0; };
    const d = [pct(l => l.nv <= 5), pct(l => l.nv === 6), pct(l => l.nv === 7)];
    const nivs = [...new Set(Object.values(this.OP))].sort((a, b) => a - b);
    const n = nivs.find(x => LESSEN.some(l => this.OP[l.nv] === x && !lesKlaar(l.id))) || nivs[nivs.length - 1];
    return { n, p: pct(l => this.OP[l.nv] === n), d, h: teHerhalen().length };
  },
  slim() { go('oefen'); },
  // Slimme Start deel 1 (herhalen): de herhalingsronde met toetsen die een tijdje niet geoefend zijn; anders slim oefenen
  herhaal() { if (teHerhalen().length) go('herhaal'); else go('oefen'); },
  // Slimme Start-blok (Sander 25-12): na een rondje met tijd over verder in Typen. Na de herhalingsronde slim oefenen
  // op je lastige toetsen; anders eerst nog klaarstaande herhaling, dan weer slim oefenen. Zie opnSlimNaTyp.
  verder(vorig) { if (!(vorig && vorig.fouten) && teHerhalen().length) go('herhaal'); else go('oefen'); },
  // Gratis proefles in de app (zie opnapp.js): les 1 zonder account, daarna dicht (in de app zonder kooplink).
  test: {
    wat: 'proefles', uitslagScherm: 'les',
    heeftAccount() { return !!(S.gezin || S.master || S.school); },
    isTest() { return !!S.opnTest; },
    start() { S.gestart = true; S.opnTest = true; bewaar(); go('les', GRATIS_LES); },
    klaar() { return !!(S.opnTest && lesKlaar(GRATIS_LES)); },
    mag(scherm) { return ['les', 'houding'].includes(scherm); },
    uitslag() { return { n: 0, delen: [['Les 1', 'klaar']] }; }
  }
};

// Leerlingdossier: dezelfde getallen gaan bij het opslaan mee naar de server (alleen getallen, geen naam), zodat het
// startscherm, het ouderportaal en de leerkracht alle vakken samen kunnen laten zien. od = aantal oefendagen (5 min of meer, uit S.tijd).
function opnDossierVak() {
  try {
    const v = OPN_VAK.voortgang(); if (!v || !v.n) return null;
    const dag = (typeof S !== 'undefined' && S && S.tijd) || {};   // seconden getypt per dag
    // x (kwaliteitsadvies 12-12): apm = record aanslagen per minuut, dip = hoogste diploma (0 geen, 1 A, 2 B, 3 C),
    // bt = procent zonder twijfelen over de laatste lessen (kijkmeter). Alleen platte getallen 0-999, geen namen of tekst.
    const st = (typeof S !== 'undefined' && S) || {}, rec = (st.tests || []).reduce((m, t) => Math.max(m, t.apm || 0), 0);
    const dip = ['C', 'B', 'A'].findIndex(k => st.diplomas && st.diplomas[k]), kr = st.kijkRecent || [];
    const x = { apm: Math.min(999, Math.round(rec)), dip: dip < 0 ? 0 : 3 - dip, bt: kr.length ? Math.max(0, Math.min(100, Math.round(kr.reduce((a, b) => a + b, 0) / kr.length))) : 0 };
    return { n: v.n, p: Math.round(v.p || 0), d: (v.d || []).map(x => Math.round(x || 0)), h: v.h || 0, od: Object.values(dag).filter(s => s >= 300).length, x };
  } catch (e) { return null; }
}

// Slimme Start-blok van 10 minuten in Typen: na een rondje slim oefenen of herhalen (tussenstand onder het typvak) komt bij
// tijd over één knop Verder oefenen (opnSlimNaRonde in opnapp.js); Enter doet dan hetzelfde als die knop.
// Zonder Slimme Start verandert er niets. herhaal: true als het rondje de herhalingsronde was.
function opnSlimNaTyp(herhaal) {
  try {
    if (typeof opnSlimTot !== 'function' || !opnSlimTot() || typeof opnSlimNaRonde !== 'function') return false;
    const el = document.querySelector('#typ .tussen'); if (!el) return false;
    if (typeof TUSSEN_AF === 'function') TUSSEN_AF();   /* Enter niet meer naar Nog een ronde */
    const ok = opnSlimNaRonde(el, { fouten: !!herhaal });
    if (ok) opnSlimEnter();
    return ok;
  } catch (e) { return false; }
}
/* Enter en spatie vlak na de laatste letter starten geen nieuw rondje: de knop wacht 600 ms. Daarna doet Enter hetzelfde
   als de knop, ook als het venster 'Nieuwe ster' de focus had weggehaald (keuring 16 slimblok-eigen). */
function opnSlimEnter() {
  const knop = document.getElementById('opnSlimVerder'), b = knop && knop.querySelector('button, a'); if (!b) return;
  try { knop.scrollIntoView({ block: 'nearest' }); } catch (e) { }   /* op een laptop staat het kader anders onder het toetsenbord (keuring 16 T4) */
  const t0 = Date.now(); if (b.tagName === 'BUTTON') { b.disabled = true; setTimeout(() => { b.disabled = false; if (!document.querySelector('.feest')) try { b.focus({ preventScroll: true }); } catch (e) { } }, 600); }
  const kb = e => {
    if (!knop.isConnected) { document.removeEventListener('keydown', kb, true); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (Date.now() - t0 < 600) { e.preventDefault(); e.stopPropagation(); return; }
    if (e.key !== 'Enter' || document.querySelector('.feest')) return;   /* het sterrenvenster sluit eerst met zijn eigen knop */
    const a = document.activeElement; if (a && a !== document.body && knop.contains(a)) return;   /* knop heeft de focus: die doet het zelf */
    e.preventDefault(); document.removeEventListener('keydown', kb, true); b.click();
  };
  document.addEventListener('keydown', kb, true);
}
/* Lengte van een rondje in de Slimme Start: is er weinig tijd over, dan een kortere tekst, zodat een deel niet ver
   over de 10 minuten loopt (keuring 16: bij 30 apm duurde een deel 14 min). Buiten de Slimme Start de gewone lengte. */
function opnSlimTekens(standaard) {
  try {
    const tot = typeof opnSlimTot === 'function' ? opnSlimTot() : 0; if (!tot) return standaard;
    const dagen = Object.values((typeof S !== 'undefined' && S && S.apmDag) || {}), apm = Math.max(20, dagen.length ? Math.min(...dagen.slice(-5)) : 30);
    return Math.max(30, Math.min(standaard, Math.round((tot - Date.now()) / 60000 * apm)));
  } catch (e) { return standaard; }
}

// ===== Makerstoegang (master.js) in Typen op Niveau =====
// Het startscherm van de Op Niveau-app opent een vak met #gsm=<code>; master.js controleert die en onthoudt hem.
// Is dit apparaat ontgrendeld (gsMaster), dan: alle lessen open, geen proefles-slot of instaptoets-slot,
// en in de app geen terugsturen naar het startscherm vanaf de voorpagina (dan meteen naar het beginscherm van het vak).
// Er wordt niets in de voortgang (S) gezet: zet je de makerstoegang uit, dan is alles weer zoals het was.
if (typeof gsMaster === 'function' && gsMaster()) {
  lesOpen = () => true;
  opnTestStap = () => false;
  const _gezinBlok = gezinBlok;
  gezinBlok = (naam, arg) => (S.gezin ? _gezinBlok(naam, arg) : naam);
  const _go = go;
  go = (s, a, b) => {
    if (OPN_APP && (s === 'voorpagina' || s === 'kopen')) s = begonnen() ? 'home' : 'welkom';
    return _go(s, a, b);
  };
}
