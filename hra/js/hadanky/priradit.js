/* Kdo kde bydlí? – přiřazování zvíře ↔ domov / potrava / stopa (přírodověda). Obsah z rejstříku zvířat (zvirata.js),
   přednostně zvířata, která už hráčka má v Knize zvířat. Jedna karta navíc nepatří nikomu z přítomných. */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, tahatelny, cekej } from './zaklad.js';
import { zamichej, pick } from '../ucivo.js';
import { vsechna, ZVIRATA } from '../zvirata.js';
import { kresbaStopy } from '../kresby.js';

const REZIMY = {
  domov: { titul: 'Kdo kde bydlí?', zad: 'Přetáhni ke každému zvířeti <b>jeho domov</b>.', slot: 'bydlí', chyba: n => `Tady ${n} nebydlí.`, ok: 'Všichni jsou doma!' },
  potrava: { titul: 'Kdo co jí?', zad: 'Přetáhni ke každému zvířeti <b>to, co jí</b>.', slot: 'jí', chyba: n => `Tohle ${n} nejí.`, ok: 'Všichni jsou najedení!' },
  stopa: { titul: 'Čí je to stopa?', zad: 'Přetáhni ke každému zvířeti <b>jeho stopu</b>.', slot: 'stopa', chyba: n => `Tuhle stopu ${n} nedělá.`, ok: 'Stopy přečtené!' },
};
/* dvojice, které by se pletly (podobný domov / potrava) – nesmí být v jednom kole */
const PLETE = { potrava: [['jezek', 'jezevec'], ['sova', 'liska'], ['jezek', 'krtek'], ['jezevec', 'krtek'], ['veverka', 'havran']],
  domov: [['veverka', 'havran'], ['liska', 'jezevec'], ['sova', 'sykorka'], ['medved', 'liska'], ['netopyr', 'sova'], ['zaba', 'kachna'], ['kapr', 'zaba']], stopa: [] };
const NAPOVEDA = {
  stopa: 'Kočkovité šelmy nemají otisky drápů. Psovité (liška) mají drápky a oválnou stopu. Zajíc má dlouhé zadní tlapy, kachna plovací blánu.',
  potrava: 'Býložravci jedí rostliny, masožravci jiná zvířata, hmyzožravci hmyz a červy.',
  domov: 'Kdo plave, bydlí u vody. Kdo šplhá, bydlí na stromě. Kdo hrabe, má noru.',
};

const POLE = { domov: 'domov', potrava: 'jidlo', stopa: 'stopa' };   // rezim → pole v rejstříku
const hodnota = (z, rezim) => z[POLE[rezim]];

function vyber(S, rezim, n, chci) {
  const zname = id => S.kniha[id] || (S.nalepky || []).some(x => x.z === id);
  let pool = vsechna().filter(z => hodnota(z, rezim));
  if (rezim === 'stopa') pool = pool.filter(z => z.id !== 'tygr' || S.tyg);
  const plete = (a, b) => PLETE[rezim].some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const vybrane = [];
  const pridej = z => { if (vybrane.length < n + 1 && !vybrane.includes(z) && !vybrane.some(v => plete(v.id, z.id) || hodnota(v, rezim) === hodnota(z, rezim))) vybrane.push(z); };
  if (chci) { const z = pool.find(x => x.id === chci); if (z) pridej(z); }
  for (const z of zamichej(pool.filter(z => zname(z.id)))) pridej(z);
  for (const z of zamichej(pool)) pridej(z);
  return { zvirata: vybrane.slice(0, n), navic: vybrane[n] };
}

export function obrazekZvirete(z, vyska) {
  const s = z.sp && ctx.sprite(z.sp);
  return s ? spriteCanvas(s, vyska) : el('span', 'pem', z.em);
}

export async function priradit({ rezim, zvire } = {}) {
  const S = ctx.S;
  rezim = REZIMY[rezim] ? rezim : pick(Object.keys(REZIMY));
  const R = REZIMY[rezim];
  const o = okno({ titul: R.titul, predmet: 'priroda', trida: 'hpriradit' });
  o.zadani(R.zad);
  const { zvirata, navic } = vyber(S, rezim, 3, zvire);
  const nahore = el('div', 'pzvirata'), dole = el('div', 'pkarty');
  o.plocha.append(nahore, dole);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const sloty = {};
  for (const z of zvirata) {
    const k = el('div', 'pzvire'); k.dataset.cil = z.id;
    k.append(obrazekZvirete(z, 96), el('b', '', z.n));
    const s = el('div', 'pslot ' + rezim, `<small>${R.slot}</small>`); k.append(s); sloty[z.id] = s;
    nahore.append(k);
  }
  let zbyva = zvirata.length, chyby = 0;
  return new Promise(hotovy => {
    for (const z of zamichej([...zvirata, navic].filter(Boolean))) {
      const k = el('div', 'pkarta ' + rezim);
      if (rezim === 'stopa') k.append(kresbaStopy(z.stopa, 86)); else k.append(el('span', '', hodnota(z, rezim)));
      if (zvirata.includes(z)) k._test = true;
      tahatelny(k, {
        pusten: async cil => {
          const id = cil.dataset.cil, cilZ = zvirata.find(x => x.id === id); if (!cilZ) return false;
          if (z.id === id && !sloty[id].dataset.plno) {
            const slot = sloty[id]; slot.dataset.plno = 1; slot.textContent = '';
            k.dataset.zamceno = 1; k.classList.add('pusazena'); slot.append(k);
            zapis('priroda', 'priradit', true, '');
            if (ZVIRATA[id]) ctx.nalepka?.(id, rezim === 'potrava' ? 'jidlo' : rezim);
            srdce(cil, 3); zbyva--;
            if (!zbyva) {
              await cekej(400);
              if (navic) o.bublina(`Jedna karta zbyla: ${rezim === 'stopa' ? 'stopa' : `„${hodnota(navic, rezim)}“`} patří zvířeti ${navic.n}.`, 'ok', 0);
              hotovy(await hotovo(o, R.ok, chyby));
            }
            return true;
          }
          chyby++;
          zapis('priroda', 'priradit', false, `${rezim}: ${rezim === 'stopa' ? 'stopa ' + z.n : hodnota(z, rezim)} → ${cilZ.n}`);
          zatres(cil); o.bublina(R.chyba(cilZ.n), 'chyba');
          if (chyby >= 2) { napov.innerHTML = '<b>Nápověda:</b> ' + NAPOVEDA[rezim]; napov.hidden = false; }
          return false;
        },
      });
      dole.append(k);
    }
  });
}
