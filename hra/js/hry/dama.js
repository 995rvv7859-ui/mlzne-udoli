/* Česká dáma proti tygříkovi. Deska 8×8, hraje se na tmavých polích, 12 kamenů. Kámen jde a skáče jen šikmo dopředu,
   dáma (koruna) létá po úhlopříčce oběma směry. Skákání je povinné, skoky se řetězí. Remíza po 50 tazích bez braní.
   Políčko i = r*8 + c (r = 0 nahoře). Hráčka +1 (dole, jde nahoru), tygřík −1. Kámen 1, dáma 2. */
import { el } from '../hadanky/zaklad.js';
import { pauza } from './stul.js';
import { deska as novaDeska, figurky } from './deska.js';

const SMERY = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const uvnitr = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

export function start() {
  const B = new Array(64).fill(0);
  for (let i = 0; i < 64; i++) { const r = i >> 3, c = i & 7; if ((r + c) % 2) { if (r < 3) B[i] = -1; if (r > 4) B[i] = 1; } }
  return B;
}

function skoky(B, i0, i, p, cesta, sebrano, out) {
  const r = i >> 3, c = i & 7, s = Math.sign(p), kral = Math.abs(p) === 2;
  let dal = false;
  for (const [dr, dc] of SMERY) {
    if (!kral && dr !== -s) continue;
    let rr = r + dr, cc = c + dc;
    if (kral) while (uvnitr(rr, cc) && (B[rr * 8 + cc] === 0 || rr * 8 + cc === i0)) { rr += dr; cc += dc; }
    if (!uvnitr(rr, cc)) continue;
    const j = rr * 8 + cc;
    if (Math.sign(B[j]) !== -s || sebrano.includes(j)) continue;
    let lr = rr + dr, lc = cc + dc;
    while (uvnitr(lr, lc) && (B[lr * 8 + lc] === 0 || lr * 8 + lc === i0)) {
      const k = lr * 8 + lc;
      dal = true; skoky(B, i0, k, p, [...cesta, k], [...sebrano, j], out);
      if (!kral) break;
      lr += dr; lc += dc;
    }
  }
  if (!dal && sebrano.length) out.push({ cesta, sebrano });
}

/* všechny tahy strany s: { cesta: [z, …, kam], sebrano: [...] }; když jde skákat, jen skoky */
export function tahy(B, s) {
  const skok = [], krok = [];
  for (let i = 0; i < 64; i++) {
    const p = B[i]; if (Math.sign(p) !== s) continue;
    skoky(B, i, i, p, [i], [], skok);
    if (skok.length) continue;
    const r = i >> 3, c = i & 7, kral = Math.abs(p) === 2;
    for (const [dr, dc] of SMERY) {
      if (!kral && dr !== -s) continue;
      let rr = r + dr, cc = c + dc;
      while (uvnitr(rr, cc) && B[rr * 8 + cc] === 0) { krok.push({ cesta: [i, rr * 8 + cc], sebrano: [] }); if (!kral) break; rr += dr; cc += dc; }
    }
  }
  return skok.length ? skok : krok;
}
export function proved(B, m) {
  const N = B.slice(), z = m.cesta[0], k = m.cesta[m.cesta.length - 1], p = N[z];
  N[z] = 0; for (const j of m.sebrano) N[j] = 0;
  N[k] = Math.abs(p) === 1 && ((p > 0 && k < 8) || (p < 0 && k >= 56)) ? p * 2 : p;
  return N;
}
const povyseni = (B, m) => Math.abs(B[m.cesta[0]]) === 1 && Math.abs(proved(B, m)[m.cesta[m.cesta.length - 1]]) === 2;

/* hodnocení z pohledu strany s */
function hodnot(B, s) {
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const p = B[i]; if (!p) continue;
    const r = i >> 3, zaklad = Math.abs(p) === 2 ? 3 : 1 + 0.04 * (p > 0 ? 7 - r : r);
    v += Math.sign(p) === s ? zaklad : -zaklad;
  }
  return v;
}
function negamax(B, s, d, a, b) {
  const T = tahy(B, s);
  if (!T.length) return -1000 - d;
  if (d === 0) return hodnot(B, s);
  let best = -1e9;
  for (const m of T) {
    const v = -negamax(proved(B, m), -s, d - 1, -b, -a);
    if (v > best) best = v; if (v > a) a = v; if (a >= b) break;
  }
  return best;
}
export function tahTygra(B, uroven, ladeni = 0) {
  const T = tahy(B, -1); if (!T.length) return null;
  const chyba = Math.max(0, Math.min(0.7, [0.45, 0.2, 0.05][uroven] - ladeni * 0.1));
  if (Math.random() < chyba) return T[Math.random() * T.length | 0];
  const hl = [1, 3, 5][uroven] + (uroven === 2 ? Math.max(-1, ladeni) : 0);
  let best = -1e9, vyb = [];
  for (const m of T) {
    const v = -negamax(proved(B, m), 1, hl - 1, -1e9, 1e9) + Math.random() * 0.01;
    if (v > best + 0.001) { best = v; vyb = [m]; } else if (Math.abs(v - best) <= 0.001) vyb.push(m);
  }
  return vyb[Math.random() * vyb.length | 0];
}

export function dama(st, { uroven, ladeni }) {
  return new Promise(async konec => {
    const F = await figurky(['dama_kamen', 'dama_dama']);
    let B = start(), na = 'ja', vyb = null, T = tahy(B, 1), bezBrani = 0, zpet = null, zpetUzito = false, zamek = false, posl = [];
    const D = novaDeska(st, { klik });
    D.d.classList.add('dama');
    const fig = p => {
      if (!p) return '';
      const kral = Math.abs(p) === 2, f = F[kral ? 'dama_dama' : 'dama_kamen'], tm = p < 0;
      return f ? `<img class="fig kamen${kral ? ' kral' : ''}" src="${tm ? f.tm : f.sv}" draggable="false">` : `<span class="fig nahr ${tm ? 'tm' : 'sv'}">${kral ? '♛' : ''}</span>`;
    };
    const tl = uroven === 0 ? st.tlacitko('↶ Vrátit tah', () => vratit()) : null;
    if (tl) tl.disabled = true;
    function kresli() {
      D.kresli(i => fig(B[i]));
      D.znac('posl', posl);
      D.znac('vyb', vyb == null ? [] : [vyb]);
      D.znac('cil', vyb == null ? [] : T.filter(m => m.cesta[0] === vyb).map(m => m.cesta[m.cesta.length - 1]));
      const skace = T.length && T[0].sebrano.length;
      D.znac('muze', na === 'ja' && vyb == null && (skace || uroven === 0) ? [...new Set(T.map(m => m.cesta[0]))] : []);
      const moje = B.filter(p => p > 0).length, jeho = B.filter(p => p < 0).length;
      st.skore(`<div class="stsk ${na === 'ja' ? 'na' : ''}"><b>Ty</b><big>${moje}</big><small>kamenů</small></div><div class="stsk ${na === 'ty' ? 'na' : ''}"><b>${st.jm}</b><big>${jeho}</big><small>kamenů</small></div>
        <p class="stnatahu">${na === 'ja' ? (skace ? 'Musíš skákat!' : 'Hraješ ty (světlé)') : `Hraje ${st.jm}…`}</p>`);
      if (tl) tl.disabled = !zpet || zpetUzito || na !== 'ja';
      st.deska._hra = { B, T, na, tahni, vyb };
    }
    st.onZavri(() => { st.zavri(); konec({ vysledek: 'zavreno' }); });
    kresli(); st.hlaska('start');

    function klik(i) {
      if (zamek || na !== 'ja' || st.zavreno) return;
      if (B[i] > 0) {
        if (T.some(m => m.cesta[0] === i)) { vyb = i; kresli(); }
        else if (T.length && T[0].sebrano.length) { vyb = null; kresli(); st.hlaska('musiSkakat', 3600); }
        return;
      }
      if (vyb == null) return;
      const m = T.find(m => m.cesta[0] === vyb && m.cesta[m.cesta.length - 1] === i);
      if (m) tahni(m);
    }
    async function tahni(m) {
      zamek = true; zpet = { B, bezBrani }; vyb = null;
      const pov = povyseni(B, m);
      kresli(); await D.animuj(m.cesta);
      B = proved(B, m); posl = [m.cesta[0], m.cesta[m.cesta.length - 1]]; bezBrani = m.sebrano.length ? 0 : bezBrani + 1;
      if (pov) st.hlaska('dama', 3200); else if (m.sebrano.length > 1) st.hlaska('jejViceBere'); else if (m.sebrano.length) st.hlaska('jejBere');
      na = 'ty'; T = tahy(B, -1); kresli();
      if (await konecHry()) return;
      if (!await pauza(st, 700)) return;
      if (!m.sebrano.length && !pov) st.hlaska('premysli', 1500);
      await pauza(st, 500);
      const t = tahTygra(B, uroven, ladeni);
      if (st.zavreno) return;
      await D.animuj(t.cesta);
      B = proved(B, t); posl = [t.cesta[0], t.cesta[t.cesta.length - 1]]; bezBrani = t.sebrano.length ? 0 : bezBrani + 1;
      if (t.sebrano.length) st.hlaska('mujBere');
      na = 'ja'; T = tahy(B, 1); zamek = false; kresli();
      if (await konecHry()) return;
      if (T[0]?.sebrano.length && !t.sebrano.length) st.rekni('Můžeš skákat – a v dámě se skákat musí!', null, 2600);
    }
    function vratit() {
      if (!zpet || zpetUzito || na !== 'ja' || zamek) return;
      B = zpet.B; bezBrani = zpet.bezBrani; zpetUzito = true; posl = []; T = tahy(B, 1); kresli();
      st.rekni('Dobře, vrátíme to. Zkus to jinak!', null, 2200);
    }
    async function konecHry() {
      const moje = B.filter(p => p > 0).length, jeho = B.filter(p => p < 0).length;
      let v = null;
      if (!T.length) v = na === 'ja' ? 'prohra' : 'vyhra';
      else if (bezBrani >= 50) v = 'remiza';
      if (!v) return false;
      zamek = true;
      await pauza(st, 1200);
      konec({ vysledek: v, skore: `Kameny: ty ${moje}, ${st.jm} ${jeho}` });
      return true;
    }
  });
}
