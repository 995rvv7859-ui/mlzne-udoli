/* Bílý tygřík – parťák. Vrstvy z obr/tygrik (tygrik.py: tělo + výrazy jako rozdíl proti šabloně, pózy spí / vyděšený).
   Stav S.tyg = { jmeno, hlad 0–100, pratelstvi (body), napovedaDen, pohlazeno }.
   Přátelství odemyká: 1 chodí s tebou · 2 čenichá skryté věci · 3 nese věci (+1 materiálu) · 4 nápověda v hádance 1× za den. */
import { sprite } from './kresby.js';

export const UROVNE = [0, 20, 45, 75];
export const SCHOPNOSTI = ['Chodí s tebou na výpravy', 'Vyčenichá skryté věci', 'Nese věci (+1 materiálu)', 'Nápověda v hádance (1× za den)'];
const M = { w: 0, h: 0, kotva: [0, 0], vyrazy: [], pozy: {} };
const IMG = {};
const cache = new Map();

const nacti = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
export async function nactiTygrika() {
  try {
    const r = await fetch('obr/tygrik/manifest.json'); if (!r.ok) return false;
    Object.assign(M, await r.json());
    await Promise.all(['telo', ...M.vyrazy, ...Object.keys(M.pozy)].map(async id => { IMG[id] = await nacti(`obr/tygrik/${id}.png`); }));
    return !!IMG.telo;
  } catch { return false; }
}
export const maObrazek = () => !!IMG.telo;

/* sprite (canvas s kotvou u tlapek) – výraz: telo | mluvi | radost | smutek | hlad | mrk | spi | vydeseny */
/* model kreslil některé pózy menší – srovnání podle velikosti hlavy proti sedícímu tygříkovi */
const MER = { bok: 1.25, skok: 1.1 };
export function tygSprite(vyraz = 'telo', vyska = 120, zrcadlo = false) {
  const k = vyraz + '|' + vyska + '|' + zrcadlo;
  if (cache.has(k)) return cache.get(k);
  const im = IMG[vyraz] || IMG.telo;
  let s;
  if (!im) s = nahradni(vyska);
  else {
    const p = M.pozy[vyraz] || M, kk = vyska / M.h * (MER[vyraz] || 1), w = p.w * kk, h = p.h * kk;
    const [ax, ay] = (p.kotva || [p.w / 2, p.h]).map(v => v * kk);
    s = sprite(w, h, ax, ay, g => { g.imageSmoothingQuality = 'high'; if (zrcadlo) { g.scale(-1, 1); } g.drawImage(im, -ax, -ay, w, h); });
  }
  cache.set(k, s); return s;
}
function nahradni(v) {   // dokud není grafika: bílé klubko s pruhy
  return sprite(v * 0.8, v, v * 0.4, v * 0.95, g => {
    g.fillStyle = '#fff8ee'; g.beginPath(); g.ellipse(0, -v * 0.3, v * 0.3, v * 0.3, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -v * 0.7, v * 0.22, 0, 7); g.fill();
    g.strokeStyle = '#555'; g.lineWidth = v * 0.03; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * v * 0.12, -v * 0.9); g.lineTo(i * v * 0.1, -v * 0.8); g.stroke(); }
    g.fillStyle = '#6fc3e8'; g.beginPath(); g.arc(-v * 0.08, -v * 0.72, v * 0.03, 0, 7); g.arc(v * 0.08, -v * 0.72, v * 0.03, 0, 7); g.fill();
  });
}

/* ---------- stav ---------- */
export const novyTygrik = jmeno => ({ jmeno, hlad: 60, pratelstvi: 5, napovedaDen: 0, pohlazeno: 0, krmeno: 0 });
export const uroven = T => T ? UROVNE.filter(u => T.pratelstvi >= u).length : 0;   // 1–4
export const doDalsi = T => { const u = uroven(T); return u >= UROVNE.length ? null : UROVNE[u] - T.pratelstvi; };
export function vyraz(T, spi) {
  if (!T) return 'telo';
  if (spi) return 'spi';
  if (T.hlad >= 70) return 'hlad';
  if (T.hlad >= 45 && T.pratelstvi < 20) return 'smutek';
  return 'telo';
}
export const nalada = T => !T ? '' : T.hlad >= 70 ? 'Má hlad' : T.hlad >= 45 ? 'Trochu hladový' : T.pratelstvi >= 45 ? 'Šťastný' : 'Spokojený';
/* uplynulý čas → hlad (asi 5 bodů za hodinu) */
export function cas(T, min) { if (T) T.hlad = Math.min(100, T.hlad + min / 12); }
export function pratel(T, n) {
  if (!T) return false;
  const u = uroven(T); T.pratelstvi += n; return uroven(T) > u;   // true = nová úroveň
}
