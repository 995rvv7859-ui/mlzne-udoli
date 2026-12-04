/* Opravený Mrakův balón v údolí (fáze E): nabídka u balónu, přistávací místa (odemknou se pěšky), přelet.
   Přelet = řízení proti větru (js/vitr.js): na mapě čárkovaná trasa a kroužek u cíle, vítr se mění a odfukuje balón,
   hráčka klepe vedle balónu proti větru; na konci dovede stín balónu do kroužku. Hrdinka i tygřík jsou v koši. */
import { zvuk } from './zvuk.js';
import * as DOP from './doprava.js';
import { ridit, NA } from './vitr.js';
import { TW, TH } from './mapa.js';

const OSY = { S: [0, -1], SV: [1, -1], V: [1, 0], JV: [1, 1], J: [0, 1], JZ: [-1, 1], Z: [-1, 0], SZ: [-1, -1] };   // vektor v políčkách (sever = −y)
const TOL = 72;   // poloměr kroužku přistání (px světa, na zemi elipsa 2 : 1)
const zeSveta = (wx, wy) => { const a = wx / (TW / 2), b = wy / (TH / 2); return [(a + b) / 2, (b - a) / 2]; };
const SMER = Object.fromEntries(Object.entries(OSY).map(([k, [dx, dy]]) => { const x = (dx - dy) * TW / 2, y = (dx + dy) * TH / 2, d = Math.hypot(x, y); return [k, [x / d, y / d]]; }));

export function vytvor(A) {
  const S = A.S;
  let trasa = null;    // { bx, by, tx, ty, cil } – čárkovaná čára a kroužek během letu
  let vzduch = null;   // { px, py, h }
  const balon = () => A.najdi('vrak');
  const ma = () => DOP.mam(S, 'balon');

  /* balón stojí tam, kde naposledy přistál */
  function umisti() {
    if (!ma()) return;
    const m = DOP.MISTA[S.dop.kde] || DOP.MISTA.jeskyne, v = balon();
    if (!v) return;   // mapa bez vraku (Sever – balón je tam vlastní objekt)
    if (v.x !== m.b[0] || v.y !== m.b[1]) A.presun(v, m.b[0], m.b[1]);
  }

  /* přistávací místo se odemkne, když k němu hrdinka dojde */
  function poKroku(x, y) {
    if (!ma() || !balon()) return;   // přistávací místa jsou jen v údolí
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
    await prelet(cil);
  }

  async function prelet(cil) {
    const v = balon(), m = DOP.MISTA[cil], z = [v.x, v.y], k = m.b;
    const anim = (ms, f) => new Promise(ok => { const t0 = performance.now(); const s = t => { const q = Math.min(1, (t - t0) / ms); f(q); if (q < 1) requestAnimationFrame(s); else ok(); }; requestAnimationFrame(s); });
    const hlad = q => q * q * (3 - 2 * q);
    const d = Math.hypot(k[0] - z[0], k[1] - z[1]);
    const strana = DOP.strana(k[0] - z[0], -(k[1] - z[1]));
    trasa = { bx: z[0], by: z[1], tx: k[0], ty: k[1], cil };
    vzduch = { px: z[0], py: z[1], h: 0 }; zvuk('balon_horak');
    A.dlg(true);
    try {
      A.zoom(0.7); A.ukazNa(z[0] + (k[0] - z[0]) * 0.2, z[1] + (k[1] - z[1]) * 0.2, 600);
      A.prach(z[0], z[1], '#ffffff');
      await anim(1100, q => { vzduch.h = 190 * hlad(q); });
      const [zx, zy] = A.svet(z[0], z[1]), [kx, ky] = A.svet(k[0], k[1]);
      const r = await ridit({
        rodic: document.body, z: [zx, zy], k: [kx, ky], trvani: Math.max(10, Math.min(18, 8 + d * 0.4)), poryvy: d < 10 ? 1 : 2,
        sila: TOL * 0.8, tol: TOL, ey: 0.5, ruzice: 'ls', smer: s => SMER[s],
        balonNaObr: () => A.naObr(...(vzduch.stred || [zx, zy - 260])),
        vykresli: (wx, wy) => { [vzduch.px, vzduch.py] = zeSveta(wx, wy); A.sleduj(vzduch.px, vzduch.py); A.odkryj(Math.round(vzduch.px), Math.round(vzduch.py)); },
        zapis: (ok, pozn) => A.zapis('vlastiveda', 'let_vitr', ok, pozn),
        uvod: `<b>🎈 Letíme ${NA[strana]} – ${m.n}.</b><small>Až zafouká vítr, klepej vedle balónu proti větru. Vrtulka ho postrčí.</small>`,
      });
      const p0 = [vzduch.px, vzduch.py];
      await anim(1100, q => { const e = hlad(q); vzduch.h = 190 * (1 - e); vzduch.px = p0[0] + (k[0] - p0[0]) * e; vzduch.py = p0[1] + (k[1] - p0[1]) * e; A.sleduj(vzduch.px, vzduch.py); });
      A.presun(v, k[0], k[1]);
      vzduch = null; trasa = null;
      A.vystup(m.h[0], m.h[1]); A.prach(k[0], k[1], '#ffffff');
      S.dop.kde = cil; A.ubehne(20, 2); A.ulozit();
      A.toast(r.presne && r.poryvyOK === r.poryvy ? `Přesné přistání: ${m.n}! Vítr tě nepřelstil. 🌟` : `Přistáli jsme: ${m.n}. Let trval 20 minut – pěšky by to bylo mnohem dál!`, 3000);
    } finally { vzduch = null; trasa = null; A.dlg(false); }
  }

  /* kreslení (volá hra.js): čárkovaná trasa a kroužek přistání u cíle */
  function kresliKurz(g, cas) {
    if (!trasa) return;
    const [cx, cy] = A.svet(trasa.bx, trasa.by), [tx, ty] = A.svet(trasa.tx, trasa.ty);
    g.save();
    g.setLineDash([16, 12]); g.lineDashOffset = -cas * 30; g.strokeStyle = 'rgba(240,138,60,.75)'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]);
    const sx = vzduch ? A.svet(vzduch.px, vzduch.py) : [cx, cy], uvnitr = Math.hypot(sx[0] - tx, (sx[1] - ty) / 0.5) <= TOL;
    g.lineWidth = 5; g.strokeStyle = uvnitr ? '#2fa35a' : '#f08a3c'; g.fillStyle = uvnitr ? 'rgba(47,163,90,.28)' : 'rgba(240,138,60,.22)';
    const pul = Math.sin(cas * 4) * 3;
    g.beginPath(); g.ellipse(tx, ty, TOL + pul, TOL * 0.5 + pul / 2, 0, 0, 7); g.fill(); g.stroke();
    g.font = '800 22px "Baloo 2",sans-serif'; g.textAlign = 'center';
    const n = DOP.MISTA[trasa.cil].n, w = g.measureText(n).width + 24;
    g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(tx - w / 2, ty - TOL * 0.5 - 46, w, 34, 17); g.fill(); g.strokeStyle = '#f08a3c'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#2a2340'; g.fillText(n, tx, ty - TOL * 0.5 - 22);
    g.restore();
  }
  /* balón ve vzduchu: stín na zemi + balón nad ním */
  function kresliVzduch(g, s, cas) {
    if (!vzduch || !s) return;
    const [cx, cy] = A.svet(vzduch.px, vzduch.py), k = 1 - vzduch.h / 400;
    g.fillStyle = `rgba(38,66,30,${0.25 * k})`; g.beginPath(); g.ellipse(cx, cy, 60 * k, 26 * k, 0, 0, 7); g.fill();
    const hup = Math.sin(cas * 2.4) * 4 * (vzduch.h / 190);
    g.drawImage(s.c, cx - s.ax, cy - s.ay - vzduch.h + hup, s.w, s.h);
    vzduch.stred = [cx - s.ax + s.w * 0.5, cy - s.ay - vzduch.h + hup + s.h * 0.4];
    plamen(g, cx - s.ax + s.w * 0.5, cy - s.ay - vzduch.h + hup + s.h * 0.725, s.w / 265, cas, true);
  }

  return { umisti, poKroku, pristani, nabidka, kresliKurz, kresliVzduch, get vzduch() { return vzduch; }, get leti() { return !!trasa; } };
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
