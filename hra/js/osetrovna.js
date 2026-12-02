/* Ošetřovna: večer (od 17:00) přijde malý pacient → příjem (nemoc + pelíšek), přespí, ráno (do 12:00) vizita s lékem ze zásoby.
   Zdravý pacient odejde a nechá dárek (mince, materiál). Kapacita 1 pelíšek, s vylepšením „pelisek“ 2. */
import { prijem, sirup, naplast, NEMOCI, MLADATA } from './hadanky/osetrovna.js';
import { kapatko } from './hadanky/kapatko.js';
import { pick } from './ucivo.js';

export const LEKY = { sirup: 'sirup z jitrocele', kapky: 'heřmánkové kapky', mast: 'jitrocelová mast' };
const PELISKY_XY = [[17, 86, 94], [37, 72, 80]];   // pelíšky v obrázku ošetřovny: x, spodek zvířátka, popisek (% obrázku)
const DARKY = [['drevo', 2, '2 polínka'], ['kamen', 2, '2 kameny'], ['slama', 1, 'otep slámy'], ['bylinka', 2, '2 heřmánky']];

export function vytvor(H) {
  const S = H.S;
  const kapacita = () => S.vyl.includes('pelisek') ? 2 : 1;
  const zasoba = () => { if (!S.lekarna._start) Object.assign(S.lekarna, { _start: 1, sirup: 2, kapky: 2, mast: 2 }); return S.lekarna; };
  const ceka = () => {
    if (S.min < 17 * 60 || S.osetrovna.length >= kapacita()) return null;
    if (!S.osetCeka || S.osetCeka.den !== S.den) {
      if (S.osetCeka?.prijat === S.den) return null;
      const volna = Object.keys(MLADATA).filter(z => !S.osetrovna.some(p => p.zvire === z));
      S.osetCeka = { den: S.den, zvire: pick(volna), nemoc: pick(Object.keys(NEMOCI)) };
    }
    return S.osetCeka.prijat ? null : S.osetCeka;
  };
  async function prijmout() {
    const c = ceka(); if (!c) return;
    const jmeno = MLADATA[c.zvire];
    H.pozadiHadanky('i_osetrovna');
    const v = await H.hadanka(prijem)({ zvire: c.zvire, nemoc: c.nemoc, jmeno });
    S.osetrovna.push({ zvire: c.zvire, nemoc: c.nemoc, jmeno, pelisek: v.pelisek, den: S.den });
    S.pacienti = [...new Set([...(S.pacienti || []), c.zvire])];
    c.prijat = S.den; S.osetCeka = { ...c, prijat: S.den }; H.pomohla(c.zvire); H.ulozit();
    await H.rekni(null, `${jmeno} usíná v pelíšku. Ráno, do poledne, přijď na vizitu – podáš mu ${LEKY[NEMOCI[c.nemoc].lek]}.`, [{ t: 'Dobře' }]);
  }
  async function vizita(p) {
    const lek = NEMOCI[p.nemoc].lek, z = zasoba();
    if (!(z[lek] > 0)) {
      await H.rekni(null, `V lékárničce došel ${LEKY[lek]}. ${S.stavba.faze >= 3 ? 'Vyrob ho v lékárně.' : 'Postav lékárnu – tam se léky vyrábějí.'}`, [{ t: 'Rozumím' }]);
      return;
    }
    H.pozadiHadanky('i_osetrovna');
    const arg = { zvire: p.zvire, jmeno: p.jmeno };
    if (lek === 'kapky') await H.hadanka(kapatko)(arg);
    else if (lek === 'sirup') await H.hadanka(sirup)(arg);
    else await H.hadanka(naplast)(arg);
    z[lek]--; S.osetrovna = S.osetrovna.filter(x => x !== p);
    const [k, n, t] = pick(DARKY); H.pridej(k, n); H.pridej('mince', 5);
    S.vylecenych = (S.vylecenych || 0) + 1; H.ulozit();
    await H.rekni(null, `${p.jmeno} je zdravý a hopsá domů! Na rozloučenou ti nechal ${t} a 5 mincí.`, [{ t: 'Hurá' }]);
  }
  function lekarnicka() {
    const z = zasoba();
    H.panel(`<h3>Lékárnička</h3><div class="ozasoba">${Object.entries(LEKY).map(([k, n]) => `<div><b>${z[k] || 0}×</b>${n}</div>`).join('')}</div>
      <p class="pozn">${S.stavba.faze >= 3 ? 'Nové léky vyrobíš v lékárně.' : 'Až postavíš lékárnu, budeš si léky vyrábět sama.'}</p>`);
  }
  return {
    zasoba, lekarnicka,
    pacienti: () => S.osetrovna.map((p, i) => ({ ...p, xy: PELISKY_XY[i] })),
    mista() {
      const r = [], rano = S.min < 12 * 60;
      S.osetrovna.forEach((p, i) => {
        const [x, y, ly] = PELISKY_XY[i], pripraven = p.den < S.den;
        r.push({ x: x + 6, y: ly, sp: p.zvire, spX: x, spY: y, t: p.jmeno.split(' ')[1] || p.jmeno,
          s: pripraven ? (rano ? 'Ranní vizita!' : 'Vizita je ráno (do 12:00)') : 'Spinká – vizita ráno',
          pozor: pripraven && rano, off: !(pripraven && rano), zpet: true, f: () => vizita(p) });
      });
      for (let i = S.osetrovna.length; i < kapacita(); i++) r.push({ x: PELISKY_XY[i][0] + 6, y: PELISKY_XY[i][2], t: 'Volný pelíšek', s: 'Pacienti přicházejí večer', off: true, f: () => {} });
      const c = ceka();
      if (c) r.push({ x: 62, y: 78, sp: c.zvire, spY: 70, t: 'U dveří čeká pacient', s: MLADATA[c.zvire], pozor: true, zpet: true, f: prijmout });
      r.push({ x: 86, y: 44, t: 'Lékárnička', s: 'Zásoba léků', zustan: true, f: lekarnicka });
      return r;
    },
  };
}
