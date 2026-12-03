/* Let balónem na mapě světa: žádné otázky – trasa s dílky a měřítkem se jen ukáže (kurz, dílky × km), pak řízení proti větru
   (js/vitr.js): vítr se mění, hráčka klepe vedle balónu proti větru, Krákor chce něco ukrást, občas stín Mrakova balónu.
   Na konci doveď balón do kroužku nad cílem. Vrací { ok: true, … } (přistání vždy v cíli). */
import { zvuk } from '../zvuk.js';
import { zapis, el, cekej } from './zaklad.js';
import { NAZEV_STRANY } from '../doprava.js';
import { ridit } from '../vitr.js';

const VEKTOR = { S: [0, -1], SV: [1, -1], V: [1, 0], JV: [1, 1], J: [0, 1], JZ: [-1, 1], Z: [-1, 0], SZ: [-1, -1] };
const NORM = ([x, y]) => { const d = Math.hypot(x, y) || 1; return [x / d, y / d]; };

/* o: { stage (prvek s mapou 1376×768 v %), nebe (rámeček mapy), svg, z:{x,y,n}, k:{x,y,n,kurz,km,dilek}, panel, krakor, stin, balon } */
export async function letet(o) {
  const { stage, svg, panel } = o;
  const W = 1376, H = 768;
  const pct = (x, y) => [x / W * 100 + '%', y / H * 100 + '%'];
  const b = el('img', 'svbalon'); b.src = o.balon || ''; if (!o.balon) b.alt = '🎈';
  stage.append(b);
  let x = o.z.x, y = o.z.y;
  const pos = (nx, ny) => { x = nx; y = ny; const [l, t] = pct(x, y); b.style.left = l; b.style.top = t; };
  pos(o.z.x, o.z.y);
  const kz = o.zoom || 1;
  b.style.width = 5.2 / kz * 1.6 + '%';
  const ns = 'http://www.w3.org/2000/svg';
  const kresli = (tag, at) => { const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); svg.append(e); return e; };
  const vrstva = []; const smaz = () => { vrstva.splice(0).forEach(e => e.remove()); };
  const L = Math.hypot(o.k.x - o.z.x, o.k.y - o.z.y), n = Math.round(o.k.km / o.k.dilek);
  const tol = Math.max(22, Math.min(46, L * 0.2)) / Math.sqrt(kz);
  vrstva.push(kresli('line', { x1: o.z.x, y1: o.z.y, x2: o.k.x, y2: o.k.y, class: 'svtrasa' }));
  for (let i = 0; i <= n; i++) {
    const tx = o.z.x + (o.k.x - o.z.x) * i / n, ty = o.z.y + (o.k.y - o.z.y) * i / n;
    vrstva.push(kresli('circle', { cx: tx, cy: ty, r: (i === 0 || i === n ? 7 : 5) / kz, class: 'svtik' }));
  }
  vrstva.push(kresli('circle', { cx: o.k.x, cy: o.k.y, r: tol, class: 'svcil' }));

  /* ---- trasa (jen informace, žádná otázka) ---- */
  const km = o.k.km.toLocaleString('cs'), dil = o.k.dilek.toLocaleString('cs');
  panel.innerHTML = '';
  panel.append(el('p', 'svzad', `<b>🎈 ${o.z.n} → ${o.k.n}</b>`),
    el('dl', 'svinfo', `<dt>Kurz</dt><dd>${NAZEV_STRANY[o.k.kurz]} (${o.k.kurz})</dd><dt>Měřítko</dt><dd>1 dílek = ${dil} km</dd><dt>Vzdálenost</dt><dd>${n} dílků × ${dil} km = <b>${km} km</b></dd>`),
    el('p', 'svpozn', 'Pozor na vítr! Mění se a odfukuje balón. Klepej vedle balónu na stranu, kam ho chceš postrčit – <b>proti větru</b>, k foukajícímu mráčku. Můžeš i podržet prst.'));
  const start = el('button', 'btn go', 'Vzlétnout!'); start._test = true; panel.append(start);
  await new Promise(ok => { start.onclick = ok; });
  zvuk('balon_horak');
  panel.innerHTML = '';
  const zad = el('p', 'svzad', `<b>Letíme na ${NAZEV_STRANY[o.k.kurz]}!</b>`);
  const bar = el('div', 'svkmbar', '<i></i>'), kmt = el('p', 'svpozn', `0 z ${km} km`);
  const vtxt = el('div', 'svvitrtxt'); panel.append(zad, bar, kmt, vtxt);

  /* ---- Krákor a stín Mrakova balónu (mezi poryvy) ---- */
  let krakorChytil = false;
  async function krakor() {
    zvuk('krakor');
    const k = el('img', 'svkrakor'); if (o.krakor) k.src = o.krakor; else k.alt = '🐦‍⬛'; k.style.width = 7 / kz * 1.6 + '%';
    stage.append(k);
    const zx = x + (x < o.k.x ? 1 : -1) * -260 / kz, zy = y - 140 / kz;
    zad.innerHTML = '<b>KRÁ!</b> Krákor letí ke koši – chce něco ukrást! <b>Klepni na něj</b> a zažeň ho.';
    let zahnan = false; k.onclick = () => { zahnan = true; }; k._test = true;
    const t0 = performance.now(), ms = 4200;
    await new Promise(ok => { const f = t => {
      const q = Math.min(1, (t - t0) / ms), kx = zx + (x - zx) * q, ky = zy + (y - 60 / kz - zy) * q;
      const [l, tp] = pct(kx, ky); k.style.left = l; k.style.top = tp; k.classList.toggle('zrc', zx > x);
      if (zahnan || q >= 1) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    if (zahnan) { k.classList.add('pryc'); zad.innerHTML = '<b>Kšá!</b> Krákor se lekl a odletěl. Nic neukradl!'; }
    else { krakorChytil = true; k.classList.add('ukradl'); zad.innerHTML = '<b>KRÁ!</b> Krákor čapl minci z koše a uletěl… snad ji někde upustí.'; }
    await cekej(1400); k.remove(); zad.innerHTML = '<b>Letíme dál!</b>';
  }
  async function stin() {
    const s = el('img', 'svstin'); if (o.stin) s.src = o.stin; (o.nebe || stage).append(s);
    zad.innerHTML = '<b>Psst…</b> Vysoko nad mraky proletěl stín fialového balónu. Mrak! Je pořád před námi.';
    await cekej(3200); s.remove(); zad.innerHTML = '<b>Letíme dál!</b>';
  }
  const nahodne = Math.random(), udalosti = [];
  if (nahodne < 0.6) udalosti.push({ pri: 0.38, f: krakor });
  if (nahodne >= 0.6 || Math.random() < 0.4) udalosti.push({ pri: 0.68, f: stin });

  /* ---- let proti větru ---- */
  const sila = tol * 0.75;
  const r = await ridit({
    rodic: o.nebe || stage, z: [o.z.x, o.z.y], k: [o.k.x, o.k.y], trvani: Math.min(26, 17 + L / kz * 0.012), poryvy: 3,
    sila, tol, smer: k => NORM(VEKTOR[k]), udalosti,
    balonNaObr: () => { const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height * 0.42]; },
    vykresli: (nx, ny, p) => { pos(nx, ny); bar.firstChild.style.width = p * 100 + '%'; kmt.textContent = `${(Math.round(o.k.km * p / 100) * 100).toLocaleString('cs')} z ${km} km`; },
    zapis: (ok, pozn) => zapis('vlastiveda', 'let_vitr', ok, pozn),
    napis: h => { vtxt.innerHTML = h; vtxt.classList.remove('vban'); void vtxt.offsetWidth; if (h) vtxt.classList.add('vban'); },
    uvod: '<b>💨 Vítr se bude měnit!</b><small>Klepej vedle balónu proti větru – vrtulka ho postrčí.</small>',
  });

  /* ---- přistání ---- */
  smaz();
  b.style.transition = 'left .8s, top .8s'; pos(o.k.x, o.k.y); b.classList.add('pristal');
  zvuk('hotovo');
  panel.innerHTML = '';
  panel.append(el('p', 'svzad', `<b>Přistání!</b> Jsme na místě: ${o.k.n}. 🎈`));
  panel.append(el('p', 'svpozn', r.presne && r.poryvyOK === r.poryvy ? `Přesně na cíl! Vítr tě nepřelstil ani jednou z ${r.poryvy} poryvů. 🌟` : `Ulétly jsme ${km} km. Poryvy větru zvládnuté: ${r.poryvyOK} z ${r.poryvy}.`));
  if (krakorChytil) panel.append(el('p', 'svpozn', 'Krákor tu minci upustil – byla na něj moc těžká. Máš ji zpátky.'));
  const dal = el('button', 'btn go', 'Vystoupit'); panel.append(dal);
  await new Promise(ok => { dal.onclick = ok; dal._test = true; });
  b.remove();
  return { ok: true, presne: r.presne, vitrOK: r.poryvyOK, vitrChyby: r.poryvy - r.poryvyOK };
}
