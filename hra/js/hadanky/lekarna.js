/* Lékárna – hádanky:
   byliny (přírodověda): léčivé rostliny – na co která pomáhá (3 kola výběru),
   receptura (matika): recept na 1 lahvičku → kolik ml na N lahviček (násobení), kolik zbude z konvice 1 l (převod l → ml, odčítání). */
import { ctx, okno, hotovo, zapis, el, srdce, zatres, cekej } from './zaklad.js';
import { rnd, pick, zamichej, maxNasob } from '../ucivo.js';
import { ciselnik } from './stavba.js';

export const BYLINY = {
  hermanek: { n: 'Heřmánek', na: 'bolí bříško', proc: 'Heřmánkový čaj uklidní bříško a pomáhá i na záněty.', b: '#f6b830' },
  jitrocel: { n: 'Jitrocel', na: 'kašel a odřeniny', proc: 'Z jitrocele se vaří sirup na kašel a jeho list se přikládá na odřeninu.', b: '#4c9a45' },
  sipek: { n: 'Šípek', na: 'nastydnutí', proc: 'Šípky mají hodně vitamínu C – pomáhají, když je někdo nastydlý.', b: '#e2553f' },
  lipa: { n: 'Lipový květ', na: 'horečka a nachlazení', proc: 'Lipový čaj pomáhá při nachlazení a horečce – zvířátko se zahřeje a vypotí.', b: '#e8d36a' },
  mata: { n: 'Máta', na: 'zkažený žaludek', proc: 'Máta osvěží a pomáhá, když je zle od žaludku.', b: '#3fae8a' },
  medunka: { n: 'Meduňka', na: 'neklidné spaní', proc: 'Meduňka uklidňuje – po ní se lépe usíná.', b: '#8bc34a' },
};
export const RECEPTURY = {
  sirup: { n: 'Sirup z jitrocele', bylina: 'jitrocel', ml: [20, 25, 30, 40, 50], slozka: 'odvaru z jitrocele' },
  kapky: { n: 'Heřmánkové kapky', bylina: 'bylinka', ml: [10, 15, 20, 25], slozka: 'heřmánkového odvaru' },
  mast: { n: 'Jitrocelová mast', bylina: 'jitrocel', ml: [15, 20, 30], slozka: 'jitrocelového oleje' },
};

/* ---------- třídění bylin ---------- */
export async function byliny() {
  const o = okno({ titul: 'Léčivé byliny', predmet: 'priroda', trida: 'hbyliny' });
  const karta = el('div', 'lbylina'), volby = el('div', 'opvolby');
  o.plocha.append(karta, volby);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const kola = zamichej(Object.keys(BYLINY)).slice(0, 3);
  let chyby = 0;
  for (let i = 0; i < kola.length; i++) {
    const k = kola[i], B = BYLINY[k];
    karta.innerHTML = `<div class="lkvet" style="--b:${B.b}">${'<i></i>'.repeat(7)}</div><b>${B.n}</b><small>${i + 1} ze ${kola.length}</small>`;
    o.zadani(`Pověs svazek do správné přihrádky. <b>Na co pomáhá ${B.n.toLowerCase()}?</b>`);
    napov.hidden = true;
    const moznosti = zamichej([k, ...zamichej(Object.keys(BYLINY).filter(x => x !== k)).slice(0, 2)]);
    await new Promise(ok => {
      volby.textContent = ''; let pokus = 0;
      for (const m of moznosti) {
        const b = el('button', 'opkarta', `<b>${BYLINY[m].na[0].toUpperCase() + BYLINY[m].na.slice(1)}</b>`);
        if (m === k) b._test = true;
        b.onclick = async () => {
          if (m === k) { zapis('priroda', 'byliny', true, ''); b.classList.add('ok'); o.bublina(B.proc, 'ok', 3000); await cekej(2200); ok(); return; }
          chyby++; pokus++; zapis('priroda', 'byliny', false, `${B.n} – na co? (vybrala ${BYLINY[m].na})`); b.classList.add('spatne'); b.disabled = true; zatres(b);
          o.bublina('Tahle bylina pomáhá na něco jiného.', 'chyba');
          if (pokus >= 1) { napov.innerHTML = '<b>Nápověda:</b> ' + B.proc; napov.hidden = false; }
        };
        volby.append(b);
      }
    });
  }
  srdce(karta, 5, '🌿');
  return hotovo(o, 'Byliny jsou roztříděné!', chyby);
}

/* ---------- receptura ---------- */
const lahv = n => n === 1 ? 'lahvičku' : n < 5 ? 'lahvičky' : 'lahviček';
export async function receptura({ lek = 'sirup' } = {}) {
  const S = ctx.S, R = RECEPTURY[lek], mx = Math.min(9, maxNasob(S.nast));
  const o = okno({ titul: 'Lékárna – ' + R.n, predmet: 'matika', trida: 'hreceptura' });
  const stred = el('div', 'osstred'), prava = el('div', 'stprava');
  o.plocha.append(stred, prava);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  let p, krok, pokus, chyby = 0, konec;
  const nove = () => {
    const na1 = pick(R.ml), n = rnd(2, Math.min(5, mx));
    p = { na1, n, ml: na1 * n, zbyde: 1000 - na1 * n };
    krok = 0; pokus = 0; napov.hidden = true;
    stred.innerHTML = `<div class="lrecept"><h4>Receptura: ${R.n}</h4><p>Na <b>1 lahvičku</b>: <b>${na1} ml</b> ${R.slozka}</p><p>Vyrob do zásoby: <b>${n} ${lahv(n)}</b></p></div>
      <div class="llahve">${'<span class="llahev"></span>'.repeat(n)}</div><div class="lkonvice"><b>1 l</b><small>konvice odvaru</small></div>`;
    o.zadani(`Kolik <b>ml</b> ${R.slozka} potřebuješ na <b>${n} ${lahv(n)}</b>?`);
    cis.smaz(); cis._test = p.ml; cis.jednotka('ml');
  };
  const cis = ciselnik('ml', async x => {
    const v = krok === 0 ? p.ml : p.zbyde;
    if (x === v) {
      zapis('matika', 'receptura', true, '');
      if (krok === 0) { krok = 1; pokus = 0; napov.hidden = true; o.bublina(`Ano: ${p.n} · ${p.na1} = ${p.ml} ml.`, 'ok');
        o.zadani(`Odvar naléváš z konvice, ve které je <b>1 litr</b>. Kolik <b>ml</b> v konvici zbude?`); cis.smaz(); cis._test = p.zbyde; return; }
      stred.querySelectorAll('.llahev').forEach((l, i) => setTimeout(() => l.classList.add('plna'), i * 180));
      srdce(stred, 5, '🧪'); o.bublina(`${p.n} ${lahv(p.n)} hotov${p.n < 5 ? 'é' : 'o'} a v konvici zbylo ${p.zbyde} ml.`, 'ok', 0);
      konec({ ...(await hotovo(o, 'Léky jsou v zásobě!', chyby)), kusu: p.n }); return;
    }
    chyby++; pokus++; zapis('matika', 'receptura', false, krok === 0 ? `${p.n} · ${p.na1} ml = ? (${x})` : `1 l − ${p.ml} ml = ? (${x})`); zatres(stred);
    o.bublina(krok === 0 ? (x === p.n + p.na1 ? 'Sečetla jsi to. Na KAŽDOU lahvičku je potřeba stejně – kolikrát?' : 'Přepočítej to.')
      : (x === 1 - p.ml || x < 0 || x === 100 - p.ml ? 'Pozor: 1 litr = 1000 ml.' : 'Odečti od 1000 ml, co jsi nalila.'), 'chyba');
    if (pokus === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + (krok === 0 ? `${p.n} lahvičky po ${p.na1} ml: ${Array(p.n).fill(p.na1).join(' + ')}.` : `1 l = 1000 ml. Spočítej 1000 − ${p.ml}.`); napov.hidden = false; }
    if (pokus >= 3) { napov.innerHTML = `Správně bylo <b>${krok === 0 ? `${p.n} · ${p.na1} = ${p.ml} ml` : `1000 − ${p.ml} = ${p.zbyde} ml`}</b>. Nová receptura:`; napov.hidden = false; await cekej(2600); nove(); }
  });
  prava.append(cis); nove();
  return new Promise(ok => { konec = ok; });
}
