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
