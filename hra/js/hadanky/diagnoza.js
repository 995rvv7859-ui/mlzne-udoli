/* Diagnóza: pacient řekne, co ho trápí; hráčka přetáhne na pacienta správnou věc (přírodověda). */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, tahatelny, cekej } from './zaklad.js';
import { diagnoza as otazka, zamichej } from '../ucivo.js';

export async function diagnoza({ zvire, jmeno, koho, banka, titul, zadani, mech = 'diagnoza' }) {
  const S = ctx.S;
  const o = okno({ titul: titul || 'Diagnóza', predmet: 'priroda', trida: 'hdiagnoza' });
  o.zadani(zadani || `Než podáš lék, zjisti, co ${koho || 'pacienta'} trápí. <b>Přetáhni správnou věc na pacienta.</b>`);
  const pac = el('div', 'hpacient dcil'); pac.dataset.cil = 'pacient';
  pac.append(spriteCanvas(ctx.sprite(zvire), 210)); pac.append(el('div', 'hjmeno', jmeno));
  const rec = el('div', 'drec');
  const levy = el('div', 'dlevy'); levy.append(rec, pac);
  const karty = el('div', 'dkarty');
  o.plocha.append(levy, karty);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);

  let chyby = 0, pokus = 0, q;
  return new Promise(hotovy => {
    const nove = (bez) => {
      const pred = q; do q = banka ? banka[Math.random() * banka.length | 0] : otazka(S.nast, zvire); while ((!banka || banka.length > 1) && bez && q === pred);
      pokus = 0; napov.hidden = true;
      rec.textContent = q.q; karty.textContent = '';
      for (const t of zamichej(q.o)) {
        const k = el('div', 'dkarta', `<span>${t}</span>`);
        k._test = t === q.o[0];
        tahatelny(k, {
          pusten: async () => {
            if (t === q.o[0]) {
              k.dataset.zamceno = 1; k.classList.add('dspravne');
              zapis('priroda', mech, true, '');
              srdce(pac, 7); o.bublina(q.n, 'ok', 0);
              karty.querySelectorAll('.dkarta').forEach(x => x.dataset.zamceno = 1);
              await cekej(900);
              hotovy(await hotovo(o, 'Správná diagnóza!', chyby));
              return true;
            }
            chyby++; pokus++;
            zapis('priroda', mech, false, `${q.q} (vybrala: ${t})`);
            zatres(pac); o.bublina('Hm, to asi ne… Zkus jinou.', 'chyba');
            k.classList.add('dspatne'); k.dataset.zamceno = 1;
            if (pokus >= 2) { napov.innerHTML = `<b>Nápověda:</b> ${q.n}`; napov.hidden = false; }
            return false;
          },
        });
        karty.append(k);
      }
    };
    nove();
  });
}
