/* Opravený Mrakův balón v údolí (fáze E): nabídka u balónu, přistávací místa (odemknou se pěšky), přelet s kurzem.
   Kurz = vlastivěda: na mapě se u balónu ukáže růžice s 8 světovými stranami a čárkovaná čára k cíli; hráčka klepne
   na směr, kterým leží cíl. Pak balón vzlétne, přeletí a přistane (hrdinka i tygřík jsou v koši). */
import { zvuk } from './zvuk.js';
import * as DOP from './doprava.js';

const R = 2.3;   // délka ramene růžice v políčkách
const OSY = { S: [0, -1], SV: [1, -1], V: [1, 0], JV: [1, 1], J: [0, 1], JZ: [-1, 1], Z: [-1, 0], SZ: [-1, -1] };   // vektor v políčkách (sever = −y)

export function vytvor(A) {
  const S = A.S;
  let kurz = null;     // { bx, by, tx, ty, cil, chyby, hotovo }
  let vzduch = null;   // { px, py, h }
  const balon = () => A.najdi('vrak');
  const ma = () => DOP.mam(S, 'balon');

  /* balón stojí tam, kde naposledy přistál */
  function umisti() {
    if (!ma()) return;
    const m = DOP.MISTA[S.dop.kde] || DOP.MISTA.jeskyne, v = balon();
    if (v.x !== m.b[0] || v.y !== m.b[1]) A.presun(v, m.b[0], m.b[1]);
  }

  /* přistávací místo se odemkne, když k němu hrdinka dojde */
  function poKroku(x, y) {
    if (!ma()) return;
    for (const [id, m] of Object.entries(DOP.MISTA)) {
      if (m.kotviste && !S.dop.kotviste) continue;
      if (Math.max(Math.abs(m.b[0] - x), Math.abs(m.b[1] - y)) <= 1 && DOP.odemkniMisto(S, id)) {
        A.toast(`🚩 Nové přistávací místo: ${m.n}. Sem teď můžeš doletět balónem!`, 3400); A.prach(m.b[0], m.b[1], '#f08a3c'); A.ulozit();
      }
    }
  }

  async function pristani(o) {
    const m = DOP.MISTA[o.misto];
    if (m.kotviste && !S.dop.kotviste) return;
    const nove = DOP.odemkniMisto(S, o.misto); A.ulozit();
    const tu = S.dop.kde === o.misto;
    await A.rekni(o, `${m.kotviste ? 'Kotviště balónu u ordinace.' : 'Přistávací místo s větrným rukávem.'} ${nove ? 'Teď je odemčené – sem můžeš doletět balónem!' : ''}${tu ? ' Balón stojí právě tady.' : ` Balón teď stojí: ${DOP.MISTA[S.dop.kde].n.toLowerCase()}.`}\n\nVětrný rukáv ukazuje, odkud fouká vítr: širokým koncem k větru, špičkou tam, kam vítr fouká.`);
  }

  /* nabídka u balónu (po konci mapy 1) */
  async function nabidka(o) {
    const cile = DOP.odemcenaMista(S).filter(k => k !== S.dop.kde);
    const akce = [{ t: 'Letět v údolí', f: () => udoli(o, cile) }];
    if (S.p.mapa1) akce.push({ t: '🌍 Mapa světa', f: () => A.svetMapa(true) });
    akce.push({ t: 'Zavřít' });
    const i = await A.rekni(o, `Mrakův balón – teď je náš! ${cile.length ? 'Kam poletíme?' : 'V údolí zatím nemáme kam letět: dojdi pěšky k přistávacímu místu s větrným rukávem (u mlýna, u rybníka, u myslivny), tím ho odemkneš.'}`, akce);
    await akce[i].f?.();
  }

  async function udoli(o, cile) {
    if (!cile.length) { await A.rekni({ typ: 'tygrik' }, 'Nejdřív musíme najít další přistávací místo. Hledej větrné rukávy – oranžovobílé pytlíky na tyči!'); return; }
    const i = await A.rekni(o, 'Kam poletíme?', [...cile.map(k => ({ t: DOP.MISTA[k].n })), { t: 'Zpět' }]);
    const cil = cile[i]; if (!cil) return;
    if (!await vyberKurz(cil)) return;
    await prelet(cil);
  }

  /* kurz na mapě: hráčka klepne na rameno růžice */
  function vyberKurz(cil) {
    const v = balon(), m = DOP.MISTA[cil];
    kurz = { bx: v.x, by: v.y, tx: m.b[0], ty: m.b[1], cil, chyby: 0 };
    const dx = m.b[0] - v.x, dy = m.b[1] - v.y;
    kurz.spravne = Math.atan2(dx, -dy) * 180 / Math.PI;   // úhel od severu po směru hodin
    A.dlg(true);
    A.zoom(0.7); A.ukazNa(v.x + dx * 0.35, v.y + dy * 0.35, 600);
    A.toast(`Kterým směrem leží ${m.kam}? Čárkovaná čára vede k cíli – klepni na správnou světovou stranu.`, 5000);
    return new Promise(ok => { kurz.hotovo = ok; });
  }
  function klepnuti(wx, wy) {
    if (!kurz) return false;
    for (const [k, [dx, dy]] of Object.entries(OSY)) {
      const [ex, ey] = A.svet(kurz.bx + dx * R / Math.hypot(dx, dy), kurz.by + dy * R / Math.hypot(dx, dy));
      if (Math.hypot(wx - ex, wy - ey) > 40) continue;
      const u = DOP.uhelStrany(k), r = Math.abs(((u - kurz.spravne) % 360 + 540) % 360 - 180);
      const spravna = DOP.strana(Math.sin(kurz.spravne * Math.PI / 180), Math.cos(kurz.spravne * Math.PI / 180));
      if (r <= 30) {
        A.zapis('vlastiveda', 'kurz', true, '');
        A.toast(`Ano! Letíme na ${DOP.NAZEV_STRANY[k]}. 🎈`, 2200);
        const ok = kurz.hotovo; kurz = null; A.dlg(false); ok(true);
      } else {
        kurz.chyby++; A.zapis('vlastiveda', 'kurz', false, `cíl na ${DOP.NAZEV_STRANY[spravna]}, klepla na ${DOP.NAZEV_STRANY[k]}`);
        kurz.zle = k;
        A.toast(kurz.chyby >= 2 ? `Čára vede podél ramene ${spravna} – rozsvítila jsem ho zeleně.` : `Na ${DOP.NAZEV_STRANY[k]} to není. Podívej se, podél kterého ramene vede čárkovaná čára.`, 3600);
        if (kurz.chyby >= 2) kurz.ukaz = spravna;
      }
      return true;
    }
    A.toast('Klepni na písmenko světové strany na růžici u balónu.', 2400);
    return true;
  }

  async function prelet(cil) {
    const v = balon(), m = DOP.MISTA[cil], z = [v.x, v.y], k = m.b;
    vzduch = { px: z[0], py: z[1], h: 0 }; zvuk('balon_horak');
    const anim = (ms, f) => new Promise(ok => { const t0 = performance.now(); const s = t => { const q = Math.min(1, (t - t0) / ms); f(q); if (q < 1) requestAnimationFrame(s); else ok(); }; requestAnimationFrame(s); });
    const hlad = q => q * q * (3 - 2 * q);
    A.prach(z[0], z[1], '#ffffff');
    await anim(1100, q => { vzduch.h = 190 * hlad(q); });
    const d = Math.hypot(k[0] - z[0], k[1] - z[1]);
    await anim(Math.max(1800, d * 110), q => {
      const e = hlad(q); vzduch.px = z[0] + (k[0] - z[0]) * e; vzduch.py = z[1] + (k[1] - z[1]) * e;
      A.sleduj(vzduch.px, vzduch.py); A.odkryj(Math.round(vzduch.px), Math.round(vzduch.py));
    });
    A.presun(v, k[0], k[1]);
    await anim(1100, q => { vzduch.h = 190 * (1 - hlad(q)); });
    vzduch = null;
    A.vystup(m.h[0], m.h[1]); A.prach(k[0], k[1], '#ffffff');
    S.dop.kde = cil; A.ubehne(20, 2); A.ulozit();
    A.toast(`Přistáli jsme: ${m.n}. Let trval 20 minut – pěšky by to bylo mnohem dál!`, 3000);
  }

  /* kreslení (volá hra.js): růžice s 8 rameny a čára k cíli */
  function kresliKurz(g, cas) {
    if (!kurz) return;
    const [cx, cy] = A.svet(kurz.bx, kurz.by), [tx, ty] = A.svet(kurz.tx, kurz.ty);
    g.save();
    g.setLineDash([16, 12]); g.lineDashOffset = -cas * 30; g.strokeStyle = '#f08a3c'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]);
    g.lineWidth = 5; g.fillStyle = 'rgba(240,138,60,.25)'; g.beginPath(); g.ellipse(tx, ty, 46 + Math.sin(cas * 4) * 4, 23 + Math.sin(cas * 4) * 2, 0, 0, 7); g.fill(); g.stroke();
    g.font = '800 22px "Baloo 2",sans-serif'; g.textAlign = 'center';
    const n = DOP.MISTA[kurz.cil].n, w = g.measureText(n).width + 24;
    g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(tx - w / 2, ty - 92, w, 34, 17); g.fill(); g.strokeStyle = '#f08a3c'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#2a2340'; g.fillText(n, tx, ty - 68);
    for (const [k, [dx, dy]] of Object.entries(OSY)) {
      const l = R / Math.hypot(dx, dy), [ex, ey] = A.svet(kurz.bx + dx * l, kurz.by + dy * l);
      const hl = k === 'S', zle = kurz.zle === k, uk = kurz.ukaz === k;
      const f = uk ? '#2fa35a' : zle ? '#b9b3c9' : hl ? '#e2553f' : '#2a2340';
      g.strokeStyle = f; g.lineWidth = k.length === 1 ? 6 : 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); g.stroke();
      const r = k.length === 1 ? 27 : 24;
      g.fillStyle = uk ? '#d9f5e2' : '#fffaf0'; g.beginPath(); g.arc(ex, ey, r + (uk ? Math.sin(cas * 6) * 3 : 0), 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke();
      g.fillStyle = f; g.font = `800 ${k.length === 1 ? 26 : 20}px "Baloo 2",sans-serif`; g.fillText(k, ex, ey + 8);
    }
    g.fillStyle = '#2a2340'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
    g.restore();
  }
  /* balón ve vzduchu: stín na zemi + balón nad ním */
  function kresliVzduch(g, s, cas) {
    if (!vzduch || !s) return;
    const [cx, cy] = A.svet(vzduch.px, vzduch.py), k = 1 - vzduch.h / 400;
    g.fillStyle = `rgba(38,66,30,${0.25 * k})`; g.beginPath(); g.ellipse(cx, cy, 60 * k, 26 * k, 0, 0, 7); g.fill();
    const hup = Math.sin(cas * 2.4) * 4 * (vzduch.h / 190);
    g.drawImage(s.c, cx - s.ax, cy - s.ay - vzduch.h + hup, s.w, s.h);
    plamen(g, cx - s.ax + s.w * 0.5, cy - s.ay - vzduch.h + hup + s.h * 0.725, s.w / 265, cas, true);
  }

  return { umisti, poKroku, pristani, nabidka, klepnuti, kresliKurz, kresliVzduch, get vzduch() { return vzduch; }, get kurz() { return kurz; } };
}

/* plamen hořáku mezi košem a ústím balónu (x, y = hubice hořáku). Na zemi hoří v krátkých dávkách, v letu skoro pořád. */
export function plamen(g, x, y, k, cas, letí = false) {
  const f = (cas * 0.45) % 1, sila = letí ? 0.75 + 0.25 * Math.sin(cas * 9) : f < 0.22 ? Math.sin(f / 0.22 * Math.PI) : 0;
  if (sila < 0.05) return;
  const h = (16 + 6 * Math.sin(cas * 23)) * sila * k * 1.6, w = 7 * k * (0.7 + 0.3 * sila);
  g.save(); g.globalCompositeOperation = 'lighter';
  const zar = g.createRadialGradient(x, y - h * 0.5, 0, x, y - h * 0.5, h * 1.3);
  zar.addColorStop(0, `rgba(255,170,60,${0.35 * sila})`); zar.addColorStop(1, 'rgba(255,120,30,0)');
  g.fillStyle = zar; g.beginPath(); g.arc(x, y - h * 0.5, h * 1.3, 0, 7); g.fill();
  g.restore();
  for (const [c, kw, kh] of [['#ff8a2a', 1, 1], ['#ffd34d', 0.6, 0.72], ['#fff6c8', 0.3, 0.42]]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - w * kw, y);
    g.quadraticCurveTo(x - w * kw * 0.9, y - h * kh * 0.6, x + Math.sin(cas * 17) * w * 0.3, y - h * kh);
    g.quadraticCurveTo(x + w * kw * 0.9, y - h * kh * 0.6, x + w * kw, y); g.closePath(); g.fill();
  }
}
