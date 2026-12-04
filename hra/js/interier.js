/* Vnitřek ordinace: místnosti jako obrázky s aktivními místy (klepnutí = činnost), dole dveře do dalších místností.
   Otevírá se jen když hrdinka stojí u ordinace; nepostavené místnosti mají zatlučené dveře.
   Fáze G2: stejně funguje i jiný dům (Áilina kota) – třetí parametr `dum` = { id, titul, mistnosti, postaveno, mista, pozadi, zatluceno, plan, vychozi }. */
import { PREDMETY } from './stav.js';
import { MISTNOSTI, FAZE, postaveno } from './stavba.js';
import { spriteCanvas } from './hadanky/zaklad.js';

const $ = id => document.getElementById(id);
const BARVY = { matika: '#4d6fe0', cestina: '#e2553f', priroda: '#3fae5a', anglictina: '#8a5bd6', vlastiveda: '#d9862a' };
const POZADI = { pokoj: 'i_pokoj', kuchyn: 'h_kuchyn', osetrovna: 'i_osetrovna', lekarna: 'i_lekarna', knihovna: 'i_knihovna', herna: 'i_herna' };
const IKONA = { pokoj: '🛏️', kuchyn: '🍲', osetrovna: '🩹', lekarna: '🌿', knihovna: '📚' };

/* aktivní místa: x, y v % obrázku (střed), činnost z H */
function mista(H, m) {
  const S = H.S, vecer = H.cas() >= 17 * 60;
  switch (m) {
    case 'pokoj': return [
      { x: 18, y: 66, t: 'Postýlka', s: vecer ? 'Vyspat se do rána' : 'Spát se chodí od 17:00', off: !vecer, f: () => H.spat() },
      { x: 49, y: 46, t: 'Šatník', s: 'Převleč se', f: () => H.satnik() },
      { x: 27, y: 26, t: 'Co umím', s: 'Hvězdy za učení', zustan: true, f: () => hvezdy(H) },
      { x: 74, y: 52, t: 'Do kuchyně', s: 'Vaření', zustan: true, f: () => { aktualni = 'kuchyn'; $('interier')._kresli(); } },
    ];
    case 'kuchyn': return [
      { x: 19, y: 56, t: 'Plotna', s: S.stavba.faze >= 1 ? 'Vařit – nová trouba peče i koláč' : 'Vařit z batohu a spíže', zpet: true, f: () => H.varit() },
    ];
    case 'osetrovna': return H.osetrovna.mista();
    case 'lekarna': return H.lekarna.mista();
    case 'knihovna': return H.knihovna.mista();
    case 'herna': return H.herna.mista();
  }
  return [];
}

export function panel(html) {
  const d = $('intPanel');
  d.innerHTML = `<div class="blok">${html}<div class="radek"><span></span><button class="btn go" id="intPanelOk">Zavřít</button></div></div>`;
  d.hidden = false; d.querySelector('#intPanelOk').onclick = () => { d.hidden = true; };
}
function hvezdy(H) {
  const S = H.S, d = $('intPanel');
  d.innerHTML = `<div class="blok"><h3>Co už umíš</h3><div class="hvezdy">${Object.entries(PREDMETY).filter(([k]) => k !== 'anglictina' || S.hv[k])
    .map(([k, n]) => `<div class="hv" style="border-left:6px solid ${BARVY[k]}">${n}<big>${S.hv[k] || 0} ★</big></div>`).join('')}</div>
    <div class="radek"><span></span><button class="btn go" id="intPanelOk">Zavřít</button></div></div>`;
  d.hidden = false; d.querySelector('#intPanelOk').onclick = () => { d.hidden = true; };
}

let aktualni = 'pokoj';
export const ORDINACE = { id: 'ordinace', mistnosti: MISTNOSTI, postaveno: (S, k) => postaveno(S, k), mista, pozadi: POZADI, vychozi: 'pokoj',
  zatluceno: m => `Postav: ${FAZE[m.faze].n}`, zatlucenoTxt: m => `Dveře jsou zatlučené. ${m.n} se staví ve stavebním plánu.`, plan: H => H.plan() };
const aktualniDum = {};
let dum = ORDINACE;
export function interier(H, mistnost, d = ORDINACE) {
  const S = H.S, el = $('interier');
  if (d !== dum) { aktualniDum[dum.id] = aktualni; dum = d; aktualni = aktualniDum[d.id] || d.vychozi; }
  el.dataset.dum = d.id;
  const MIS = d.mistnosti, post = k => d.postaveno(S, k);
  if (mistnost && post(mistnost)) aktualni = mistnost;
  if (!post(aktualni)) aktualni = d.vychozi;
  const zavri = () => { el.hidden = true; $('intPanel').hidden = true; };
  const kresli = () => {
    const obr = H.pozadi(d.pozadi[aktualni]);
    const sc = el.querySelector('.iscena');
    sc.style.backgroundImage = obr ? `linear-gradient(var(--ton,#fff),var(--ton,#fff)),url(${obr})` : '';
    sc.classList.toggle('bezobr', !obr);
    el.querySelector('.ititul').textContent = MIS[aktualni].n;
    sc.dataset.m = aktualni;
    const vrstva = el.querySelector('.imista'); vrstva.textContent = '';
    // poloha v obrázku (16:9, background-size: cover) → poloha ve scéně
    const r = sc.getBoundingClientRect(), k = Math.max(r.width / 16, r.height / 9), iw = 16 * k, ih = 9 * k;
    const bod = (x, y) => [(r.width - iw) / 2 + iw * x / 100, (r.height - ih) / 2 + ih * y / 100];
    for (const m of d.mista(H, aktualni)) {
      if (m.sp || m.spr) {   // zvířátko (pacient, tygřík) nad místem
        const c = spriteCanvas(m.spr ? m.spr() : H.sprite(m.sp), Math.round(ih * (m.spV || 0.2)), 'ipac'); const [px, py] = bod(m.spX ?? m.x, m.spY ?? m.y - 10);
        c.style.left = px + 'px'; c.style.top = py + 'px'; vrstva.append(c);
      }
      const b = document.createElement('button');
      b.className = 'imisto' + (m.off ? ' off' : '') + (m.pozor ? ' pozor' : '');
      const [x, y] = bod(m.x, m.y); b.style.left = x + 'px'; b.style.top = y + 'px';
      b.innerHTML = `<i></i><span><b>${m.t}</b><small>${m.s || ''}</small></span>`;
      b.onclick = async () => {
        if (m.off) { H.toast(m.s); return; }
        if (m.zustan) { m.f(); return; }
        zavri(); await m.f();
        if (m.zpet) interier(H, aktualni, d);
      };
      vrstva.append(b);
      // u kraje (obrázek je ořezaný na výšku/šířku obrazovky) posunout cedulku dovnitř scény
      const w = b.offsetWidth, h = b.offsetHeight;
      b.style.left = Math.min(Math.max(x, w / 2 + 8), r.width - w / 2 - 8) + 'px';
      b.style.top = Math.min(Math.max(y, h / 2 + 64), r.height - h / 2 - 8) + 'px';
    }
    const dv = el.querySelector('.idvere'); dv.textContent = '';
    for (const [k, m] of Object.entries(MIS)) {
      const ok = post(k), b = document.createElement('button');
      b.className = 'idvere1' + (k === aktualni ? ' tu' : '') + (ok ? '' : ' zatluceno');
      const nh = H.pozadi(d.pozadi[k]);
      b.innerHTML = `<span class="iik${!nh && m.ik ? ' emo' : ''}"${nh ? ` style="background-image:url(${nh})"` : ''}>${!nh && m.ik ? m.ik : ''}</span><b>${m.n}</b>${ok ? '' : `<small>${d.zatluceno(m)}</small>`}`;
      b.onclick = () => { if (!ok) { H.toast(d.zatlucenoTxt(m)); return; } aktualni = k; kresli(); };
      dv.append(b);
    }
  };
  el.querySelector('#iZpet').onclick = zavri;
  el.querySelector('#iPlan').hidden = !d.plan;
  el.querySelector('#iPlan').onclick = () => { zavri(); d.plan(H); };
  el._kresli = kresli;
  el.hidden = false; kresli();
  if (!el._resize) { el._resize = true; addEventListener('resize', () => { if (!el.hidden) el._kresli(); }); }
}
export const mistnost = () => aktualni;
