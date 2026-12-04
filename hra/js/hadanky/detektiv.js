/* Detektiv (logika – vylučovací metoda, čtení): nahoře podezřelí s tím, co o sobě řekli (z výpovědí),
   dole karty „Co víme o M.“. Přetáhni na podezřelého kartu, která dokazuje, že to NEMŮŽE být on.
   Karta, která s jeho výpovědí nesouvisí, se vrátí. Každý podezřelý dostane razítko NEVINNÝ. */
import { okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, tahatelny, cekej } from './zaklad.js';
import { zamichej } from '../ucivo.js';

/* podezreli: [{ id, jmeno, sprite, fakty: { klic: 'co řekl' } }], karty: [{ id, text }] (karta bez faktu u nikoho = rušivá) */
/* Sever (fáze G3): titul, kdo ('M.' / 'zloději'), konec, napoveda */
const NAPOVEDA = '<b>Nápověda:</b> Hledej dvojice, které si odporují: velikost bot ↔ jaké boty nosí, kde byl v noci ↔ kde byl M., balón ↔ strach z výšek, lektvary ↔ čím léčí.';
export async function detektiv({ podezreli, karty, titul = 'Kdo je M.?', kdo = 'M.', konec = 'Nikdo z nich to nebyl! M. je někdo úplně cizí…', hotovoText = 'Všichni tři jsou nevinní!', napoveda = NAPOVEDA }) {
  const o = okno({ titul, predmet: 'cestina', trida: 'hdetektiv' });
  o.zadani('Přetáhni na každého podezřelého <b>kartu, která dokazuje, že to nebyl on</b>. Porovnej ji s tím, co řekl.');
  const nahore = el('div', 'dpod'), dole = el('div', 'dkartyM');
  o.plocha.append(nahore, dole);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  for (const p of podezreli) {
    const k = el('div', 'dpodezrely'); k.dataset.cil = p.id;
    k.append(spriteCanvas(p.sprite, 96), el('b', '', p.jmeno), el('ul', '', Object.values(p.fakty).map(f => `<li>${f}</li>`).join('')));
    k._test = Object.keys(p.fakty);
    nahore.append(k);
  }
  let zbyva = podezreli.length, chyby = 0;
  return new Promise(hotovy => {
    for (const c of zamichej(karty)) {
      const k = el('div', 'dkarta1', `<small>Víme o ${kdo}:</small><b>${c.text}</b>`); k._test = c.id;
      tahatelny(k, {
        pusten: async cil => {
          const p = podezreli.find(x => x.id === cil.dataset.cil);
          if (!p || cil.classList.contains('nevinny')) return false;
          if (p.fakty[c.id]) {
            cil.classList.add('nevinny'); cil.append(el('div', 'drazitko', 'NEVINNÝ'));
            cil.querySelectorAll('li').forEach(li => { if (li.textContent === p.fakty[c.id]) li.classList.add('dukaz'); });
            zapis('cestina', 'detektiv', true, ''); srdce(cil, 3, '✔'); zbyva--;
            o.bublina(`${c.text} – ale ${p.jmeno}: „${p.fakty[c.id]}“ To nesedí, takže to není ${p.jmeno}!`, 'ok', 3600);
            if (!zbyva) { await cekej(2600); o.bublina(konec, 'ok', 0); hotovy(await hotovo(o, hotovoText, chyby)); }
            return false;   // karta se vrátí – může se hodit i u dalšího podezřelého
          }
          chyby++; zatres(cil);
          zapis('cestina', 'detektiv', false, `${c.text} → ${p.jmeno}`);
          o.bublina(`Tohle ${p.jmeno} nevyvrací. Najdi v jeho výpovědi, co s kartou nesouhlasí.`, 'chyba', 3200);
          if (chyby >= 3) { napov.innerHTML = napoveda; napov.hidden = false; }
          return false;
        },
      });
      dole.append(k);
    }
  });
}
