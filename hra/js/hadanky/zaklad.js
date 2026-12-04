/* Společný základ hádanek: okno přes mapu, bublina, tažení prstem, odměna a zápis do statistiky. */
import { zaznamenej } from '../stav.js';

/* hra.js sem při startu doplní napojení na stav a kresby */
export const ctx = { S: null, ulozit: () => {}, sprite: () => null, hrdinka: () => null, pridejMince: () => {} };

import { zvuk, ztlum } from '../zvuk.js';
export const cekej = ms => new Promise(r => setTimeout(r, ms));
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* nakreslí sprite (z kresby.js / hrdinku) do canvasu dané výšky v CSS px */
export function spriteCanvas(s, vyska, cls = '') {
  const c = el('canvas', cls);
  if (!s) return c;
  const R = Math.min(2, devicePixelRatio || 1), k = vyska / s.h;
  c.width = Math.ceil(s.w * k * R); c.height = Math.ceil(s.h * k * R);
  c.style.width = s.w * k + 'px'; c.style.height = vyska + 'px';
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s.c, 0, 0, c.width, c.height);
  return c;
}

/* ---------- okno ---------- */
export function okno({ titul, predmet, trida = '', bezTygra = false, nahrad = null }) {   // nahrad = [[slovo, náhrada], …] v zadání a bublinách
  const box = document.getElementById('had');
  if (box.hidden) zvuk('okno');
  ztlum(true);
  box.textContent = ''; box.className = 'had ' + trida; box.hidden = false;
  const karta = el('div', 'hkarta');
  const hlava = el('header', 'hhlava');
  const stitek = el('span', 'hstitek ' + predmet, { matika: 'Matika', cestina: 'Čeština', priroda: 'Přírodověda', anglictina: 'Angličtina', vlastiveda: 'Vlastivěda' }[predmet] || '');
  const h = el('h2', '', titul);
  const zad = el('p', 'hzadani');
  hlava.append(stitek, h);
  const plocha = el('div', 'hplocha');
  if (ctx.pozadi) { plocha.classList.add('sobr'); plocha.style.backgroundImage = `linear-gradient(#fffaf055,#fffaf055),linear-gradient(var(--ton,#fff),var(--ton,#fff)),url(${ctx.pozadi})`; }   // prostřední vrstva = tónování podle času dne (multiply)
  const pata = el('footer', 'hpata');
  const bub = el('div', 'hbub'); bub.hidden = true;
  karta.append(hlava, zad, plocha, pata, bub); box.append(karta);
  /* křížek = přeskočit (úkol se přeruší bez odměny, dá se zkusit znovu) */
  if (ctx.zrus) { const zr = ctx.zrus, x = el('button', 'hzrus', '✕'); x.title = 'Přeskočit'; x.setAttribute('aria-label', 'Přeskočit');
    x.onclick = () => { zvuk('preskoc'); ztlum(false); box.hidden = true; box.textContent = ''; zr(); }; karta.append(x); hlava.classList.add('smzrus'); }
  let bubT = 0;
  /* tygřík parťák poradí (od 4. úrovně přátelství, 1× za den): zvýrazní prvek se správnou odpovědí */
  if (!bezTygra && ctx.tygr?.muze()) {
    const t = el('button', 'htygr', `🐯 ${ctx.tygr.jmeno()} poradí`);
    t.onclick = () => {
      const cil = [...box.querySelectorAll('*')].find(e => e._test === true && !e.disabled && !e.dataset?.zamceno && !e.classList.contains('nasel') && !e.classList.contains('ok'));
      bub.className = 'hbub'; bub.hidden = false; clearTimeout(bubT); bubT = setTimeout(() => bub.hidden = true, 2600);
      if (!cil) { bub.innerHTML = `${ctx.tygr.jmeno()}: Tohle zvládneš sama, věřím ti!`; return; }
      zvuk('mnau'); zvuk('napoveda'); cil.classList.add('htygrsvit'); bub.innerHTML = `${ctx.tygr.jmeno()}: Psst… zkus tohle!`; ctx.tygr.pouzij(); t.remove();
    };
    hlava.append(t);
  }
  const tx = t => nahrad ? nahrad.reduce((s, [a, b]) => s.replaceAll(a, b), String(t)) : t;
  return {
    karta, plocha, pata,
    zadani(t) { zad.innerHTML = tx(t); },
    bublina(t, typ = '', ms = 2600) {
      t = tx(t);
      if (typ === 'ok') zvuk('spravne', { odstup: 400 }); else if (typ === 'chyba') zvuk('vedle', { odstup: 400 });
      bub.className = 'hbub ' + typ; bub.innerHTML = t; bub.hidden = true; void bub.offsetWidth; bub.hidden = false;
      clearTimeout(bubT); if (ms) bubT = setTimeout(() => bub.hidden = true, ms);
    },
    tlacitko(t, cls, fn) { const b = el('button', 'btn ' + (cls || ''), t); b.onclick = fn; pata.append(b); return b; },
    zavri() { if (!box.hidden) zvuk('zavri'); ztlum(false); box.hidden = true; box.textContent = ''; },
  };
}

/* konec hádanky: odměna podle počtu chyb */
export async function hotovo(o, text, chyby) {
  const m = chyby === 0 ? 10 : chyby === 1 ? 6 : 3;
  o.karta.style.pointerEvents = 'none';
  await cekej(1300);
  zvuk('hotovo');
  ctx.pridejMince(m);
  ctx.poHadance?.();
  const z = el('div', 'hhotovo', `<b>${text}</b><span class="hmince">+${m}</span>`);
  o.karta.append(z);
  setTimeout(() => zvuk('mince'), 500);
  await cekej(1800);
  o.zavri();
  ctx.ulozit();
  return { ok: true, chyby };
}
export function zapis(predmet, mech, ok, popis) { zaznamenej(ctx.S, predmet, mech, ok, popis); ctx.ulozit(); }

/* srdíčka / hvězdičky z elementu */
export function srdce(z, n = 5, znak = '♥') {
  zvuk('srdce');
  const r = z.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = el('div', 'hsrdce', znak);
    s.style.left = r.left + r.width * (0.25 + Math.random() * 0.5) + 'px'; s.style.top = r.top + r.height * 0.3 + 'px';
    s.style.animationDelay = i * 0.12 + 's'; document.body.append(s); setTimeout(() => s.remove(), 2200);
  }
}
export function zatres(z) { zvuk('vedle', { odstup: 400 }); z.classList.remove('htres'); void z.offsetWidth; z.classList.add('htres'); }

/* ---------- tažení prstem ----------
   prvek se dá chytit; při puštění se zjistí cíl (prvek s atributem data-cil pod prstem).
   pusten(cil) vrátí true = přijato (prvek zůstane, kam ho volající dá), false = vrátí se zpět. */
export function tahatelny(prvek, { pusten, zacatek }) {
  prvek.classList.add('htah');
  prvek.addEventListener('pointerdown', e => {
    if (prvek.dataset.zamceno) return;
    e.preventDefault(); prvek.setPointerCapture(e.pointerId);
    zacatek?.(); zvuk('zvedni');
    const r = prvek.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    const duch = prvek.cloneNode(true); duch.classList.add('hduch');
    // canvasy se klonují prázdné – překreslit
    prvek.querySelectorAll('canvas').forEach((c, i) => duch.querySelectorAll('canvas')[i].getContext('2d').drawImage(c, 0, 0));
    Object.assign(duch.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.append(duch); prvek.classList.add('hdrzen');
    let nad = null;
    const cilPod = (x, y) => { duch.style.visibility = 'hidden'; const t = document.elementFromPoint(x, y)?.closest('[data-cil]'); duch.style.visibility = ''; return t; };
    const mv = ev => {
      duch.style.left = ev.clientX - dx + 'px'; duch.style.top = ev.clientY - dy + 'px';
      const t = cilPod(ev.clientX, ev.clientY);
      if (t !== nad) { nad?.classList.remove('hnad'); nad = t; nad?.classList.add('hnad'); }
    };
    const up = async ev => {
      prvek.removeEventListener('pointermove', mv); prvek.removeEventListener('pointerup', up); prvek.removeEventListener('pointercancel', up);
      nad?.classList.remove('hnad');
      const t = ev.type === 'pointerup' ? cilPod(ev.clientX, ev.clientY) : null;
      const ok = t ? await pusten(t) : false;
      zvuk(ok ? 'pust' : 'zpet');
      if (!ok) {
        duch.style.transition = 'left .3s cubic-bezier(.3,1.4,.6,1),top .3s cubic-bezier(.3,1.4,.6,1)';
        duch.style.left = r.left + 'px'; duch.style.top = r.top + 'px';
        await cekej(300);
      }
      duch.remove(); prvek.classList.remove('hdrzen');
    };
    prvek.addEventListener('pointermove', mv); prvek.addEventListener('pointerup', up); prvek.addEventListener('pointercancel', up);
  });
}
