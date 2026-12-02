/* Zahrádka v řadách: záhon je mřížka jamek, tažením prstu se „rozorá“ obdélník (řady × jamky v řadě).
   a) násobení: „Zasaď 3 řady po 4“ → rozorat a spočítat semínka,
   b) dělení: „Máš 12 semínek, 3 stejné řady“ → rozorat 3 řady po 4,
   c) dělení se zbytkem: „Máš 14 semínek, 3 řady, co nejdelší“ → rozorat a říct, kolik zbude.
   Učivo: násobení jako obdélník (opakované sčítání), dělení, dělení se zbytkem. */
import { ctx, okno, hotovo, zapis, el, srdce, cekej, zatres } from './zaklad.js';
import { rnd, pick, zamichej, maxNasob } from '../ucivo.js';

const PLODINY = { mrkev: { n: 'mrkev', n4: 'mrkví', ik: '🥕' }, bylinka: { n: 'heřmánek', n4: 'heřmánků', ik: '🌼' } };
const rad = n => n === 1 ? 'řadu' : n < 5 ? 'řady' : 'řad';
const seminek = n => n === 1 ? 'semínko' : n < 5 ? 'semínka' : 'semínek';

function zadani(S, R, C) {
  const mx = maxNasob(S.nast);
  const typy = [];
  if (S.nast.mat.nasobeni || !S.nast.mat.deleni) typy.push('nas');
  if (S.nast.mat.deleni) typy.push('del', 'zbytek');
  const typ = pick(typy);
  const a = rnd(2, Math.min(R, mx)), b = rnd(2, Math.min(C, mx));
  if (typ === 'nas') return { typ, a, b, v: a * b, zn: `${a} · ${b} = ${a * b}` };
  if (typ === 'del') return { typ, a, b, N: a * b, v: b, zn: `${a * b} : ${a} = ${b}` };
  const z = rnd(1, a - 1), N = a * b + z;
  return { typ, a, b, N, z, v: z, zn: `${N} : ${a} = ${b}, zbytek ${z}` };
}

export async function zahradka({ plodina = 'mrkev', R = 4, C = 6 } = {}) {
  const S = ctx.S, P = PLODINY[plodina];
  const o = okno({ titul: 'Zahrádka', predmet: 'matika', trida: 'hzahrada' });
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const zahon = el('div', 'zzahon'), stitek = el('div', 'zstitek', '&nbsp;'), volby = el('div', 'zvolby');
  zahon.style.setProperty('--c', C);
  const levy = el('div', 'zlevy'); levy.append(stitek, zahon);
  o.plocha.append(levy, volby);
  const jamky = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const j = el('div', 'zjamka'); j.dataset.r = r; j.dataset.c = c; zahon.append(j); jamky.push(j); }

  let p, vyber = null, chyby = 0, pokusy = 0, krok2 = false;
  const rozmer = () => vyber ? [Math.abs(vyber[2] - vyber[0]) + 1, Math.abs(vyber[3] - vyber[1]) + 1] : [0, 0];
  const kresli = () => {
    const [r0, c0, r1, c1] = vyber || [-1, -1, -2, -2];
    for (const j of jamky) { const r = +j.dataset.r, c = +j.dataset.c;
      j.classList.toggle('ryta', r >= Math.min(r0, r1) && r <= Math.max(r0, r1) && c >= Math.min(c0, c1) && c <= Math.max(c0, c1)); }
    const [a, b] = rozmer();
    stitek.innerHTML = a ? `<b>${a}</b> ${rad(a)} po <b>${b}</b>` : 'Táhni prstem po záhonu';
  };
  zahon._nastav = (a, b) => { vyber = [0, 0, a - 1, b - 1]; kresli(); };    // pro testy
  /* tažení: od jamky k jamce */
  const jamkaPod = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.zjamka'); return t && zahon.contains(t) ? t : null; };
  zahon.addEventListener('pointerdown', e => {
    if (krok2) return;
    const j = jamkaPod(e); if (!j) return; e.preventDefault(); zahon.setPointerCapture(e.pointerId);
    vyber = [+j.dataset.r, +j.dataset.c, +j.dataset.r, +j.dataset.c]; kresli();
  });
  zahon.addEventListener('pointermove', e => { if (!vyber || krok2 || !zahon.hasPointerCapture(e.pointerId)) return; const j = jamkaPod(e); if (j) { vyber[2] = +j.dataset.r; vyber[3] = +j.dataset.c; kresli(); } });

  const nove = () => {
    p = zadani(S, R, C); o.karta._test = p; vyber = null; krok2 = false; pokusy = 0; volby.textContent = ''; napov.hidden = true;
    jamky.forEach(j => j.classList.remove('zaseto'));
    o.zadani(p.typ === 'nas' ? `Zasaď <b>${p.a} ${rad(p.a)}</b> a v každé <b>${p.b}</b> ${P.n4 === 'mrkví' ? 'mrkví' : 'heřmánků'}. Rozryj prstem záhon.`
      : p.typ === 'del' ? `Máš <b>${p.N} ${seminek(p.N)}</b>. Zasaď je všechna do <b>${p.a} stejně dlouhých ${p.a < 5 ? 'řad' : 'řad'}</b>. Rozryj prstem záhon.`
      : `Máš <b>${p.N} ${seminek(p.N)}</b>. Udělej <b>${p.a} stejné řady</b>, co nejdelší. Rozryj záhon – a kolik semínek ti zbude?`);
    kresli();
  };
  const ukazVolby = (spravne, rusive, otazka) => {
    krok2 = true; volby.textContent = '';
    volby.append(el('p', 'zotazka', otazka));
    const moznosti = zamichej([spravne, ...rusive.filter((x, i, a) => x !== spravne && x >= 0 && a.indexOf(x) === i).slice(0, 2)]);
    for (const m of moznosti) { const b = el('button', 'zpytlik', `<span>${P.ik}</span><b>${m}</b>`); b.dataset.v = m; if (m === spravne) b._test = true; b.onclick = () => volba(m, b); volby.append(b); }
  };
  const chyba = async (popis, text) => {
    chyby++; pokusy++; zapis('matika', 'zahradka', false, popis); o.bublina(text, 'chyba'); zatres(zahon);
    if (pokusy === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + (p.typ === 'nas' ? `Každá řada má ${p.b}. Sečti řady: ${Array(p.a).fill(p.b).join(' + ')}.`
      : `Rozděl ${p.N} semínek do ${p.a} řad po stejném počtu – kolikrát se ${p.a} vejde do ${p.N}?`); napov.hidden = false; }
    if (pokusy >= 3) { napov.innerHTML = `Správně bylo <b>${p.zn}</b>. Zkus další záhon:`; napov.hidden = false; await cekej(2600); const t = napov.innerHTML; nove(); napov.innerHTML = t; napov.hidden = false; }
  };
  let konec;
  const vyhra = async () => {
    zapis('matika', 'zahradka', true, '');
    jamky.forEach(j => { if (j.classList.contains('ryta')) j.classList.add('zaseto'); });
    srdce(zahon, 6, P.ik); o.bublina('Zaseto! ' + p.zn, 'ok', 0);
    const [a, b] = rozmer();
    konec({ ...(await hotovo(o, 'Záhon je zasetý!', chyby)), r: a, s: b, plodina });
  };
  const volba = async (m, b) => {
    if (m === p.v) { b.classList.add('ok'); await vyhra(); return; }
    b.classList.add('spatne'); b.disabled = true;
    await chyba(`${p.zn.split('=')[0]}= ? (vybrala ${m})`, p.typ === 'nas' ? 'Spočítej jamky ještě jednou.' : 'Zkus to spočítat znovu.');
  };
  nove();
  return new Promise(ok => {
    konec = ok;
    o.tlacitko('Zahrabat', '', () => { if (krok2) return; vyber = null; kresli(); });
    o.tlacitko('Hotovo', 'go', async () => {
      if (krok2) { o.bublina('Vyber pytlík s počtem semínek.'); return; }
      const [a, b] = rozmer();
      if (!a) { o.bublina('Nejdřív rozryj prstem záhon.'); return; }
      if (p.typ === 'nas') {
        if (a === p.a && b === p.b) { o.bublina('Pěkně rozryto!', 'ok'); ukazVolby(p.v, [p.v + p.b, p.v - p.b, p.a + p.b, p.v + 1], `Kolik semínek ${P.n === 'mrkev' ? 'mrkve' : 'heřmánku'} potřebuješ?`); return; }
        return chyba(`${p.a} řad po ${p.b} (rozryla ${a} × ${b})`, a !== p.a ? `Máš ${a} ${rad(a)}, potřebuješ ${p.a}.` : `V řadě máš ${b}, má být ${p.b}.`);
      }
      if (p.typ === 'del') {
        if (a === p.a && a * b === p.N) return vyhra();
        return chyba(`${p.N} : ${p.a} (rozryla ${a} × ${b} = ${a * b})`, a !== p.a ? `Řad má být ${p.a}.` : a * b < p.N ? `Do ${a * b} jamek se nevejde všech ${p.N} semínek.` : `${a * b} jamek je víc, než máš semínek.`);
      }
      if (a === p.a && b === p.b) { o.bublina('Řady jsou co nejdelší!', 'ok'); ukazVolby(p.z, [p.z + 1, p.z - 1, p.a, p.N - p.a * p.b + p.a], 'Kolik semínek zbude?'); return; }
      return chyba(`${p.N} : ${p.a} se zbytkem (rozryla ${a} × ${b})`, a !== p.a ? `Řad má být ${p.a}.` : a * b > p.N ? 'Na tolik jamek nemáš semínek.' : 'Řady můžou být ještě delší.');
    });
  });
}
