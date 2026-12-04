/* Stopy a potrava: přetáhni ke každému zvířeti jeho stopu a jeho potravu (přírodověda).
   Mezi stopami jsou navíc dvě divné – bota s písmenem M a obří kočičí stopa (příběh: Mrak a tygřík). */
import { napeti } from '../zvuk.js';
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, tahatelny, cekej } from './zaklad.js';
import { stopyKolo, zamichej } from '../ucivo.js';
import { kresbaStopy } from '../kresby.js';

/* Sever (fáze G3): zvirata = [{ id, nazev, sp, potrava, stopa }], divne = ['bota'], texty podle místa */
const NAPOVEDA = '<b>Nápověda:</b> Zajíc má dlouhé zadní tlapky, sova má prsty do kříže, bobr má plovací blány, ježek malé tlapky s pěti prstíky, jezevec dlouhé drápy a medvěd pět prstů skoro v řadě.';
export async function stopy({ zvirata, divne = ['bota', 'kocka'], titul = 'Stopy a potrava', zadani, botaText, konec, napoveda = NAPOVEDA } = {}) {
  const S = ctx.S;
  const o = okno({ titul, predmet: 'priroda', trida: 'hstopy' });
  o.zadani(zadani || 'Kdo tu v noci chodil? <b>Přetáhni ke každému zvířeti jeho stopu a to, co jí.</b>');
  const zv = zvirata || stopyKolo(S.nast, 3);
  const nahore = el('div', 'szvirata'), dole = el('div', 'skarty');
  o.plocha.append(nahore, dole);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);

  const sloty = {};
  for (const z of zv) {
    const k = el('div', 'szvire'); k.dataset.cil = z.id;
    k.append(spriteCanvas(ctx.sprite(z.sp || z.id), 92), el('b', '', z.nazev));
    const s1 = el('div', 'sslot', '<small>stopa</small>'), s2 = el('div', 'sslot', '<small>jí</small>');
    k.append(el('div', 'ssloty')); k.lastChild.append(s1, s2);
    sloty[z.id] = { stopa: s1, potrava: s2 };
    nahore.append(k);
  }
  const karty = zamichej([
    ...zv.map(z => ({ druh: 'stopa', z: z.id, kresba: z.stopa || z.id })),
    ...divne.map(k => ({ druh: 'stopa', z: null, kresba: k })),
    ...zv.map(z => ({ druh: 'potrava', z: z.id, text: z.potrava })),
  ]);
  let zbyva = zv.length * 2, chyby = 0, botaVidena = false;
  return new Promise(hotovy => {
    for (const c of karty) {
      const k = el('div', 'skarta ' + c.druh); k._test = c.z;
      if (c.kresba) k.append(kresbaStopy(c.kresba, 74)); else k.append(el('span', '', c.text));
      tahatelny(k, {
        pusten: async cil => {
          const id = cil.dataset.cil;
          if (!c.z) {
            if (c.kresba === 'kocka') o.bublina('Obří kočičí stopa – kulaté prsty, žádné drápy! Takové zvíře v údolí nežije.', '', 3600);
            else { o.bublina(botaText || 'Tahle stopa nepatří žádnému zvířeti! Je to bota… s písmenem M?', '', 3600); botaVidena = true; napeti('stopy'); }
            k.classList.add('sdivna'); return false;
          }
          if (c.z === id && !sloty[id][c.druh].dataset.plno) {
            const slot = sloty[id][c.druh]; slot.dataset.plno = 1; slot.textContent = '';
            k.dataset.zamceno = 1; k.classList.add('susazena'); slot.append(k);
            zapis('priroda', 'stopy', true, '');
            if (c.druh === 'stopa') ctx.nalepka?.(id, 'stopa');
            srdce(cil, 3); zbyva--;
            if (!zbyva) {
              await cekej(500);
              o.bublina(botaVidena ? 'Všechno sedí! Jen ta bota s M sem nepatří…' : 'Všechno sedí! Ale počkej – jedna stopa je bota s písmenem M!', 'ok', 0);
              dole.querySelectorAll('.skarta').forEach(x => x.classList.add('sdivna'));
              hotovy(await hotovo(o, konec || 'Stopy přečtené!', chyby));
            }
            return true;
          }
          chyby++;
          const nz = zv.find(z => z.id === id)?.nazev;
          zapis('priroda', 'stopy', false, c.druh === 'stopa' ? `stopa (${zv.find(z => z.id === c.z).nazev}) → ${nz}` : `${c.text} → ${nz}`);
          zatres(cil); o.bublina(c.druh === 'stopa' ? `To není stopa, kterou dělá ${nz}.` : `Tohle ${nz} nejí.`, 'chyba');
          if (chyby >= 3) {
            napov.innerHTML = napoveda;
            napov.hidden = false;
          }
          return false;
        },
      });
      dole.append(k);
    }
  });
}
