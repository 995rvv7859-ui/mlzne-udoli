/* Stavba ordinace jako hádanka (matika):
   - rozpočet: účet od tesaře (kusy × cena + položky) → kolik stojí celkem a kolik mincí zbude (násobení, sčítání, odčítání),
   - plot = obvod: obdélník na čtverečkové síti (1 čtvereček = 1 m) → kolik metrů plotu; nebo natáhni záhon s daným obvodem,
   - podlaha = plocha: klepáním pokládáš řady dlaždic → kolik dlaždic celkem (obdélník, ve fázi 4 tvar L), pak lišta kolem = obvod.
   Odpověď se píše na číselníku (žádné hádání z nabídky). */
import { ctx, okno, hotovo, zapis, el, srdce, cekej, zatres } from './zaklad.js';
import { rnd, pick, maxNasob } from '../ucivo.js';

const B = 40;   // velikost čtverečku v SVG
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
const mincí = n => n === 1 ? 'mince' : n >= 2 && n <= 4 ? 'mince' : 'mincí';

/* ---------- číselník ---------- */
export function ciselnik(jednotka, ok) {
  const w = el('div', 'stcis'), disp = el('div', 'stdisp', `<b></b><small>${jednotka}</small>`), b = disp.querySelector('b');
  let v = '';
  const ukaz = () => { b.textContent = v || '?'; disp.classList.toggle('prazdny', !v); };
  const kl = el('div', 'stklav');
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK']) {
    const t = el('button', 'stk' + (k === 'OK' ? ' go' : ''), k);
    t.onclick = () => { if (k === '⌫') v = v.slice(0, -1); else if (k === 'OK') { if (v) ok(+v); return; } else if (v.length < 4) v = (v === '0' ? '' : v) + k; ukaz(); };
    kl.append(t);
  }
  w.append(disp, kl); ukaz();
  w.nastav = x => { v = String(x); ukaz(); };      // pro testy
  w.smaz = () => { v = ''; ukaz(); };
  w.jednotka = t => { disp.querySelector('small').textContent = t; };
  w.zadej = x => { v = String(x); ukaz(); ok(+v); };
  return w;
}

/* společný průběh: otázky po sobě, chyby → nápověda (2.) → řešení a nové zadání (3.) */
function pruchod(o, mech, otazky, napov) {
  let i = 0, pokus = 0, chyby = 0;
  return {
    get i() { return i; }, get chyby() { return chyby; },
    async odpoved(x, q, zatrest, novy) {
      if (x === q.v) { zapis('matika', mech, true, ''); pokus = 0; i++; return true; }
      chyby++; pokus++; zapis('matika', mech, false, `${q.popis} (odpověď ${x})`);
      zatres(zatrest); o.bublina(q.chyba?.(x) || 'Ještě jednou – přepočítej to.', 'chyba');
      if (pokus === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + q.napoveda; napov.hidden = false; }
      if (pokus >= 3) { napov.innerHTML = `Správně bylo <b>${q.zn}</b>. Zkus nové zadání:`; napov.hidden = false; await cekej(2600); pokus = 0; i = 0; novy(); }
      return false;
    },
  };
}

/* ---------- síť: SVG s mřížkou, tvarem a popisky stran ---------- */
function sit(C, R) {
  const s = sv('svg', { viewBox: `${-B * 1.7} ${-B * 1.3} ${(C + 3.4) * B} ${(R + 2.6) * B}`, class: 'stsit' });
  const g = sv('g', { class: 'stmriz' });
  for (let x = 0; x <= C; x++) g.append(sv('line', { x1: x * B, y1: 0, x2: x * B, y2: R * B }));
  for (let y = 0; y <= R; y++) g.append(sv('line', { x1: 0, y1: y * B, x2: C * B, y2: y * B }));
  s.append(g);
  const vrstvy = { dlazba: sv('g'), tvar: sv('g'), plot: sv('g'), popisky: sv('g') };
  Object.values(vrstvy).forEach(v => s.append(v));
  return { s, ...vrstvy };
}
/* obrys tvaru z bodů [x, y] v čtverečcích; strany s popiskem: [x1, y1, x2, y2] */
function obrys(S, body, cls = 'sttvar') {
  S.tvar.append(sv('polygon', { points: body.map(([x, y]) => `${x * B},${y * B}`).join(' '), class: cls }));
}
function popisek(S, x1, y1, x2, y2, t, venku = 1, kde = 0.5) {
  const mx = (x1 + (x2 - x1) * kde) * B, my = (y1 + (y2 - y1) * kde) * B, svisla = x1 === x2;
  const dx = svisla ? -0.55 * B * venku : 0, dy = svisla ? 0 : -0.5 * B * venku;
  const g = sv('g', { class: 'stpop' });
  const r = sv('rect', { x: mx + dx - 34, y: my + dy - 15, width: 68, height: 30, rx: 15 });
  const tx = sv('text', { x: mx + dx, y: my + dy + 7 }); tx.textContent = t;
  g.append(r, tx); S.popisky.append(g);
}
function plot(S, body) {   // plot po obvodu (animace)
  const p = sv('polygon', { points: body.map(([x, y]) => `${x * B},${y * B}`).join(' '), class: 'stplot' });
  S.plot.append(p);
  for (const [x, y] of body) S.plot.append(sv('circle', { cx: x * B, cy: y * B, r: 7, class: 'stsloupek' }));
}

/* ---------- rozpočet ---------- */
/* [2–4 kusy, 5 a víc kusů, cena od, do] */
const POLOZKY = [['prkna', 'prken', 2, 5], ['tašky na střechu', 'tašek na střechu', 1, 3], ['hrsti hřebíků', 'hrstí hřebíků', 1, 3], ['trámy', 'trámů', 3, 6], ['okenní tabulky', 'okenních tabulek', 2, 4]];
const JEDNOTLIVE = ['okno', 'dveře', 'barva', 'kamna', 'cedule', 'zámek', 'žebřík', 'police'];
function ucet(T, faze) {
  // jedna řádka kusy × cena + 1–2 samostatné položky, dohromady přesně T mincí
  for (let pokus = 0; pokus < 200; pokus++) {
    const [n2, n5, a, b] = pick(POLOZKY), cena = rnd(a, b), ks = rnd(2, 5), rad = ks * cena;
    const zbyva = T - rad; if (zbyva < 3) continue;
    const dve = zbyva >= 8 && Math.random() < 0.6;
    const x = dve ? rnd(2, zbyva - 2) : zbyva, y = zbyva - x;
    const jm = [...JEDNOTLIVE].sort(() => Math.random() - 0.5);
    const r = [{ t: `${ks} ${ks >= 5 ? n5 : n2}`, ks, cena, c: rad }, { t: jm[0], c: x }];
    if (dve) r.push({ t: jm[1], c: y });
    return r;
  }
  return [{ t: 'materiál', c: T }];
}
export async function rozpocet({ faze = 1, cena = 15, nazev = 'stavba', ma = 20, nahrad = null } = {}) {
  const o = okno({ titul: 'Rozpočet stavby', predmet: 'matika', trida: 'hstavba', nahrad });
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const papir = el('div', 'stucet'), prava = el('div', 'stprava');
  o.plocha.append(papir, prava);
  let r, q, P;
  const nove = () => {
    r = ucet(cena, faze); napov.hidden = true;
    const rad = r[0];
    const otazky = [
      { v: cena, zn: `${rad.ks} · ${rad.cena} = ${rad.c}, ${r.map(x => x.c).join(' + ')} = ${cena}`, popis: `účet ${r.map(x => x.ks ? x.ks + '·' + x.cena : x.c).join(' + ')} = ?`,
        napoveda: `Nejdřív spočítej první řádek: ${rad.ks} krát ${rad.cena}. Pak přičti ostatní položky.`, chyba: x => x > cena ? 'To je víc, než tesař chce. Přepočítej.' : 'To je málo – tesař by prodělal.',
        text: `Tesař Hoblík napsal účet za stavbu <b>${nazev}</b>. Kolik mincí to bude <b>dohromady</b>?` },
      { v: ma - cena, zn: `${ma} − ${cena} = ${ma - cena}`, popis: `${ma} − ${cena} = ?`, napoveda: `Odečti od ${ma} cenu ${cena}. Nebo počítej od ${cena} nahoru do ${ma}.`,
        chyba: () => 'Kolik ti zůstane v kapse? Zkus to znovu.', text: `Máš <b>${ma} ${mincí(ma)}</b> a stavba stojí <b>${cena}</b>. Kolik ti <b>zbude</b>?` },
    ];
    P = pruchod(o, 'rozpocet', otazky, napov);
    papir.innerHTML = `<h4>Účet – ${nazev}</h4>${r.map((x, i) => `<div class="stradek"><span>${x.t}</span><b>${x.ks ? `${x.ks} × ${x.cena}` : ''}</b><b class="stc" data-i="${i}">${x.ks ? '…' : x.c}</b></div>`).join('')}
      <div class="stradek stcelkem"><span>Celkem</span><b></b><b class="stc" id="stCelkem">?</b></div><div class="stradek stzbyt" hidden><span>Zbude ti</span><b></b><b class="stc" id="stZbyt">?</b></div>`;
    q = otazky;
    ukazOtazku();
  };
  const ukazOtazku = () => { const x = q[P.i]; o.zadani(x.text); cis.smaz(); papir._test = x.v; cis._test = x.v; };
  let konec;
  const cis = ciselnik('mincí', async x => {
    if (!q[P.i]) return;   // klávesa po skončení
    const ok = await P.odpoved(x, q[P.i], papir, nove);
    if (!ok) return;
    if (P.i === 1) {
      papir.querySelector('[data-i="0"]').textContent = r[0].c; papir.querySelector('#stCelkem').textContent = cena;
      papir.querySelector('.stzbyt').hidden = false; o.bublina('Přesně tak! Tesař kývl.', 'ok'); ukazOtazku(); return;
    }
    papir.querySelector('#stZbyt').textContent = ma - cena; srdce(papir, 5, '🔨');
    o.bublina('Účet sedí. Tesař se pouští do práce!', 'ok', 0);
    konec(await hotovo(o, 'Rozpočet je spočítaný!', P.chyby));
  });
  prava.append(cis);
  nove();
  return new Promise(ok => { konec = ok; });
}

/* ---------- plot = obvod ---------- */
export async function obvod({ typ = 'plot', co = 'chalupy', titul = null, nahrad = null, konecText = null } = {}) {
  const S = ctx.S, mx = Math.min(9, maxNasob(S.nast));
  const o = okno({ titul: titul || (typ === 'plot' ? 'Plot = obvod' : 'Záhon bylin = obvod'), predmet: 'matika', trida: 'hstavba', nahrad });
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const C = 11, R = 7, SIT = sit(C, R), stit = el('div', 'ststitek', '&nbsp;'), prava = el('div', 'stprava');
  const levy = el('div', 'stlevy'); levy.append(stit, SIT.s); o.plocha.append(levy, prava); levy.append(o.karta.querySelector('.hbub'));   // bublina nad mřížku, ne přes zadání
  let p, P, Q, vyber = null, natahl = false, konec;
  const obd = (a, b, x = 0, y = 0) => [[x, y], [x + a, y], [x + a, y + b], [x, y + b]];
  const nove = () => {
    napov.hidden = true; SIT.tvar.textContent = ''; SIT.plot.textContent = ''; SIT.popisky.textContent = ''; vyber = null; natahl = false;
    if (typ === 'plot') {
      const a = rnd(4, Math.min(C - 1, Math.max(4, mx))), b = rnd(2, Math.min(R - 1, a - 1)), x0 = (C - a) >> 1, y0 = (R - b) >> 1;
      p = { a, b, v: 2 * (a + b), x0, y0 };
      obrys(SIT, obd(a, b, x0, y0)); popisek(SIT, x0, y0, x0 + a, y0, a + ' m'); popisek(SIT, x0, y0, x0, y0 + b, b + ' m');
      o.zadani(`Kolem ${co} postavíme plůtek. Pozemek je obdélník <b>${a} m</b> × <b>${b} m</b>. Kolik <b>metrů plotu</b> je potřeba na celý obvod?`);
      stit.innerHTML = 'Jeden čtvereček = 1 metr';
    } else {
      const a = rnd(2, 6), b = rnd(2, Math.min(5, R - 1)); p = { a, b, v: 2 * (a + b), natahni: true };
      o.zadani(`Máš <b>${p.v} m</b> obrubníku. Natáhni prstem záhon (obdélník), který má obvod <b>přesně ${p.v} m</b> – obrubník musí vystačit akorát.`);
      stit.innerHTML = 'Táhni prstem po síti';
    }
    const q = { v: p.v, zn: `${p.a} + ${p.b} + ${p.a} + ${p.b} = ${p.v} m`, popis: `obvod ${p.a} × ${p.b}`,
      napoveda: `Obvod = všechny strany dohromady: ${p.a} + ${p.b} + ${p.a} + ${p.b}. Protější strany jsou stejně dlouhé.`,
      chyba: x => x === p.a + p.b ? 'To jsou jen dvě strany. Plot jde dokola – kolem všech čtyř.' : x === p.a * p.b ? 'To je počet čtverečků uvnitř (plocha). Plot vede jen po okraji.' : 'Obejdi prstem celý okraj a počítej metry.' };
    Q = q; P = pruchod(o, 'obvod', [q], napov); levy._test = p;
  };
  /* natahování obdélníku (typ záhon) */
  const bunka = e => { const pt = SIT.s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = pt.matrixTransform(SIT.s.getScreenCTM().inverse());
    return [Math.max(0, Math.min(C - 1, Math.floor(m.x / B))), Math.max(0, Math.min(R - 1, Math.floor(m.y / B)))]; };
  const kresliVyber = () => {
    SIT.tvar.textContent = ''; SIT.popisky.textContent = ''; if (!vyber) return;
    const [x0, y0, x1, y1] = vyber, x = Math.min(x0, x1), y = Math.min(y0, y1), a = Math.abs(x1 - x0) + 1, b = Math.abs(y1 - y0) + 1;
    obrys(SIT, obd(a, b, x, y)); popisek(SIT, x, y, x + a, y, a + ' m'); popisek(SIT, x, y, x, y + b, b + ' m');
    stit.innerHTML = `Záhon <b>${a} m</b> × <b>${b} m</b>`;
  };
  SIT.s._nastav = (a, b) => { vyber = [0, 0, a - 1, b - 1]; kresliVyber(); };
  SIT.s.addEventListener('pointerdown', e => { if (!p.natahni) return; e.preventDefault(); SIT.s.setPointerCapture(e.pointerId); const [x, y] = bunka(e); vyber = [x, y, x, y]; kresliVyber(); });
  SIT.s.addEventListener('pointermove', e => { if (!p.natahni || !vyber || !SIT.s.hasPointerCapture(e.pointerId)) return; const [x, y] = bunka(e); vyber[2] = x; vyber[3] = y; kresliVyber(); });

  const vyhra = async body => {
    plot(SIT, body); srdce(SIT.s, 5, '🪵');
    o.bublina(`Hotovo: ${p.a} + ${p.b} + ${p.a} + ${p.b} = ${p.v} m`, 'ok', 0);
    konec(await hotovo(o, konecText || (typ === 'plot' ? 'Plot stojí kolem dokola!' : 'Záhon má obrubník!'), P.chyby));
  };
  const cis = ciselnik('m', async x => {
    if (await P.odpoved(x, Q, SIT.s, nove)) vyhra(obd(p.a, p.b, p.x0, p.y0));
  });
  nove();
  if (typ === 'plot') prava.append(cis);
  else {
    const b = el('button', 'btn go stpotvrd', 'Obrubník je akorát');
    b.onclick = async () => {
      if (!vyber) { o.bublina('Nejdřív natáhni prstem záhon.'); return; }
      const a = Math.abs(vyber[2] - vyber[0]) + 1, c = Math.abs(vyber[3] - vyber[1]) + 1, ob = 2 * (a + c);
      const q = { v: p.v, zn: `např. ${p.a} m × ${p.b} m: ${p.a} + ${p.b} + ${p.a} + ${p.b} = ${p.v} m`, popis: `záhon s obvodem ${p.v} m (natáhla ${a} × ${c})`,
        napoveda: `Polovina obvodu je ${p.v / 2} m – tolik dají dohromady jedna delší a jedna kratší strana.`,
        chyba: () => ob > p.v ? `Tvůj záhon má obvod ${a} + ${c} + ${a} + ${c} = ${ob} m. Obrubník nevystačí!` : `Tvůj záhon má obvod ${ob} m. Obrubník by zbyl.` };
      if (await P.odpoved(ob, { ...q, v: p.v }, SIT.s, nove)) { p.a = a; p.b = c; const x = Math.min(vyber[0], vyber[2]), y = Math.min(vyber[1], vyber[3]); vyhra(obd(a, c, x, y)); }
    };
    prava.append(el('p', 'stpozn', 'Obvod = součet všech čtyř stran. Víc různých záhonů může mít stejný obvod!'), b);
  }
  return new Promise(ok => { konec = ok; });
}

/* ---------- podlaha = plocha (+ lišta kolem = obvod) ---------- */
export async function plocha({ tvarL = false, co = 'ošetřovny', nahrad = null, titul = 'Podlaha = plocha', konecText = 'Podlaha je položená!' } = {}) {
  const S = ctx.S, mx = Math.min(9, maxNasob(S.nast));
  const o = okno({ titul, predmet: 'matika', trida: 'hstavba' });
  const tx = t => nahrad ? nahrad.reduce((s, [a, b]) => s.replaceAll(a, b), t) : t;   // jiná slova (např. záplaty na balón)
  if (nahrad) { const z = o.zadani, bu = o.bublina; o.zadani = t => z(tx(t)); o.bublina = (t, ...r) => bu(tx(t), ...r); }
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const C = 11, R = 7, SIT = sit(C, R), stit = el('div', 'ststitek', '&nbsp;'), prava = el('div', 'stprava');
  const levy = el('div', 'stlevy'); levy.append(stit, SIT.s); o.plocha.append(levy, prava); levy.append(o.karta.querySelector('.hbub'));   // bublina nad mřížku, ne přes zadání
  let p, P, P1, q, rady, krok, konec, chyby = 0;
  const nove = () => {
    napov.hidden = true; [SIT.tvar, SIT.plot, SIT.popisky, SIT.dlazba].forEach(g => g.textContent = '');
    if (!tvarL) {
      const a = rnd(3, Math.min(C - 1, mx)), b = rnd(2, Math.min(R - 1, mx)), x0 = (C - a) >> 1, y0 = (R - b) >> 1;
      p = { a, b, v: a * b, ob: 2 * (a + b), body: [[x0, y0], [x0 + a, y0], [x0 + a, y0 + b], [x0, y0 + b]], casti: [[x0, y0, a, b]] };
      popisek(SIT, x0, y0, x0 + a, y0, a + ' m'); popisek(SIT, x0, y0, x0, y0 + b, b + ' m');
      o.zadani(`Podlaha ${co} je obdélník <b>${a} m</b> × <b>${b} m</b>. Jedna dlaždice má 1 m × 1 m. <b>Klepáním polož řady dlaždic</b> a spočítej, kolik jich koupit.`);
    } else {
      const a1 = rnd(4, Math.min(8, mx)), b1 = rnd(2, 3), a2 = rnd(2, a1 - 2), b2 = rnd(2, 3), x0 = (C - a1) >> 1, y0 = (R - b1 - b2) >> 1;
      p = { a: a1, b: b1 + b2, v: a1 * b1 + a2 * b2, ob: 2 * (a1 + b1 + b2), L: [a1, b1, a2, b2],
        body: [[x0, y0], [x0 + a1, y0], [x0 + a1, y0 + b1], [x0 + a2, y0 + b1], [x0 + a2, y0 + b1 + b2], [x0, y0 + b1 + b2]],
        casti: [[x0, y0, a1, b1], [x0, y0 + b1, a2, b2]] };
      popisek(SIT, x0, y0, x0 + a1, y0, a1 + ' m'); popisek(SIT, x0, y0, x0, y0 + b1 + b2, b1 + b2 + ' m');
      popisek(SIT, x0 + a1, y0, x0 + a1, y0 + b1, b1 + ' m', -1); popisek(SIT, x0 + a2, y0 + b1, x0 + a2, y0 + b1 + b2, b2 + ' m', -1, (b2 - 0.45) / b2);
      popisek(SIT, x0 + a2, y0 + b1, x0 + a1, y0 + b1, a1 - a2 + ' m', -1); popisek(SIT, x0, y0 + b1 + b2, x0 + a2, y0 + b1 + b2, a2 + ' m', -1);
      o.zadani(`Věžička má podlahu ve tvaru <b>L</b>. <b>Klepáním polož řady dlaždic</b> (1 m × 1 m) a spočítej, kolik jich je potřeba. Tip: L se dá rozdělit na dva obdélníky.`);
    }
    obrys(SIT, p.body);
    // řady dlaždic (klepnutí = celá řada)
    rady = [];
    for (const [x, y, a, b] of p.casti) for (let r = 0; r < b; r++) rady.push({ x, y: y + r, a, hotovo: false });
    for (const rd of rady) {
      const h = sv('rect', { x: rd.x * B, y: rd.y * B, width: rd.a * B, height: B, class: 'strada' });
      h.onclick = () => { if (rd.hotovo) return; rd.hotovo = true; h.classList.add('polozena');
        for (let i = 0; i < rd.a; i++) SIT.dlazba.append(sv('rect', { x: (rd.x + i) * B + 3, y: rd.y * B + 3, width: B - 6, height: B - 6, rx: 6, class: 'stdlazdice', style: `animation-delay:${i * 40}ms` }));
        pocitadlo(); };
      SIT.tvar.append(h);
    }
    pocitadlo();
    krok = 0;
    q = [
      { v: p.v, zn: tvarL ? `${p.L[0]} · ${p.L[1]} + ${p.L[2]} · ${p.L[3]} = ${p.v}` : `${p.a} · ${p.b} = ${p.v}`, popis: tvarL ? `plocha L ${p.L.join(',')}` : `plocha ${p.a} × ${p.b}`,
        napoveda: tvarL ? `Horní obdélník: ${p.L[0]} · ${p.L[1]}, dolní: ${p.L[2]} · ${p.L[3]}. Sečti je.` : `Je tu ${p.b} řad po ${p.a} dlaždicích: ${p.b} · ${p.a}.`,
        chyba: x => x === p.ob ? 'To je obvod – kolem dokola. Dlaždice pokrývají celou podlahu uvnitř.' : x === p.a + p.b ? 'Sečetla jsi strany. Spočítej čtverečky uvnitř.' : 'Přepočítej dlaždice – řady krát dlaždice v řadě.' },
      { v: p.ob, zn: `${p.ob} m`, popis: `obvod (lišta) ${tvarL ? 'L' : p.a + ' × ' + p.b}`,
        napoveda: tvarL ? 'Obejdi tvar L prstem po okraji a sečti všech šest stran.' : `Lišta vede po okraji: ${p.a} + ${p.b} + ${p.a} + ${p.b}.`,
        chyba: x => x === p.v ? 'To je plocha – dlaždice uvnitř. Lišta vede jen po okraji.' : 'Obejdi okraj a sečti všechny strany.' },
    ];
    P = pruchod(o, 'plocha', [q[0]], napov); P1 = pruchod(o, 'obvod', [q[1]], napov); levy._test = p;
    cis?.smaz(); if (cis) { cis._test = p.v; cis.querySelector('.stdisp small').textContent = tx('dlaždic'); }
  };
  const pocitadlo = () => { const n = rady.filter(r => r.hotovo).length; stit.innerHTML = tx(n ? `Položeno <b>${n}</b> ${n === 1 ? 'řada' : n < 5 ? 'řady' : 'řad'}` : 'Klepni na řadu – položí se dlaždice'); };
  const cis = ciselnik(tx('dlaždic'), async x => {
    const PP = krok === 0 ? P : P1, c0 = PP.chyby;
    const ok = await PP.odpoved(x, q[krok], SIT.s, nove); chyby += PP.chyby - c0;
    if (!ok) return;
    if (krok === 0) {
      rady.forEach(r => { if (!r.hotovo) r.hotovo = true; }); SIT.dlazba.textContent = '';
      for (const [x0, y0, a, b] of p.casti) for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) SIT.dlazba.append(sv('rect', { x: (x0 + x) * B + 3, y: (y0 + y) * B + 3, width: B - 6, height: B - 6, rx: 6, class: 'stdlazdice' }));
      o.bublina(`Ano! ${q[0].zn} dlaždic.`, 'ok');
      krok = 1; cis.smaz(); cis._test = p.ob; cis.querySelector('.stdisp small').textContent = 'm';
      o.zadani(`Podlaha je hotová. Kolem dokola přijde dřevěná <b>lišta</b>. Kolik <b>metrů lišty</b> je potřeba?`);
      return;
    }
    plot(SIT, p.body); srdce(SIT.s, 5, '✨');
    o.bublina(`Lišta: ${p.ob} m. Plocha ${p.v} dlaždic, obvod ${p.ob} m – to jsou dvě různé věci!`, 'ok', 0);
    konec(await hotovo(o, konecText, chyby));
  });
  prava.append(cis); nove();
  return new Promise(ok => { konec = ok; });
}
