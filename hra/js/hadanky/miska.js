/* Miska pro tygříka (přírodověda – masožravec, co zvířatům škodí): přetáhni do misky jen to, co tygří mládě smí jíst.
   Ostatní patří do koše „Tohle ne“. Každé jídlo má vysvětlení. kratka = krmení na mapě (méně karet). */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, tahatelny, cekej } from './zaklad.js';
import { zamichej } from '../ucivo.js';

const JIDLA = [
  { t: '🥩 maso', ok: true, n: 'Tygr je masožravec – maso je pro něj to pravé.' },
  { t: '🐟 ryba', ok: true, n: 'Tygři umí plavat a rybu si rádi chytí.' },
  { t: '🍗 kuřecí', ok: true, n: 'Kuřecí maso tygříkovi chutná.' },
  { t: '🥚 vajíčko', ok: true, n: 'Vajíčko kočkovité šelmy občas snědí.' },
  { t: '🍫 čokoláda', ok: false, n: 'Čokoláda je pro kočky a psy jedovatá!' },
  { t: '🧅 cibule', ok: false, n: 'Cibule kočkovitým šelmám škodí.' },
  { t: '🥕 mrkev', ok: false, n: 'Mrkev tygr nejí – je to masožravec, ne býložravec.' },
  { t: '🫐 borůvky', ok: false, n: 'Borůvky jsou pro medvěda a ptáky. Tygr jí maso.' },
  { t: '🍬 bonbon', ok: false, n: 'Sladkosti zvířatům nepatří, kazí jim zuby i bříško.' },
  { t: '🟣 lektvar z bedny', ok: false, n: 'Cizí léky a lektvary zvířatům nikdy nedáváme!' },
];

export async function miska({ jmeno = 'tygřík', sprite, kratka = false } = {}) {
  const o = okno({ titul: 'Miska pro ' + jmeno, predmet: 'priroda', trida: 'hmiska' });
  o.zadani(`Co smí jíst tygří mládě? <b>Do misky dej jen to, co tygr jí.</b> Ostatní do koše.`);
  const lev = el('div', 'mlevy'); if (sprite) lev.append(spriteCanvas(sprite, 190));
  const misa = el('div', 'mmisa', '<b>Miska</b>'); misa.dataset.cil = 'ano';
  const kos = el('div', 'mkos', '<b>Tohle ne</b>'); kos.dataset.cil = 'ne';
  const cile = el('div', 'mcile'); cile.append(misa, kos); lev.append(cile);
  const karty = el('div', 'mkarty');
  o.plocha.append(lev, karty);
  const vyber = kratka ? [...zamichej(JIDLA.filter(j => j.ok)).slice(0, 2), ...zamichej(JIDLA.filter(j => !j.ok)).slice(0, 2)] : [...JIDLA.filter(j => j.ok).slice(0, 3), ...zamichej(JIDLA.filter(j => !j.ok)).slice(0, 4)];
  let zbyva = vyber.length, chyby = 0;
  return new Promise(hotovy => {
    for (const j of zamichej(vyber)) {
      const k = el('div', 'mkarta', j.t); k._test = j.ok ? 'ano' : 'ne';
      tahatelny(k, {
        pusten: async cil => {
          const ano = cil.dataset.cil === 'ano';
          if (ano === j.ok) {
            k.dataset.zamceno = 1; k.classList.add('mhotovo'); cil.append(k); zbyva--;
            zapis('priroda', 'miska', true, ''); o.bublina(j.n, 'ok', 2400); if (ano) srdce(misa, 2);
            if (!zbyva) { await cekej(1600); hotovy(await hotovo(o, 'Mňam! Tygřík se najedl.', chyby)); }
            return true;
          }
          chyby++; zatres(cil); zapis('priroda', 'miska', false, `${j.t} → ${ano ? 'miska' : 'koš'}`);
          o.bublina(j.n, 'chyba', 3000);
          return false;
        },
      });
      karty.append(k);
    }
  });
}
