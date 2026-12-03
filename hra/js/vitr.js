/* Řízení balónu proti větru (údolí i mapa světa). Žádné otázky: balón letí po trase k cíli, vítr se mění a odfukuje ho,
   ze strany, odkud fouká, se objeví foukající mráček a nápis „Vítr od západu“. Hráčka klepe (nebo drží prst) vedle balónu
   na tu stranu, kam ho chce postrčit – proti větru, k mráčku – a vrtulka balón posune. Na konci doveď balón do kroužku nad cílem.
   Učivo (vlastivěda): vítr se jmenuje podle toho, ODKUD fouká; růžice v rohu rozsvítí jeho stranu (na mapě údolí natočená izometricky).

   o: { rodic (prvek, přes který leží vrstva), z, k: [x, y] start a cíl v jednotkách kontextu, trvani (s), poryvy (počet),
        sila (jednotek/s), tol (poloměr přistání), smer(klic) → [ux, uy] jednotkový vektor strany v jednotkách kontextu (na obrazovce stejný směr),
        balonNaObr() → [clientX, clientY] středu balónu, vykresli(x, y, p), zapis(ok, pozn), udalosti: [{ pri: 0..1, f: async () => {} }],
        uvod (text na začátek), napis(html) – vlastní místo pro nápisy (jinak bublina nahoře ve vrstvě), ruzice: 'ls' = vlevo uprostřed }
   ey = zploštění kroužku přistání (údolí 0,5). Vrací { presne, poryvyOK, poryvy, off }. */
import { zvuk } from './zvuk.js';

export const STRANY8 = ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'];
export const OD = { S: 'od severu', SV: 'od severovýchodu', V: 'od východu', JV: 'od jihovýchodu', J: 'od jihu', JZ: 'od jihozápadu', Z: 'od západu', SZ: 'od severozápadu' };
export const NA = { S: 'na sever', SV: 'na severovýchod', V: 'na východ', JV: 'na jihovýchod', J: 'na jih', JZ: 'na jihozápad', Z: 'na západ', SZ: 'na severozápad' };
const ODCH = (o, off) => Math.hypot(off[0], off[1] / (o.ey || 1));   // vzdálenost od trasy vůči kroužku (ey = zploštění)
const OPAK = k => STRANY8[(STRANY8.indexOf(k) + 4) % 8];
const NAHOD = a => a[Math.random() * a.length | 0];
const hlad = q => q * q * (3 - 2 * q);

export function ridit(o) {
  const vrstva = document.createElement('div'); vrstva.className = 'vitrv';
  const cv = document.createElement('canvas'); cv.className = 'vitrc';
  const ban = document.createElement('div'); ban.className = 'vitrban'; ban.hidden = true;
  vrstva.append(cv, ban); o.rodic.append(vrstva);
  const g = cv.getContext('2d');
  let R = o.rodic.getBoundingClientRect(), DPR = Math.min(2, devicePixelRatio || 1);
  const rozmer = () => { R = o.rodic.getBoundingClientRect(); cv.width = R.width * DPR; cv.height = R.height * DPR; };
  rozmer(); addEventListener('resize', rozmer);

  const T = o.trvani, n = o.poryvy, G = 4.2;   // délka poryvu v s (rozjezd 0,7 s, dojezd 0,7 s)
  // poryvy rozložené po letu; první vždy kolmo k trase (je hned vidět, kam balón odfoukne)
  const trasa = [o.k[0] - o.z[0], o.k[1] - o.z[1]], tl = Math.hypot(...trasa) || 1;
  const kolme = STRANY8.filter(k => { const [ux, uy] = o.smer(k); return Math.abs(ux * trasa[0] + uy * trasa[1]) / tl < 0.45; });
  const poryvy = [];
  let pred = null;
  for (let i = 0; i < n; i++) {
    const t0 = T * (i + 1) / (n + 1) - G / 2;
    let z = i === 0 ? NAHOD(kolme.length ? kolme : STRANY8) : NAHOD(STRANY8.filter(k => k !== pred && k !== OPAK(pred)));
    const zmena = i > 0 || n === 1 ? NAHOD(STRANY8.filter(k => { const d = Math.abs(STRANY8.indexOf(k) - STRANY8.indexOf(z)); return Math.min(d, 8 - d) >= 2; })) : null;
    poryvy.push({ t0, z, zmena, hotovo: false }); pred = zmena || z;
  }
  const udalosti = (o.udalosti || []).map(u => ({ ...u, hotovo: false }));

  let t = 0, off = [0, 0], kop = [0, 0], prst = null, vitr = [0, 0], sila = 0, aktivni = null;
  let posl = 0, ok = 0, faze = 'let', pauza = false, pristat = 0, presne = true;
  const castice = [], obl = [];   // proužky větru, obláčky od vrtulky
  let vrtZvuk = 0;

  /* --- dotyk: směr od balónu k prstu --- */
  const smerPrstu = (cx, cy) => { const [bx, by] = o.balonNaObr(); const dx = cx - bx, dy = cy - by, d = Math.hypot(dx, dy); return d < 8 ? null : [dx / d, dy / d]; };
  cv.onpointerdown = e => {
    if (pauza) return; e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch {}
    prst = [e.clientX, e.clientY];
    const s = smerPrstu(...prst); if (s) { kop = [kop[0] + s[0] * o.sila * 0.9, kop[1] + s[1] * o.sila * 0.9]; for (let i = 0; i < 4; i++) puf(s); }
    if (performance.now() - vrtZvuk > 140) { zvuk('vrtulka'); vrtZvuk = performance.now(); }
  };
  cv.onpointermove = e => { if (prst) prst = [e.clientX, e.clientY]; };
  cv.onpointerup = cv.onpointercancel = () => { prst = null; };
  function puf(s) {   // vzduch od vrtulky letí opačně, než balón tlačí
    const [bx, by] = o.balonNaObr();
    obl.push({ x: bx - R.left - s[0] * 60, y: by - R.top - s[1] * 60, vx: -s[0] * (60 + Math.random() * 60) + (Math.random() - 0.5) * 40, vy: -s[1] * (60 + Math.random() * 60) + (Math.random() - 0.5) * 40, z: 0, r: 5 + Math.random() * 5 });
  }

  const napis = (h, ms) => { if (o.napis) { o.napis(h); clearTimeout(napis.t); if (ms) napis.t = setTimeout(() => o.napis(''), ms); return; } ban.innerHTML = h; ban.hidden = false; ban.classList.remove('vban'); void ban.offsetWidth; ban.classList.add('vban'); clearTimeout(napis.t); if (ms) napis.t = setTimeout(() => { ban.hidden = true; }, ms); };
  if (o.uvod) napis(o.uvod, 5200);
  window.__vitr = () => ({ off, faze, pauza, sila, akt: aktivni?.akt || null, b: o.balonNaObr(), tol: o.tol, ey: o.ey || 1, p: t / T, ok });   // testy

  /* --- smyčka --- */
  return new Promise(hotovo => {
    posl = performance.now();
    const tik = async now => {
      const dt = Math.min(0.05, (now - posl) / 1000); posl = now;
      if (!pauza) krok(dt);
      kresli(now / 1000);
      if (faze === 'konec') { uklid(); hotovo({ presne, poryvyOK: ok, poryvy: n, off }); return; }
      requestAnimationFrame(tik);
    };
    requestAnimationFrame(tik);
  });

  function krok(dt) {
    if (faze === 'let') t += dt;
    const p = Math.min(1, t / T);
    // poryvy
    sila = 0; let cilVitr = null; aktivni = null;
    for (const P of poryvy) {
      const u = t - P.t0;
      if (u < -1 || u > G + 0.3) { if (u > G + 0.3 && !P.hotovo) konecPoryvu(P); continue; }
      aktivni = P;
      if (u >= -1 && !P.ohlasen) { P.ohlasen = true; zvuk('vitr'); napis(`<b>💨 Vítr ${OD[P.z]}!</b><small>Klepej vedle balónu proti větru – směrem k mráčku.</small>`); P.max = 0; }
      const z = P.zmena && u > G * 0.5 ? P.zmena : P.z;
      if (P.zmena && u > G * 0.5 && !P.stocen) { P.stocen = true; zvuk('vitr'); napis(`<b>🌀 Vítr se stočil! Teď fouká ${OD[P.zmena]}.</b><small>Klepej na druhou stranu.</small>`); }
      const s = u < 0 ? 0 : u < 0.7 ? hlad(u / 0.7) : u > G - 0.7 ? hlad(Math.max(0, G - u) / 0.7) : 1;
      sila = s; cilVitr = o.smer(OPAK(z)).map(v => v * o.sila * s);   // fouká OD z, tlačí opačně
      P.akt = z;
    }
    if (faze === 'pristani') { cilVitr = [0, 0]; }
    cilVitr = cilVitr || [0, 0];
    vitr = vitr.map((v, i) => v + (cilVitr[i] - v) * Math.min(1, dt * 4));   // otáčí se plynule
    // tah vrtulky: držený prst + doznívající ťuky
    let tah = [0, 0];
    if (prst) { const s = smerPrstu(...prst); if (s) { tah = s.map(v => v * o.sila * 1.25); if (Math.random() < dt * 12) puf(s); } }
    kop = kop.map(v => v * Math.exp(-dt / 0.35));
    off = [off[0] + (vitr[0] + tah[0] + kop[0]) * dt, off[1] + (vitr[1] + tah[1] + kop[1]) * dt];
    const d = Math.hypot(...off), mx = o.tol * 3.2;
    if (d > mx) off = off.map(v => v * mx / d);
    if (aktivni) aktivni.max = Math.max(aktivni.max || 0, Math.hypot(...off));
    // události (Krákor, stín) – jen mimo poryv
    if (faze === 'let' && !aktivni) for (const U of udalosti) if (!U.hotovo && p >= U.pri) {
      U.hotovo = true; pauza = true; prst = null; cv.style.pointerEvents = 'none';
      Promise.resolve(U.f()).finally(() => { pauza = false; cv.style.pointerEvents = ''; posl = performance.now(); });
      break;
    }
    // konec trasy: doveď balón do kroužku
    if (faze === 'let' && p >= 1 && !aktivni) {
      for (const P of poryvy) if (!P.hotovo) konecPoryvu(P);
      if (ODCH(o, off) <= o.tol) { faze = 'konec'; }
      else { faze = 'pristani'; presne = false; napis('<b>🎯 Jsme nad cílem!</b><small>Doveď balón do kroužku – klepej vedle něj tam, kam ho chceš postrčit.</small>'); }
    }
    if (faze === 'pristani') {
      if (ODCH(o, off) <= o.tol * 0.8) { pristat += dt; if (pristat > 0.35) faze = 'konec'; } else pristat = 0;
    }
    const bx = o.z[0] + trasa[0] * hlad(p) + off[0], by = o.z[1] + trasa[1] * hlad(p) + off[1];
    o.vykresli(bx, by, p);
  }
  function konecPoryvu(P) {
    P.hotovo = true;
    const dobre = ODCH(o, off) <= o.tol * 1.1;
    if (dobre) ok++;
    o.zapis?.(dobre, dobre ? '' : `vítr ${OD[P.akt || P.z]} – balón odfoukl`);
    if (faze === 'let') napis(dobre ? '<b>👍 Výborně, držíš kurz!</b>' : '<b>Uf, vítr nás odfoukl.</b><small>Příště klepej rychleji proti větru.</small>', 2200);
  }

  /* --- kreslení vrstvy: proužky větru, mráček, růžice, prst --- */
  function kresli(cas) {
    const W = R.width, H = R.height;
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
    const vs = Math.hypot(...vitr) / o.sila, sm = vs > 0.01 ? vitr.map(v => v / Math.hypot(...vitr)) : [1, 0];
    // proužky
    for (let i = 0; i < 2; i++) if (vs > 0.05 && castice.length < 60 && Math.random() < 0.7) {
      const x = Math.random() * W, y = Math.random() * H, zp = Math.random() * 0.5 * Math.max(W, H);
      castice.push({ d: [...sm], x: x - sm[0] * zp, y: y - sm[1] * zp, l: 30 + Math.random() * 50, v: 380 + Math.random() * 260, z: 0, vl: Math.random() * 6.3 });
    }
    g.lineCap = 'round';
    for (let i = castice.length - 1; i >= 0; i--) {
      const c = castice[i], cd = c.d; c.z += 1 / 60; c.x += cd[0] * c.v / 60; c.y += cd[1] * c.v / 60;
      const a = Math.min(1, c.z * 3) * Math.min(1, vs * 1.5) * (c.z > 1.6 ? Math.max(0, 1 - (c.z - 1.6) * 3) : 1);
      if (c.z > 2 || a <= 0 && c.z > 0.5) { castice.splice(i, 1); continue; }
      const kx = -cd[1], ky = cd[0], vl = Math.sin(cas * 5 + c.vl) * 6;
      g.strokeStyle = `rgba(255,255,255,${0.75 * a})`; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(c.x - cd[0] * c.l, c.y - cd[1] * c.l);
      g.quadraticCurveTo(c.x - cd[0] * c.l / 2 + kx * vl, c.y - cd[1] * c.l / 2 + ky * vl, c.x, c.y); g.stroke();
    }
    // mráček na straně, odkud fouká
    const P = aktivni;
    if (P && P.akt) mracek(P.akt, sila, cas, W, H);
    // obláčky vrtulky
    for (let i = obl.length - 1; i >= 0; i--) {
      const b = obl[i]; b.z += 1 / 60; b.x += b.vx / 60; b.y += b.vy / 60; b.vx *= 0.96; b.vy *= 0.96;
      if (b.z > 0.8) { obl.splice(i, 1); continue; }
      g.fillStyle = `rgba(255,255,255,${0.8 * (1 - b.z / 0.8)})`; g.beginPath(); g.arc(b.x, b.y, b.r * (1 + b.z * 2), 0, 7); g.fill();
    }
    // prst: kroužek a šipka od balónu
    if (prst && !pauza) {
      const [bx, by] = o.balonNaObr(), px = prst[0] - R.left, py = prst[1] - R.top, x0 = bx - R.left, y0 = by - R.top;
      const d = Math.hypot(px - x0, py - y0);
      if (d > 20) {
        const ux = (px - x0) / d, uy = (py - y0) / d, a0 = 46, a1 = Math.min(d - 10, 150);
        g.strokeStyle = '#f08a3c'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0 + ux * a0, y0 + uy * a0); g.lineTo(x0 + ux * a1, y0 + uy * a1); g.stroke();
        g.fillStyle = '#f08a3c'; g.beginPath(); g.moveTo(x0 + ux * (a1 + 18), y0 + uy * (a1 + 18));
        g.lineTo(x0 + ux * a1 - uy * 14, y0 + uy * a1 + ux * 14); g.lineTo(x0 + ux * a1 + uy * 14, y0 + uy * a1 - ux * 14); g.fill();
      }
      g.strokeStyle = 'rgba(240,138,60,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(px, py, 26 + Math.sin(cas * 10) * 3, 0, 7); g.stroke();
    }
    ruzice(W, H, P && P.akt, sila);
  }
  function okraj(sx, sy, W, H, m) {   // průsečík paprsku ze středu s okrajem (odsazeným o m)
    const cx = W / 2, cy = H / 2, kx = sx ? (W / 2 - m) / Math.abs(sx) : 1e9, ky = sy ? (H / 2 - m) / Math.abs(sy) : 1e9, k = Math.min(kx, ky);
    return [cx + sx * k, cy + sy * k];
  }
  function mracek(z, s, cas, W, H) {
    const [sx, sy] = o.smer(z);
    const vel = Math.min(W, H) * 0.11;
    let [x, y] = okraj(sx, sy, W, H, vel * 1.25); if (!o.napis) y = Math.max(y, 100 + vel * 1.1); const a = Math.min(1, s * 1.4);
    const [rx, ry] = ruzPoz(W, H), min = vel * 1.3 + 70;   // nepřekrýt růžici: posunout mráček podél okraje
    if (Math.hypot(x - rx, y - ry) < min) {
      if (x < vel * 1.6) { const dy = Math.sqrt(Math.max(0, min * min - (x - rx) ** 2)); y = y < ry ? ry - dy : ry + dy; if (y > H - vel * 1.2 || y < vel * 1.2) { y = Math.min(H - vel * 1.2, Math.max(vel * 1.2, y)); x = rx + min; } }
      else x = rx + min;
    }
    if (a <= 0.02) return;
    const fuk = 1 + Math.sin(cas * 7) * 0.04 * s, otoc = sx > 0.2 ? -1 : 1;   // pusa míří ke středu
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(otoc * fuk, fuk);
    g.fillStyle = '#fff'; g.strokeStyle = '#9fb3cc'; g.lineWidth = 4;
    const kola = [[-0.55, 0.15, 0.55], [-0.1, -0.35, 0.62], [0.45, -0.1, 0.55], [0.1, 0.35, 0.55], [-0.45, 0.45, 0.42], [0.6, 0.35, 0.4]];
    g.beginPath(); for (const [kx, ky, r] of kola) { g.moveTo(kx * vel + r * vel, ky * vel); g.arc(kx * vel, ky * vel, r * vel, 0, 7); } g.stroke();
    for (const [kx, ky, r] of kola) { g.beginPath(); g.arc(kx * vel, ky * vel, r * vel, 0, 7); g.fill(); }
    // obličej (otočený ke středu obrazovky): očka, nafouknuté tváře, pusa do „O“ a fouknutí z ní
    g.strokeStyle = '#2a2340'; g.lineWidth = 3.5; g.lineCap = 'round';
    for (const ex of [-0.08, 0.26]) { g.beginPath(); g.arc(ex * vel, -0.14 * vel, 0.075 * vel, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.fillStyle = '#ffb3b3'; for (const ex of [-0.26, 0.42]) { g.beginPath(); g.arc(ex * vel, 0.08 * vel, 0.15 * vel * (1 + 0.15 * s), 0, 7); g.fill(); }
    g.restore();
    // pusa a proud vzduchu míří ke středu (k balónu)
    { const dx = W / 2 - x, dy = H / 2 - y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      const mx = x + ux * 0.32 * vel * fuk, my = y + (0.2 + uy * 0.2) * vel * fuk;
      g.save(); g.globalAlpha = a; g.strokeStyle = '#2a2340'; g.lineWidth = 3.5;
      g.fillStyle = '#7a3b4a'; g.beginPath(); g.ellipse(mx, my, 0.09 * vel, 0.1 * vel * fuk, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(159,179,204,.95)'; g.lineWidth = 4; g.lineCap = 'round';
      for (const [q, l] of [[-0.22, 0.55], [0, 0.75], [0.22, 0.5]]) {
        const st = 0.15 * vel + ((cas * 1.5) % 0.3) * vel, kx = -uy, ky = ux;
        const x0 = mx + ux * st + kx * q * vel * 0.5, y0 = my + uy * st + ky * q * vel * 0.5;
        const x1 = x0 + ux * l * vel + kx * q * vel * 0.7, y1 = y0 + uy * l * vel + ky * q * vel * 0.7;
        g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + kx * q * vel * 0.2, (y0 + y1) / 2 + ky * q * vel * 0.2, x1, y1); g.stroke();
      }
      g.restore(); }
    // název větru u mráčku
    g.save(); g.globalAlpha = a; g.font = '800 20px "Baloo 2",sans-serif'; g.textAlign = 'center';
    const t = `vítr ${OD[z]}`, w = g.measureText(t).width + 20, ty = y > H * 0.6 ? y - vel * 0.95 : Math.min(H - 20, y + vel * 1.05);
    const tx = Math.min(W - w / 2 - 6, Math.max(w / 2 + 6, x));
    g.fillStyle = '#2a2340cc'; g.beginPath(); g.roundRect(tx - w / 2, ty - 22, w, 30, 15); g.fill();
    g.fillStyle = '#fff'; g.fillText(t, tx, ty); g.restore();
  }
  function ruzPoz(W, H) { return [72, o.ruzice === 'ls' ? Math.max(246, H * 0.5) : H - 76]; }   // střed růžice (poloměr i s okrajem 64)
  function ruzice(W, H, z, s) {   // malá růžice vlevo, rozsvítí stranu, odkud fouká
    const r = 46, [cx, cy] = ruzPoz(W, H);
    g.save(); g.fillStyle = 'rgba(255,250,240,.92)'; g.strokeStyle = '#8a5530'; g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, r + 18, 0, 7); g.fill(); g.stroke();
    g.font = '800 15px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const k of STRANY8) {
      const [ux, uy] = o.smer(k), hl = z === k && s > 0.1, l = k.length === 1 ? r : r * 0.78;
      g.strokeStyle = hl ? '#e2553f' : k === 'S' ? '#e2553f88' : '#2a234055'; g.lineWidth = hl ? 5 : 2.5;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + ux * l * 0.62, cy + uy * l * 0.62); g.stroke();
      if (hl) { g.fillStyle = '#ffd9cf'; g.beginPath(); g.arc(cx + ux * l, cy + uy * l, 13, 0, 7); g.fill(); }
      g.fillStyle = hl ? '#c0392b' : k === 'S' ? '#e2553f' : '#2a2340';
      g.font = `800 ${k.length === 1 ? 17 : 12}px "Baloo 2",sans-serif`;
      g.fillText(k, cx + ux * l, cy + uy * l + 1);
    }
    g.fillStyle = '#2a2340'; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
    g.restore();
  }
  function uklid() { delete window.__vitr; removeEventListener('resize', rozmer); clearTimeout(napis.t); vrstva.remove(); }
}
