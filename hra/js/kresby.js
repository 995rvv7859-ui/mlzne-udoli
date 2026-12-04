/* Kreslené objekty v plochém stylu (zástupné, dokud je nenahradí obrázky z AI).
   Každý sprite je předkreslený do canvasu; počátek (0,0) = bod na zemi uprostřed políčka. */

export const SC = Math.min(3, (window.devicePixelRatio || 1) * 1.6);   // rozlišení spritů (kvůli zoomu)

export function sprite(w, h, ax, ay, kresli) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * SC); c.height = Math.ceil(h * SC);
  const g = c.getContext('2d'); g.scale(SC, SC); g.translate(ax, ay);
  g.lineJoin = g.lineCap = 'round';
  kresli(g);
  return { c, w, h, ax, ay };
}

/* ---------- pomocné tvary ---------- */
const P = (g, pts, f) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } };
const C = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (f) { g.fillStyle = f; g.fill(); } };
const E = (g, x, y, rx, ry, f, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); if (f) { g.fillStyle = f; g.fill(); } };
const stin = (g, rx = 30, ry = 12, x = 4, y = 0, a = 0.2) => E(g, x, y, rx, ry, `rgba(38,66,30,${a})`);
/* grid offset → obrazovka (izometrie 2:1, políčko 128×64) */
const iso = (gx, gy) => [(gx - gy) * 64, (gx + gy) * 32];

/* dvoutónová koruna: tmavý celek, světlá část posunutá doleva nahoru a oříznutá tvarem koruny */
function koruna(g, kruhy, tm, sv, hl) {
  g.save(); g.beginPath(); kruhy.forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); });
  g.fillStyle = tm; g.fill(); g.clip();
  g.beginPath(); kruhy.forEach(([x, y, r]) => { g.moveTo(x - 6 + r * 0.86, y - 7); g.arc(x - 6, y - 7, r * 0.86, 0, 7); });
  g.fillStyle = sv; g.fill();
  if (hl) { g.beginPath(); kruhy.slice(0, 2).forEach(([x, y, r]) => { g.moveTo(x - 9 + r * 0.35, y - 12); g.arc(x - 9, y - 12, r * 0.35, 0, 7); }); g.fillStyle = hl; g.fill(); }
  g.restore();
}

const ZELENE = [['#3f9a4c', '#5fbd5a', '#7fd16c'], ['#3b8f55', '#56b06a', '#74c784'], ['#4f9a3e', '#76bd4c', '#96d266'], ['#368c4a', '#4fae56', '#6cc56b']];
const JEHL = [['#2f7f57', '#46a06c'], ['#2b7550', '#3f9463'], ['#357f4b', '#4d9e5f'], ['#2a6f5a', '#3f8f73']];

export function strom(v) {
  const [tm, sv, hl] = ZELENE[(v * 4) | 0], s = 0.88 + ((v * 17) % 1) * 0.28;
  return sprite(130, 170, 65, 150, g => {
    stin(g, 38, 15, 8);
    g.scale(s, s);
    P(g, [[-6, 0], [-5, -40], [5, -40], [7, 0]], '#7a4c2c'); P(g, [[-6, 0], [-5, -40], [0, -40], [0, 0]], '#9a6640');
    koruna(g, [[-20, -62, 25], [18, -60, 25], [0, -86, 30], [0, -54, 26], [-4, -104, 16]], tm, sv, hl);
  });
}
export function jehlicnan(v) {
  const [tm, sv] = JEHL[(v * 4) | 0], s = 0.85 + ((v * 13) % 1) * 0.35;
  return sprite(110, 190, 55, 170, g => {
    stin(g, 30, 12, 6);
    g.scale(s, s);
    P(g, [[-5, 0], [-4, -26], [4, -26], [5, 0]], '#7a4c2c');
    [[-22, 34, 40], [-50, 28, 34], [-76, 21, 30]].forEach(([y, w, h]) => {
      P(g, [[0, y - h - 8], [w, y], [-w, y]], tm);
      P(g, [[0, y - h - 8], [2, y], [-w, y]], sv);
    });
  });
}
export function kamen(v) {
  return sprite(80, 60, 40, 40, g => {
    stin(g, 26, 10, 4);
    const s = 0.8 + v * 0.4; g.scale(s, s);
    P(g, [[-24, 2], [-20, -16], [-6, -26], [12, -24], [24, -10], [22, 4]], '#8e98a6');
    P(g, [[-20, -16], [-6, -26], [12, -24], [6, -12], [-12, -8]], '#b8c1cc');
    P(g, [[-24, 2], [-20, -16], [-12, -8], [-10, 4]], '#a4adb9');
  });
}
export function ker(v) {
  return sprite(80, 60, 40, 44, g => {
    stin(g, 26, 9, 4);
    koruna(g, [[-12, -12, 14], [10, -12, 14], [0, -22, 15]], '#3f9a4c', '#64c05c');
    if (v > 0.97) [[-8, -14], [6, -20], [10, -8], [-2, -6]].forEach(([x, y]) => C(g, x, y, 3, '#e2553f'));
  });
}

/* ---------- domek (ordinace) ---------- */
export function domek() {
  return sprite(170, 190, 85, 150, g => {
    stin(g, 62, 22, 10, 6, 0.22);
    const k = 0.42, h = 52, [Lx, Ly] = iso(-k, k), [Rx, Ry] = iso(k, -k), [Fx, Fy] = iso(k, k);
    P(g, [[Lx, Ly], [Fx, Fy], [Fx, Fy - h], [Lx, Ly - h]], '#fff3df');      // levá stěna (světlá)
    P(g, [[Fx, Fy], [Rx, Ry], [Rx, Ry - h], [Fx, Fy - h]], '#f1d9b8');      // pravá stěna (stín)
    // dveře
    const d = t => [Lx + (Fx - Lx) * t, Ly + (Fy - Ly) * t];
    const [d1x, d1y] = d(0.38), [d2x, d2y] = d(0.66);
    P(g, [[d1x, d1y], [d2x, d2y], [d2x, d2y - 34], [d1x, d1y - 34]], '#b0683c');
    C(g, d2x - 4, d2y - 16, 1.8, '#f6b830');
    // okno na pravé stěně
    const o = t => [Fx + (Rx - Fx) * t, Fy + (Ry - Fy) * t];
    const [o1x, o1y] = o(0.25), [o2x, o2y] = o(0.62);
    P(g, [[o1x, o1y - 18], [o2x, o2y - 18], [o2x, o2y - 38], [o1x, o1y - 38]], '#7cc6ef');
    P(g, [[o1x, o1y - 18], [o2x, o2y - 18], [o2x, o2y - 22], [o1x, o1y - 22]], '#ffffff');
    // cedulka s křížkem (ordinace)
    const [cx, cy] = o(0.82);
    g.save(); g.translate(cx, cy - 30); g.transform(1, -0.5, 0, 1, 0, 0);
    g.fillStyle = '#ffffff'; g.fillRect(-8, -8, 16, 16); g.fillStyle = '#e2553f'; g.fillRect(-2.5, -6, 5, 12); g.fillRect(-6, -2.5, 12, 5); g.restore();
    // střecha (valbová)
    const e = 1.22, [L2x, L2y] = iso(-k * e, k * e), [R2x, R2y] = iso(k * e, -k * e), [F2x, F2y] = iso(k * e, k * e), A = [0, -h - 58];
    P(g, [[L2x, L2y - h + 4], [F2x, F2y - h + 4], A], '#e8664a');
    P(g, [[F2x, F2y - h + 4], [R2x, R2y - h + 4], A], '#c44a34');
    P(g, [[L2x, L2y - h + 4], [F2x, F2y - h + 4], [F2x, F2y - h + 10], [L2x, L2y - h + 10]], '#b8432f');
    P(g, [[F2x, F2y - h + 4], [R2x, R2y - h + 4], [R2x, R2y - h + 10], [F2x, F2y - h + 10]], '#963524');
    // komín
    P(g, [[18, -h - 40], [30, -h - 46], [30, -h - 24], [18, -h - 18]], '#b56b48'); P(g, [[12, -h - 43], [18, -h - 40], [18, -h - 18], [12, -h - 21]], '#d08560');
  });
}

/* ---------- truhla ---------- */
export function truhla(otevrena) {
  return sprite(80, 80, 40, 52, g => {
    stin(g, 26, 10, 4);
    const k = 0.2, h = 20, [Lx, Ly] = iso(-k, k), [Rx, Ry] = iso(k, -k), [Fx, Fy] = iso(k, k), [Bx, By] = iso(-k, -k);
    P(g, [[Lx, Ly], [Fx, Fy], [Fx, Fy - h], [Lx, Ly - h]], '#b8743e');
    P(g, [[Fx, Fy], [Rx, Ry], [Rx, Ry - h], [Fx, Fy - h]], '#8f5530');
    // kování
    P(g, [[Lx + 8, Ly + 4], [Lx + 13, Ly + 6.5], [Lx + 13, Ly - h + 6.5], [Lx + 8, Ly - h + 4]], '#f6b830');
    P(g, [[Fx + 10, Fy - 5], [Fx + 15, Fy - 7.5], [Fx + 15, Fy - h - 7.5], [Fx + 10, Fy - h - 5]], '#d9982a');
    if (!otevrena) {
      P(g, [[Lx, Ly - h], [Fx, Fy - h], [Rx, Ry - h], [Rx, Ry - h - 8], [Fx, Fy - h - 14], [Lx, Ly - h - 14]], '#a0602f');
      P(g, [[Lx, Ly - h - 14], [Fx, Fy - h - 14], [Rx, Ry - h - 8], [Bx, By - h - 8]], '#cf8a4c');
      P(g, [[Lx, Ly - h], [Fx, Fy - h], [Fx, Fy - h - 14], [Lx, Ly - h - 14]], '#c27d43');
      P(g, [[-4, Fy - h - 4], [4, Fy - h - 4], [4, Fy - h + 6], [-4, Fy - h + 6]], '#f6b830');
    } else {
      P(g, [[Lx, Ly - h], [Fx, Fy - h], [Rx, Ry - h], [Bx, By - h]], '#5a3520');
      P(g, [[Lx, Ly - h], [Bx, By - h], [Bx, By - h - 22], [Lx, Ly - h - 22]], '#cf8a4c');
      P(g, [[Bx, By - h], [Rx, Ry - h], [Rx, Ry - h - 22], [Bx, By - h - 22]], '#b8743e');
    }
  });
}

/* ---------- sbíratelné ---------- */
export function mince() {
  return sprite(40, 46, 20, 40, g => { E(g, 0, 0, 10, 4, 'rgba(38,66,30,.22)'); ikMince(g, 0, -18, 11); });
}
export function mrkev() {
  return sprite(50, 60, 25, 46, g => {
    E(g, 2, 0, 14, 5, 'rgba(70,45,20,.35)');
    P(g, [[-4, -2], [4, -2], [1, 4]], '#e8742d');
    P(g, [[-8, -2], [-12, -16], [-4, -10]], '#4fae56'); P(g, [[-2, -2], [0, -24], [4, -2]], '#3f9a4c'); P(g, [[4, -2], [12, -18], [8, -2]], '#5fbd5a');
    P(g, [[-6, -2], [6, -2], [5, 1], [-5, 1]], '#f08a3c');
  });
}
export function bylinka() {
  return sprite(50, 50, 25, 40, g => {
    stin(g, 14, 5, 2, 0, 0.16);
    g.strokeStyle = '#4c9a45'; g.lineWidth = 2;
    [[-8, -14], [0, -20], [8, -12], [-2, -9]].forEach(([x, y]) => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * 0.3, y * 0.6, x, y); g.stroke(); });
    [[-8, -14], [0, -20], [8, -12], [-2, -9]].forEach(([x, y]) => { for (let a = 0; a < 6; a++) C(g, x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.4, '#ffffff'); C(g, x, y, 2.3, '#f6b830'); });
  });
}
export function stopa() {
  return sprite(90, 60, 45, 30, g => {
    E(g, 0, 0, 30, 14, 'rgba(255,240,170,.5)');
    g.save(); g.scale(1.4, 1.4); g.transform(1, 0.15, -0.6, 0.5, 0, 0);
    E(g, 0, 4, 9, 14, '#6e4a2c'); E(g, 0, -18, 8, 7, '#6e4a2c');
    g.fillStyle = '#f3dea5'; g.font = '800 13px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText('M', 0, 9);
    g.restore();
  });
}

/* ---------- překážky ---------- */
export function stromSpadly() {
  return sprite(200, 120, 100, 70, g => {
    E(g, 0, 6, 74, 22, 'rgba(38,66,30,.22)');
    g.scale(-1, 1);   // kmen leží napříč cestou (podél osy y políčka)
    // kmen (na obrazovce ↘)
    const a = Math.atan2(32, 64), L = 140;
    g.save(); g.translate(-L / 2 * Math.cos(a), -L / 2 * Math.sin(a) - 12); g.rotate(a);
    g.fillStyle = '#7a4c2c'; g.beginPath(); g.roundRect(0, -12, L, 24, 10); g.fill();
    g.fillStyle = '#9a6640'; g.beginPath(); g.roundRect(0, -12, L, 11, [10, 10, 0, 0]); g.fill();
    g.strokeStyle = '#6a4024'; g.lineWidth = 2; [30, 70, 104].forEach(x => { g.beginPath(); g.moveTo(x, -4); g.lineTo(x + 14, -4); g.stroke(); });
    // pahýl kořenů
    E(g, 0, 0, 7, 13, '#e2b47a'); g.strokeStyle = '#b9864d'; g.lineWidth = 1.5; E(g, 0, 0, 4, 8); g.stroke();
    g.restore();
    // větve s listím na konci
    koruna(g, [[52, 10, 18], [70, 0, 20], [62, 22, 16], [40, 24, 14]], '#3f9a4c', '#5fbd5a', '#7fd16c');
  });
}
export function parez() {
  return sprite(60, 50, 30, 34, g => {
    stin(g, 18, 7, 3);
    P(g, [[-12, 0], [-12, -12], [12, -12], [12, 0]], '#8f5a33'); E(g, 0, 0, 12, 5, '#8f5a33');
    E(g, 0, -12, 12, 5, '#e2b47a'); g.strokeStyle = '#b9864d'; g.lineWidth = 1.2; E(g, 0, -12, 7, 3); g.stroke();
    P(g, [[-12, 0], [-12, -12], [-4, -12], [-4, 2]], '#a56a3c');
  });
}

/* ---------- materiál ke stavbě (plna = dá se sebrat; jinak jen zbytky) ---------- */
const kulatina = (g, x, y, r, d) => {   // kláda ležící podél osy x (čelo vpravo)
  P(g, [[x - d, y - r], [x, y - r], [x, y + r], [x - d, y + r]], '#9a6238'); P(g, [[x - d, y - r], [x, y - r], [x, y - r * 0.3], [x - d, y - r * 0.3]], '#b97a45');
  E(g, x, y, r * 0.55, r, '#e8bf86'); g.strokeStyle = '#b9864d'; g.lineWidth = 1.2; E(g, x, y, r * 0.3, r * 0.55); g.stroke();
};
export function hromadaDrev(plna) {
  return sprite(100, 76, 50, 52, g => {
    stin(g, 34, 11, 3);
    if (!plna) { kulatina(g, 14, -6, 7, 26); return; }
    [[-8, -7, 9], [12, -7, 9], [32, -7, 9], [2, -22, 9], [22, -22, 9], [12, -37, 9]].forEach(([x, y, r]) => kulatina(g, x, y, r, 46));
  });
}
export function hromadaKameni(plna) {
  return sprite(130, 92, 65, 62, g => {
    stin(g, 44, 14, 3); g.scale(1.45, 1.45);
    const k = (x, y, s, a, b) => { P(g, [[x - 13 * s, y], [x - 10 * s, y - 12 * s], [x + 2 * s, y - 16 * s], [x + 13 * s, y - 8 * s], [x + 12 * s, y + 2 * s]], a);
      P(g, [[x - 10 * s, y - 12 * s], [x + 2 * s, y - 16 * s], [x + 13 * s, y - 8 * s], [x + 1 * s, y - 6 * s]], b); };
    if (!plna) { k(8, -2, 0.6, '#8e98a6', '#b8c1cc'); return; }
    k(-14, -2, 1, '#8e98a6', '#b8c1cc'); k(14, -4, 0.9, '#97a0ad', '#c4ccd6'); k(0, -16, 0.85, '#8a94a2', '#b3bdc9'); k(-2, 4, 0.6, '#a4adb9', '#cfd6de');
  });
}
export function snop(plna) {
  return sprite(80, 90, 40, 70, g => {
    stin(g, 24, 9, 3);
    if (!plna) { for (let i = 0; i < 7; i++) { g.strokeStyle = '#d9b24c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14 + i * 5, 0); g.lineTo(-18 + i * 6, -8); g.stroke(); } return; }
    P(g, [[-20, 0], [-14, -44], [-4, -58], [6, -58], [14, -44], [20, 0]], '#e8c25a');
    P(g, [[-20, 0], [-14, -44], [-4, -58], [-2, -30], [-6, 0]], '#f6d878');
    g.strokeStyle = '#c99b2e'; g.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 5, 0); g.lineTo(i * 3, -50); g.stroke(); }
    P(g, [[-16, -30], [16, -30], [15, -24], [-15, -24]], '#a8722f');
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 2, -58); g.lineTo(i * 4, -68); g.stroke(); }
  });
}
/* plot podél osy y políčka: z (32,-16) do (-32,16) */
export function plot() {
  return sprite(90, 80, 45, 54, g => {
    const sl = (x, y) => { P(g, [[x - 3, y + 1], [x - 3, y - 30], [x, y - 34], [x + 3, y - 30], [x + 3, y + 1]], '#c48a52'); P(g, [[x, y - 34], [x + 3, y - 30], [x + 3, y + 1], [x, y + 2]], '#9a6640'); };
    E(g, 0, 2, 34, 10, 'rgba(38,66,30,.16)');
    sl(32, -16);
    [-24, -12].forEach(dy => { P(g, [[34, -16 + dy], [-34, 16 + dy], [-34, 16 + dy + 5], [34, -16 + dy + 5]], '#d39a5c'); });
    sl(0, 0); sl(-32, 16);
  });
}
export function brana(otevrena) {
  return sprite(110, 100, 55, 70, g => {
    E(g, 0, 2, 36, 11, 'rgba(38,66,30,.18)');
    const sl = (x, y) => { P(g, [[x - 4, y + 1], [x - 4, y - 44], [x, y - 49], [x + 4, y - 44], [x + 4, y + 1]], '#a86f3e'); P(g, [[x, y - 49], [x + 4, y - 44], [x + 4, y + 1], [x, y + 2]], '#7f512c'); };
    sl(32, -16);
    if (!otevrena) {
      P(g, [[28, -16 - 36], [-28, 14 - 36], [-28, 14 - 6], [28, -16 - 6]], '#d39a5c');
      g.strokeStyle = '#a86f3e'; g.lineWidth = 2.5;
      for (let t = 0.2; t < 1; t += 0.2) { const x = 28 - 56 * t, y = -16 + 30 * t; g.beginPath(); g.moveTo(x, y - 36); g.lineTo(x, y - 6); g.stroke(); }
      g.lineWidth = 4; g.strokeStyle = '#b8803f'; g.beginPath(); g.moveTo(26, -18 - 6); g.lineTo(-26, 12 - 34); g.stroke();
      // zámek
      P(g, [[-4, -24], [6, -29], [6, -17], [-4, -12]], '#f6b830'); g.strokeStyle = '#d9982a'; g.lineWidth = 2.2;
      g.beginPath(); g.arc(1, -29, 4, Math.PI, 0); g.stroke(); C(g, 1, -21, 1.6, '#7a4c2c');
    } else {
      // křídlo otočené k divákovi
      P(g, [[28, -52], [12, -40], [12, -10], [28, -22]], '#d39a5c');
      P(g, [[28, -52], [20, -46], [20, -16], [28, -22]], '#c48a52');
    }
    sl(-32, 16);
  });
}
/* most podél osy x políčka: z (-32,-16) do (32,16) */
export function most(cely) {
  return sprite(160, 110, 80, 60, g => {
    // deska mostu je rovnoběžník; prkna napříč
    const ax = 64, ay = 32, bx = -34, by = 17; // osa x políčka a půl šířky mostu
    const pt = (u, w) => [(u - 0.5) * ax + w * bx * 0.5, (u - 0.5) * ay + w * by * 0.5 - 4];
    E(g, 0, 6, 40, 12, 'rgba(20,60,90,.25)');
    const n = 7;
    for (let i = 0; i < n; i++) {
      if (!cely && [1, 2, 5].includes(i)) continue;
      const u0 = -0.2 + 1.4 * i / n + 0.01, u1 = -0.2 + 1.4 * (i + 1) / n - 0.01, tilt = !cely && i === 4 ? 6 : 0;
      P(g, [pt(u0, -1), pt(u1, -1), pt(u1, 1), [pt(u0, 1)[0], pt(u0, 1)[1] + tilt]], i % 2 ? '#c99158' : '#d6a066');
      P(g, [pt(u0, 1), pt(u1, 1), [pt(u1, 1)[0], pt(u1, 1)[1] + 4], [pt(u0, 1)[0], pt(u0, 1)[1] + 4]], '#9a6640');
    }
    if (cely) {
      // zábradlí na přední straně
      g.strokeStyle = '#8f5a33'; g.lineWidth = 3;
      const [x0, y0] = pt(-0.2, 1), [x1, y1] = pt(1.2, 1);
      g.beginPath(); g.moveTo(x0, y0 - 14); g.lineTo(x1, y1 - 14); g.stroke();
      [-0.2, 0.5, 1.2].forEach(u => { const [x, y] = pt(u, 1); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 16); g.stroke(); });
    }
  });
}

/* ---------- zvířátka ---------- */
const oko = (g, x, y, r = 3) => { C(g, x, y, r, '#2a2340'); C(g, x - r * 0.35, y - r * 0.35, r * 0.38, '#fff'); };
export function jezek() {
  return sprite(90, 70, 45, 52, g => {
    stin(g, 26, 9, 2);
    // bodliny
    g.beginPath(); g.moveTo(-18, 0);
    for (let a = Math.PI; a <= 2 * Math.PI + 0.01; a += Math.PI / 10) { const r = 26 + ((a * 10) % 2 > 1 ? 7 : 0); g.lineTo(4 + Math.cos(a) * r, -2 + Math.sin(a) * r * 0.9); }
    g.closePath(); g.fillStyle = '#6e4a2c'; g.fill();
    E(g, 6, -10, 22, 14, '#8a5f3a');
    // hlava
    E(g, -16, -8, 13, 10, '#e2bd8c'); E(g, -27, -8, 5, 4, '#e2bd8c'); C(g, -31, -9, 2.8, '#2a2340');
    oko(g, -18, -12, 2.6); E(g, -10, -18, 4, 3, '#c9a170');
    E(g, -10, -1, 4, 2.2, '#5a3a22'); E(g, 12, -1, 4, 2.2, '#5a3a22');
  });
}
export function bobr() {
  return sprite(90, 90, 45, 70, g => {
    stin(g, 26, 9, 4);
    E(g, 18, -4, 16, 7, '#5a3a22', -0.3); g.strokeStyle = '#4a2f1b'; g.lineWidth = 1; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(10 + i * 6, -8); g.lineTo(14 + i * 6, 0); g.stroke(); }
    E(g, 0, -20, 18, 22, '#9a6640'); E(g, -4, -16, 11, 16, '#c99158');
    C(g, -2, -46, 14, '#9a6640'); C(g, -12, -56, 4, '#7a4c2c'); C(g, 8, -57, 4, '#7a4c2c');
    E(g, -6, -40, 8, 6, '#c99158'); E(g, -6, -44, 3, 2.2, '#2a2340');
    P(g, [[-9, -36], [-3, -36], [-3, -30], [-9, -30]], '#fff'); g.strokeStyle = '#ccc'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, -36); g.lineTo(-6, -30); g.stroke();
    oko(g, -10, -50, 2.4); oko(g, 3, -50, 2.4);
    E(g, -14, -24, 4, 6, '#7a4c2c'); E(g, 8, -24, 4, 6, '#7a4c2c');
  });
}
export function zajic() {
  return sprite(90, 110, 45, 88, g => {
    stin(g, 24, 8, 4);
    E(g, 6, -16, 18, 16, '#c9b8a0'); C(g, 22, -14, 6, '#ffffff');
    E(g, -6, -10, 10, 8, '#d9cab3');
    C(g, -8, -38, 13, '#c9b8a0');
    E(g, -14, -66, 5, 16, '#c9b8a0', -0.15); E(g, -14, -64, 2.5, 11, '#f4a6b4', -0.15);
    E(g, -2, -66, 5, 16, '#b9a78e', 0.2); E(g, -2, -64, 2.5, 11, '#e892a2', 0.2);
    oko(g, -12, -40, 2.6); E(g, -20, -33, 2.6, 2, '#e892a2');
    E(g, -14, -30, 5, 3, '#ece2d2');
  });
}
export function sova() {
  return sprite(80, 110, 40, 90, g => {
    // pařízek
    stin(g, 22, 8, 3); P(g, [[-14, 0], [-14, -14], [14, -14], [14, 0]], '#8f5a33'); E(g, 0, 0, 14, 5, '#8f5a33'); E(g, 0, -14, 14, 5, '#e2b47a');
    E(g, 0, -40, 20, 26, '#8a5f3a'); E(g, 0, -34, 13, 18, '#e8cfa6');
    for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) { g.strokeStyle = '#b9925f'; g.lineWidth = 1.5; g.beginPath(); g.arc(j * 6, -38 + i * 7, 3, 0.2, Math.PI - 0.2); g.stroke(); }
    P(g, [[-18, -60], [-14, -72], [-8, -62]], '#6e4a2c'); P(g, [[18, -60], [14, -72], [8, -62]], '#6e4a2c');
    C(g, -8, -56, 8, '#fff'); C(g, 8, -56, 8, '#fff'); C(g, -8, -56, 5, '#f6b830'); C(g, 8, -56, 5, '#f6b830'); C(g, -8, -56, 2.6, '#2a2340'); C(g, 8, -56, 2.6, '#2a2340');
    P(g, [[-3, -50], [3, -50], [0, -44]], '#e8742d');
    E(g, -6, -15, 4, 2.5, '#e8742d'); E(g, 6, -15, 4, 2.5, '#e8742d');
  });
}

/* ---------- mlha ---------- */
export function mlhaChomac() {
  const c = document.createElement('canvas'), s = 128; c.width = c.height = s;
  const g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(236,241,248,1)'); gr.addColorStop(0.55, 'rgba(236,241,248,.85)'); gr.addColorStop(1, 'rgba(236,241,248,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s); return c;
}

/* ---------- ikonky do inventáře (kreslí se kolem středu, ~40 px) ---------- */
function ikMince(g, x, y, r) { C(g, x, y, r, '#d9982a'); C(g, x - 1, y - 1, r - 2, '#f6b830'); C(g, x - 1, y - 1, r - 5.5, '#ffd56a'); g.fillStyle = '#fff8'; g.beginPath(); g.ellipse(x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.12, -0.6, 0, 7); g.fill(); }
export const IKONY = {
  lisejnik: g => { g.strokeStyle = '#9fb38c'; g.lineWidth = 4; g.lineCap = 'round';
    for (const [x, y] of [[-12, -10], [-4, -16], [6, -14], [13, -6], [0, -4]]) { g.beginPath(); g.moveTo(0, 14); g.quadraticCurveTo(x * 0.4, 4, x, y); g.stroke(); C(g, x, y, 3.2, '#c3d3ae'); } },
  caj: g => { P(g, [[-10, -14], [10, -14], [10, 16], [-10, 16]], '#d0544a'); P(g, [[-10, -14], [10, -14], [10, -8], [-10, -8]], '#a83c34'); P(g, [[-6, -20], [6, -20], [6, -14], [-6, -14]], '#8e98a6');
    g.strokeStyle = '#ffffffaa'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-3, -24); g.quadraticCurveTo(-7, -30, -2, -34); g.moveTo(4, -24); g.quadraticCurveTo(0, -30, 5, -34); g.stroke(); },
  pero_sova: g => { E(g, 0, 0, 7, 18, '#f4f7fb', 0.5); g.strokeStyle = '#8e98a6'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, 14); g.lineTo(9, -14); g.stroke(); C(g, -2, -2, 2, '#3a3550'); C(g, 3, -8, 1.6, '#3a3550'); },
  sirup: g => { P(g, [[-8, -6], [8, -6], [10, 16], [-10, 16]], '#5fc0a0'); P(g, [[-8, -6], [8, -6], [8, 0], [-8, 0]], '#8fe0c4'); P(g, [[-4, -16], [4, -16], [4, -6], [-4, -6]], '#e8f4f8'); P(g, [[-5, -20], [5, -20], [5, -15], [-5, -15]], '#b97a45'); P(g, [[-7, 4], [7, 4], [7, 11], [-7, 11]], '#fff'); },
  mince: g => ikMince(g, 0, 0, 15),
  kolac: g => { E(g, 0, 8, 18, 8, '#c98a4a'); P(g, [[-18, 8], [-18, 0], [18, 0], [18, 8]], '#c98a4a'); E(g, 0, 0, 18, 8, '#f0c27a'); [[-8, -1], [3, 2], [9, -3], [-2, -4]].forEach(([x, y]) => E(g, x, y, 4, 2.4, '#e2553f')); },
  drevo: g => { [[-10, 8], [8, 8], [-1, -6]].forEach(([x, y]) => { P(g, [[x - 14, y - 7], [x + 6, y - 7], [x + 6, y + 7], [x - 14, y + 7]], '#9a6238'); E(g, x + 6, y, 4.5, 7, '#e8bf86'); C(g, x + 6, y, 2, '#c99158'); }); },
  kamen: g => { P(g, [[-16, 12], [-12, -6], [2, -14], [16, -4], [14, 12]], '#8e98a6'); P(g, [[-12, -6], [2, -14], [16, -4], [0, 0]], '#c4ccd6'); },
  slama: g => { P(g, [[-12, 16], [-8, -10], [-2, -18], [4, -18], [10, -10], [12, 16]], '#e8c25a'); P(g, [[-12, 16], [-8, -10], [-2, -18], [-2, 16]], '#f6d878'); P(g, [[-10, 0], [10, 0], [10, 4], [-10, 4]], '#a8722f'); },
  jablko: g => { C(g, -5, 2, 13, '#e2553f'); C(g, 5, 2, 13, '#e2553f'); C(g, -6, -2, 6, '#ff8a70'); g.strokeStyle = '#7a4c2c'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -8); g.lineTo(2, -16); g.stroke(); E(g, 8, -14, 7, 3.5, '#4fae56', -0.5); },
  mrkev: g => { P(g, [[-6, -8], [8, -10], [-12, 16]], '#e8742d'); P(g, [[-6, -8], [2, -9], [-12, 16]], '#f59a4e'); P(g, [[2, -10], [-2, -22], [6, -12]], '#3f9a4c'); P(g, [[4, -10], [14, -20], [8, -8]], '#5fbd5a'); },
  klic: g => { g.strokeStyle = '#d9982a'; g.lineWidth = 5; C(g, -8, -6, 9); g.stroke(); g.beginPath(); g.moveTo(-1, 1); g.lineTo(14, 16); g.moveTo(9, 11); g.lineTo(13, 7); g.moveTo(13, 15); g.lineTo(17, 11); g.stroke(); g.strokeStyle = '#f6b830'; g.lineWidth = 2; C(g, -8, -6, 9); g.stroke(); },
  prkna: g => { [[-14, -10, '#d6a066'], [-12, -1, '#c99158'], [-10, 8, '#d6a066']].forEach(([x, y, f]) => { g.save(); g.translate(x, y); g.rotate(-0.25); g.fillStyle = f; g.fillRect(0, 0, 28, 7); g.fillStyle = '#9a6640'; g.fillRect(0, 5, 28, 2); g.restore(); }); },
  bylinka: g => { g.strokeStyle = '#4c9a45'; g.lineWidth = 2.5; [[-10, -8], [2, -14], [10, -4]].forEach(([x, y]) => { g.beginPath(); g.moveTo(0, 16); g.quadraticCurveTo(x * 0.3, y * 0.4, x, y); g.stroke(); });
    [[-10, -8], [2, -14], [10, -4]].forEach(([x, y]) => { for (let a = 0; a < 6; a++) C(g, x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 3.2, '#fff'); C(g, x, y, 3.2, '#f6b830'); }); },
  utrzek: g => { P(g, [[-16, -14], [12, -17], [17, -4], [13, 15], [-14, 17], [-18, 2]], '#f0dca0'); g.strokeStyle = '#e2553f'; g.lineWidth = 2.5; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(-10, 10); g.quadraticCurveTo(0, -12, 10, -8); g.stroke(); g.setLineDash([]); C(g, 10, -8, 3, '#e2553f'); },
  mapa_nora: g => { P(g, [[-16, -14], [16, -14], [16, 16], [-16, 16]], '#3f7fb5'); P(g, [[-12, -10], [12, -10], [12, 12], [-12, 12]], '#eef4fa');
    C(g, 0, 1, 7, '#d9a52a'); C(g, 0, 1, 5, '#fff6d6'); g.strokeStyle = '#e2553f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, -4); g.stroke(); },   // Nořina mapa hnízd s kompasem
  maso: g => { E(g, 2, 2, 15, 11, '#d0544a', -0.3); E(g, 0, 0, 10, 7, '#e87a6a', -0.3); C(g, -14, 12, 4, '#f3e2c4'); C(g, -17, 9, 4, '#f3e2c4'); },
  ryba: g => { E(g, -2, 0, 15, 8, '#7fa8d6'); P(g, [[12, 0], [20, -8], [20, 8]], '#5f88b6'); C(g, -10, -2, 2, '#2a2340'); },
  platno: g => { P(g, [[-16, -6], [16, -10], [16, 12], [-16, 14]], '#8a5bd6'); P(g, [[-16, -6], [16, -10], [16, -4], [-16, 0]], '#a67fe6'); P(g, [[-4, 2], [6, 1], [6, 9], [-4, 10]], '#f6b830'); },
  lano: g => { g.strokeStyle = '#c9a56a'; g.lineWidth = 5; for (const r of [15, 10, 5]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } },
  kos: g => { P(g, [[-16, -8], [16, -8], [12, 16], [-12, 16]], '#c98a4a'); g.strokeStyle = '#8a5530'; g.lineWidth = 2; for (let y = -4; y < 16; y += 5) { g.beginPath(); g.moveTo(-15, y); g.lineTo(15, y); g.stroke(); } E(g, 0, -8, 16, 4, '#e8bf86'); },
  zapisnik: g => { P(g, [[-14, -18], [14, -18], [14, 18], [-14, 18]], '#8a5530'); P(g, [[-10, -14], [14, -14], [14, 14], [-10, 14]], '#fffaf0'); g.strokeStyle = '#c9b48a'; g.lineWidth = 1.5; for (let y = -8; y < 12; y += 5) { g.beginPath(); g.moveTo(-6, y); g.lineTo(10, y); g.stroke(); } },
  stopa: g => { E(g, 0, 4, 9, 13, '#6e4a2c'); E(g, 0, -15, 8, 6, '#6e4a2c'); g.fillStyle = '#f3dea5'; g.font = '800 13px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText('M', 0, 9); },
};
export const IKONY_OBR = {};
/* sněhová čepice na kresbu (Sever bez AI obrázků): bílý pruh na horních hranách obrysu */
export function zasnezit(s) {
  const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height;
  const q = c.getContext('2d'); q.drawImage(s.c, 0, 0);
  const W = c.width, H = c.height, d = q.getImageData(0, 0, W, H), a = d.data, k = Math.max(4, Math.round(H * 0.11));
  const al = (x, y) => y < 0 ? 0 : a[(y * W + x) * 4 + 3];
  for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) {
    if (al(x, y) < 128) continue;
    let hrana = false; for (let j = 1; j <= k; j++) if (al(x, y - j) < 60) { hrana = true; break; }
    if (hrana && a[(y * W + x) * 4 + 3] > 200) { const i = (y * W + x) * 4; a[i] = 244; a[i + 1] = 249; a[i + 2] = 255; }
  }
  q.putImageData(d, 0, 0);
  return { ...s, c };
}   // AI obrázky ikon (plní obrazky.js)
export function ikona(nazev, px = 44) {
  const c = document.createElement('canvas'), s = window.devicePixelRatio || 1; c.width = c.height = px * s;
  const g = c.getContext('2d'); g.scale(s * px / 44, s * px / 44); g.translate(22, 22); g.lineCap = g.lineJoin = 'round';
  const im = IKONY_OBR[nazev];
  if (im) { const k = 40 / Math.max(im.width, im.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); return c; }
  IKONY[nazev]?.(g); return c;
}

/* ---------- veverka obchodnice se stánkem ---------- */
export function veverka() {
  return sprite(130, 120, 60, 92, g => {
    stin(g, 44, 12, 6);
    // stánek: pult s plachtou
    P(g, [[-6, -8], [56, -8], [56, 8], [-6, 8]], '#b97a45'); P(g, [[-6, -8], [56, -8], [56, -4], [-6, -4]], '#d6a066');
    g.fillStyle = '#8a5530'; g.fillRect(-4, -62, 4, 56); g.fillRect(50, -62, 4, 56);
    for (let i = 0; i < 4; i++) P(g, [[-8 + i * 16, -66], [8 + i * 16, -66], [8 + i * 16, -56], [-8 + i * 16, -56]], i % 2 ? '#fff' : '#e2553f');
    C(g, 12, -13, 6, '#e2553f'); C(g, 26, -14, 5, '#f6b830'); P(g, [[36, -22], [44, -22], [44, -10], [36, -10]], '#5fc0a0'); P(g, [[38, -26], [42, -26], [42, -22], [38, -22]], '#fff');
    // veverka
    E(g, -30, -40, 14, 26, '#c8642c', -0.3); E(g, -34, -50, 9, 16, '#e07a3a', -0.3);
    E(g, -16, -18, 12, 16, '#d9733a'); E(g, -14, -14, 7, 10, '#f3d3a8');
    C(g, -12, -40, 11, '#d9733a'); P(g, [[-20, -48], [-17, -60], [-12, -49]], '#c8642c'); P(g, [[-8, -49], [-4, -60], [-1, -47]], '#c8642c');
    E(g, -5, -37, 5, 4, '#f3d3a8'); C(g, -1, -38, 1.8, '#2a2340'); oko(g, -10, -43, 2.2);
  });
}

/* ---------- stopy zvířat (kreslí se kolem středu, ~80 px) ---------- */
const prst = (g, x, y, rx, ry, f, rot = 0) => E(g, x, y, rx, ry, f, rot);
export const STOPY = {
  jezek: g => { const f = '#5a3a22';
    for (const [ox, oy] of [[-12, 10], [12, -12]]) { E(g, ox, oy + 4, 7, 6, f); for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.32; prst(g, ox + Math.cos(a) * 12, oy + 4 + Math.sin(a) * 11, 2.2, 3.4, f, a + 1.57); } } },
  zajic: g => { const f = '#5a3a22'; E(g, -9, -16, 6, 13, f); E(g, 9, -18, 6, 13, f); C(g, -1, 8, 5, f); C(g, 1, 22, 5, f); },
  bobr: g => { const f = '#5a3a22'; g.fillStyle = '#5a3a2299';
    g.beginPath(); g.moveTo(0, 22); g.lineTo(-20, -14); g.lineTo(-10, -22); g.lineTo(0, -24); g.lineTo(10, -22); g.lineTo(20, -14); g.closePath(); g.fill();
    E(g, 0, 12, 10, 13, f); for (const [x, y] of [[-20, -14], [-10, -22], [0, -24], [10, -22], [20, -14]]) C(g, x, y, 4, f); },
  sova: g => { g.strokeStyle = '#5a3a22'; g.lineWidth = 5; g.lineCap = 'round';
    for (const [x, y] of [[-14, -20], [10, -22], [-12, 18], [14, 16]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke(); } C(g, 0, 0, 5, '#5a3a22'); },
  kocka: g => { const f = '#5a3a22';   // velká kočkovitá šelma: 4 kulaté prsty bez drápů (drápy zatahuje), trojlaločný polštářek
    g.fillStyle = f; g.beginPath(); g.moveTo(-17, 10); g.quadraticCurveTo(-20, -6, -8, -4); g.quadraticCurveTo(0, -9, 8, -4); g.quadraticCurveTo(20, -6, 17, 10);
    g.quadraticCurveTo(12, 22, 6, 18); g.quadraticCurveTo(0, 24, -6, 18); g.quadraticCurveTo(-12, 22, -17, 10); g.fill();
    E(g, -19, -16, 6, 8, f, -0.4); E(g, -7, -25, 6, 8.5, f, -0.1); E(g, 7, -25, 6, 8.5, f, 0.1); E(g, 19, -16, 6, 8, f, 0.4); },
  jezevec: g => { const f = '#5a3a22';   // široký polštář, 5 prstů v oblouku a dlouhé drápy před nimi (hrabe)
    g.fillStyle = f; g.beginPath(); g.ellipse(0, 12, 19, 10, 0, 0, 7); g.fill();
    g.strokeStyle = f; g.lineWidth = 2.6;
    for (let i = 0; i < 5; i++) { const x = -16 + i * 8, y = -4 - (i === 0 || i === 4 ? 0 : 4); E(g, x, y, 3.6, 4.6, f);
      g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x * 1.08, y - 17); g.stroke(); } },
  liska: g => { const f = '#5a3a22';   // úzká oválná stopa: 4 prsty, 2 přední vysunuté, drobné drápky, malý polštářek
    E(g, 0, 13, 8, 7, f); E(g, -12, 0, 4.2, 5.5, f, -0.2); E(g, 12, 0, 4.2, 5.5, f, 0.2); E(g, -5, -13, 4.2, 6, f); E(g, 5, -13, 4.2, 6, f);
    for (const [x, y] of [[-13, -7], [13, -7], [-5, -21], [5, -21]]) C(g, x, y, 1.6, f); },
  veverka: g => { const f = '#5a3a22';   // ve skoku: nahoře dvě dlouhé zadní tlapky (5 prstů), pod nimi dvě malé přední (4 prsty)
    for (const s of [-1, 1]) {
      E(g, 12 * s, -8, 5, 8, f); for (let i = 0; i < 5; i++) { const a = -2.5 + i * 0.25; prst(g, 12 * s + Math.cos(a) * 11, -10 + Math.sin(a) * 12, 1.6, 3, f, a + 1.57); }
      E(g, 6 * s, 18, 3.5, 4, f); for (let i = 0; i < 4; i++) { const a = -2.4 + i * 0.32; C(g, 6 * s + Math.cos(a) * 7, 17 + Math.sin(a) * 7, 1.6, f); } } },
  kachna: g => { const f = '#5a3a22';   // plovací blána mezi třemi prsty
    g.fillStyle = '#5a3a2266'; g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(-14, -6, -22, -16); g.quadraticCurveTo(-10, -12, 0, -24); g.quadraticCurveTo(10, -12, 22, -16); g.quadraticCurveTo(14, -6, 0, 20); g.fill();
    g.strokeStyle = f; g.lineWidth = 4; for (const [x, y] of [[-22, -16], [0, -24], [22, -16]]) { g.beginPath(); g.moveTo(0, 20); g.lineTo(x, y); g.stroke(); } C(g, 0, 20, 4, f); },
  medved: g => { const f = '#5a3a22';   // široký polštář, 5 prstů skoro v řadě, drápy
    g.fillStyle = f; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, -6, 20, 0); g.quadraticCurveTo(22, 20, 0, 20); g.quadraticCurveTo(-22, 20, -20, 0); g.fill();
    g.strokeStyle = f; g.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) { const x = -18 + i * 9, y = -10 - (i > 0 && i < 4 ? 2 : 0); C(g, x, y, 4.2, f); g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y - 11); g.stroke(); } },
  sob: g => { const f = '#5a3a22';   // dvě široké půlměsíčité půlky kopyta a za nimi dva paspárky
    for (const sx of [-1, 1]) { g.fillStyle = f; g.beginPath(); g.ellipse(sx * 9, -2, 8, 17, sx * 0.12, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; }
    g.globalCompositeOperation = 'destination-out'; E(g, -9, -2, 3, 10, '#000', -0.12); E(g, 9, -2, 3, 10, '#000', 0.12); g.globalCompositeOperation = 'source-over';
    E(g, -14, 24, 4, 3.2, f); E(g, 14, 24, 4, 3.2, f); },
  bota: g => { E(g, 0, -8, 14, 18, '#3a3550'); E(g, 0, 20, 11, 9, '#3a3550'); g.fillStyle = '#f3dea5'; g.font = '800 18px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText('M', 0, -2); },
};
export function kresbaStopy(typ, px = 80) {
  const c = document.createElement('canvas'), s = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = px * s;
  c.style.width = c.style.height = px + 'px';
  const g = c.getContext('2d'); g.scale(s * px / 80, s * px / 80); g.translate(40, 40); g.lineCap = g.lineJoin = 'round';
  STOPY[typ]?.(g); return c;
}

/* ---------- fáze C: kočičí stopy na mapě, jiskra skryté věci, náhradní značky ---------- */
export function kocStopy() {   // dvojice obřích tlapek otištěná v trávě
  return sprite(90, 50, 45, 25, g => {
    const tl = (x, y, r) => { E(g, x, y + 3 * r, 7 * r, 4.5 * r, 'rgba(90,58,34,.55)');
      for (const [dx, dy] of [[-8, -4], [-3, -7], [3, -7], [8, -4]]) E(g, x + dx * r, y + dy * r, 2.4 * r, 2 * r, 'rgba(90,58,34,.55)'); };
    tl(-14, -2, 1); tl(14, 8, 1);
  });
}
/* fáze G3 (Sever): otisky bot s podpatkem a M ve sněhu, úzké stopy saní (dvě souběžné rýhy po šikmé čáře k severovýchodu) */
export function botaSnih() {
  return sprite(100, 56, 50, 28, g => {
    const b = (x, y, r) => { E(g, x, y - 5, 7, 10, 'rgba(70,80,120,.42)', r); E(g, x - 8 * Math.sin(r), y + 11, 6, 5, 'rgba(70,80,120,.42)', r);
      g.save(); g.translate(x, y - 5); g.rotate(r); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '800 9px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 0, 0); g.restore(); };
    b(-26, 4, 1.1); b(-4, -6, 1.1); b(18, 6, 1.1); b(38, -4, 1.1);
  });
}
export function saneStopy() {
  return sprite(150, 80, 75, 40, g => {
    g.strokeStyle = 'rgba(80,100,140,.45)'; g.lineWidth = 3; g.lineCap = 'round';
    for (const o of [-5, 5]) { g.beginPath(); g.moveTo(-72, 18 + o); g.quadraticCurveTo(-20, -6 + o, 72, 4 + o); g.stroke(); }   // na severovýchod = vodorovně doprava
  });
}
export function jiskra() {
  return sprite(50, 60, 25, 50, g => {
    E(g, 0, 0, 14, 6, 'rgba(246,184,48,.35)');
    g.fillStyle = '#ffe27a'; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 16; g.lineTo(Math.cos(a) * r, -22 + Math.sin(a) * r); } g.closePath(); g.fill();
    C(g, 0, -22, 4, '#fff');
  });
}
export function znacka(text, w = 90, barva = '#8a5bd6') {   // zástupná značka (emoji na kruhu), dokud chybí obrázek z AI
  return sprite(w, w * 1.1, w / 2, w, g => {
    stin(g, w * 0.4, w * 0.16, 0, 0); C(g, 0, -w * 0.45, w * 0.42, barva); C(g, 0, -w * 0.45, w * 0.36, '#fffaf0');
    g.font = `${w * 0.42}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, -w * 0.43);
  });
}
