// ===== Uitlegfilmpjes (14-12, samen met 17 Uitlegfilmpjes) =====
// De filmpjes staan op op-niveau.nl/uitleg/films (één plek voor alle vakken): films.json geeft {id,vak,groep,titel},
// koppeling.json per vak: film-id -> lijst les-id's (Typen: ty5-thuisrij = l1-l6, ty6-bovenrij = l7-l12).
// Lukt het laden niet of zijn er nog geen Typen-films, dan toont de app niets. Nooit verplicht.
// Wat het kind bekeken heeft, blijft alleen op dit apparaat (localStorage, nooit naar de server).
// Bij de eerste les van een blok: "Bekijk eerst de uitleg"; bij de andere lessen een kleine link; op het overzicht een lijst.
const FILM_BASIS = 'https://op-niveau.nl/uitleg/films/', FILM_VAK = 'typen', FILM_SLEUTEL = 'opn-films-typen';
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
