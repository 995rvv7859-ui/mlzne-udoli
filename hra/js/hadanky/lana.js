/* Lana k balónu (matika – jednotky délky m, dm, cm a sčítání délek): koš visí na 4 lanech, každé musí měřit
   přesně tolik, kolik je napsáno na cedulce. Z kusů lana různých délek (v různých jednotkách) poskládej správnou délku. */
import { okno, hotovo, zapis, el, srdce, zatres, cekej } from './zaklad.js';
import { rnd, zamichej } from '../ucivo.js';

const tx = cm => cm % 100 === 0 ? `${cm / 100} m` : cm % 10 === 0 && Math.random() < 0.5 ? `${cm / 10} dm` : `${cm} cm`;
export async function lana({ kol = 3, titul = 'Lana ke koši', co = 'Každé lano' } = {}) {
  const o = okno({ titul, predmet: 'matika', trida: 'hlana' });
  o.zadani(co + ' musí měřit přesně tolik, kolik je na cedulce. <b>Klepni na kusy lana, které dohromady dají správnou délku.</b>');
  const stred = el('div', 'lstred'); o.plocha.append(stred);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  let chyby = 0;
  for (let i = 0; i < kol; i++) {
    const cil = rnd(2, 5) * 100;                       // 2–5 m
    const a = rnd(3, cil / 10 - 3) * 10, b = cil - a;   // dva kusy dávají cíl
    const rusive = [a + 10 * rnd(1, 3), Math.max(20, b - 10 * rnd(1, 2)), rnd(3, 9) * 10].filter(x => x !== a && x !== b);
    const kusy = zamichej([a, b, ...rusive.slice(0, 2)].map(cm => ({ cm, t: tx(cm) })));
    stred.innerHTML = `<div class="lcedule">Lano č. ${i + 1}: <b>${cil / 100} m</b></div><div class="lmer"><i></i><span>0 cm</span></div><div class="lkusy"></div>`;
    const mer = stred.querySelector('.lmer i'), mt = stred.querySelector('.lmer span'), kk = stred.querySelector('.lkusy');
    const vybrane = new Set();
    await new Promise(ok => {
      const prepocti = async () => {
        const s = [...vybrane].reduce((x, k) => x + k.cm, 0);
        mer.style.width = Math.min(100, s / cil * 100) + '%'; mt.textContent = s + ' cm';
        mer.parentElement.classList.toggle('pres', s > cil);
        if (s === cil) { zapis('matika', 'lana', true, ''); srdce(mer.parentElement, 3); o.bublina('Přesně! Lano je uvázané.', 'ok', 1400); await cekej(1500); ok(); }
        else if (s > cil) { chyby++; zapis('matika', 'lana', false, `cíl ${cil} cm, vybrala ${[...vybrane].map(k => k.t).join(' + ')}`); zatres(mer.parentElement);
          o.bublina(`To je moc dlouhé! Převeď všechno na centimetry: 1 m = 100 cm, 1 dm = 10 cm. Lano má ${cil / 100} m = ${cil} cm.`, 'chyba', 3600);
          if (chyby >= 2) { napov.innerHTML = `<b>Nápověda:</b> ${cil} cm = ${a} cm + ${b} cm.`; napov.hidden = false; }
          await cekej(900); vybrane.clear(); kk.querySelectorAll('.lkus').forEach(x => x.classList.remove('vyb')); prepocti(); }
      };
      for (const k of kusy) {
        const b2 = el('button', 'lkus', `<i style="width:${Math.max(30, k.cm / 5)}px"></i><b>${k.t}</b>`); b2._test = k.cm === a || k.cm === b;
        b2.onclick = () => { if (vybrane.has(k)) { vybrane.delete(k); b2.classList.remove('vyb'); } else { vybrane.add(k); b2.classList.add('vyb'); } prepocti(); };
        kk.append(b2);
      }
    });
    napov.hidden = true;
  }
  return hotovo(o, 'Koš visí na pevných lanech!', chyby);
}
