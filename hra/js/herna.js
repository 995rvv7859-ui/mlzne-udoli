/* Herna v podkroví ordinace (fáze F): pexeso, dáma a šachy s tygříkem.
   Hry se odemykají postupně (pexeso hned, dáma po 3 pexesech, šachy po 3 dámách). Výhry posilují přátelství a dávají mince;
   tygřík hraje přiměřeně: zvolená úroveň + tiché ladění (2 prohry po sobě = víc chybuje, 3 výhry po sobě = přitvrdí). */
import * as TY from './tygrik.js';
import { stul } from './hry/stul.js';
import { pexeso, SADY, sadyZapnute } from './hry/pexeso.js';
import { dama } from './hry/dama.js';
import { sachy } from './hry/sachy.js';

export const HRY = {
  pexeso: { n: 'Pexeso', srdce: 2, mince: 2, min: 15, hra: pexeso },
  dama: { n: 'Dáma', srdce: 3, mince: 3, min: 25, hra: dama, potreba: ['pexeso', 3], najdu: 'Podívej, co jsem našel v truhle – dámu! Kameny a skákání, to bude zábava.' },
  sachy: { n: 'Šachy', srdce: 4, mince: 5, min: 30, hra: sachy, potreba: ['dama', 3], najdu: 'Na půdě jsem našel šachy! Jsou to hry králů – naučíme se je spolu.' },
};
const PRAVIDLA = {
  dama: `<p>Kameny chodí <b>šikmo dopředu</b> o jedno políčko, jen po tmavých polích.</p>
    <p>Když je soupeřův kámen hned vedle a za ním volno, <b>přeskočíš ho a sebereš</b>. Skákat se <b>musí</b> – a jde i víc skoků za sebou.</p>
    <p>Kámen, který dojde na druhý konec, se změní v <b>dámu</b> 👑: chodí šikmo dopředu i dozadu o kolik polí chce.</p>
    <p>Vyhraje, kdo soupeři sebere všechny kameny, nebo mu nenechá žádný tah.</p>`,
  sachy: `<p>Klepni na figurku – kolečka ukážou, kam smí. <b>Pěšec</b> jde rovně o 1 (poprvé i o 2), bere šikmo. <b>Věž</b> rovně, <b>střelec</b> šikmo,
    <b>dáma</b> rovně i šikmo, <b>jezdec</b> skáče do „L“, <b>král</b> o jedno pole kamkoli.</p>
    <p>Když je král napadený, je to <b>šach</b> – musíš ho zachránit. Když už to nejde, je to <b>mat</b> a hra končí.</p>
    <p>Pěšec na konci desky se promění v dámu. (Rošáda a braní mimochodem se v herně nehrají.)</p>`,
  pexeso: `<p>Otáčíte střídavě dvě karty. Karty netvoří stejné obrázky, ale <b>dvojice, které k sobě patří</b> (obrázek a anglické slovo, příklad a výsledek…).</p>
    <p>Když najdeš dvojici, nech si ji a hraj znovu. Vyhraje, kdo má víc dvojic.</p>`,
};

export function vytvor(H) {
  const S = H.S;
  const odemceno = id => { const p = HRY[id].potreba; return !p || S.herna.odemceno.includes(id) || S.herna.hrano[p[0]] >= p[1]; };
  const zbyva = id => { const [k, n] = HRY[id].potreba; return n - S.herna.hrano[k]; };
  const zamek = id => { const [k] = HRY[id].potreba, z = zbyva(id); return `Odehraj ještě ${z}× ${HRY[k].n.toLowerCase()}`; };

  function mista() {
    return [
      { x: 50, y: 70, t: 'Pexeso', s: 'Hraj s tygříkem', zpet: true, f: () => hraj('pexeso'),
        spr: () => TY.tygSprite('telo', 300), spX: 63, spY: 90, spV: 0.3 },
      { x: 18, y: 71, t: 'Dáma', s: odemceno('dama') ? 'Kameny a skákání' : zamek('dama'), off: !odemceno('dama'), zpet: true, f: () => hraj('dama') },
      { x: 17, y: 45, t: 'Šachy', s: odemceno('sachy') ? 'Hra králů' : odemceno('dama') ? zamek('sachy') : 'Až po dámě', off: !odemceno('sachy'), zpet: true, f: () => hraj('sachy') },
      { x: 83, y: 76, t: 'Truhla s hračkami', s: 'Peříčko, hlazení a krmení', f: () => H.tygrMenu() },
    ];
  }

  /* odměna a ladění obtížnosti po jedné hře */
  function vyhodnot(id, r, u) {
    const h = S.herna, out = { srdce: 0, mince: 0, text: '' };
    const predtim = Object.keys(HRY).filter(odemceno);
    h.hrano[id]++;
    if (h.srdceDen !== S.den) { h.srdceDen = S.den; h.srdci = 0; }
    if (r.vysledek === 'vyhra') {
      h.vyhry[id]++; h.serie[id] = Math.max(0, h.serie[id]) + 1;
      if (h.srdci < 3) { out.srdce = HRY[id].srdce; h.srdci++; } else out.text = 'Srdíčka za výhry už dnes byla (3×), mince ale dostaneš.';
      out.mince = HRY[id].mince + u;
      if (h.serie[id] >= 3) { h.serie[id] = 0; h.ladeni[id] = Math.min(1, h.ladeni[id] + 1); if (u < 2) out.text = `Tři výhry za sebou! Zkus příště vyšší úroveň.`; }
    } else {
      if (r.vysledek === 'prohra') { h.serie[id] = Math.min(0, h.serie[id]) - 1; if (h.serie[id] <= -2) { h.serie[id] = 0; h.ladeni[id] = Math.max(-2, h.ladeni[id] - 1); } }
      if (h.utechaDen !== S.den) { h.utechaDen = S.den; out.srdce = 1; out.text = `Hrát spolu je nejlepší – ${S.tyg?.jmeno || 'tygřík'} má radost i tak.`; }
    }
    if (out.srdce) H.pratelstvi(out.srdce);
    if (out.mince) H.pridej('mince', out.mince);
    const nove = Object.keys(HRY).filter(k => odemceno(k) && !predtim.includes(k));
    for (const k of nove) { h.odemceno.push(k); out.text = (out.text ? out.text + ' ' : '') + `Nová hra v herně: ${HRY[k].n}!`; out.nova = k; }
    H.ubehne(HRY[id].min, 2); H.ulozit(); H.hud();
    return out;
  }

  let aktivni = null;
  async function hraj(id) {
    if (!odemceno(id) || !S.tyg) return;
    H.herniPozadi();
    const st = stul({ titul: `${HRY[id].n} s tygříkem`, predmet: '', T: S.tyg, H });
    aktivni = st;
    st.o.tlacitko('Jak se hraje?', '', () => st.pravidla(PRAVIDLA[id])).classList.add('stpravbtn');
    const h = S.herna;
    let text = '';
    if (id !== 'pexeso' && h.hrano[id] === 0) text = 'Novou hru? Klepni dole na „Jak se hraje?“.';
    for (;;) {
      const sady = id === 'pexeso' ? sadyZapnute(S.nast) : null;
      if (sady && !sady.some(s => s.id === h.sada)) h.sada = sady[0].id;
      const v = await st.volba({ uroven: h.uroven[id], sady, sada: h.sada, dvojic: h.dvojic, text });
      if (!v) break;
      h.uroven[id] = v.uroven; if (sady) { h.sada = v.sada; h.dvojic = v.dvojic; } H.ulozit();
      st.vycisti();
      const r = await HRY[id].hra(st, { ...v, ladeni: h.ladeni[id], S, nast: S.nast, sada: SADY[v.sada] });
      if (!r || r.vysledek === 'zavreno') break;
      const odm = vyhodnot(id, r, v.uroven);
      text = '';
      if (odm.nova) setTimeout(() => !st.zavreno && st.rekni(HRY[odm.nova].najdu, 'radost', 5000), 2600);
      if (!await st.konec(r, odm)) break;
    }
    aktivni = null;
    if (!st.zavreno) st.zavri();
  }
  return { mista, hraj, odemceno, HRY, aktivni: () => aktivni };
}
