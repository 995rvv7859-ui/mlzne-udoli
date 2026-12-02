/* Čas dne: běží činnostmi (krok, rozhovor, hádanka), ne reálným časem. S.min = minuta dne (0–1440). */

export const RANO = 7 * 60;            // probuzení
export const NOC = 20 * 60 + 30;       // od kdy je noc
export const PULNOC = 24 * 60;         // hrdinka usne sama
export const MIN_KROK = 10;            // minut za bod ceny terénu (cesta 2 → 20 min, tráva 3 → 30 min)
export const EN_KROK = 0.5;            // energie za bod ceny terénu
export const TRVANI = { rozhovor: 5, hadanka: 30, vareni: 45, zahradka: 20, zalit: 10, sber: 10, jidlo: 5 };

const CASTI = [[0, 'noc'], [5 * 60, 'svítání'], [6 * 60, 'ráno'], [9 * 60, 'dopoledne'], [11 * 60, 'poledne'],
  [13 * 60, 'odpoledne'], [17 * 60, 'večer'], [NOC, 'noc']];
export const cast = m => { let c = CASTI[0][1]; for (const [od, n] of CASTI) if (m >= od) c = n; return c; };
export const jeNoc = m => m >= NOC || m < 5 * 60;
export const jeVecerNeboNoc = m => m >= 17 * 60 || m < 5 * 60;
export const hhmm = m => { m = Math.round(m); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
/* „2 h 20 min“ */
export const delka = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' h' : '') + (h && r ? ' ' : '') + (r || !h ? r + ' min' : ''); };

/* násobek času chůze podle energie a pohorek */
export function tempo(S) {
  let k = S.en <= 0 ? 2 : S.en < 20 ? 1.5 : 1;
  if (S.vyl.includes('boty')) k *= 0.75;
  return k;
}
/* minuty za krok s cenou c (zaokrouhleno na 5 min) */
export const minutKroku = (S, c) => Math.max(5, Math.round(c * MIN_KROK * tempo(S) / 5) * 5);

/* ručičkové hodiny do canvasu (velikost v CSS px) */
export function hodiny(cv, m, vel = 58) {
  const R = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== vel * R) { cv.width = cv.height = vel * R; cv.style.width = cv.style.height = vel + 'px'; }
  const g = cv.getContext('2d'); g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, vel, vel);
  const c = vel / 2, r = c - 2, noc = jeNoc(m);
  g.fillStyle = noc ? '#2d3170' : '#fffdf6'; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill();
  g.lineWidth = 3; g.strokeStyle = noc ? '#ffd56a' : '#b97a45'; g.stroke();
  // slunce nebo měsíc dole na ciferníku
  g.save(); g.translate(c, c + r * 0.42);
  if (noc) { g.fillStyle = '#ffd56a'; g.beginPath(); g.arc(0, 0, r * 0.2, 0, 7); g.fill(); g.fillStyle = '#2d3170'; g.beginPath(); g.arc(r * 0.09, -r * 0.06, r * 0.17, 0, 7); g.fill(); }
  else { g.fillStyle = '#ffc93d'; g.beginPath(); g.arc(0, 0, r * 0.13, 0, 7); g.fill(); g.strokeStyle = '#ffc93d'; g.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.18, Math.sin(a) * r * 0.18); g.lineTo(Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26); g.stroke(); } }
  g.restore();
  // značky hodin
  g.strokeStyle = noc ? '#c9cdf2' : '#6b6585';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, d = i % 3 ? 0.84 : 0.76; g.lineWidth = i % 3 ? 1.5 : 2.5;
    g.beginPath(); g.moveTo(c + Math.sin(a) * r * d, c - Math.cos(a) * r * d); g.lineTo(c + Math.sin(a) * r * 0.93, c - Math.cos(a) * r * 0.93); g.stroke(); }
  const ruc = (a, d, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.sin(a) * r * d, c - Math.cos(a) * r * d); g.stroke(); };
  ruc((m % 720) / 720 * Math.PI * 2, 0.5, 4, noc ? '#fff' : '#2a2340');      // hodinová
  ruc((m % 60) / 60 * Math.PI * 2, 0.78, 2.5, '#ff6b4a');                   // minutová
  g.fillStyle = noc ? '#fff' : '#2a2340'; g.beginPath(); g.arc(c, c, 3, 0, 7); g.fill();
}
