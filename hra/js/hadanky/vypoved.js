/* Výpověď podezřelého (čeština – čtení s porozuměním): text výpovědi, k němu otázky.
   Odpověď se nevybírá z možností, ale NAJDE V TEXTU – klepnutím na správnou větu. Po 2. chybě se věta zvýrazní. */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, cekej } from './zaklad.js';

export async function vypoved({ jmeno, sprite, vety, otazky, titul = 'Výpověď', nadpis, radky = false }) {   // nadpis/radky: deník a zápisník (každý zápis na nový řádek)
  const o = okno({ titul: `${titul} – ${jmeno}`, predmet: 'cestina', trida: 'hcteni hvypoved' });
  const kniha = el('div', 'ckniha vypis' + (radky ? ' vradky' : ''), `<h3>${nadpis || jmeno + ' vypovídá:'}</h3><p>${vety.map((v, i) => `<span class="vveta" data-v="${i}">${v}</span>`).join(' ')}</p>`);
  if (sprite) kniha.prepend(spriteCanvas(sprite, 110, 'cobr'));
  const prava = el('div', 'cprava'), otazka = el('div', 'cotazka'), krok = el('div', 'ckrok'), rada = el('p', 'vrada', 'Klepni v textu na větu, kde je odpověď.');
  prava.append(krok, otazka, rada);
  o.plocha.append(kniha, prava);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  o.zadani('Přečti si pozorně, co říká. Pak <b>najdi v textu</b> odpověď na otázku.');
  let chyby = 0;
  const spany = [...kniha.querySelectorAll('.vveta')];
  for (let i = 0; i < otazky.length; i++) {
    const q = otazky[i], dobre = [].concat(q.s);
    krok.innerHTML = otazky.map((_, j) => `<i class="${j < i ? 'ok' : j === i ? 'tu' : ''}"></i>`).join('');
    otazka.innerHTML = q.q; napov.hidden = true;
    spany.forEach((s, j) => { s.classList.remove('svit', 'spatne'); s._test = dobre.includes(j); });
    await new Promise(ok => {
      let pokus = 0;
      spany.forEach((s, j) => s.onclick = async () => {
        if (s.classList.contains('nasel')) { if (dobre.includes(j)) return; }
        if (dobre.includes(j)) {
          zapis('cestina', 'vypoved', true, ''); s.classList.add('nasel', 'svit'); srdce(s, 3, '🔎');
          o.bublina(q.ok || 'Ano, tady to je!', 'ok', 1400);
          spany.forEach(x => x.onclick = null); await cekej(1500); s.classList.remove('svit'); ok(); return;
        }
        chyby++; pokus++; zapis('cestina', 'vypoved', false, `${jmeno}: ${q.q} → „${vety[j]}“`); zatres(s); s.classList.add('spatne');
        o.bublina('Tahle věta o tom nemluví. Čti dál.', 'chyba');
        if (pokus >= 2) { spany[dobre[0]].classList.add('svit'); napov.innerHTML = '<b>Nápověda:</b> odpověď je ve zvýrazněné větě.'; napov.hidden = false; }
      });
    });
  }
  krok.innerHTML = otazky.map(() => '<i class="ok"></i>').join('');
  return hotovo(o, 'Výpověď je v zápisníku!', chyby);
}
