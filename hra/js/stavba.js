/* Ordinace jako stavba: fáze přestavby, ceny (mince + materiál z mapy), půdorys na mapě a stavební plán.
   Plán jde otevřít klepnutím na ordinaci odkudkoli; vnitřek (místnosti) jen když je hrdinka u ordinace. */
import { VYL } from './obrazovky.js';
import { GARAZE, VOZIDLA, mam } from './doprava.js';

const $ = id => document.getElementById(id);

export const MAT = { mince: 'mince', drevo: 'dřevo', kamen: 'kámen', slama: 'sláma' };
export const MAT_PADY = { drevo: ['polínko', 'polínka', 'polínek'], kamen: ['kámen', 'kameny', 'kamenů'], slama: ['otep slámy', 'otepi slámy', 'otepí slámy'], mince: ['mince', 'mince', 'mincí'] };
export const tvar = (k, n) => { const p = MAT_PADY[k]; return p ? (n === 1 ? p[0] : n >= 2 && n <= 4 ? p[1] : p[2]) : k; };

/* fáze přestavby; pudorys = políčka navíc vůči ordinaci (dx, dy), která přístavba zabere */
export const FAZE = [
  { n: 'Zchátralá chalupa', p: 'Tady všechno začíná. Střecha trochu teče, ale postýlka, šatník a kuchyň fungují.', mistnosti: ['pokoj', 'kuchyn'] },
  { n: 'Opravená chalupa', p: 'Nová střecha, cedule a plůtek kolem. Kuchyň dostane novou plotnu.', cena: { mince: 15, drevo: 4, slama: 2 },
    hadanka: 'obvod', ukol: 'Plůtek kolem chalupy – kolik metrů plotu?', odemkne: 'lepší kuchyň (recept navíc), cedule pro zvířátka' },
  { n: 'Ošetřovna', p: 'Dřevěná přístavba s pelíšky. Nemocná zvířátka tu můžou zůstat přes noc.', cena: { mince: 25, drevo: 6, kamen: 3, slama: 3 },
    hadanka: 'plocha', ukol: 'Podlaha ošetřovny – kolik prken?', odemkne: 'ošetřovna: příjem pacientů večer, ranní vizita', mistnosti: ['osetrovna'], pudorys: [[-1, 0]] },
  { n: 'Lékárna', p: 'Prosklená bylinková přístavba. Vyrábíš tu léky do zásoby.', cena: { mince: 30, drevo: 4, kamen: 5 },
    hadanka: 'obvod', ukol: 'Záhonek léčivých bylin – kolik metrů obrubníku?', odemkne: 'lékárna: třídění bylin a výroba léků', mistnosti: ['lekarna'], pudorys: [[0, -1]] },
  { n: 'Knihovna', p: 'Kamenná věžička s kulatým oknem, plná knih o zvířatech.', cena: { mince: 40, drevo: 6, kamen: 6, slama: 2 },
    hadanka: 'plocha', ukol: 'Podlaha věžičky ve tvaru L – kolik dlaždic?', odemkne: 'knihovna: čtení a Kniha zvířat', mistnosti: ['knihovna'], pudorys: [[-1, -1]] },
  { n: 'Herna v podkroví', p: 'Útulné podkroví s kobercem a policí plnou her. Tady si budeš hrát s tygříkem.', cena: { mince: 30, drevo: 5, slama: 2 },
    hadanka: 'plocha', ukol: 'Podlaha herny – kolik prken?', odemkne: 'herna: pexeso, později dáma a šachy s tygříkem', mistnosti: ['herna'], tygrik: true },
];
export const MISTNOSTI = {
  pokoj: { n: 'Pokojíček', faze: 0, p: 'Postýlka, šatník a hvězdy za učení.' },
  kuchyn: { n: 'Kuchyň', faze: 0, p: 'Vaření – jídlo doplní energii.' },
  osetrovna: { n: 'Ošetřovna', faze: 2, p: 'Večer příjem pacienta, ráno vizita.' },
  lekarna: { n: 'Lékárna', faze: 3, p: 'Výroba léků do zásoby.' },
  knihovna: { n: 'Knihovna', faze: 4, p: 'Čtení a Kniha zvířat.' },
  herna: { n: 'Herna', faze: 5, p: 'Pexeso, dáma a šachy s tygříkem.' },
};

/* cena fáze (kdo koupil starou cedulu, má opravu levnější) */
export function cenaFaze(S, n) {
  const c = { ...(FAZE[n]?.cena || {}) };
  if (n === 1 && S.vyl.includes('cedule')) c.mince = Math.max(0, c.mince - 10);
  return c;
}
export const chybi = (S, cena) => Object.entries(cena).filter(([k, v]) => (S.inv[k] || 0) < v).map(([k, v]) => [k, v - (S.inv[k] || 0)]);
export const dalsiFaze = S => S.stavba.rozest ? null : S.stavba.faze + 1 < FAZE.length ? S.stavba.faze + 1 : null;
export const cekaNaTygrika = (S, n) => FAZE[n]?.tygrik && !S.tyg;
export const postaveno = (S, m) => S.stavba.faze >= MISTNOSTI[m].faze;

/* políčka, která ordinace zabírá navíc (i rozestavěná přístavba) */
export function pudorys(S) {
  const f = S.stavba.rozest ? S.stavba.rozest.faze : S.stavba.faze, r = [];
  for (let i = 1; i <= f; i++) for (const p of FAZE[i].pudorys || []) r.push(p);
  return r;
}

/* ---------- stavební plán ---------- */
export function plan(H, { doma }) {
  const S = H.S, el = $('plan'), st = S.stavba;
  const ik = (k, px = 30) => { const c = H.ikona(k, px); c.className = 'pik'; return c; };
  const kresli = () => {
    const dalsi = dalsiFaze(S);
    el.querySelector('.obal').innerHTML = `
      <div class="ohlava"><h2>Stavební plán ordinace</h2><div class="pmat">${Object.keys(MAT).map(k => `<span class="pill" data-ik="${k}">${S.inv[k] || 0}</span>`).join('')}</div></div>
      <div class="pfaze">${FAZE.map((f, i) => {
        const stav = i <= st.faze ? 'hotovo' : st.rozest?.faze === i ? 'stavi' : i === dalsi && !cekaNaTygrika(S, i) ? 'dalsi' : 'zamc';
        return `<div class="pf ${stav}" data-f="${i}"><div class="pfobr" data-sp="${i}"></div><b>${f.n}</b><small>${{ hotovo: 'Hotovo ✓', stavi: 'Staví se…', dalsi: 'Další stavba', zamc: 'Později' }[stav]}</small></div>`;
      }).join('')}</div>
      ${st.rozest ? `<div class="blok pdetail"><h3>Staví se: ${FAZE[st.rozest.faze].n}</h3><p class="pozn">Tesař pracuje přes noc. Ráno bude hotovo – stačí se vyspat.</p></div>` : ''}
      ${dalsi != null ? (() => {
        const f = FAZE[dalsi], c = cenaFaze(S, dalsi), ch = chybi(S, c);
        if (cekaNaTygrika(S, dalsi)) return `<div class="blok pdetail"><h3>Další stavba: ${f.n}</h3><p>${f.p}</p><p class="pozn">Až budeš mít parťáka. Herna se postaví, jakmile se k tobě někdo přidá.</p></div>`;
        return `<div class="blok pdetail"><h3>Další stavba: ${f.n}</h3><p>${f.p}</p><p class="pozn">Odemkne: ${f.odemkne}</p>
          <div class="pcena">${Object.entries(c).map(([k, v]) => { const ma = (S.inv[k] || 0) >= v;
            return `<div class="pc ${ma ? 'ok' : 'ne'}"><span data-ik="${k}"></span><b>${v}</b><small>${tvar(k, v)}</small><i>${ma ? '✓' : 'máš ' + (S.inv[k] || 0)}</i></div>`; }).join('')}</div>
          ${ch.length ? `<p class="pchybi">Ještě chybí: ${ch.map(([k, n]) => n + ' ' + tvar(k, n)).join(', ')}. ${ch.some(([k]) => k !== 'mince') ? 'Materiál najdeš na mapě: hromady dřeva u lesa, kamení u vody, snopy na louce.' : 'Mince dostaneš za hádanky.'}</p>` : ''}
          <div class="radek"><span class="pozn">Stavba je hádanka: ${f.ukol}</span><button class="btn go" id="pStavet"${ch.length ? ' disabled' : ''}>Stavět</button></div></div>`;
      })() : !st.rozest ? '<div class="blok"><h3>Ordinace je hotová!</h3><p class="pozn">Další přístavby přijdou později.</p></div>' : ''}
      <div class="blok"><h3>Místnosti</h3><div class="pmist">${Object.entries(MISTNOSTI).map(([k, m]) => {
        const ok = postaveno(S, k);
        return `<div class="pm ${ok ? 'ok' : ''}"><b>${m.n}</b><small>${ok ? m.p : 'Postav: ' + FAZE[m.faze].n}</small></div>`;
      }).join('')}</div>
        <div class="radek"><span class="pozn">${doma ? 'Jsi u ordinace.' : 'Do místností můžeš jen, když jsi u ordinace.'}</span>
        <button class="btn go" id="pDovnitr">${doma ? 'Jít dovnitř' : 'Jít do ordinace'}</button></div></div>
      <div class="blok"><h3>Přístavby pro dopravu</h3>${Object.entries(GARAZE).map(([id, gz]) => {
        const v = VOZIDLA[gz.vozidlo], hot = id === 'kotviste' && S.dop.kotviste, c = gz.cena, ch = c ? chybi(S, c) : [];
        const stav = hot ? '<span class="mas">Hotovo ✓</span>' : gz.zamceno || !mam(S, gz.vozidlo) ? `<span class="pozn">${gz.zamceno || 'Až opravíš Mrakův balón a odletíš s ním.'}</span>`
          : `<button class="btn go" data-g="${id}"${ch.length ? ' disabled' : ''}>Stavět</button>`;
        const cena = c && !hot && mam(S, gz.vozidlo) ? `<span class="pozn" style="display:block;margin-top:4px">Cena: ${Object.entries(c).map(([k, n]) => `${n} ${tvar(k, n)}${(S.inv[k] || 0) < n ? ` (máš ${S.inv[k] || 0})` : ''}`).join(', ')}. Hádanka: ${gz.ukol}.</span>` : '';
        return `<div class="vyl"><span style="font-size:34px">${id === 'kotviste' ? '⚓' : v.ik}</span><div><b>${gz.n}</b><span>${gz.p}</span>${cena}</div>${stav}</div>`;
      }).join('')}</div>
      <div class="blok"><h3>Vylepšení za mince</h3>${VYL.filter(v => v.id !== 'cedule' && (v.id !== 'pelisek' || st.faze >= 2)).map(v => {
        const ma = S.vyl.includes(v.id), m = S.inv.mince || 0;
        return `<div class="vyl">${v.i}<div><b>${v.id === 'pelisek' ? 'Druhý pelíšek' : v.n}</b><span>${v.id === 'pelisek' ? 'V ošetřovně se vejdou dva pacienti.' : v.p}</span></div>${ma ? '<span class="mas">Máš ✓</span>' : `<button class="btn go" data-v="${v.id}"${m < v.c ? ' disabled' : ''}>${v.c} mincí</button>`}</div>`;
      }).join('')}</div>`;
    el.querySelectorAll('[data-ik]').forEach(e => e.prepend(ik(e.dataset.ik)));
    el.querySelectorAll('[data-sp]').forEach(e => e.append(H.nahledFaze(+e.dataset.sp)));
    const b = el.querySelector('#pStavet'); if (b) b.onclick = () => { zavri(); H.stavet(dalsi); };
    el.querySelector('#pDovnitr').onclick = () => { zavri(); H.doOrdinace(); };
  };
  const zavri = () => { el.hidden = true; };
  el.onclick = e => {
    const gb = e.target.closest('[data-g]'); if (gb) { zavri(); H.stavetGaraz(gb.dataset.g); return; }
    const b = e.target.closest('[data-v]'); if (!b) return;
    const v = VYL.find(x => x.id === b.dataset.v); if ((S.inv.mince || 0) < v.c) return;
    S.inv.mince -= v.c; S.vyl.push(v.id); H.ulozit(); H.hud(); kresli();
  };
  $('pZpet').onclick = zavri;
  kresli(); el.hidden = false; el.scrollTop = 0;
}
