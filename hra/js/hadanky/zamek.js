/* Zámek na bráně: tři kolečka uprostřed vyjmenovaných slov. Otáčením se nastaví i / í / y / ý, pak „Odemknout“. */
import { zvuk } from '../zvuk.js';
import { ctx, okno, hotovo, zapis, el, zatres, cekej } from './zaklad.js';
import { vyjmenovana } from '../ucivo.js';

const PISMENA = ['i', 'í', 'y', 'ý'];
const N = 3;

export async function zamek() {
  const S = ctx.S;
  const o = okno({ titul: 'Zámek na bráně', predmet: 'cestina', trida: 'hzamek' });
  o.zadani('Brána má zámek se třemi kolečky. <b>Otoč každé kolečko na správné písmeno</b> (klepnutím) a zkus odemknout.');
  const deska = el('div', 'zdeska');
  const zamekEl = el('div', 'zzamek', '<div class="zoblouk"></div><div class="ztelo"><i></i></div>');
  const radky = el('div', 'zradky');
  deska.append(radky, zamekEl);
  o.plocha.append(deska);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);

  let slova, kol, uz, chyby = 0, pokus = 0;
  const nove = () => {
    slova = vyjmenovana(S.nast, N); deska._test = slova; kol = slova.map(() => -1); uz = slova.map(() => false); pokus = 0;
    radky.textContent = '';
    slova.forEach((w, i) => {
      const r = el('div', 'zradek');
      const k = el('button', 'zkolo', '<span>?</span>');
      k.setAttribute('aria-label', 'kolečko ' + (i + 1));
      k.onclick = () => {
        kol[i] = (kol[i] + 1) % PISMENA.length; zvuk('zamek', { odstup: 0 });
        const sp = el('span', 'znove', PISMENA[kol[i]]);
        k.querySelector('span').classList.add('zstare'); k.append(sp);
        setTimeout(() => k.querySelectorAll('.zstare').forEach(x => x.remove()), 260);
        k.classList.remove('zspatne', 'zdobre');
      };
      r.append(document.createTextNode(w.pred), el('span', 'zslovo'), document.createTextNode(w.za));
      const sl = r.querySelector('.zslovo'); sl.append(w.zac, k, w.kon);
      radky.append(r);
    });
  };
  nove();
  return new Promise(hotovy => {
    o.tlacitko('Odemknout', 'go', async () => {
      if (kol.some(x => x < 0)) { o.bublina('Nejdřív otoč všechna kolečka.'); return; }
      const kola = [...radky.querySelectorAll('.zkolo')];
      const spatne = slova.map((w, i) => PISMENA[kol[i]] !== w.spr);
      if (!spatne.some(Boolean)) {
        kola.forEach(k => k.classList.add('zdobre'));
        slova.forEach((w, i) => { if (!uz[i]) zapis('cestina', 'zamek', true, ''); });
        await cekej(300); zamekEl.classList.add('zotevreny');
        o.bublina('Cvak! Zámek povolil.', 'ok', 0);
        hotovy(await hotovo(o, 'Brána je odemčená!', chyby));
        return;
      }
      chyby++; pokus++;
      slova.forEach((w, i) => {
        if (spatne[i]) zapis('cestina', 'zamek', false, `${w.pred}${w.zac}${PISMENA[kol[i]]}${w.kon}${w.za}`);
        else if (!uz[i]) { zapis('cestina', 'zamek', true, ''); uz[i] = true; }
        if (spatne[i]) { kola[i].classList.add('zspatne'); zatres(kola[i]); } else kola[i].classList.add('zdobre');
      });
      zatres(zamekEl);
      const n = spatne.filter(Boolean).length;
      o.bublina(n === 1 ? 'Skříp! Jedno kolečko je špatně.' : `Skříp! ${n} kolečka jsou špatně.`, 'chyba');
      if (pokus >= 2) {
        napov.innerHTML = '<b>Nápověda:</b> Je to vyjmenované slovo nebo slovo příbuzné? Pak tvrdé <b>y/ý</b>. Jinak měkké <b>i/í</b>. Dlouhé ý/í poznáš, když slovo řekneš nahlas.';
        napov.hidden = false;
      }
    });
  });
}
