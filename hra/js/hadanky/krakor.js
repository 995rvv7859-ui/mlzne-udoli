/* Krákorova sbírka (matika – porovnávání čísel): havran vrátí ukradenou věc, když mu pomůžeš seřadit
   jeho lesklé poklady. Mezi dvě hromádky dáš znak <, > nebo =. Rozsah podle nastavení (do 100 / do 1000). */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, cekej } from './zaklad.js';
import { rnd, pick } from '../ucivo.js';

export async function krakor({ vec = 'věc' } = {}) {
  const S = ctx.S, max = +(S.nast.mat.do || 1000) >= 1000 ? 999 : 100;
  const o = okno({ titul: 'Krákorova sbírka', predmet: 'matika', trida: 'hkrakor' });
  o.zadani(`Krá! Vrátím ti ${vec}, když mi řekneš, kde mám <b>víc lesklých knoflíků</b>. Dej mezi hromádky znak.`);
  const s = ctx.sprite('krakor'); if (s) o.plocha.append(spriteCanvas(s, 150, 'krobr'));
  const stred = el('div', 'krstred'); o.plocha.append(stred);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  let chyby = 0;
  const kolo = () => {
    let a = rnd(10, max), b;
    const typ = pick(['blizko', 'blizko', 'rovno', 'jinak']);
    if (typ === 'rovno') b = a;
    else if (typ === 'blizko' && a > 20) { const d = String(a).split(''); [d[d.length - 1], d[d.length - 2]] = [d[d.length - 2], d[d.length - 1]]; b = +d.join(''); if (b === a || b < 10) b = a + rnd(1, 9); }
    else b = rnd(10, max);
    return [a, b];
  };
  for (let i = 0; i < 3; i++) {
    const [a, b] = kolo(), spr = a < b ? '<' : a > b ? '>' : '=';
    stred.innerHTML = `<div class="krhrom"><span>🔘</span><b>${a}</b></div><div class="krznak" data-z>?</div><div class="krhrom"><span>🔘</span><b>${b}</b></div>`;
    const tl = el('div', 'krtlacitka'); stred.append(tl);
    await new Promise(ok => {
      let pokus = 0;
      for (const z of ['<', '=', '>']) {
        const t = el('button', 'btn krz', z); t._test = z === spr;
        t.onclick = async () => {
          if (z === spr) { stred.querySelector('[data-z]').textContent = z; stred.querySelector('[data-z]').classList.add('ok'); zapis('matika', 'krakor', true, ''); srdce(t, 2, '✨'); tl.remove(); await cekej(1100); ok(); return; }
          chyby++; pokus++; zatres(t); zapis('matika', 'krakor', false, `${a} ? ${b} (dala ${z})`);
          o.bublina('Krá-krá! Tak to není. Porovnej nejdřív stovky, pak desítky, pak jednotky.', 'chyba');
          if (pokus >= 2) { napov.innerHTML = `<b>Nápověda:</b> Zobáček znaku míří k menšímu číslu. ${a} ${spr} ${b}`; napov.hidden = false; }
        };
        tl.append(t);
      }
    });
    napov.hidden = true;
  }
  return hotovo(o, `Krákor ti vrátil ${vec}!`, chyby);
}
