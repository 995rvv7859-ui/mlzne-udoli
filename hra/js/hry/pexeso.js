/* Pexeso s tygříkem. Dvojice nejsou dvě stejné karty, ale dvě karty, které k sobě patří (učivo je v poznání dvojice).
   Sady (zapíná rodič): anglická slovíčka, vyjmenovaná slova, zvíře–stopa, příklad–výsledek, zvíře–oblast světa.
   Hrají na střídačku, trefa = hraje znovu. Tygří paměť podle úrovně. U vyjmenovaných slov hráčka po nalezení dvojice doplní i/y. */
import { el, zapis, zatres } from '../hadanky/zaklad.js';
import { pauza } from './stul.js';
import { zamichej, priklad } from '../ucivo.js';
import { kresbaStopy } from '../kresby.js';
import { tygSprite } from '../tygrik.js';
import { MAN } from '../obrazky.js';
import { OBLASTI } from '../svet.js';

const ma = (sk, id) => (MAN[sk] || []).includes(id);
const obr = cesta => { const [sk, id] = cesta.split('/'); return ma(sk, id) ? `obr/${sk}/${id}.png` : null; };
const tygrik = () => { const s = tygSprite('telo', 200), c = el('canvas'); c.width = s.c.width; c.height = s.c.height; c.getContext('2d').drawImage(s.c, 0, 0); return c; };

/* líc karty: { obr } | { kresba() } | { emoji } + { text, maly } */
const AJ = [
  ['hedgehog', 'ježek', 'zvirata/jezek_zdravy', '🦔'], ['owl', 'sova', 'zvirata/sova_zdrava', '🦉'], ['beaver', 'bobr', 'zvirata/bobr', '🦫'],
  ['bear', 'medvěd', 'zvirata/medvedice', '🐻'], ['bat', 'netopýr', 'zvirata/netopyr', '🦇'], ['tiger', 'tygr', 'TYG', '🐯'],
  ['apple', 'jablko', 'predmety/ik_jablko', '🍎'], ['fish', 'ryba', 'predmety/ik_ryba', '🐟'], ['book', 'kniha', 'predmety/ik_kniha', '📕'],
  ['key', 'klíč', 'predmety/ik_klic', '🔑'], ['soup', 'polévka', 'predmety/ik_polevka', '🍲'], ['basket', 'koš', 'predmety/ik_kos', '🧺'],
  ['cat', 'kočka', 'predmety/aj_cat', '🐱'], ['dog', 'pes', 'predmety/aj_dog', '🐶'], ['frog', 'žába', 'predmety/aj_frog', '🐸'], ['horse', 'kůň', 'predmety/aj_horse', '🐴'], ['cow', 'kráva', 'predmety/aj_cow', '🐮'],
  ['pig', 'prase', 'predmety/aj_pig', '🐷'], ['duck', 'kachna', 'predmety/aj_duck', '🦆'], ['mouse', 'myš', 'predmety/aj_mouse', '🐭'], ['sun', 'slunce', 'predmety/aj_sun', '☀️'], ['tree', 'strom', 'predmety/aj_tree', '🌳'],
  ['flower', 'květina', 'predmety/aj_flower', '🌸'], ['house', 'dům', 'predmety/aj_house', '🏠'], ['ball', 'míč', 'predmety/aj_ball', '⚽'], ['egg', 'vejce', 'predmety/aj_egg', '🥚'], ['banana', 'banán', 'predmety/aj_banana', '🍌'], ['car', 'auto', 'predmety/aj_car', '🚗'],
];
/* [vyjmenované slovo, příbuzné slovo s [písmenem]] */
const CJ = {
  B: [['bydlet', 'ob[y]vatel'], ['býk', 'b[ý]čí'], ['bystrý', 'b[y]střina'], ['kobyla', 'kob[y]lka'], ['být', 'b[y]tost'], ['obyčej', 'ob[y]čejný']],
  L: [['lyže', 'l[y]žař'], ['mlýn', 'ml[y]nář'], ['plyn', 'pl[y]nový'], ['slyšet', 'usl[y]šel'], ['lysý', 'l[y]sina'], ['vzlykat', 'vzl[y]kot']],
  M: [['myš', 'm[y]ška'], ['mýt', 'm[ý]dlo'], ['mýlit se', 'om[y]l'], ['hmyz', 'hm[y]zí'], ['myslet', 'm[y]šlenka'], ['smýkat', 'sm[y]čka']],
  P: [['pýcha', 'p[y]šný'], ['pytel', 'p[y]tlík'], ['pyl', 'p[y]lový'], ['kopyto', 'kop[ý]tko'], ['netopýr', 'netop[ý]ří'], ['pysk', 'p[y]skatý']],
  S: [['syn', 's[y]nek'], ['sýr', 's[ý]rový'], ['sýkora', 's[ý]korka'], ['sysel', 's[y]slí'], ['sypat', 'pos[y]p'], ['sytý', 'nas[y]tit']],
  V: [['vysoký', 'v[ý]ška'], ['zvykat', 'zv[y]k'], ['žvýkat', 'žv[ý]kačka'], ['vydra', 'v[y]dří'], ['výr', 'v[ý]ří'], ['výt', 'v[y]tí']],
  Z: [['jazyk', 'jaz[ý]ček'], ['brzy', 'brz[y]čko'], ['nazývat', 'naz[ý]vat se']],
};
const PAR = { y: 'i', ý: 'í' };
const STOPY_Z = [
  ['jezek', 'ježek', 'zvirata/jezek_zdravy', '🦔'], ['zajic', 'zajíc', 'zvirata/zajic', '🐇'], ['bobr', 'bobr', 'zvirata/bobr', '🦫'],
  ['sova', 'sova', 'zvirata/sova_zdrava', '🦉'], ['jezevec', 'jezevec', 'zvirata/jezevec', '🦡'], ['medved', 'medvěd', 'zvirata/medvedice', '🐻'],
  ['liska', 'liška', 'zvirata/liska', '🦊'], ['kachna', 'kachna', 'predmety/aj_duck', '🦆'], ['kocka', 'tygr (kočkovitá šelma)', 'TYG', '🐯'],
];
const SVET_Z = {
  udoli: [['ježek', '🦔', 'zvirata/jezek_zdravy'], ['bobr', '🦫', 'zvirata/bobr'], ['sova', '🦉', 'zvirata/sova_zdrava']],
  sever: [['sob', '🦌'], ['lední medvěd', '🐻‍❄️'], ['polární liška', '🦊']],
  zapad: [['bizon', '🦬'], ['mýval', '🦝'], ['orel bělohlavý', '🦅']],
  jih: [['žirafa', '🦒'], ['zebra', '🦓'], ['lev', '🦁'], ['slon africký', '🐘']],
  rovnik: [['lenochod', '🦥'], ['pralesnička', '🐸'], ['papoušek ara', '🦜'], ['opice', '🐒']],
  vychod: [['tygr', '🐅'], ['panda velká', '🐼'], ['sněžný levhart', '🐆']],
};
const pic = (cesta, emoji) => cesta === 'TYG' ? { kresba: tygrik } : obr(cesta || '') ? { obr: obr(cesta) } : { emoji };

import { zvuk } from '../zvuk.js';
export const SADY = {
  aj: { id: 'aj', n: 'Anglická slovíčka', p: 'obrázek a slovo', predmet: 'anglictina',
    dvojice: n => {
      const s = zamichej(AJ.filter(a => a[2] && (a[2] === 'TYG' || obr(a[2])))), e = zamichej(AJ.filter(a => !s.includes(a)));
      const k = Math.min(s.length, Math.ceil(n * 0.6));
      return zamichej([...s.slice(0, k), ...e.slice(0, n - k)]).map(([en, cz, c, em]) => ({ a: pic(c, em), b: { text: en, en: true }, mluv: en, popis: `${en} = ${cz}`, hotovo: `${en} = ${cz}` }));
    } },
  cj: { id: 'cj', n: 'Vyjmenovaná slova', p: 'příbuzná slova, doplň y', predmet: 'cestina',
    dvojice: (n, nast) => {
      const pis = Object.keys(CJ).filter(k => nast.cj[k]);
      return zamichej((pis.length ? pis : Object.keys(CJ)).flatMap(k => CJ[k])).slice(0, n).map(([vyj, pr]) => {
        const spr = pr.match(/\[(.)\]/)[1], s = pr.replace(/\[(.)\]/, '$1');
        return { a: { text: pr.replace(/\[(.)\]/, '_') }, b: { text: vyj, maly: 'vyjmenované' }, doplnit: { slovo: s, spr, spatne: PAR[spr], vzor: pr, vyj }, popis: `${s} (${vyj})`, hotovo: s };
      });
    } },
  stopy: { id: 'stopy', n: 'Zvíře a stopa', p: 'čí je to stopa?', predmet: 'priroda',
    dvojice: n => zamichej(STOPY_Z).slice(0, n).map(([id, cz, c, em]) => ({ a: { ...pic(c, em), maly: cz }, b: { kresba: () => kresbaStopy(id, 120), maly: 'stopa' }, popis: `stopa: ${cz}`, hotovo: cz })) },
  mat: { id: 'mat', n: 'Příklad a výsledek', p: 'spočítej a najdi', predmet: 'matika',
    dvojice: (n, nast) => {
      const r = [], v = new Set();
      for (let i = 0; r.length < n && i < 300; i++) { const p = priklad(nast); if (v.has(p.v)) continue; v.add(p.v); r.push(p); }
      return r.map(p => ({ a: { text: p.zn.split(' = ')[0], priklad: true }, b: { text: String(p.v), cislo: true }, popis: p.zn, hotovo: p.zn }));
    } },
  svet: { id: 'svet', n: 'Zvíře a oblast světa', p: 'kde žije?', predmet: 'vlastiveda',
    dvojice: n => zamichej(Object.keys(SVET_Z)).slice(0, Math.min(n, 6)).map(ob => {
      const [cz, em, c] = zamichej(SVET_Z[ob])[0], O = OBLASTI[ob];
      return { a: { ...pic(c, em), maly: cz }, b: { mapa: O, text: O.kr || O.n, maly: O.svetadil.split(' – ')[0].split(' (')[0] }, popis: `${cz} – ${O.n}`, hotovo: `${cz}: ${O.svetadil}, ${O.pas}` };
    }) },
};
export const sadyZapnute = nast => { const z = Object.values(SADY).filter(s => nast.pexeso?.[s.id] !== false); return z.length ? z : Object.values(SADY); };

function lic(f) {
  const d = el('div', 'pklic' + (f.text && !f.obr && !f.kresba && !f.emoji && !f.mapa ? ' jentext' : '') + (f.en ? ' en' : '') + (f.priklad ? ' priklad' : '') + (f.cislo ? ' cislo' : ''));
  if (f.mapa) {   // výřez mapy světa kolem oblasti (obrázek 1376×768, výřez 360×360)
    const m = el('div', 'pkmapa'), W = 1376, Hh = 768, V = 360;
    m.style.backgroundImage = 'url(obr/svet/svet_mapa.jpg)';
    m.style.backgroundSize = `${W / V * 100}% auto`;
    m.style.backgroundPosition = `${Math.max(0, Math.min(1, (f.mapa.x - V / 2) / (W - V))) * 100}% ${Math.max(0, Math.min(1, (f.mapa.y - V / 2) / (Hh - V))) * 100}%`;
    m.append(el('span', 'pkpin')); d.append(m);
  }
  if (f.obr) { const i = el('img'); i.src = f.obr; i.draggable = false; d.append(i); }
  if (f.kresba) { const c = f.kresba(); c.className = 'pkkresba'; c.style.width = c.style.height = ''; d.append(c); }
  if (f.emoji) d.append(el('span', 'pkemoji', f.emoji));
  if (f.text) d.append(el('b', 'pktext', f.text));
  if (f.maly) d.append(el('small', '', f.maly));
  return d;
}

function mluv(slovo) {
  try {
    const u = new SpeechSynthesisUtterance(slovo); u.lang = 'en-GB'; u.rate = 0.85;
    const hlas = speechSynthesis.getVoices().find(v => v.lang?.startsWith('en-GB')) || speechSynthesis.getVoices().find(v => v.lang?.startsWith('en'));
    if (hlas) u.voice = hlas;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}

export function pexeso(st, { uroven, ladeni, sada, dvojic, nast }) {
  return new Promise(konec => {
    const dv = sada.dvojice(dvojic, nast), n = dv.length;
    const karty = zamichej(dv.flatMap((d, i) => [{ par: i, f: d.a }, { par: i, f: d.b }]));
    const pamet = new Map();   // co si tygřík pamatuje: index karty → par
    const pp = Math.max(0.1, Math.min(0.97, [0.3, 0.6, 0.88][uroven] + ladeni * 0.12));
    let na = 'ja', ja = 0, ty = 0, otoc = [], zamek = false;
    const mrizka = el('div', 'pkmrizka'), sl = karty.length <= 12 ? 4 : karty.length <= 16 ? 4 : 5, ra = Math.ceil(karty.length / sl);
    mrizka.style.setProperty('--sl', sl);
    const prvky = karty.map((k, i) => {
      const b = el('button', 'pk'), vn = el('div', 'pkin'), rub = el('div', 'pkrub');
      if (ma('herna', 'pex_rub')) rub.style.backgroundImage = 'url(obr/herna/pex_rub.png)'; else rub.classList.add('kod');
      vn.append(rub, lic(k.f)); b.append(vn); b._par = k.par; b._i = i;
      b.onclick = () => klik(i);
      mrizka.append(b); return b;
    });
    st.deska.append(mrizka);
    const velikost = () => {   // karty 3:4, co největší
      const r = st.deska.getBoundingClientRect(), g = 10;
      const w = Math.min((r.width - g * (sl - 1)) / sl, ((r.height - g * (ra - 1)) / ra) * 0.75);
      mrizka.style.setProperty('--kw', Math.floor(w) + 'px');
    };
    const ro = new ResizeObserver(velikost); ro.observe(st.deska); velikost();
    const skore = () => st.skore(`<div class="stsk ${na === 'ja' ? 'na' : ''}"><b>Ty</b><big>${ja}</big></div><div class="stsk ${na === 'ty' ? 'na' : ''}"><b>${st.jm}</b><big>${ty}</big></div>
      <p class="stnatahu">${na === 'ja' ? 'Hraješ ty' : `Hraje ${st.jm}`}</p>`);
    skore();
    st.hlaska('start');
    st.onZavri(() => { ro.disconnect(); st.zavri(); konec({ vysledek: 'zavreno' }); });
    deskaApi();

    function ukaz(i) {
      prvky[i].classList.add('ot'); zvuk('karta', { odstup: 0 });
      if (Math.random() < pp) pamet.set(i, karty[i].par);
      const d = dv[karty[i].par];
      if (d.mluv && karty[i].f.en) mluv(d.mluv);
    }
    function klik(i) {
      if (zamek || na !== 'ja' || prvky[i].classList.contains('mam') || otoc.includes(i) || st.zavreno) return;
      ukaz(i); otoc.push(i);
      if (otoc.length === 2) { zamek = true; setTimeout(() => vyhodnot('ja'), 650); }
    }
    async function vyhodnot(kdo) {
      if (st.zavreno) return;
      const [a, b] = otoc, d = dv[karty[a].par];
      if (karty[a].par === karty[b].par) {
        if (kdo === 'ja' && d.doplnit) { if (!await doplnit(d, [a, b])) return; }
        else if (d.doplnit) { st.rekni(`${d.hotovo} – jako ${d.doplnit.vyj}, takže ${d.doplnit.spr}!`, null, 3000); prepis(d, [a, b]); }
        if (d.mluv) mluv(d.mluv);
        for (const i of [a, b]) { prvky[i].classList.add('mam', kdo); pamet.delete(i); }
        zvuk(kdo === 'ja' ? 'spravne' : 'pust');
        if (kdo === 'ja') { ja++; if (!d.doplnit) zapis(sada.predmet, 'pexeso', true, d.popis); }
        else ty++;
        if (!d.doplnit || kdo === 'ja') st.hlaska(kdo === 'ja' ? 'jejTrefa' : 'mojeTrefa');
        if (kdo === 'ja' && !d.doplnit && d.hotovo) ukazHotovo(d.hotovo, [a, b]);
        otoc = []; skore();
        if (ja + ty === n) { await pauza(st, 1600); return konec({ vysledek: ja > ty ? 'vyhra' : ja < ty ? 'prohra' : 'remiza', skore: `${ja} : ${ty}` }); }
        if (kdo === 'ty') { await pauza(st, 900); tygr(); } else zamek = false;
      } else {
        st.hlaska(kdo === 'ja' ? 'jejMinula' : 'mojeMinul');
        if (!await pauza(st, 1400)) return;
        for (const i of otoc) prvky[i].classList.remove('ot');
        otoc = []; na = kdo === 'ja' ? 'ty' : 'ja'; skore();
        if (na === 'ty') { await pauza(st, 500); tygr(); } else zamek = false;
      }
    }
    function ukazHotovo(t, [a, b]) {
      const r1 = prvky[a].getBoundingClientRect(), r2 = prvky[b].getBoundingClientRect(), rd = st.deska.getBoundingClientRect();
      const s = el('div', 'pkhot', t);
      s.style.left = ((r1.left + r1.right + r2.left + r2.right) / 4 - rd.left) + 'px'; s.style.top = ((r1.top + r1.bottom + r2.top + r2.bottom) / 4 - rd.top) + 'px';
      st.deska.append(s); setTimeout(() => s.remove(), 2200);
    }
    function prepis(d, ix) {   // doplněné slovo na kartě s mezerou
      const i = ix.find(i => karty[i].f === d.a); const t = prvky[i].querySelector('.pktext');
      const c = d.doplnit, k = c.vzor.indexOf('[');
      t.innerHTML = `${c.vzor.slice(0, k)}<u>${c.spr}</u>${c.vzor.slice(k + 3)}`;
    }
    /* vyjmenovaná slova: po nalezení dvojice doplnit i/y */
    function doplnit(d, ix) {
      return new Promise(ok => {
        const c = d.doplnit, box = el('div', 'pkdopl', `<p>Našla jsi rodinu slova <b>${c.vyj}</b>. Jak se píše?</p><div class="pkdtext">${d.a.text}</div>`);
        const rada = el('div', 'radek');
        for (const p of zamichej([c.spr, c.spatne])) {
          const b = el('button', 'btn pkdb', p); b._test = p === c.spr;
          b.onclick = () => {
            if (p === c.spr) { zapis('cestina', 'pexeso', true, d.popis); box.remove(); prepis(d, ix); ok(true); }
            else { zapis('cestina', 'pexeso', false, `${c.slovo}: napsala ${p}`); zatres(box); b.disabled = true;
              st.rekni(`${c.slovo.replace(c.spr, '_')} je z rodiny slova „${c.vyj}“ – a v celé rodině vyjmenovaného slova se píše tvrdé ${c.spr === 'ý' ? 'ý' : 'y'}.`, null, 4200); }
          };
          rada.append(b);
        }
        box.append(rada); st.deska.append(box);
        st.onZavri(() => { st.zavri(); konec({ vysledek: 'zavreno' }); ok(false); });
      }).then(r => { st.onZavri(() => { st.zavri(); konec({ vysledek: 'zavreno' }); }); return r; });
    }
    /* tah tygříka */
    async function tygr() {
      if (st.zavreno) return;
      zamek = true; st.hlaska('premysli', 1600);
      if (!await pauza(st, 1100)) return;
      const volne = prvky.map((p, i) => i).filter(i => !prvky[i].classList.contains('mam'));
      let a = null, b = null;
      for (const [i, p] of pamet) for (const [j, q] of pamet) if (i < j && p === q && volne.includes(i) && volne.includes(j)) { a = i; b = j; }
      const nezname = () => volne.filter(i => !pamet.has(i) && i !== a);
      if (a == null) { const z = nezname(); a = (z.length ? z : volne)[Math.random() * (z.length || volne.length) | 0]; }
      ukaz(a); otoc = [a];
      if (!await pauza(st, 900)) return;
      if (b == null) {
        for (const [j, q] of pamet) if (j !== a && q === karty[a].par && volne.includes(j)) b = j;
        if (b == null) { const z = nezname().filter(i => i !== a), v = volne.filter(i => i !== a); b = (z.length ? z : v)[Math.random() * (z.length || v.length) | 0]; }
      }
      ukaz(b); otoc = [a, b];
      if (!await pauza(st, 900)) return;
      vyhodnot('ty');
    }
    function deskaApi() {   // pro testy
      st.deska._pex = { karty, prvky, klik, na: () => na, zamek: () => zamek, pamet };
    }
  });
}
