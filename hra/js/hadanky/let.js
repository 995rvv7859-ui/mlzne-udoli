/* Let balónem na mapě světa (vlastivěda): 1) kurz podle kompasu (8 světových stran), 2) vzdálenost podle měřítka
   (dílky × km), 3) let – vítr stáčí balón, vyrovná se vrtulkou proti větru; Krákor chce něco ukrást, občas stín Mrakova balónu.
   4) přistání tam, kam balón doopravdy doletěl – mimo cíl nic netrestá, jen se zkusí znovu. Vrací true = přistání v cíli. */
import { zvuk } from '../zvuk.js';
import { zapis, el, cekej } from './zaklad.js';
import { ciselnik } from './stavba.js';
import { STRANY, NAZEV_STRANY } from '../doprava.js';

const VEKTOR = { S: [0, -1], SV: [1, -1], V: [1, 0], JV: [1, 1], J: [0, 1], JZ: [-1, 1], Z: [-1, 0], SZ: [-1, -1] };
const OD = { S: 'od severu', V: 'od východu', J: 'od jihu', Z: 'od západu' };
const NA = { S: 'na sever', V: 'na východ', J: 'na jih', Z: 'na západ' };
const NORM = ([x, y]) => { const d = Math.hypot(x, y) || 1; return [x / d, y / d]; };

/* krajina pod balónem podle barvy mapy */
function krajina(img, x, y) {
  if (x < 10 || y < 10 || x > img.width - 10 || y > img.height - 10) return 'okraj mapy – samé moře';
  const c = document.createElement('canvas'); c.width = c.height = 1;
  const g = c.getContext('2d'); g.drawImage(img, x, y, 1, 1, 0, 0, 1, 1);
  const [r, gg, b] = g.getImageData(0, 0, 1, 1).data;
  if (b > r + 30 && gg > r + 20) return 'moře';
  if (r > 215 && gg > 215 && b > 215) return 'sníh a led';
  if (r > 200 && gg > 150 && b < 140) return 'poušť nebo suchá step';
  if (gg > r && gg > b && gg < 150) return 'hustý les';
  if (gg >= r && gg > b) return 'louky a pole';
  return 'hory';
}

/* o: { stage (prvek s mapou 1376×768 v %), img, svg, z:{x,y,n}, k:{x,y,n,kurz,km,dilek}, panel, krakor, stin, balon } */
export async function letet(o) {
  const { stage, svg, panel } = o;
  zvuk('balon_horak');
  const W = 1376, H = 768;
  const pct = (x, y) => [x / W * 100 + '%', y / H * 100 + '%'];
  const b = el('img', 'svbalon'); b.src = o.balon || ''; if (!o.balon) b.alt = '🎈';
  stage.append(b);
  const pos = (x, y) => { const [l, t] = pct(x, y); b.style.left = l; b.style.top = t; };
  pos(o.z.x, o.z.y);
  const kz = o.zoom || 1;
  b.style.width = 5.2 / kz * 1.6 + '%';
  const ns = 'http://www.w3.org/2000/svg';
  const kresli = (tag, at) => { const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); svg.append(e); return e; };
  const vrstva = []; const smaz = () => { vrstva.splice(0).forEach(e => e.remove()); };
  const cil = kresli('circle', { cx: o.k.x, cy: o.k.y, r: 26 / kz, class: 'svcil' }); vrstva.push(cil);

  /* ---- 1. kurz ---- */
  panel.innerHTML = '';
  const zad = el('p', 'svzad', `<b>1. Kurz.</b> ${o.k.n} leží od místa <b>${o.z.n}</b>… kterým směrem? Natoč balón: klepni na světovou stranu.`);
  const ruzice = el('div', 'svruzice');
  panel.append(zad, ruzice);
  const kurz = await new Promise(ok => {
    for (const s of STRANY) {
      const t = el('button', 'svs s' + s.toLowerCase(), s); t._test = s === o.k.kurz; t.onclick = () => ok(s);
      const u = STRANY.indexOf(s) * 45 * Math.PI / 180, r = s.length === 1 ? 42 : 40;
      t.style.left = `calc(50% + ${Math.sin(u) * r}%)`; t.style.top = `calc(50% - ${Math.cos(u) * r}%)`;
      ruzice.append(t);
    }
    ruzice.append(el('i', 'svjehla'));
  });
  ruzice.querySelector('.svjehla').style.transform = `translate(-50%,-50%) rotate(${STRANY.indexOf(kurz) * 45}deg)`;
  const kurzOK = kurz === o.k.kurz;
  // směr letu na obrazovce: správný kurz letí přímo k cíli, jiný podle růžice (sever nahoře)
  const dir = kurzOK ? NORM([o.k.x - o.z.x, o.k.y - o.z.y]) : NORM(VEKTOR[kurz]);
  const sipka = kresli('line', { x1: o.z.x, y1: o.z.y, x2: o.z.x + dir[0] * 160 / kz, y2: o.z.y + dir[1] * 160 / kz, class: 'svkurz' }); vrstva.push(sipka);
  await cekej(700);

  /* ---- 2. vzdálenost podle měřítka ---- */
  const n = o.k.km / o.k.dilek;
  const L = Math.hypot(o.k.x - o.z.x, o.k.y - o.z.y), pxkm = L / o.k.km;
  const tol = Math.max(18, Math.min(48, L * 0.22)), driftMax = Math.max(40, Math.min(90, L * 0.45)), dk = driftMax / 27;
  const tr = kresli('line', { x1: o.z.x, y1: o.z.y, x2: o.k.x, y2: o.k.y, class: 'svtrasa' }); vrstva.push(tr);
  for (let i = 0; i <= n; i++) {
    const x = o.z.x + (o.k.x - o.z.x) * i / n, y = o.z.y + (o.k.y - o.z.y) * i / n;
    vrstva.push(kresli('circle', { cx: x, cy: y, r: (i === 0 || i === n ? 7 : 5) / kz, class: 'svtik' }));
  }
  panel.innerHTML = '';
  const zad2 = el('p', 'svzad', `<b>2. Vzdálenost.</b> Čárkovaná trasa k cíli má dílky. <b>Měřítko: 1 dílek = ${o.k.dilek.toLocaleString('cs')} km.</b> Kolik kilometrů poletíme?`);
  const meritko = el('div', 'svmeritko', `<span><i></i><i></i></span><small>1 dílek = ${o.k.dilek.toLocaleString('cs')} km</small>`);
  let km = 0;
  const cis = ciselnik('km', v => { km = v; hotovoKm(); }); cis.classList.add('svcis');
  cis._test = o.k.km;
  let hotovoKm; const kmP = new Promise(ok => { hotovoKm = ok; });
  panel.append(zad2, meritko, cis);
  b.classList.add('pruhl');
  // číselník má jen 4 číslice – dlouhé lety se zadávají ve stovkách km
  if (o.k.km >= 10000) { cis.jednotka('set km'); zad2.innerHTML += ' <small>(zadej ve stovkách kilometrů: 25 set km = 2 500 km)</small>'; }
  await kmP;
  if (o.k.km >= 10000) km *= 100;
  const kmOK = km === o.k.km;
  vrstva.forEach(e => e.classList?.add('slabe')); b.classList.remove('pruhl');

  /* ---- 3. let s větrem a událostmi ---- */
  panel.innerHTML = '';
  const zad3 = el('p', 'svzad', `<b>3. Letíme!</b> ${kurz} – ${km.toLocaleString('cs')} km. Pozor na vítr!`);
  const volby = el('div', 'svvitr'); volby.hidden = true;
  panel.append(zad3, volby);
  const delka = Math.min(km * pxkm, 1600);
  let x = o.z.x, y = o.z.y, ujeto = 0, drift = [0, 0], vitrChyby = 0, vitrOK = 0, krakorChytil = false;
  const nahodne = Math.random();
  const porjvy = [0.3, 0.62];   // dva poryvy
  const strany4 = kurz.length === 2 ? ['S', 'V', 'J', 'Z'] : 'SJ'.includes(kurz) ? ['Z', 'V'] : ['S', 'J'];
  const krok = async (podil) => {
    const cilU = delka * podil, t0 = performance.now(), u0 = ujeto, ms = Math.max(600, (cilU - u0) * 4.2);
    await new Promise(ok => { const f = t => { const q = Math.min(1, (t - t0) / ms); ujeto = u0 + (cilU - u0) * q; x = o.z.x + dir[0] * ujeto + drift[0]; y = o.z.y + dir[1] * ujeto + drift[1]; pos(x, y); if (q < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
  };
  async function poryv() {
    zvuk('vitr');
    const z = strany4[Math.random() * strany4.length | 0];   // vítr fouká OD z
    const tlac = NORM(VEKTOR[z]).map(v => -v);             // a tlačí balón opačně
    zad3.innerHTML = `<b>💨 Vítr ${OD[z]}!</b> Fouká ${NA[{ S: 'J', J: 'S', V: 'Z', Z: 'V' }[z]]} a stáčí balón. Kam zatočíš vrtulkou, abys ho vyrovnala?`;
    const sv = el('div', 'svproud'); sv.style.setProperty('--u', Math.atan2(tlac[1], tlac[0]) + 'rad'); stage.append(sv);
    volby.textContent = ''; volby.hidden = false;
    let hotovo = false, opraveno = false, drz = 0;
    const odfoukne = setInterval(() => { if (hotovo || drz >= driftMax) return; drz += dk; drift = [drift[0] + tlac[0] * dk, drift[1] + tlac[1] * dk]; x += tlac[0] * dk; y += tlac[1] * dk; pos(x, y); }, 90);
    await new Promise(ok => {
      for (const s of ['S', 'V', 'J', 'Z']) {
        const t = el('button', 'btn', `${s} <small>${NAZEV_STRANY[s]}</small>`); t._test = s === z;
        t.onclick = () => {
          if (hotovo) return;
          if (s === z) { vitrOK++; zapis('vlastiveda', 'let_vitr', true, ''); hotovo = opraveno = true; ok(); return; }
          vitrChyby++; zapis('vlastiveda', 'let_vitr', false, `vítr ${OD[z]}, zatočila ${NAZEV_STRANY[s]}`); t.disabled = true;
          zad3.innerHTML = `<b>💨 Vítr ${OD[z]}!</b> Tím směrem nás to odfoukne ještě víc. Zatoč <b>proti</b> větru – tam, odkud fouká.`;
        };
        volby.append(t);
      }
      setTimeout(() => { if (!hotovo) { hotovo = true; zapis('vlastiveda', 'let_vitr', false, `vítr ${OD[z]} – nevyrovnáno`); ok(); } }, 9000);
    });
    clearInterval(odfoukne);
    if (opraveno) {   // vrtulka vrátí balón na kurz
      zad3.innerHTML = '<b>Výborně!</b> Vrtulka točí proti větru a balón se vrací na kurz.';
      const d0 = [...drift], t0 = performance.now();
      await new Promise(ok => { const f = t => { const q = Math.min(1, (t - t0) / 800); drift = [d0[0] - tlac[0] * drz * q, d0[1] - tlac[1] * drz * q];
        x = o.z.x + dir[0] * ujeto + drift[0]; y = o.z.y + dir[1] * ujeto + drift[1]; pos(x, y); if (q < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
    }
    sv.remove(); volby.hidden = true;
    zad3.innerHTML = `<b>3. Letíme!</b> ${kurz} – ${km.toLocaleString('cs')} km.`;
  }
  async function krakor() {
    zvuk('krakor');
    const k = el('img', 'svkrakor'); if (o.krakor) k.src = o.krakor; else k.alt = '🐦‍⬛'; k.style.width = 7 / kz * 1.6 + '%';
    stage.append(k);
    const zx = x + (x < o.k.x ? 1 : -1) * -260 / kz, zy = y - 140 / kz;
    zad3.innerHTML = '<b>KRÁ!</b> Krákor letí ke koši – chce něco ukrást! <b>Klepni na něj</b> a zažeň ho.';
    let zahnan = false; k.onclick = () => { zahnan = true; }; k._test = true;
    const t0 = performance.now(), ms = 4200;
    await new Promise(ok => { const f = t => {
      const q = Math.min(1, (t - t0) / ms), kx = zx + (x - zx) * q, ky = zy + (y - 60 - zy) * q;
      const [l, tp] = pct(kx, ky); k.style.left = l; k.style.top = tp; k.classList.toggle('zrc', zx > x);
      if (zahnan || q >= 1) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    if (zahnan) { k.classList.add('pryc'); zad3.innerHTML = '<b>Kšá!</b> Krákor se lekl a odletěl. Nic neukradl!'; }
    else { krakorChytil = true; k.classList.add('ukradl'); zad3.innerHTML = '<b>KRÁ!</b> Krákor čapl minci z koše a uletěl… snad ji někde upustí.'; }
    await cekej(1400); k.remove();
  }
  async function stin() {
    const s = el('img', 'svstin'); if (o.stin) s.src = o.stin; (o.nebe || stage).append(s);
    zad3.innerHTML = '<b>Psst…</b> Vysoko nad mraky proletěl stín fialového balónu. Mrak! Je pořád před námi.';
    await cekej(3200); s.remove();
  }
  await krok(porjvy[0]); await poryv();
  if (nahodne < 0.6) await krakor();
  await krok(porjvy[1]); await poryv();
  if (nahodne >= 0.6 || Math.random() < 0.4) await stin();
  await krok(1);

  /* ---- 4. přistání ---- */
  const odchylka = Math.hypot(x - o.k.x, y - o.k.y);
  const vCili = odchylka <= tol;
  zapis('vlastiveda', 'let_kurz', kurzOK, kurzOK ? '' : `${o.z.n} → ${o.k.n}: ${o.k.kurz}, zvolila ${kurz}`);
  zapis('vlastiveda', 'let_km', kmOK, kmOK ? '' : `${n} dílků × ${o.k.dilek} km = ${o.k.km} km, zadala ${km}`);
  smaz();
  if (vCili) { pos(o.k.x, o.k.y); b.classList.add('pristal'); }
  const kde = vCili ? null : krajina(o.img, x, y);
  const duvody = [];
  if (!kurzOK) duvody.push(`Kurz: ${o.k.n} leží od místa ${o.z.n} na <b>${NAZEV_STRANY[o.k.kurz]}</b> (${o.k.kurz}), letěly jsme na ${NAZEV_STRANY[kurz]}.`);
  if (!kmOK) duvody.push(`Vzdálenost: ${n} dílků × ${o.k.dilek.toLocaleString('cs')} km = <b>${o.k.km.toLocaleString('cs')} km</b>, ne ${km.toLocaleString('cs')} km.`);
  if (kurzOK && kmOK && !vCili) duvody.push('Vítr: balón nás odfoukl. Příště zatoč vrtulkou <b>proti větru</b> – tam, odkud fouká.');
  panel.innerHTML = '';
  panel.append(el('p', 'svzad', vCili ? `<b>Přistání!</b> Jsme na místě: ${o.k.n}. 🎈` : `<b>Hm… tady to není ${o.k.n}.</b> Pod námi je ${kde}.`));
  if (!vCili) panel.append(el('ul', 'svduvody', duvody.map(d => `<li>${d}</li>`).join('')), el('p', 'svpozn', 'Nevadí – balón se vrátí a zkusíme to znovu.'));
  if (krakorChytil) panel.append(el('p', 'svpozn', 'Krákor tu minci upustil – byla na něj moc těžká. Máš ji zpátky.'));
  const dal = el('button', 'btn go', vCili ? 'Vystoupit' : 'Zkusit znovu'); panel.append(dal);
  await new Promise(ok => { dal.onclick = ok; dal._test = true; });
  b.remove();
  return { ok: vCili, kurzOK, kmOK, vitrOK, vitrChyby };
}
