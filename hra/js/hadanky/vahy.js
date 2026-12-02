/* Váhy: na levé misce je náklad, na pravou se tahají závaží. Váhy jsou zajištěné – „Pustit váhy“ ukáže,
   jestli je rovnováha. Tím se nedá zkoušet naslepo po kouskách, musí se spočítat. */
import { zvuk } from '../zvuk.js';
import { ctx, okno, hotovo, zapis, el, srdce, tahatelny, cekej } from './zaklad.js';
import { operace, nasobilka, scitani, napovedaMat } from '../ucivo.js';

const ZAVAZI = [1, 2, 5, 10, 20, 50];
const pytlu = n => n >= 2 && n <= 4 ? 'pytle' : 'pytlů';
const hromadek = n => n >= 2 && n <= 4 ? 'hromádky' : 'hromádek';

function zadani(S) {
  const op = operace(S.nast, ['nasobeni', 'deleni', 'scitani']);
  if (op === 'scitani') {
    const p = scitani(S.nast, op, 100);
    return { ...p, naklad: [p.a, p.b].map(t => ({ t: t + ' kg' })),
      text: `Bořek nese na hráz dva pytle s kůrou: <b>${p.a} kg</b> a <b>${p.b} kg</b>. Polož na pravou misku závaží, aby byla váha v rovnováze.` };
  }
  const p = nasobilka(S.nast, op);
  if (op === 'nasobeni') return { ...p, naklad: Array.from({ length: p.b }, () => ({ t: p.a + ' kg', male: p.b > 5 })),
    text: `Na levé misce je <b>${p.b} ${pytlu(p.b)}</b> s kůrou a každý váží <b>${p.a} kg</b>. Polož na pravou misku závaží, aby byla váha v rovnováze.` };
  return { ...p, naklad: [{ t: '?', hromada: true }],
    text: `Bořek rozdělil <b>${p.a} kg</b> větví na <b>${p.b} stejných ${hromadek(p.b)}</b>. Na levé misce je jedna hromádka. Vyrovnej váhu závažím.` };
}

export async function vahy({ jmeno = 'Bobr Bořek', nahrad = null } = {}) {
  const S = ctx.S;
  const o = okno({ titul: 'Váhy', predmet: 'matika', trida: 'hvahy' });
  const v = el('div', 'vvahy', `
    <div class="vstojan"></div><div class="vtram"></div><div class="vcep"></div>
    <div class="vmiska vlevo"><svg class="vlanka" viewBox="0 0 230 150"><path d="M115 2 L14 150 M115 2 L216 150" stroke="#8a7a66" stroke-width="3" fill="none"/><circle cx="115" cy="4" r="6" fill="#6e5a44"/></svg><div class="vnaklad"></div><div class="vtalir"></div></div>
    <div class="vmiska vpravo" data-cil="miska"><svg class="vlanka" viewBox="0 0 230 150"><path d="M115 2 L14 150 M115 2 L216 150" stroke="#8a7a66" stroke-width="3" fill="none"/><circle cx="115" cy="4" r="6" fill="#6e5a44"/></svg><div class="vnaklad"></div><div class="vtalir"></div><div class="vsoucet">0 kg</div></div>`);
  const zas = el('div', 'vzasobnik');
  o.plocha.append(v, zas);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  const levy = v.querySelector('.vlevo .vnaklad'), pravy = v.querySelector('.vpravo .vnaklad'), soucet = v.querySelector('.vsoucet');

  const zavazi = (k, cls = '') => {
    const z = el('div', 'vzav ' + cls, `<span>${k}</span><small>kg</small>`);
    z.style.setProperty('--s', (0.72 + Math.log10(k + 1) * 0.36).toFixed(2));
    return z;
  };
  let p, na = [], chyby = 0, pokus = 0;
  const naklon = u => { if (u) zvuk('vahy'); v.style.setProperty('--u', u); };
  const prekresli = () => {
    pravy.textContent = '';
    na.sort((a, b) => b - a).forEach((k, i) => {
      const z = zavazi(k, 'vna'); z.title = 'klepni = sundat';
      z.onclick = () => { na.splice(i, 1); naklon(0); prekresli(); };
      pravy.append(z);
    });
    soucet.textContent = na.reduce((a, b) => a + b, 0) + ' kg';
  };
  const nove = () => {
    p = zadani(S); v._test = p; o.zadani(nahrad ? nahrad.reduce((t, [a, b]) => t.replaceAll(a, b), p.text) : p.text); na = []; pokus = 0; napov.hidden = true; naklon(0);
    levy.textContent = '';
    p.naklad.forEach(x => levy.append(el('div', 'vpytel' + (x.male ? ' male' : '') + (x.hromada ? ' hromada' : ''), `<span>${x.t}</span>`)));
    prekresli();
  };
  for (const k of ZAVAZI) {
    const z = zavazi(k);
    tahatelny(z, { pusten: async () => { if (na.length >= 12) { o.bublina('Na misku se už nic nevejde.'); return false; } na.push(k); naklon(0); prekresli(); return true; } });
    zas.append(z);
  }
  nove();
  return new Promise(hotovy => {
    o.tlacitko('Sundat vše', '', () => { na = []; naklon(0); prekresli(); });
    o.tlacitko('Pustit váhy', 'go', async () => {
      const R = na.reduce((a, b) => a + b, 0);
      if (!R) { o.bublina('Pravá miska je prázdná. Přetáhni na ni závaží.'); return; }
      const d = p.v - R;
      naklon(Math.max(-1, Math.min(1, d / Math.max(4, p.v * 0.5))));
      await cekej(800);
      if (!d) {
        zapis('matika', 'vahy', true, '');
        srdce(v.querySelector('.vcep'), 6, '★');
        o.bublina(`Rovnováha! ${p.zn}`, 'ok', 0);
        hotovy(await hotovo(o, `${jmeno}: Přesně tak!`, chyby));
        return;
      }
      chyby++; pokus++;
      zapis('matika', 'vahy', false, `${p.zn.split('=')[0]}= ? (navážila ${R})`);
      o.bublina(d > 0 ? 'Levá miska je těžší. Na pravé je málo.' : 'Pravá miska je těžší. Je tam moc.', 'chyba');
      if (pokus === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + napovedaMat(p); napov.hidden = false; }
      if (pokus >= 3) {
        napov.innerHTML = `Správně bylo <b>${p.zn}</b>. Zkus další náklad:`; napov.hidden = false;
        await cekej(2500); const z = napov.innerHTML; nove(); napov.innerHTML = z; napov.hidden = false;
      }
    });
  });
}
