/* Světlo podle času dne – barevná úprava, žádné nové obrázky.
   Kompozice: canvas mapy (CSS saturate/brightness) → tónovací vrstva (multiply: barva dne + směr světla,
   v noci do ní lampy „vykrojí“ teplé světlo) → vrstva záře (screen: jádra lamp, světlušky). */

/* minuta → [multiply barva, saturace, jas, síla noci 0–1] */
const KLIC = [
  [0, [62, 74, 150], 0.55, 0.92, 1],
  [270, [62, 74, 150], 0.55, 0.92, 1],
  [330, [196, 170, 210], 0.75, 0.95, 0.55],  // svítání
  [390, [248, 222, 228], 0.95, 1.0, 0.08],   // ráno lehce růžové
  [480, [228, 238, 252], 1.0, 1.03, 0],      // ráno chladné světlé
  [720, [255, 255, 255], 1.06, 1.02, 0],     // poledne neutrál
  [960, [255, 242, 222], 1.06, 1.0, 0],      // odpoledne lehce teplé
  [1110, [255, 200, 140], 1.12, 0.98, 0.05], // večer zlatý
  [1170, [240, 160, 130], 1.0, 0.96, 0.25],
  [1230, [160, 135, 205], 0.8, 0.94, 0.6],   // soumrak fialový
  [1320, [62, 74, 150], 0.55, 0.92, 1],      // noc
  [1440, [62, 74, 150], 0.55, 0.92, 1],
];
const mix = (a, b, t) => a + (b - a) * t;
export function grade(m) {
  m = ((m % 1440) + 1440) % 1440;
  let i = 0; while (i < KLIC.length - 2 && KLIC[i + 1][0] <= m) i++;
  const A = KLIC[i], B = KLIC[i + 1], t = (m - A[0]) / (B[0] - A[0] || 1), s = t * t * (3 - 2 * t);
  return { mul: A[1].map((v, k) => mix(v, B[1][k], s)), sat: mix(A[2], B[2], s), jas: mix(A[3], B[3], s), noc: mix(A[4], B[4], s) };
}
const rgb = (c, a = 1) => `rgba(${c.map(v => Math.round(v)).join(',')},${a})`;

const SVETLO = [255, 228, 185];   // barva lampy / lucerny

export function vytvorVrstvy(mapaCv) {
  const ton = document.createElement('canvas'), zar = document.createElement('canvas');
  ton.id = 'ton'; zar.id = 'zar';
  mapaCv.after(ton, zar);
  const tg = ton.getContext('2d'), zg = zar.getContext('2d');
  const KT = 0.25;                 // tónovací vrstva je samé přechody → stačí čtvrtinové rozlišení
  let posl = '';
  return {
    /* m = minuta (spojitá), VW/VH = velikost v CSS px, lampy [{x,y,r,sila}] a svetlusky [{x,y,a}] v px obrazovky */
    kresli(m, VW, VH, DPR, lampy = [], svetlusky = []) {
      const G = grade(m);
      const f = `saturate(${G.sat.toFixed(3)}) brightness(${G.jas.toFixed(3)})`;
      if (f !== posl) { mapaCv.style.filter = f; posl = f;
        document.documentElement.style.setProperty('--ton', rgb(G.mul.map(v => mix(v, 255, 0.4))));
        document.documentElement.style.setProperty('--noc', G.noc.toFixed(3)); }
      // tónování
      const tw = Math.ceil(VW * KT), th = Math.ceil(VH * KT);
      if (ton.width !== tw || ton.height !== th) { ton.width = tw; ton.height = th; }
      tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over';
      const gr = tg.createLinearGradient(0, 0, tw, th);    // světlo zleva shora
      gr.addColorStop(0, rgb(G.mul.map(v => mix(v, 255, 0.28 * (1 - G.noc * 0.6)))));
      gr.addColorStop(1, rgb(G.mul.map(v => v * (0.94 - G.noc * 0.06))));
      tg.fillStyle = gr; tg.fillRect(0, 0, tw, th);
      if (G.noc > 0.02) {
        tg.setTransform(KT, 0, 0, KT, 0, 0);
        for (const l of lampy) {
          const r = l.r, a = Math.min(1, G.noc * (l.sila ?? 1));
          const rg = tg.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
          rg.addColorStop(0, rgb(SVETLO, 0.95 * a)); rg.addColorStop(0.45, rgb(SVETLO, 0.55 * a)); rg.addColorStop(1, rgb(SVETLO, 0));
          tg.fillStyle = rg; tg.fillRect(l.x - r, l.y - r, r * 2, r * 2);
        }
      }
      // záře
      const zw = Math.ceil(VW * DPR * 0.5), zh = Math.ceil(VH * DPR * 0.5);
      if (zar.width !== zw || zar.height !== zh) { zar.width = zw; zar.height = zh; }
      zg.setTransform(1, 0, 0, 1, 0, 0); zg.clearRect(0, 0, zw, zh);
      zar.style.opacity = Math.min(1, G.noc * 1.2).toFixed(3);
      if (G.noc > 0.02) {
        const k = DPR * 0.5; zg.setTransform(k, 0, 0, k, 0, 0);
        for (const l of lampy) if (l.jadro) {
          const r = l.jadro, rg = zg.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
          rg.addColorStop(0, 'rgba(255,220,150,.75)'); rg.addColorStop(1, 'rgba(255,170,80,0)');
          zg.fillStyle = rg; zg.fillRect(l.x - r, l.y - r, r * 2, r * 2);
        }
        for (const s of svetlusky) {
          if (s.a <= 0.02) continue;
          const rg = zg.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
          rg.addColorStop(0, `rgba(230,255,140,${s.a})`); rg.addColorStop(0.25, `rgba(190,255,90,${s.a * 0.5})`); rg.addColorStop(1, 'rgba(120,255,60,0)');
          zg.fillStyle = rg; zg.fillRect(s.x - s.r * 4, s.y - s.r * 4, s.r * 8, s.r * 8);
        }
      }
      return G;
    },
  };
}
