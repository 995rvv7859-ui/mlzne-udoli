/* Savci, ptáci, plazi… – třídění živočichů do košíků (přírodověda 4. třída: obratlovci, stavba těla, potrava).
   režim 'trida'  – savci / ptáci / plazi / obojživelníci (podle znaků: srst, peří, šupiny, vlhká kůže),
   režim 'strava' – býložravci / masožravci / všežravci (hmyzožravci patří k masožravcům – jedí drobné živočichy).
   Zvířata z Knihy zvířat zatříděná správně → nálepka „Skupina“. */
import { ctx, okno, hotovo, zapis, el, srdce, zatres, tahatelny, cekej } from './zaklad.js';
import { zamichej, pick } from '../ucivo.js';
import { vsechna, TRIDY, STRAVA, ZVIRATA } from '../zvirata.js';
import { obrazekZvirete } from './priradit.js';

const KOSE = {
  trida: { titul: 'Savci, ptáci, plazi', zad: 'Roztřiď zvířata do skupin. <b>Přetáhni každé do správného košíku.</b>',
    kose: ['savec', 'ptak', 'plaz', 'obojzivelnik'], klic: z => z.trida, nazev: k => TRIDY[k].mn, znak: k => TRIDY[k].znak, em: k => TRIDY[k].em },
  strava: { titul: 'Kdo co jí?', zad: 'Roztřiď zvířata podle toho, co jedí. <b>Přetáhni každé do správného košíku.</b>',
    kose: ['bylozravec', 'masozravec', 'vsezravec'], klic: z => z.strava === 'hmyzozravec' ? 'masozravec' : z.strava,
    nazev: k => STRAVA[k].n.replace(/ec$/, 'ci'), znak: k => STRAVA[k].znak, em: k => ({ bylozravec: '🌿', masozravec: '🥩', vsezravec: '🍎' })[k] },
};

function vyber(S, K) {
  const zname = id => S.kniha[id] || (S.nalepky || []).some(x => x.z === id);
  const pool = vsechna().filter(z => K.kose.includes(K.klic(z)) && (z.id !== 'tygr' || S.tyg));
  const r = [];
  for (const k of K.kose) {   // z každého košíku 1–2 zvířata, přednostně známá
    const v = zamichej(pool.filter(z => K.klic(z) === k)).sort((a, b) => (zname(b.id) ? 1 : 0) - (zname(a.id) ? 1 : 0));
    r.push(...v.slice(0, k === 'obojzivelnik' ? 1 : 2));
  }
  if (K === KOSE.trida && !r.some(z => z.id === 'netopyr')) { const n = pool.find(z => z.id === 'netopyr'); r.pop(); r.push(n); }   // netopýr = chyták (savec, který létá)
  return zamichej(r);
}

export async function trideni({ rezim } = {}) {
  const S = ctx.S;
  const K = KOSE[rezim] || KOSE[pick(['trida', 'trida', 'strava'])];
  const o = okno({ titul: K.titul, predmet: 'priroda', trida: 'htrideni' });
  o.zadani(K.zad);
  const kose = el('div', 'tkose'), dole = el('div', 'tkarty');
  o.plocha.append(kose, dole);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const vnitrek = {};
  for (const k of K.kose) {
    const b = el('div', 'tkos'); b.dataset.cil = k;
    b.append(el('div', 'tkhl', `<span>${K.em(k)}</span><b>${K.nazev(k)}</b><small>${K.znak(k)}</small>`));
    vnitrek[k] = el('div', 'tkin'); b.append(vnitrek[k]); kose.append(b);
  }
  const zv = vyber(S, K);
  let zbyva = zv.length, chyby = 0;
  return new Promise(hotovy => {
    for (const z of zv) {
      const k = el('div', 'tkarta'); k.append(obrazekZvirete(z, 62), el('b', '', z.n));
      k._test = K.klic(z);
      let spatne = 0;
      tahatelny(k, {
        pusten: async cil => {
          const kos = cil.dataset.cil; if (!K.kose.includes(kos)) return false;
          if (K.klic(z) === kos) {
            k.dataset.zamceno = 1; k.classList.add('tusazena'); vnitrek[kos].append(k);
            zapis('priroda', 'trideni', true, '');
            if (ZVIRATA[z.id] && !spatne) ctx.nalepka?.(z.id, 'trida');
            srdce(cil, 3); zbyva--;
            if (z.id === 'netopyr' && K === KOSE.trida) o.bublina('Ano! Netopýr létá, ale je to savec – má srst a mláďata pijí mléko.', 'ok', 3200);
            if (!zbyva) { await cekej(600); hotovy(await hotovo(o, 'Všechna zvířata jsou zatříděná!', chyby)); }
            return true;
          }
          chyby++; spatne++;
          zapis('priroda', 'trideni', false, `${z.n} → ${K.nazev(kos)}`);
          zatres(cil);
          const sp = K.klic(z);
          o.bublina(spatne >= 2 ? `${z.n[0].toUpperCase() + z.n.slice(1)}: ${K === KOSE.trida ? TRIDY[sp].znak : 'jí ' + z.jidlo} → ${K.nazev(sp)}.` : `${z.n[0].toUpperCase() + z.n.slice(1)} sem nepatří. Podívej se na znaky pod názvem košíku.`, 'chyba', 3200);
          if (chyby >= 3 && K === KOSE.strava) { napov.innerHTML = '<b>Nápověda:</b> Hmyz a červi jsou také živočichové – kdo je jí, řadíme ho k masožravcům.'; napov.hidden = false; }
          return false;
        },
      });
      dole.append(k);
    }
  });
}
