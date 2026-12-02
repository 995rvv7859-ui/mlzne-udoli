/* Jméno pro tygříka (čeština – vlastní jména píšeme s velkým písmenem). Vybere se z návrhů, nebo se napíše.
   Návrhy jsou schválně s malým písmenem – hráčka musí opravit první písmeno. */
import { okno, hotovo, zapis, el, spriteCanvas, srdce, zatres } from './zaklad.js';

const NAVRHY = ['rádža', 'sněhulák', 'pruhoun', 'bambi'];
export async function jmeno({ sprite }) {
  const o = okno({ titul: 'Jak se bude jmenovat?', predmet: 'cestina', trida: 'hjmenot' });
  o.zadani('Tygřík zapomněl, jak mu doma říkali. Vymysli mu jméno – <b>a napiš ho správně!</b>');
  const lev = el('div', ''); lev.append(spriteCanvas(sprite, 220));
  const prava = el('div', 'jprava');
  const pole = el('input', 'jpole'); pole.maxLength = 12; pole.placeholder = 'Napiš jméno'; pole.autocomplete = 'off';
  const navrhy = el('div', 'jnavrhy', '<small>Nebo vezmi návrh (pozor na první písmeno):</small>');
  for (const n of NAVRHY) { const b = el('button', 'btn', n); b.onclick = () => { pole.value = n; pole.focus(); }; navrhy.append(b); }
  prava.append(pole, navrhy);
  o.plocha.append(lev, prava);
  let chyby = 0;
  return new Promise(hotovy => {
    const ok = o.tlacitko('Hotovo', 'go', async () => {
      const v = pole.value.trim();
      if (v.length < 2) { o.bublina('Napiš aspoň dvě písmena.', 'chyba'); return; }
      if (v[0] !== v[0].toLocaleUpperCase('cs') || v[0] === v[0].toLocaleLowerCase('cs')) {
        chyby++; zatres(pole); zapis('cestina', 'jmeno', false, v);
        o.bublina('Jméno je vlastní jméno – píšeme ho s <b>velkým písmenem</b>!', 'chyba', 3200); return;
      }
      zapis('cestina', 'jmeno', true, ''); srdce(pole, 4); ok.disabled = true;
      const r = await hotovo(o, `Ahoj, ${v}!`, chyby); hotovy({ ...r, jmeno: v });
    });
    pole._test = 'Rádža';
  });
}
