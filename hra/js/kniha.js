/* Knihovna (čtení → nálepky) a Kniha zvířat: encyklopedie, kterou hráčka plní.
   Každý nový údaj přijde jako nálepka (S.nalepky) a hráčka ji přetáhne na správné políčko stránky (třídění informací).
   Stav: S.kniha[id] = { den, pole: { jidlo: den, … } }, S.nalepky = [{ z, p }]. Údaje a zdroje políček: zvirata.js. */
import { cteni } from './hadanky/cteni.js';
import { TEXTY } from './texty.js';
import { ZVIRATA, POLE, TRIDY, STRAVA, AKTIVNI } from './zvirata.js';
import { spriteCanvas, tahatelny, el, srdce, zatres, zapis } from './hadanky/zaklad.js';
import { kresbaStopy } from './kresby.js';

const $ = id => document.getElementById(id);
const VZDY = ['jezek', 'liska'];

/* políčka, která má zvíře na stránce, a čím se plní (zvíře bez domova na mapě: domov a zajímavost z knihovny) */
export function policka(z) {
  const Z = ZVIRATA[z], r = {};
  for (const [p, P] of Object.entries(POLE)) {
    if (p === 'stopa' && !Z.pole.stopa) continue;
    r[p] = !Z.domov && (P.zdroj === 'domov') ? 'cteni' : P.zdroj;
  }
  return r;
}
/* text nálepky / vyplněného políčka */
export function hodnota(z, p) {
  const Z = ZVIRATA[z];
  if (p === 'aktivni') return AKTIVNI[Z.pole.aktivni];
  if (p === 'trida') return `${TRIDY[Z.trida].n} · ${STRAVA[Z.strava].n}`;
  return Z.pole[p];
}

export function vytvor(H) {
  const S = H.S;
  S.nalepky ||= [];
  /* stará podoba: S.kniha[id] = den přečtení → přečtená pole z knihovny */
  for (const [k, v] of Object.entries(S.kniha)) if (typeof v === 'number') {
    if (!ZVIRATA[k]) { delete S.kniha[k]; continue; }
    S.kniha[k] = { den: v, pole: Object.fromEntries(Object.entries(policka(k)).filter(([, zd]) => zd === 'cteni').map(([p]) => [p, v])) };
  }
  const zapsano = (z, p) => !!S.kniha[z]?.pole[p];
  const ceka = (z, p) => S.nalepky.some(n => n.z === z && n.p === p);
  const zname = z => !!S.kniha[z] || S.nalepky.some(n => n.z === z);
  const dostupne = () => Object.keys(TEXTY).filter(k => VZDY.includes(k) || S.q[k] != null || (S.pacienti || []).includes(k)
    || (k === 'tygr' && S.tyg) || (k === 'havran' && S.p.komiksy.includes('balon')) || (k === 'medved' && S.p.vypovedi?.medvedice));
  const precteno = z => Object.entries(policka(z)).some(([p, zd]) => zd === 'cteni' && (zapsano(z, p) || ceka(z, p)));

  /* nová nálepka (true = přibyla) */
  function nalepka(z, p, ticho, jenZname) {
    if (jenZname && !zname(z)) return false;
    if (!ZVIRATA[z] || !(p in policka(z)) || zapsano(z, p) || ceka(z, p)) return false;
    S.nalepky.push({ z, p });
    S.inv.kniha = 1;
    H.ulozit();
    if (!ticho) H.toast(`📒 Nová nálepka do Knihy zvířat: ${ZVIRATA[z].n} – ${POLE[p].n}`, 2600);
    return true;
  }

  async function cist() {
    const nove = dostupne().filter(k => !precteno(k));
    if (!nove.length) { await H.rekni(null, 'Všechny knížky o zvířatech, která znáš, už máš přečtené. Poznej v údolí další zvířátka – pak tu pro ně najdeš knížku.', [{ t: 'Dobře' }]); return; }
    const i = await H.rekni(null, 'Kterou knížku si přečteš?', [...nove.map(k => ({ t: TEXTY[k].n })), { t: 'Teď ne' }]);
    const k = nove[i]; if (!k) return;
    H.pozadiHadanky('i_knihovna');
    await H.hadanka(cteni, 25, 2)({ zvire: k });
    for (const [p, zd] of Object.entries(policka(k))) if (zd === 'cteni') nalepka(k, p, true);
    H.ulozit();
    const v = await H.rekni(null, `Máš nové nálepky do Knihy zvířat: ${TEXTY[k].n}. Nalep je na správná políčka!`, [{ t: 'Nalepit' }, { t: 'Později' }]);
    if (v === 0) otevri(k);
  }

  /* ---------- Kniha zvířat ---------- */
  let akt = null;
  function obrazek(z, vyska) {
    const Z = ZVIRATA[z], s = (Z.spK || Z.sp) && H.sprite(Z.spK || Z.sp);   // spK = obrázek do knihy (veverka bez stánku)
    if (s) return spriteCanvas(s, vyska);
    return el('span', 'kzem', Z.em);
  }
  function obsahPole(z, p) {
    if (p === 'stopa') { const d = el('div', 'kzstopa'); d.append(kresbaStopy(ZVIRATA[z].pole.stopa, 64)); return d; }
    return el('span', 'kzhod', hodnota(z, p));
  }
  function otevri(z) {
    const box = $('kniha');
    const zv = Object.keys(ZVIRATA);
    const sNal = zv.filter(k => S.nalepky.some(n => n.z === k));
    akt = z && ZVIRATA[z] ? z : sNal[0] || (akt && zname(akt) ? akt : zv.find(zname) || zv[0]);
    const hotovo = zv.filter(k => Object.keys(policka(k)).every(p => zapsano(k, p))).length;
    const ob = box.querySelector('.obal');
    ob.innerHTML = `<div class="ohlava"><h2>Kniha zvířat</h2><span class="pill">${zv.filter(zname).length} / ${zv.length} zvířat</span>
      ${S.nalepky.length ? `<span class="pill kznal">📒 ${S.nalepky.length} ${S.nalepky.length === 1 ? 'nálepka' : S.nalepky.length < 5 ? 'nálepky' : 'nálepek'}</span>` : ''}
      ${hotovo ? `<span class="pill">⭐ ${hotovo} celých stránek</span>` : ''}</div>
      <div class="kzkniha"><nav class="kzseznam"></nav><section class="kzlist"></section></div>`;
    const nav = ob.querySelector('.kzseznam');
    for (const k of zv) {
      const b = el('button', 'kzzal' + (k === akt ? ' akt' : '') + (zname(k) ? '' : ' zamc'));
      if (zname(k)) { b.append(obrazek(k, 40), el('b', '', ZVIRATA[k].n)); } else b.append(el('span', 'kzem', '?'), el('b', '', '???'));
      const n = S.nalepky.filter(x => x.z === k).length; if (n) b.append(el('i', 'kzpocet', n));
      b.onclick = () => { if (zname(k)) otevri(k); };
      nav.append(b);
    }
    strana(ob.querySelector('.kzlist'));
    $('kZpet').onclick = () => { box.hidden = true; H.hud?.(); };
    box.hidden = false;
  }
  function strana(list) {
    const z = akt, Z = ZVIRATA[z];
    list.textContent = '';
    if (!zname(z)) { list.append(el('p', 'pozn', Object.keys(ZVIRATA).some(zname) ? 'Tohle zvíře ještě neznáš.' : 'Kniha je zatím prázdná. Pomáhej zvířátkům v údolí a sbírej nálepky – každé zvíře tu dostane svou stránku.')); return; }
    const hl = el('div', 'kzhlava'), obr = el('div', 'kzobr'); obr.append(obrazek(z, 120));
    const t = el('div', 'kztit');
    t.append(el('h3', '', Z.n));
    const stitky = el('div', 'kzstitky');
    if (zapsano(z, 'trida')) stitky.append(el('span', 'kzst', `${TRIDY[Z.trida].em} ${TRIDY[Z.trida].n}`), el('span', 'kzst', STRAVA[Z.strava].n));
    if (Z.jmeno) stitky.append(el('span', 'kzst jm', `kamarád: ${Z.jmeno}`));
    t.append(stitky); hl.append(obr, t); list.append(hl);
    const mriz = el('div', 'kzpole');
    for (const p of Object.keys(policka(z))) {
      const P = POLE[p], d = el('div', 'kzp' + (zapsano(z, p) ? ' plne' : ''));
      d.dataset.cil = p;
      d.append(el('small', '', `${P.ik} ${P.n}`));
      if (zapsano(z, p)) {
        d.append(obsahPole(z, p));
        if (p === 'domov' && Z.domov && H.sprite(Z.domov.obr)) { const c = spriteCanvas(H.sprite(Z.domov.obr), 58, 'kzdom'); d.append(c); }
      } else d.append(el('span', 'kzotaz', ceka(z, p) ? 'Nalep sem správnou nálepku!' : (policka(z)[p] === 'cteni' ? POLE.jidlo.kde : P.kde)));
      mriz.append(d);
    }
    list.append(mriz);
    const moje = S.nalepky.filter(n => n.z === z);
    if (moje.length) {
      const tr = el('div', 'kzlepky');
      tr.append(el('p', 'kznapis', '<b>Nálepky:</b> přetáhni každou na políčko, kam patří.'));
      for (const n of moje) {
        const k = el('div', 'kznalepka');
        k.append(obsahPole(z, n.p));
        k._test = n.p;
        tahatelny(k, {
          pusten: async cil => {
            if (cil.dataset.cil !== n.p) { zatres(cil); zapis('priroda', 'kniha', false, `${Z.n}: ${hodnota(z, n.p)} → ${POLE[cil.dataset.cil]?.n}`); return false; }
            S.kniha[z] ||= { den: S.den, pole: {} };
            S.kniha[z].pole[n.p] = S.den;
            S.nalepky = S.nalepky.filter(x => x !== n);
            zapis('priroda', 'kniha', true, '');
            H.ulozit();
            srdce(cil, 5, '★');
            setTimeout(() => otevri(z), 350);
            return true;
          },
        });
        tr.append(k);
      }
      list.append(tr);
    }
  }
  return {
    otevri, nalepka, dostupne,
    zapsano, zname,
    mista: () => {
      const n = dostupne().filter(k => !precteno(k)).length, nl = S.nalepky.length;
      return [
        { x: 63, y: 42, t: 'Knížky o zvířatech', s: n ? `${n} ${n === 1 ? 'nová' : 'nové'} ke čtení` : 'Vše přečteno', pozor: n > 0, zpet: true, f: cist },
        { x: 78, y: 80, t: 'Kniha zvířat', s: nl ? `${nl} nálepek k nalepení` : `${Object.keys(S.kniha).length} zvířat`, pozor: nl > 0, zustan: true, f: () => otevri() },
      ];
    },
  };
}
