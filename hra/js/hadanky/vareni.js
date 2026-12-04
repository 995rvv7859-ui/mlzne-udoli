/* Vaření: recept je pro jiný počet porcí, než kolik se vaří. Tři kroky v jednom okně:
   1) odměrka – nalít správně ml (podržet = teče, pustit = stop, dílky po 50 ml),
   2) kuchyňská váha – nasypat správně g (přetahování sáčků 10/20/50/100 g),
   3) krájení – rozkrojit na poloviny/čtvrtiny a dát do hrnce správný díl (zlomky).
   Učivo: násobení a dělení (porce), jednotky ml/l a g/kg, zlomky ½ ¼ ¾. */
import { zvuk, smycka } from '../zvuk.js';
import { ctx, okno, hotovo, zapis, el, srdce, tahatelny, cekej, zatres } from './zaklad.js';
import { operace, pick } from '../ucivo.js';

/* recepty: tekutina, sypká surovina, krájená surovina (zasoba = z kuchyně, jinak z batohu) */
export const RECEPTY = {
  polevka: { n: 'Mrkvová polévka', jidlo: 'polevka', tek: ['vody', 150], syp: ['krupice', 20], kus: { id: 'mrkev', n1: 'mrkev', n2: 'mrkve', barva: '#f08a2c' } },
  kase: { n: 'Jablečná kaše', jidlo: 'kase', tek: ['mléka', 100], syp: ['ovesných vloček', 30], kus: { id: 'jablko', n1: 'jablko', n2: 'jablka', barva: '#e2463a' } },
  livance: { n: 'Borůvkové lívance', jidlo: 'livance', tek: ['mléka', 100], syp: ['mouky', 50], kus: { id: 'maslo', n1: 'kostka másla', n2: 'kostky másla', barva: '#ffe08a', zasoba: true }, navic: 'boruvky' },
  kolac: { n: 'Jablečný koláč', jidlo: 'kolac', tek: ['mléka', 50], syp: ['mouky', 100], kus: { id: 'jablko', n1: 'jablko', n2: 'jablka', barva: '#e2463a' }, trouba: true },
  vyvar: { n: 'Sobí vývar', jidlo: 'polevka', tek: ['vody', 200], syp: ['ječných krup', 30], kus: { id: 'koren', n1: 'kořen anděliky', n2: 'kořeny anděliky', barva: '#d9c79a', zasoba: true } },   // Sever – ohniště v kotě
  ovesna: { n: 'Ovesná kaše', jidlo: 'kase', tek: ['mléka', 150], syp: ['ovesných vloček', 40], kus: { id: 'maslo', n1: 'kostka másla', n2: 'kostky másla', barva: '#ffe08a', zasoba: true } },
};
/* co se dá uvařit z toho, co je v batohu */
export function coUvarit(inv, faze = 0, mapa = 'udoli') {
  if (mapa === 'sever') return ['vyvar', 'ovesna'];   // Áilina kota: vývar ze zásob pastevců
  const r = [];
  if (inv.jablko && faze >= 1) r.push('kolac');   // nová trouba po opravě chalupy
  if (inv.mrkev) r.push('polevka');
  if (inv.jablko) r.push('kase');
  if (inv.boruvky) r.push('livance');
  r.push('ovesna');
  return r;
}

/* [porcí v receptu, porcí vařím] – násobení zvětší recept, dělení zmenší */
const NAS = [[2, 4], [2, 6], [3, 6], [2, 3], [1, 3], [1, 4]];
const DEL = [[4, 2], [4, 1], [8, 2], [6, 3], [4, 3], [8, 4]];
const ZLOMEK = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
export function mnozstviKusu(x) {   // 1.5 → „1 a ½“
  const c = Math.floor(x), z = Math.round((x - c) * 4) / 4;
  return !z ? String(c) : c ? `${c} a ${ZLOMEK[z]}` : ZLOMEK[z];
}
const tvar = (k, x) => x <= 1 && Number.isInteger(x) ? k.n1 : k.n2;
const ml = v => v >= 1000 && v % 500 === 0 ? (v === 1000 ? '1 l' : v === 1500 ? '1½ l' : v / 1000 + ' l') : v + ' ml';
const g = v => v >= 1000 && v % 1000 === 0 ? v / 1000 + ' kg' : v + ' g';

export function zadani(S, id, maKusu = 9) {
  const R = RECEPTY[id];
  const op = operace(S.nast, ['nasobeni', 'deleni']);
  let moznosti = (op === 'deleni' ? DEL : NAS).filter(([z, p]) => R.kus.zasoba || Math.ceil(p / z) <= maKusu);
  if (!moznosti.length) moznosti = DEL.filter(([z, p]) => p / z <= 1);
  const [z, p] = pick(moznosti), f = p / z;
  // množství na porci zvolené tak, aby recept i výsledek vyšly v celých dílcích
  const tekP = R.tek[1] * pick([1, 1, 2]), sypP = R.syp[1] * pick([1, 1, 2]);
  return { id, R, op, z, p, f, tek: tekP * p, tekR: tekP * z, syp: sypP * p, sypR: sypP * z, kus: f, kusR: 1 };
}

export async function vareni({ id = 'ovesna', maKusu = 9 } = {}) {
  const S = ctx.S, R = RECEPTY[id];
  const o = okno({ titul: 'Kuchyň – ' + R.n, predmet: 'matika', trida: 'hvareni' });
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const p = zadani(S, id, maKusu);
  o.karta._test = p;
  const recept = el('div', 'krecept', `<h3>Recept: ${R.n}</h3><small>na ${p.z} ${p.z === 1 ? 'porci' : p.z < 5 ? 'porce' : 'porcí'}</small>
    <ul><li data-k="0">${ml(p.tekR)} ${R.tek[0]}</li><li data-k="1">${g(p.sypR)} ${R.syp[0]}</li><li data-k="2">1 ${R.kus.n1}</li>${R.navic ? '<li>hrst borůvek</li>' : ''}</ul>`);
  const stul = el('div', 'kstul');
  /* hrnec na sporáku: během vaření do něj přibývá tekutina, sypká surovina a kousky */
  const mleko = R.tek[0] !== 'vody';
  const sporak = el('div', 'ksporak', `<div class="khrnec ${mleko ? 'mleko' : 'voda'}"><div class="khv"><div class="khtek"></div><div class="khsyp"></div></div>
    <div class="kvhrnci"></div><div class="kpara"><i></i><i></i><i></i></div></div><div class="kplotna"><i></i><i></i></div>`);
  const hrnec = sporak.querySelector('.khrnec');
  hrnec.dataset.cil = 'hrnec';
  o.plocha.append(recept, stul, sporak);
  const porci = n => n === 1 ? 'porci' : n < 5 ? 'porce' : 'porcí';
  let chyby = 0;
  const krok = i => recept.querySelectorAll('li').forEach((l, k) => { l.classList.toggle('ted', k === i); l.classList.toggle('hotovo', k < i); });

  /* společná kontrola kroku: vrátí true při správné odpovědi; po 2. chybě nápověda, po 3. ukáže řešení */
  const kontrola = (pokusy, ok, popis, napoveda, reseni) => {
    if (ok) { zapis('matika', 'vareni', true, ''); napov.hidden = true; return true; }
    chyby++; pokusy.n++;
    zapis('matika', 'vareni', false, popis);
    if (pokusy.n === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + napoveda; napov.hidden = false; }
    if (pokusy.n >= 3) { napov.innerHTML = reseni; napov.hidden = false; }
    return false;
  };
  const nasob = (r, jed) => `Nejdřív zjisti, kolik je na <b>1 porci</b>: ${r} ${jed} : ${p.z}. Pak to vynásob počtem porcí, které vaříš (${p.p}).`;
  const hlavicka = t => { o.zadani(t); };

  /* ---------- 1. odměrka pod kohoutkem ---------- */
  await new Promise(dal => {
    krok(0);
    hlavicka(`Uvař <b>${p.p} ${porci(p.p)}</b>. Kolik ${R.tek[0]} naliješ do odměrky? <small>(klepni na kohoutek – teče; klepni znovu – stop)</small>`);
    const MAX = p.tek > 1000 ? 2000 : 1000;
    const liti = el('div', 'kliti ' + (mleko ? 'mleko' : 'voda'));
    const zdroj = el('div', 'kzdroj', mleko ? '<div class="kkonev"><b>MLÉKO</b></div><div class="khubice"></div>' : '<div class="ktrubka"></div><div class="khubice"></div>');
    const koh = el('button', 'kkohout', '<i></i>'); koh.setAttribute('aria-label', 'Kohoutek'); zdroj.append(koh);
    const proud = el('div', 'kproud');
    const od = el('div', 'kodmerka', `<div class="kstup"></div><div class="khladina"></div>`);
    const cislo = el('div', 'kml', '0 ml');
    liti.append(zdroj, proud, od, cislo);
    const stup = od.querySelector('.kstup'), hl = od.querySelector('.khladina');
    for (let v = 100; v <= MAX; v += 100) { const d = el('i', v % 500 ? '' : 'velka', v % 500 ? '' : `<b>${v === 1000 ? '1 l' : v === 2000 ? '2 l' : v === 500 ? '½ l' : '1½ l'}</b>`); d.style.bottom = v / (MAX * 1.08) * 100 + '%'; stup.append(d); }
    for (let v = 50; v <= MAX; v += 100) { const d = el('i', 'mala'); d.style.bottom = v / (MAX * 1.08) * 100 + '%'; stup.append(d); }
    stul.textContent = ''; stul.append(liti);
    let v = 0, tec = 0, pokusy = { n: 0 };
    od._test = p.tek;
    const kresli = (plynule = false) => {
      hl.classList.toggle('plyn', plynule);
      hl.style.height = Math.min(1, v / MAX) / 1.08 * 100 + '%';
      cislo.textContent = (koh.classList.contains('tece') ? Math.floor(v / 10) * 10 : Math.round(v)) + ' ml';   // při lití po desítkách, ať čísla neskáčou
      // proud končí na hladině
      const r = liti.getBoundingClientRect(), hu = zdroj.querySelector('.khubice').getBoundingClientRect(), ro = od.getBoundingClientRect();
      const hladY = ro.bottom - 6 - (ro.height - 6) * Math.min(1, v / MAX) / 1.08;
      proud.style.left = (hu.left + hu.width / 2 - r.left) + 'px'; proud.style.top = (hu.bottom - r.top - 2) + 'px'; proud.style.height = Math.max(0, hladY - hu.bottom + 4) + 'px';
    };
    od.nastav = x => { v = x; kresli(); };     // pro testy
    /* kohoutek: podržet = teče, pustit = stop; krátké klepnutí = pustit vodu, další klepnutí = zastavit */
    let stiskT = 0, zap = false;
    let vodaZ = null;
    const pust = () => { koh.classList.add('tece'); liti.classList.add('tece'); vodaZ?.stop(); vodaZ = smycka('kohoutek', 12); let t0 = performance.now();
      const f = t => { v = Math.min(MAX, v + (t - t0) / 1000 * (MAX / 9)); t0 = t; kresli(); if (v >= MAX) { zastav(); return; } tec = requestAnimationFrame(f); }; tec = requestAnimationFrame(f); };
    const zastav = () => { zap = false; vodaZ?.stop(0.08); vodaZ = null; if (!koh.classList.contains('tece')) return; koh.classList.remove('tece'); liti.classList.remove('tece'); cancelAnimationFrame(tec); v = Math.round(v / 50) * 50; kresli(true); };
    koh.addEventListener('pointerdown', e => { e.preventDefault(); koh.setPointerCapture?.(e.pointerId);
      if (zap) { zastav(); stiskT = 0; return; } stiskT = performance.now(); pust(); });
    const konec = () => { if (!stiskT) return; const kratce = performance.now() - stiskT < 280; stiskT = 0; if (kratce) zap = true; else zastav(); };
    koh.addEventListener('pointerup', konec); koh.addEventListener('pointercancel', konec);
    koh.addEventListener('contextmenu', e => e.preventDefault());
    requestAnimationFrame(() => kresli());
    o.pata.textContent = '';
    o.tlacitko('Vylít', '', () => { zastav(); v = 0; kresli(true); });
    const doHrnce = () => { liti.classList.add('vylito'); setTimeout(() => zvuk('nalit'), 350); setTimeout(() => { v = 0; kresli(true); hrnec.classList.add('tek'); }, 650); setTimeout(dal, 1500); };
    o.tlacitko('Nalito', 'go', () => {
      zastav();
      if (kontrola(pokusy, v === p.tek, `${ml(p.tekR)} na ${p.z} → ${p.p} porcí (nalila ${v} ml)`, nasob(p.tekR, 'ml') + (p.tekR >= 1000 ? ' Pamatuj: 1 l = 1000 ml.' : ''),
        `Správně je <b>${p.tek} ml</b>. Nalila jsem to za tebe.`)) { srdce(od, 4, '★'); o.bublina('Přesně! ' + p.tek + ' ml. Lijeme do hrnce.', 'ok'); setTimeout(doHrnce, 700); }
      else if (pokusy.n >= 3) { v = p.tek; kresli(true); setTimeout(doHrnce, 2000); }
      else { zatres(od); o.bublina(v < p.tek ? 'To je málo.' : 'To je moc.', 'chyba'); }
    });
  });

  /* ---------- 2. kuchyňská váha ---------- */
  await new Promise(dal => {
    krok(1);
    hlavicka(`Kolik ${R.syp[0]} potřebuješ na <b>${p.p} ${porci(p.p)}</b>? Přetáhni sáčky na váhu.`);
    const vaha = el('div', 'kvaha', `<div class="kmiska" data-cil="vaha"><div class="kobsah"></div></div><div class="kdisplej">0 g</div>`);
    const sacky = el('div', 'ksacky');
    stul.textContent = ''; stul.append(sacky, vaha); stul.classList.add('sloupec');
    const doHrnce = () => { vaha.classList.add('vysypano'); setTimeout(() => hrnec.classList.add('syp'), 500); setTimeout(() => { stul.classList.remove('sloupec'); dal(); }, 1300); };
    let na = [], pokusy = { n: 0 };
    vaha._test = p.syp;
    const kresli = () => {
      const ob = vaha.querySelector('.kobsah'); ob.textContent = '';
      na.sort((a, b) => b - a).forEach((k, i) => { const s = el('div', 'ksacek na', `<b>${k}</b><small>g</small>`); s.onclick = () => { na.splice(i, 1); kresli(); }; ob.append(s); });
      vaha.querySelector('.kdisplej').textContent = na.reduce((a, b) => a + b, 0) + ' g';
    };
    vaha.nastav = a => { na = a.slice(); kresli(); };
    for (const k of [10, 20, 50, 100]) {
      const s = el('div', 'ksacek', `<b>${k}</b><small>g</small>`); s.style.setProperty('--s', (0.8 + Math.log10(k) * 0.2).toFixed(2));
      tahatelny(s, { pusten: async () => { if (na.length >= 14) { o.bublina('Víc se na váhu nevejde.'); return false; } na.push(k); kresli(); return true; } });
      sacky.append(s);
    }
    o.pata.textContent = '';
    o.tlacitko('Sundat vše', '', () => { na = []; kresli(); });
    o.tlacitko('Odváženo', 'go', () => {
      const v = na.reduce((a, b) => a + b, 0);
      if (kontrola(pokusy, v === p.syp, `${g(p.sypR)} na ${p.z} → ${p.p} porcí (navážila ${v} g)`, nasob(p.sypR, 'g'), `Správně je <b>${p.syp} g</b>. Navážila jsem to za tebe.`)) {
        srdce(vaha, 4, '★'); o.bublina('Přesně! ' + p.syp + ' g. Sypeme do hrnce.', 'ok'); setTimeout(doHrnce, 700);
      } else if (pokusy.n >= 3) { const r = []; let z = p.syp; for (const k of [100, 50, 20, 10]) while (z >= k) { r.push(k); z -= k; } na = r; kresli(); setTimeout(doHrnce, 2000); }
      else { zatres(vaha); o.bublina(v < p.syp ? 'To je málo.' : 'To je moc.', 'chyba'); }
    });
  });

  /* ---------- 3. krájení: poloviny a čtvrtiny ---------- */
  await new Promise(dal => {
    krok(2);
    const K = R.kus;
    hlavicka(`Recept: 1 ${K.n1} na ${p.z} ${porci(p.z)}. Kolik ${K.n2} dáš do hrnce na <b>${p.p} ${porci(p.p)}</b>? Klepnutím krájíš, tažením dáváš do hrnce.`);
    const deska = el('div', 'kdeska');
    hrnec._test = p.kus; hrnec.classList.add('cil');
    stul.textContent = ''; stul.append(deska);
    const celych = Math.max(2, Math.ceil(p.kus) + 1);
    let vHrnci = [], pokusy = { n: 0 };
    const kus = dil => {   // dil = 1, 0.5, 0.25
      const d = el('div', 'kkus d' + String(dil).replace('.', ''), dil === 1 ? '' : `<b>${ZLOMEK[dil]}</b>`);
      d.style.setProperty('--b', K.barva); d.dataset.dil = dil;
      d.classList.add(K.id);
      d.onclick = () => {   // rozkrojit na dvě půlky
        if (dil <= 0.25 || d.parentElement !== deska) return;
        const a = kus(dil / 2), b = kus(dil / 2); d.replaceWith(a, b); a.classList.add('rez'); b.classList.add('rez');
      };
      tahatelny(d, { pusten: async t => { if (t !== hrnec || d.parentElement !== deska) return false; vHrnci.push(dil); d.remove(); kresliH(); return true; } });
      return d;
    };
    const kresliH = () => { const v = hrnec.querySelector('.kvhrnci'); v.textContent = ''; vHrnci.forEach(x => { const i = el('i', 'kkousek d' + String(x).replace('.', ''), ''); i.style.setProperty('--b', K.barva); v.append(i); }); };
    const nova = () => { deska.textContent = ''; for (let i = 0; i < celych; i++) deska.append(kus(1)); vHrnci = []; kresliH(); };
    hrnec.nastav = a => { vHrnci = a.slice(); kresliH(); };
    nova();
    o.pata.textContent = '';
    o.tlacitko('Začít znovu', '', nova);
    o.tlacitko('Do hrnce!', 'go', () => {
      const v = vHrnci.reduce((a, b) => a + b, 0);
      if (kontrola(pokusy, Math.abs(v - p.kus) < 0.01, `1 ${K.n1} na ${p.z} → ${p.p} porcí (dala ${mnozstviKusu(v)})`,
        `Celý recept (${p.z} ${porci(p.z)}) = 1 ${K.n1}. Ty vaříš ${p.p} ${porci(p.p)}. ${p.f > 1 ? 'Kolikrát víc je to než recept? Zbytek dokroj na půlky.' : 'Rozkroj ' + K.n1 + ' na ' + (p.z === 2 ? 'poloviny' : 'čtvrtiny') + ' a vezmi tolik dílů, kolik vaříš porcí' + (p.z === 8 ? ' (2 porce z 8 = 1 čtvrtina)' : p.z === 6 || p.z === 3 ? '' : '') + '.'}`,
        `Správně je <b>${mnozstviKusu(p.kus)}</b> ${tvar(K, p.kus)}.`)) {
        srdce(hrnec, 6, '♥'); o.bublina(`Ano! ${mnozstviKusu(p.kus)} ${tvar(K, p.kus)}.`, 'ok'); setTimeout(dal, 900);
      } else if (pokusy.n >= 3) setTimeout(dal, 2400);
      else { zatres(hrnec); o.bublina(v < p.kus ? 'Málo. Ještě něco přidej.' : 'Moc. Začni znovu.', 'chyba'); }
    });
  });
  krok(3);
  o.pata.textContent = ''; hrnec.classList.remove('cil');
  /* hrnec se uvaří (bublá, pára) a vyskočí hotové jídlo */
  hrnec.classList.add('vari'); stul.textContent = ''; const bubZ = smycka('bublani', 6); setTimeout(() => zvuk('para'), 500); await cekej(1400);
  const prod = el('div', 'kprodukt'); const ik = ctx.ikona?.(R.jidlo, 220); if (ik) prod.append(ik);
  prod.append(el('b', '', R.n)); o.plocha.append(prod);
  zvuk('jidlo'); bubZ.stop(0.8); srdce(prod, 8, '★'); await cekej(2300); setTimeout(() => prod.remove(), 1250);
  const r = await hotovo(o, `Uvařeno: ${p.p}× ${R.n.toLowerCase()}!`, chyby);
  return { ...r, porci: p.p, jidlo: R.jidlo, spotreba: R.kus.zasoba ? 0 : Math.ceil(p.kus - 0.01), kusId: R.kus.id, navic: R.navic };
}
