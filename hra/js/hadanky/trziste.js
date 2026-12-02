/* Tržiště: kupuješ zboží, platíš větší mincí / bankovkou. Veverka neumí počítat –
   hráčka jí ukáže, kolik má vrátit: přetáhne do misky přesně tolik drobných (odčítání). */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, tahatelny, zatres, cekej } from './zaklad.js';
import { rnd, napovedaMat } from '../ucivo.js';

function zadani(S, zbozi) {
  const velke = (+S.nast.mat.do || 1000) >= 1000;
  let cena, plati;
  if (velke) { plati = Math.random() < 0.5 ? 500 : 1000; cena = rnd(plati * 0.3, plati * 0.85 | 0); }
  else { plati = Math.random() < 0.5 ? 50 : 100; cena = rnd(plati * 0.2, plati * 0.85 | 0); }
  if (cena % 10 === 0) cena += rnd(1, 9);
  const v = plati - cena;
  const hodnoty = [1, 2, 5, 10, 20, 50, 100, 200, 500].filter(h => h < plati);
  return { op: 'odcitani', a: plati, b: cena, v, zn: `${plati} − ${cena} = ${v}`, hodnoty, zbozi };
}
const PENIZE = h => h >= 100 ? 'bankovka' : 'mince';

export async function trziste({ zbozi = 'Sirup z jitrocele' } = {}) {
  const S = ctx.S;
  const o = okno({ titul: 'Tržiště', predmet: 'matika', trida: 'htrziste' });
  const prodavac = el('div', 'tprodavac');
  prodavac.append(spriteCanvas(ctx.sprite('veverka'), 170));
  const cedule = el('div', 'tcedule');
  prodavac.append(cedule);
  const stred = el('div', 'tstred', `<div class="tplatba"><small>platíš</small><div class="tzaplaceno"></div></div>
    <div class="tmiska" data-cil="miska"><small>vracíš</small><div class="tobsah"></div></div><div class="tsoucet">0 Kč</div>`);
  const pokladna = el('div', 'tpokladna');
  o.plocha.append(prodavac, stred, pokladna);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const obsah = stred.querySelector('.tobsah'), soucet = stred.querySelector('.tsoucet');

  const penize = (h, cls = '') => el('div', `tpen ${PENIZE(h)} h${h} ${cls}`, `<b>${h}</b><small>Kč</small>`);
  let p, v = [], chyby = 0, pokus = 0;
  const prekresli = () => {
    obsah.textContent = '';
    v.sort((a, b) => b - a).forEach((h, i) => { const m = penize(h, 'tvmisce'); m.onclick = () => { v.splice(i, 1); prekresli(); }; obsah.append(m); });
    soucet.textContent = v.reduce((a, b) => a + b, 0) + ' Kč';
  };
  const nove = () => {
    p = zadani(S, zbozi); stred.querySelector('.tplatba')._test = p; v = []; pokus = 0; napov.hidden = true;
    o.zadani(`Kupuješ <b>${zbozi.toLowerCase()}</b> za <b>${p.b} Kč</b> a platíš ${PENIZE(p.a) === 'bankovka' ? 'bankovkou' : 'mincí'} <b>${p.a} Kč</b>. Veverka Oříška se zamotala v počítání – <b>nachystej jí do misky, kolik ti má vrátit.</b>`);
    cedule.innerHTML = `<span>${zbozi}</span><b>${p.b} Kč</b>`;
    const z = stred.querySelector('.tzaplaceno'); z.textContent = ''; z.append(penize(p.a));
    pokladna.textContent = '';
    for (const h of p.hodnoty) {
      const m = penize(h);
      tahatelny(m, { pusten: async () => { if (v.length >= 14) { o.bublina('Do misky se už nic nevejde.'); return false; } v.push(h); prekresli(); return true; } });
      pokladna.append(m);
    }
    prekresli();
  };
  nove();
  return new Promise(hotovy => {
    o.tlacitko('Vysypat misku', '', () => { v = []; prekresli(); });
    o.tlacitko('Vrátit', 'go', async () => {
      const R = v.reduce((a, b) => a + b, 0);
      if (!R) { o.bublina('Miska je prázdná. Přetáhni do ní mince.'); return; }
      if (R === p.v) {
        zapis('matika', 'trziste', true, '');
        o.bublina(`Oříška: Aha, ${p.zn}! Děkuju, tady máš ${zbozi.toLowerCase()}.`, 'ok', 0);
        hotovy(await hotovo(o, 'Nákup se povedl!', chyby));
        return;
      }
      chyby++; pokus++;
      zapis('matika', 'trziste', false, `${p.a} − ${p.b} = ? (vracela ${R})`);
      zatres(stred.querySelector('.tmiska'));
      o.bublina(R > p.v ? 'Oříška: To je moc! Tolik ti vracet nemám.' : 'Oříška: To je málo, to bych tě ošidila.', 'chyba');
      if (pokus === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + napovedaMat(p) + ` Nebo počítej od ${p.b} nahoru do ${p.a}.`; napov.hidden = false; }
      if (pokus >= 3) {
        napov.innerHTML = `Správně bylo <b>${p.zn}</b>. Ještě jeden nákup:`; napov.hidden = false;
        await cekej(2500); const z = napov.innerHTML; nove(); napov.innerHTML = z; napov.hidden = false;
      }
    });
  });
}
