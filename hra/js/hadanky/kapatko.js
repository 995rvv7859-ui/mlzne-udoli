/* Kapátko: lék kape po kapkách, hráčka musí kápnout přesný výsledek (násobení / dělení). */
import { zvuk } from '../zvuk.js';
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, cekej } from './zaklad.js';
import { operace, nasobilka, napovedaMat } from '../ucivo.js';

const kapek = n => n >= 2 && n <= 4 ? 'kapky' : n === 1 ? 'kapku' : 'kapek';
const dni = n => n >= 2 && n <= 4 ? 'dny' : 'dní';

function zadani(S, jmeno) {
  const p = nasobilka(S.nast, operace(S.nast, ['nasobeni', 'deleni']));
  p.text = p.op === 'nasobeni'
    ? `${jmeno} má dostávat <b>${p.a} ${kapek(p.a)}</b> léku <b>${p.b}krát za den</b>. Kápni do kalíšku dávku na celý den.`
    : `Lahvička má <b>${p.a} kapek</b> léku a musí vystačit na <b>${p.b} ${dni(p.b)}</b> – každý den stejně. Kápni do kalíšku dnešní dávku.`;
  return p;
}

const SVG = `<svg viewBox="0 0 300 420" class="kstage">
  <defs><linearGradient id="kSklo" x1="0" x2="1"><stop offset="0" stop-color="#dff1fb"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe6f4"/></linearGradient>
  <clipPath id="kKal"><path d="M70 250 L230 250 L214 392 Q212 404 200 404 L100 404 Q88 404 86 392 Z"/></clipPath></defs>
  <g class="kkapatko">
    <path class="kbalonek" d="M128 26 Q128 2 150 2 Q172 2 172 26 L172 70 L128 70 Z" fill="#e2553f"/>
    <path d="M136 12 Q140 6 148 6" stroke="#ff9a85" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="124" y="66" width="52" height="14" rx="5" fill="#c43c26"/>
    <path d="M134 80 L166 80 L160 168 L154 186 L146 186 L140 168 Z" fill="url(#kSklo)" stroke="#9cc6dd" stroke-width="3"/>
    <path class="klek" d="M141 120 L159 120 L157 168 L153 180 L147 180 L143 168 Z" fill="#5fc0a0"/>
  </g>
  <g class="kkapky"></g>
  <path d="M70 250 L230 250 L214 392 Q212 404 200 404 L100 404 Q88 404 86 392 Z" fill="url(#kSklo)"/>
  <g clip-path="url(#kKal)"><rect class="khladina" x="60" y="404" width="180" height="0" fill="#5fc0a0"/><rect class="khladina2" x="60" y="404" width="180" height="6" fill="#8fe0c4"/></g>
  <g class="krysky"></g>
  <path d="M70 250 L230 250 L214 392 Q212 404 200 404 L100 404 Q88 404 86 392 Z" fill="none" stroke="#9cc6dd" stroke-width="4"/>
  <ellipse cx="150" cy="250" rx="80" ry="7" fill="none" stroke="#9cc6dd" stroke-width="4"/>
</svg>`;

export async function kapatko({ zvire, jmeno }) {
  const S = ctx.S;
  const o = okno({ titul: 'Kapátko', predmet: 'matika', trida: 'hkapatko' });
  const pac = el('div', 'hpacient'); pac.append(spriteCanvas(ctx.sprite(zvire), 190)); pac.append(el('div', 'hjmeno', jmeno));
  const st = el('div', 'kobal', SVG);
  const pocit = el('div', 'kpocit', '<small>v kalíšku</small><b>0</b><small>kapek</small>');
  o.plocha.append(pac, st, pocit);
  const svg = st.querySelector('svg'), kapky = svg.querySelector('.kkapky');
  const hl = svg.querySelector('.khladina'), hl2 = svg.querySelector('.khladina2'), rysky = svg.querySelector('.krysky');
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);

  let p, n = 0, kap = 0, chyby = 0, pokus = 0, cap = 40;
  const nove = () => {
    p = zadani(S, jmeno); o.zadani(p.text); n = 0; pokus = 0; napov.hidden = true;
    cap = Math.max(20, Math.ceil(p.v * 1.4 / 10) * 10);
    rysky.innerHTML = '';
    for (let r = 10; r < cap; r += 10) {
      const y = 404 - 150 * r / cap, x = 70 + (y - 250) * 16 / 142 + 8;
      rysky.innerHTML += `<line x1="${x}" y1="${y}" x2="${x + 20}" y2="${y}" stroke="#3f8fb5" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><text x="${x + 26}" y="${y + 6}" font-size="17" font-weight="800" fill="#3f8fb5" fill-opacity=".7" font-family="Nunito,sans-serif">${r}</text>`;
    }
    hladina();
  };
  const hladina = () => {
    const h = Math.min(150, 150 * n / cap);
    hl.setAttribute('y', 404 - h); hl.setAttribute('height', h); hl2.setAttribute('y', 404 - h); hl2.style.opacity = n ? 1 : 0;
    pocit.querySelector('b').textContent = n; pocit.querySelector('small:last-child').textContent = kapek(n);
  };
  const kapni = () => {
    n++; kap++; zvuk('kapka', { vyska: 1 + Math.min(0.5, n / Math.max(cap, 1) * 0.5), odstup: 0 });
    const k = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    k.setAttribute('d', 'M150 182 q-7 10 0 14 q7 -4 0 -14z'); k.setAttribute('fill', '#5fc0a0'); k.setAttribute('class', 'kkapka');
    k.style.setProperty('--pad', (404 - Math.min(150, 150 * n / cap) - 196) + 'px');
    kapky.append(k); setTimeout(() => { k.remove(); hladina(); }, 380);
    const b = svg.querySelector('.kbalonek'); b.classList.remove('kmackni'); void b.getBBox(); b.classList.add('kmackni');
  };
  /* klepnutí = kapka; podržení kape čím dál rychleji */
  let drz = 0;
  const pusť = () => clearTimeout(drz);
  st.addEventListener('pointerdown', e => {
    e.preventDefault(); kapni(); let t = 420;
    const dal = () => { kapni(); t = Math.max(70, t * 0.82); drz = setTimeout(dal, t); };
    drz = setTimeout(dal, 480);
  });
  st.addEventListener('pointerup', pusť); st.addEventListener('pointercancel', pusť); st.addEventListener('pointerleave', pusť);

  nove();
  return new Promise(hotovy => {
    o.tlacitko('Vylít', '', () => { n = 0; hladina(); });
    o.tlacitko('Podat lék', 'go', async () => {
      if (!n) { o.bublina('Kalíšek je prázdný. Mačkej kapátko!'); return; }
      await cekej(400);
      if (n === p.v) {
        zapis('matika', 'kapatko', true, '');
        srdce(pac, 7); o.bublina(`${jmeno}: Mňam, ani to nebylo hořké!`, 'ok');
        hotovy(await hotovo(o, `Přesně ${p.v} ${kapek(p.v)}!`, chyby));
        return;
      }
      chyby++; pokus++;
      zapis('matika', 'kapatko', false, `${p.zn.split('=')[0]}= ? (kápla ${n})`);
      zatres(pac);
      o.bublina(n > p.v ? 'To je moc kapek! Vylij to a zkus znovu.' : 'To je málo kapek. Zkus to spočítat ještě jednou.', 'chyba');
      n = 0; setTimeout(hladina, 700);
      if (pokus === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + napovedaMat(p); napov.hidden = false; }
      if (pokus >= 3) {
        napov.innerHTML = `Správně bylo <b>${p.zn}</b>. Zkus jiný lék:`; napov.hidden = false;
        await cekej(2500); const z = napov.innerHTML; nove(); napov.innerHTML = z; napov.hidden = false;
      }
    });
  });
}
