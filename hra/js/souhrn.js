/* Souhrn dne při spánku: co se dnes povedlo, co se procvičilo, kolik času byla venku. Hra je už uložená. */
import { PREDMETY, MECHANIKY } from './stav.js';
import { hhmm, delka, RANO } from './cas.js';

const $ = id => document.getElementById(id);
const JMENA = { jezek: 'ježka Bodlinku', bobr: 'bobra Bořka', zajic: 'zajíce Ušáka', veverka: 'veverku Oříšku', sova: 'sovu Moudrou', jezevec: 'jezevce Bručouna', netopyr: 'netopýra Pípu' };
const BARVY = { matika: '#4d6fe0', cestina: '#e2553f', priroda: '#3fae5a', anglictina: '#8a5bd6', vlastiveda: '#d9862a' };
const krat = n => n + '×';

/* vrátí řádek do deníku (pro rodiče) */
export function zapisDne(S, doma) {
  const d = S.dnes;
  return { den: S.den, hadanek: Object.values(d.predmety).reduce((a, b) => a + b, 0), predmety: d.predmety, chyby: d.chyby, mince: d.mince,
    zvirata: d.zvirata.slice(), kroky: d.kroky, venku: Math.max(0, S.min - (d.start || RANO)), spat: S.min, doma: !!doma };
}

export function souhrn({ S, doma, sprite, hrdinka }) {
  const el = $('souhrn'), d = S.dnes;
  const venku = Math.max(0, S.min - (d.start || RANO));
  const pred = Object.entries(d.predmety).filter(([, n]) => n);
  const mech = Object.entries(d.hadanky).filter(([, n]) => n).map(([k, n]) => `${MECHANIKY[k] || k} ${krat(n)}`);
  el.querySelector('.sdkarta').innerHTML = `
    <h2>Den ${S.den} je za námi</h2>
    <p class="spod">${doma ? 'Usínáš doma v ordinaci' : 'Usínáš pod širákem pod hvězdami'} · ${hhmm(S.min)}</p>
    <div class="sradky">
      <div class="sradek"><b>Pomohla jsi</b><div class="sportrety">${d.zvirata.length ? '' : '<span class="snic">Dnes nikomu – zítra je nový den.</span>'}</div></div>
      <div class="sradek"><b>Procvičila jsi</b><div><div class="schipy">${pred.length ? pred.map(([k, n]) => `<span class="schip" style="--b:${BARVY[k]}">${PREDMETY[k]} <i>${'★'.repeat(Math.min(n, 8))}</i> ${krat(n)}</span>`).join('') : '<span class="snic">Dnes nic – to nevadí.</span>'}</div>
        ${mech.length ? `<small class="smech">${mech.join(' · ')}</small>` : ''}</div></div>
      <div class="sradek"><b>Venku jsi byla</b><span>od ${hhmm(d.start || RANO)} do ${hhmm(S.min)} = <b class="scas">${delka(venku)}</b></span></div>
      <div class="sradek"><b>Ušla jsi</b><span>${d.kroky} ${d.kroky === 1 ? 'krok' : d.kroky < 5 ? 'kroky' : 'kroků'} po mapě</span></div>
      ${d.mince ? `<div class="sradek"><b>Vydělala jsi</b><span class="smince">+${d.mince} mincí</span></div>` : ''}
      ${d.uvareno || d.sklizeno || d.jidlo ? `<div class="sradek"><b>Jídlo</b><span>${[d.uvareno && `uvařila jsi ${d.uvareno} porcí`, d.sklizeno && `sklidila ${d.sklizeno} ze záhonu`, d.jidlo && `najedla ses ${krat(d.jidlo)}`].filter(Boolean).join(', ')}</span></div>` : ''}
    </div>
    <div class="spata"><span class="sulozeno">✓ Uloženo</span><button class="btn go" id="sDobrou">Dobrou noc</button></div>`;
  const por = el.querySelector('.sportrety');
  for (const z of d.zvirata) {
    const s = sprite(z === 'jezek' ? 'jezek_zdravy' : z === 'sova' ? 'sova_zdravy' : z) || sprite(z), f = document.createElement('figure');
    if (s) { const c = document.createElement('canvas'), R = 2, k = 64 / s.h; c.width = s.w * k * R; c.height = 64 * R; c.style.height = '64px'; c.getContext('2d').drawImage(s.c, 0, 0, c.width, c.height); f.append(c); }
    f.append(Object.assign(document.createElement('figcaption'), { textContent: JMENA[z] || z })); por.append(f);
  }
  const h = el.querySelector('.shrdinka'); h.textContent = '';
  const s = hrdinka?.(220, '');
  if (s) { const c = document.createElement('canvas'), R = 2, k = 220 / s.h; c.width = s.w * k * R; c.height = 220 * R; c.style.height = '220px'; c.getContext('2d').drawImage(s.c, 0, 0, c.width, c.height); h.append(c); }
  el.hidden = false;
  return new Promise(ok => { el.querySelector('#sDobrou').onclick = () => { el.hidden = true; ok(); }; });
}
