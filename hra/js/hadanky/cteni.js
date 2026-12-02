/* Čtení s porozuměním (čeština): krátký text o zvířeti zůstává otevřený, k němu 3 úkoly
   (pravdivá věta, doplň slovo, otázka). Po 2. chybě se v textu zvýrazní věta s odpovědí.
   Správně → zápis do Knihy zvířat. */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, cekej } from './zaklad.js';
import { zamichej } from '../ucivo.js';
import { TEXTY } from '../texty.js';

export async function cteni({ zvire }) {
  const T = TEXTY[zvire];
  const o = okno({ titul: 'Knihovna – ' + T.n, predmet: 'cestina', trida: 'hcteni' });
  const kniha = el('div', 'ckniha', `<h3>${T.titul}</h3><p>${T.text.map((v, i) => `<span data-v="${i}">${v}</span>`).join(' ')}</p>`);
  const s = ctx.sprite(zvire); if (s) { const c = spriteCanvas(s, 90, 'cobr'); kniha.prepend(c); }
  const prava = el('div', 'cprava'), otazka = el('div', 'cotazka'), volby = el('div', 'cvolby'), krok = el('div', 'ckrok');
  prava.append(krok, otazka, volby);
  o.plocha.append(kniha, prava);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  o.zadani('Přečti si text v knize. Pak odpověz – do knihy se můžeš kdykoli znovu podívat.');
  let chyby = 0;
  for (let i = 0; i < T.q.length; i++) {
    const q = T.q[i];
    krok.innerHTML = T.q.map((_, j) => `<i class="${j < i ? 'ok' : j === i ? 'tu' : ''}"></i>`).join('');
    otazka.innerHTML = q.t.replace('___', '<u>&nbsp;?&nbsp;</u>');
    napov.hidden = true; kniha.querySelectorAll('span').forEach(x => x.classList.remove('svit'));
    await new Promise(ok => {
      volby.textContent = ''; let pokus = 0;
      for (const j of zamichej(q.m.map((_, j) => j))) {
        const b = el('button', 'opkarta', `<b>${q.m[j]}</b>`);
        if (j === q.s) b._test = true;
        b.onclick = async () => {
          if (j === q.s) { zapis('cestina', 'cteni', true, ''); b.classList.add('ok'); kniha.querySelector(`[data-v="${q.v}"]`).classList.add('svit');
            if (q.t.includes('___')) otazka.innerHTML = q.t.replace('___', `<u>${q.m[q.s]}</u>`);
            await cekej(1400); ok(); return; }
          chyby++; pokus++; zapis('cestina', 'cteni', false, `${T.n}: ${q.t} (vybrala ${q.m[j]})`); b.classList.add('spatne'); b.disabled = true; zatres(b);
          o.bublina('Najdi to v textu a zkus to znovu.', 'chyba');
          if (pokus >= 2 || q.m.length - pokus <= 1) { kniha.querySelector(`[data-v="${q.v}"]`).classList.add('svit'); napov.innerHTML = '<b>Nápověda:</b> odpověď je ve zvýrazněné větě.'; napov.hidden = false; }
        };
        volby.append(b);
      }
    });
  }
  krok.innerHTML = T.q.map(() => '<i class="ok"></i>').join('');
  srdce(kniha, 6, '📖');
  return hotovo(o, `Zápis „${T.n}“ je v Knize zvířat!`, chyby);
}
