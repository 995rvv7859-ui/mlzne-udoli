/* Šachy proti tygříkovi: celá pravidla kromě rošády a braní mimochodem; pěšec se mění v dámu. Šach, mat a pat se hlídají.
   Deska = pole 64 znaků, i = r*8 + c (r = 0 je 8. řada nahoře). Hráčka bílé (velká písmena, dole), tygřík černé (malá).
   Tygřík: Kotě = hloubka 1 a často se splete, Tygřík = hloubka 2, Velký tygr = alfa-beta hloubka 3 + dobírání braní. */
import { pauza } from './stul.js';
import { deska as novaDeska, figurky } from './deska.js';

export const START = 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR';
const bily = p => p >= 'A' && p <= 'Z';
const strana = p => p === '.' ? 0 : bily(p) ? 1 : -1;
const N = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const K = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ROV = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const OK = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

/* pseudo-legální tahy strany s: { z, k, brani, prom } */
export function pseudo(B, s) {
  const out = [];
  const pridej = (z, k, prom) => out.push({ z, k, brani: B[k], prom });
  for (let i = 0; i < 64; i++) {
    const p = B[i]; if (strana(p) !== s) continue;
    const r = i >> 3, c = i & 7, t = p.toLowerCase();
    if (t === 'p') {
      const dr = s === 1 ? -1 : 1, zac = s === 1 ? 6 : 1, kon = s === 1 ? 0 : 7, r1 = r + dr;
      if (OK(r1, c) && B[r1 * 8 + c] === '.') {
        pridej(i, r1 * 8 + c, r1 === kon);
        if (r === zac && B[(r + 2 * dr) * 8 + c] === '.') pridej(i, (r + 2 * dr) * 8 + c, false);
      }
      for (const dc of [-1, 1]) if (OK(r1, c + dc) && strana(B[r1 * 8 + c + dc]) === -s) pridej(i, r1 * 8 + c + dc, r1 === kon);
    } else if (t === 'n' || t === 'k') {
      for (const [dr, dc] of t === 'n' ? N : K) { const rr = r + dr, cc = c + dc; if (OK(rr, cc) && strana(B[rr * 8 + cc]) !== s) pridej(i, rr * 8 + cc, false); }
    } else {
      const sm = t === 'b' ? DIAG : t === 'r' ? ROV : [...DIAG, ...ROV];
      for (const [dr, dc] of sm) {
        let rr = r + dr, cc = c + dc;
        while (OK(rr, cc)) { const q = B[rr * 8 + cc]; if (strana(q) === s) break; pridej(i, rr * 8 + cc, false); if (q !== '.') break; rr += dr; cc += dc; }
      }
    }
  }
  return out;
}
export function proved(B, m) {
  const N2 = B.slice(); const p = N2[m.z];
  N2[m.z] = '.'; N2[m.k] = m.prom ? (bily(p) ? 'Q' : 'q') : p; return N2;
}
/* je pole i napadené stranou s? */
export function napadeno(B, i, s) {
  const r = i >> 3, c = i & 7, f = x => s === 1 ? x.toUpperCase() : x;
  const pr = r + (s === 1 ? 1 : -1);   // bílý pěšec bere nahoru → útočí z řady pod polem
  for (const dc of [-1, 1]) if (OK(pr, c + dc) && B[pr * 8 + c + dc] === f('p')) return true;
  for (const [dr, dc] of N) { const rr = r + dr, cc = c + dc; if (OK(rr, cc) && B[rr * 8 + cc] === f('n')) return true; }
  for (const [dr, dc] of K) { const rr = r + dr, cc = c + dc; if (OK(rr, cc) && B[rr * 8 + cc] === f('k')) return true; }
  for (const [sm, kus] of [[DIAG, 'b'], [ROV, 'r']]) for (const [dr, dc] of sm) {
    let rr = r + dr, cc = c + dc;
    while (OK(rr, cc)) { const q = B[rr * 8 + cc]; if (q !== '.') { if (q === f(kus) || q === f('q')) return true; break; } rr += dr; cc += dc; }
  }
  return false;
}
export const kral = (B, s) => B.indexOf(s === 1 ? 'K' : 'k');
export const vSachu = (B, s) => { const k = kral(B, s); return k >= 0 && napadeno(B, k, -s); };
export const tahy = (B, s) => pseudo(B, s).filter(m => !vSachu(proved(B, m), s));
export function perft(B, s, d) { if (!d) return 1; let n = 0; for (const m of tahy(B, s)) n += perft(proved(B, m), -s, d - 1); return n; }

/* ---------- tygří hlava ---------- */
const CENA = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const STRED = i => { const r = i >> 3, c = i & 7; return 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)); };
function hodnot(B, s) {   // z pohledu strany s
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const p = B[i]; if (p === '.') continue;
    const t = p.toLowerCase(), sp = strana(p), r = i >> 3;
    let h = CENA[t];
    if (t === 'p') h += (sp === 1 ? 6 - r : r - 1) * 8 + (STRED(i) > 1.5 ? 10 : 0);
    else if (t === 'n' || t === 'b') h += STRED(i) * 10;
    else if (t === 'q') h += STRED(i) * 3;
    v += sp === s ? h : -h;
  }
  return v;
}
const hodBrani = m => m.brani === '.' ? 0 : CENA[m.brani.toLowerCase()];
const razeni = T => T.sort((a, b) => hodBrani(b) - hodBrani(a));   // nejdřív braní nejcennějších figur
function klid(B, s, a, b, d) {   // dobírání braní, ať tygr nenechá dámu viset
  const st = hodnot(B, s); if (st >= b) return st; if (st > a) a = st; if (d <= 0) return st;
  for (const m of razeni(pseudo(B, s).filter(m => m.brani !== '.'))) {
    if (m.brani.toLowerCase() === 'k') return 50000;
    const v = -klid(proved(B, m), -s, -b, -a, d - 1);
    if (v >= b) return v; if (v > a) a = v;
  }
  return a;
}
function negamax(B, s, d, a, b, q) {
  if (d === 0) return q ? klid(B, s, a, b, 3) : hodnot(B, s);
  const T = razeni(pseudo(B, s));
  let best = -1e9, legal = 0;
  for (const m of T) {
    if (m.brani.toLowerCase() === 'k') return 50000 + d;   // soupeř nechal krále napospas
    const N2 = proved(B, m);
    if (vSachu(N2, s)) continue;
    legal++;
    const v = -negamax(N2, -s, d - 1, -b, -a, q);
    if (v > best) best = v; if (v > a) a = v; if (a >= b) break;
  }
  if (!legal) return vSachu(B, s) ? -40000 - d : 0;
  return best;
}
export function tahTygra(B, uroven, ladeni = 0) {
  const T = tahy(B, -1); if (!T.length) return null;
  const chyba = Math.max(0, Math.min(0.7, [0.4, 0.15, 0.03][uroven] - ladeni * 0.1));
  if (Math.random() < chyba) return T[Math.random() * T.length | 0];
  const hl = [1, 2, 3][uroven], q = uroven === 2;
  let best = -1e9, vyb = [];
  for (const m of T) {
    const v = -negamax(proved(B, m), 1, hl - 1, -1e9, 1e9, q) + Math.random() * 6;
    if (v > best) { best = v; vyb = [m]; }
  }
  return vyb[0];
}

const ID = { p: 'sach_pesec', r: 'sach_vez', n: 'sach_jezdec', b: 'sach_strelec', q: 'sach_dama', k: 'sach_kral' };
const VYSKA = { p: 0.76, r: 0.82, n: 0.86, b: 0.9, q: 0.95, k: 0.98 };
const UNI = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

export function sachy(st, { uroven, ladeni }) {
  return new Promise(async konec => {
    const F = await figurky(Object.values(ID));
    let B = START.split(''), na = 'ja', vyb = null, T = tahy(B, 1), bezTahu = 0, zpet = null, zpetUzito = false, zamek = false, posl = [];
    const sebrane = { ja: [], ty: [] };
    const D = novaDeska(st, { klik });
    D.d.classList.add('sachy');
    const fig = p => {
      if (p === '.') return '';
      const t = p.toLowerCase(), f = F[ID[t]], tm = !bily(p);
      return f ? `<img class="fig sach" style="--v:${VYSKA[t]}" src="${tm ? f.tm : f.sv}" draggable="false">` : `<span class="fig uni ${tm ? 'tm' : 'sv'}">${UNI[t]}</span>`;
    };
    const tl = uroven === 0 ? st.tlacitko('↶ Vrátit tah', () => vratit()) : null;
    const mini = a => a.map(p => `<span class="${bily(p) ? 'sv' : 'tm'}">${UNI[p.toLowerCase()]}</span>`).join('');
    function kresli() {
      D.kresli(i => fig(B[i]));
      D.znac('posl', posl);
      D.znac('vyb', vyb == null ? [] : [vyb]);
      D.znac('cil', vyb == null ? [] : T.filter(m => m.z === vyb).map(m => m.k));
      D.znac('bere', vyb == null ? [] : T.filter(m => m.z === vyb && m.brani !== '.').map(m => m.k));
      D.znac('sach', [1, -1].filter(s => vSachu(B, s)).map(s => kral(B, s)));
      st.skore(`<div class="stsk ${na === 'ja' ? 'na' : ''}"><b>Ty</b><span class="sebr">${mini(sebrane.ja) || '–'}</span></div><div class="stsk ${na === 'ty' ? 'na' : ''}"><b>${st.jm}</b><span class="sebr">${mini(sebrane.ty) || '–'}</span></div>
        <p class="stnatahu">${na === 'ja' ? (vSachu(B, 1) ? 'Šach! Zachraň krále.' : 'Hraješ ty (světlé)') : `Hraje ${st.jm}…`}</p>`);
      if (tl) tl.disabled = !zpet || zpetUzito || na !== 'ja';
      st.deska._hra = { B, T, na, tahni, vyb };
    }
    st.onZavri(() => { st.zavri(); konec({ vysledek: 'zavreno' }); });
    kresli(); st.hlaska('start');

    function klik(i) {
      if (zamek || na !== 'ja' || st.zavreno) return;
      if (strana(B[i]) === 1) {
        vyb = i; kresli();
        if (!T.some(m => m.z === i)) st.rekni(vSachu(B, 1) ? 'Touhle figurkou krále nezachráníš. Zkus jinou!' : 'Tahle figurka teď nemůže nikam.', null, 2400);
        return;
      }
      if (vyb == null) return;
      const m = T.find(m => m.z === vyb && m.k === i);
      if (m) tahni(m);
      else if (pseudo(B, 1).some(m => m.z === vyb && m.k === i)) st.rekni('Tam ne – tvůj král by zůstal v šachu!', null, 2600);
    }
    async function zahraj(m, kdo) {
      await D.animuj([m.z, m.k]);
      if (m.brani !== '.') sebrane[kdo].push(m.brani);
      bezTahu = m.brani !== '.' || B[m.z].toLowerCase() === 'p' ? 0 : bezTahu + 1;
      B = proved(B, m); posl = [m.z, m.k];
    }
    async function tahni(m) {
      zamek = true; zpet = { B, bezTahu, ja: sebrane.ja.slice(), ty: sebrane.ty.slice() }; vyb = null; kresli();
      await zahraj(m, 'ja');
      na = 'ty'; T = tahy(B, -1); kresli();
      if (m.prom) st.hlaska('promena', 3200);
      else if (vSachu(B, -1) && T.length) st.hlaska('davamSach');
      else if (m.brani !== '.') st.hlaska(CENA[m.brani.toLowerCase()] >= 300 ? 'jejBere' : 'jejDobry');
      if (await konecHry()) return;
      if (!await pauza(st, 800)) return;
      if (m.brani === '.' && !m.prom) st.hlaska('premysli', 1500);
      await pauza(st, 350);
      const t = tahTygra(B, uroven, ladeni);
      if (st.zavreno) return;
      await zahraj(t, 'ty');
      na = 'ja'; T = tahy(B, 1); zamek = false; kresli();
      if (await konecHry()) return;
      if (vSachu(B, 1)) st.hlaska('sach', 3200); else if (t.brani !== '.') st.hlaska('mujBere');
    }
    function vratit() {
      if (!zpet || zpetUzito || na !== 'ja' || zamek) return;
      B = zpet.B; bezTahu = zpet.bezTahu; sebrane.ja = zpet.ja; sebrane.ty = zpet.ty; zpetUzito = true; posl = []; T = tahy(B, 1); kresli();
      st.rekni('Dobře, vrátíme to. Zkus jiný tah!', null, 2200);
    }
    async function konecHry() {
      const s = na === 'ja' ? 1 : -1;
      let v = null, proc = '';
      if (!T.length) { if (vSachu(B, s)) { v = s === 1 ? 'prohra' : 'vyhra'; proc = 'Mat!'; } else { v = 'remiza'; proc = 'Pat – kdo je na tahu, nemůže táhnout, ale není v šachu.'; } }
      else if (B.every(p => p === '.' || p.toLowerCase() === 'k')) { v = 'remiza'; proc = 'Zůstali jen dva králové.'; }
      else if (bezTahu >= 100) { v = 'remiza'; proc = '50 tahů bez braní.'; }
      if (!v) return false;
      zamek = true;
      st.rekni(proc, null, 2000);
      await pauza(st, 1500);
      konec({ vysledek: v, skore: proc });
      return true;
    }
  });
}
