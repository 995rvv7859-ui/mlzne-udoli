/* Deska 8×8 pro dámu a šachy: políčka jako tlačítka, souřadnice a–h / 1–8, zvýraznění (vybraná figurka, kam smí, poslední tah, šach),
   let figurky z pole na pole. Figurky = obrázky z obr/herna (světlé dřevo); tmavé se přebarví kódem (násobení tmavě hnědou). */
import { el } from '../hadanky/zaklad.js';
import { MAN } from '../obrazky.js';

const cache = {};
const nacti = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function ztmav(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data, col = [92, 58, 38];
  for (let i = 0; i < a.length; i += 4) {
    const L = (0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]) / 255, k = Math.min(1, L ** 1.4 * 1.35), z = L ** 3 * 40;
    a[i] = col[0] * k + z; a[i + 1] = col[1] * k + z; a[i + 2] = col[2] * k + z;
  }
  g.putImageData(d, 0, 0); return c.toDataURL();
}
/* { id: { sv: url, tm: url } } pro dané obrázky (chybějící = null → hra kreslí náhradu) */
export async function figurky(ids) {
  const r = {};
  await Promise.all(ids.map(async id => {
    if (!cache[id]) {
      const src = `obr/herna/${id}.png`;
      const img = (MAN.herna || []).includes(id) ? await nacti(src) : null;
      cache[id] = img ? { sv: src, tm: ztmav(img) } : null;
    }
    r[id] = cache[id];
  }));
  return r;
}

import { zvuk } from '../zvuk.js';
export function deska(st, { klik }) {
  const obal = el('div', 'dskobal'), d = el('div', 'dsk'), pole = [];
  for (let i = 0; i < 64; i++) {
    const r = i >> 3, c = i & 7, b = el('button', 'pole ' + ((r + c) % 2 ? 'tm' : 'sv'));
    b._i = i; b.onclick = () => klik(i); d.append(b); pole.push(b);
  }
  const sl = el('div', 'dsksl'), rd = el('div', 'dskrd');
  for (let c = 0; c < 8; c++) sl.append(el('span', '', 'abcdefgh'[c]));
  for (let r = 0; r < 8; r++) rd.append(el('span', '', String(8 - r)));
  obal.append(rd, d, sl); st.deska.append(obal);
  return {
    pole, d,
    kresli(fn) { pole.forEach((p, i) => { p.innerHTML = fn(i) || ''; }); },
    znac(cls, mnozina = []) { const s = new Set(mnozina); pole.forEach((p, i) => p.classList.toggle(cls, s.has(i))); },
    /* let figurky po cestě polí (vícenásobný skok); vrátí promise */
    async animuj(cesta, ms = 260) {
      const fig = pole[cesta[0]].firstElementChild; if (!fig) return;
      const rd0 = d.getBoundingClientRect(), r0 = pole[cesta[0]].getBoundingClientRect();
      const kl = fig.cloneNode(true); kl.classList.add('letici');
      Object.assign(kl.style, { left: r0.left - rd0.left + 'px', top: r0.top - rd0.top + 'px', width: r0.width + 'px', height: r0.height + 'px' });
      fig.style.visibility = 'hidden'; d.append(kl);
      for (const k of cesta.slice(1)) {
        const r = pole[k].getBoundingClientRect();
        kl.animate([{ left: kl.style.left, top: kl.style.top }, { left: r.left - rd0.left + 'px', top: r.top - rd0.top + 'px' }], { duration: ms, easing: 'ease-in-out' });
        kl.style.left = r.left - rd0.left + 'px'; kl.style.top = r.top - rd0.top + 'px';
        await new Promise(ok => setTimeout(ok, ms));
        zvuk(pole[k].firstElementChild || cesta.length > 2 ? 'brani' : 'figurka', { odstup: 0 });
      }
      kl.remove();
    },
  };
}
