/* Důvěra (přírodověda – jak se chovat k vyděšenému zvířeti): tygřík se bojí a schovává se.
   Každé kolo vyber, co uděláš. Klidné chování → přijde blíž, prudké → couvne. Potřeba 4 kroky blíž. */
import { okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, cekej, ctx } from './zaklad.js';
import { zamichej } from '../ucivo.js';

const DOBRE = [
  ['Sednu si na zem, ať jsem malá.', 'Když jsi malá, nevypadáš nebezpečně.'],
  ['Mluvím tiše a klidně.', 'Klidný hlas zvíře uklidní.'],
  ['Počkám, až přijde sám.', 'Zvíře si musí samo zvyknout. Trpělivost!'],
  ['Natáhnu ruku hřbetem k němu, ať si ji očichá.', 'Zvířata se seznamují čichem.'],
  ['Nedívám se mu upřeně do očí.', 'Upřený pohled zvířata berou jako hrozbu.'],
  ['Položím misku a poodstoupím.', 'Jídlo a klid – tak se buduje důvěra.'],
];
const SPATNE = [
  ['Rozběhnu se k němu.', 'Rychlý pohyb zvíře vyleká!'],
  ['Radostně zakřičím.', 'Hlasité zvuky vyděšené zvíře ještě víc vyděsí.'],
  ['Chytím ho za ocas.', 'Za ocas se zvířata nikdy netahají – bolí to!'],
  ['Posvítím mu do očí baterkou.', 'Ostré světlo zvířata oslepí a vyleká.'],
  ['Zatleskám, ať se podívá.', 'Tleskání ho vyleká.'],
  ['Budu ho honit po jeskyni.', 'Honička vyděšené zvíře zažene ještě dál.'],
];

export async function duvera({ sprite, spriteOk }) {
  const o = okno({ titul: 'Vyděšený tygřík', predmet: 'priroda', trida: 'hduvera' });
  o.zadani('Tygřík se bojí. <b>Vyber, co uděláš</b>, aby ti začal věřit.');
  const draha = el('div', 'ddraha'); const tyg = el('div', 'dtyg'); tyg.append(spriteCanvas(sprite, 150));
  const ja = el('div', 'dja'); const hs = ctx.hrdinka(); if (hs) ja.append(spriteCanvas(hs, 180)); else ja.textContent = '🧒';
  draha.append(ja, tyg);
  const volby = el('div', 'dvolby');
  o.plocha.append(draha, volby);
  let blizko = 0, chyby = 0;
  const dobre = zamichej(DOBRE), spatne = zamichej(SPATNE);
  const pozice = () => { tyg.style.left = (82 - blizko * 13) + '%'; };
  pozice();
  for (let kolo = 0; blizko < 4; kolo++) {
    const nab = zamichej([dobre[kolo % dobre.length], spatne[kolo % spatne.length], spatne[(kolo + 3) % spatne.length]]);
    volby.textContent = '';
    await new Promise(ok => nab.forEach(([t, n]) => {
      const b = el('button', 'opkarta', `<b>${t}</b>`), je = DOBRE.some(d => d[0] === t); b._test = je;
      b.onclick = async () => {
        volby.querySelectorAll('button').forEach(x => x.disabled = true);
        if (je) { blizko++; zapis('priroda', 'duvera', true, ''); o.bublina(n, 'ok', 2200); srdce(tyg, 2); }
        else { chyby++; blizko = Math.max(0, blizko - 1); zapis('priroda', 'duvera', false, t); o.bublina(n, 'chyba', 2600); zatres(tyg); }
        pozice(); await cekej(1600); ok();
      };
      volby.append(b);
    }));
  }
  tyg.textContent = ''; tyg.append(spriteCanvas(spriteOk || sprite, 150));
  return hotovo(o, 'Tygřík ti věří!', chyby);
}
