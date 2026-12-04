/* Mapa 2 – Sever (fáze G): tajga na jihu, tundra uprostřed, zamrzlá zátoka (led) oddělující severovýchodní pobřeží
   s Mrakovým táborem a moře s krami. Stejné rozhraní jako mapa.js (hra.js načte jednu z nich podle S.svet.kde).
   Terén: TRAVA = sníh, LOUKA = tundra (mech a lišejník), PISEK = břeh, VODA = moře, CESTA = vyšlapaná stezka, LED = zamrzlá zátoka
   (projde se jen na saních – cenaTerenu). Sever = −y (na obrazovce nahoru doprava), jako v údolí. */
import { ZVIRATA, naMape } from './zvirata.js';
import { nahoda as hash, sum2 } from './mapa.js';
export { nahoda, sum2 } from './mapa.js';
export const MAPA_ID = 'sever';

export const NX = 36, NY = 28;
export const TW = 128, TH = 64;
export const T = { TRAVA: 0, LOUKA: 1, CESTA: 2, VODA: 3, PISEK: 4, MOST: 5, LED: 6 };
export const CENA = { [T.TRAVA]: 3, [T.LOUKA]: 3, [T.CESTA]: 2, [T.PISEK]: 3, [T.MOST]: 2, [T.LED]: 1 };
/* led unese jen lehké saně – a jen když hrdinka zná bezpečnou cestu (hádanka Saně) */
export const cenaTerenu = (t, S) => t === T.LED ? (S.sev?.sane >= 2 ? CENA[T.LED] : Infinity) : undefined;

/* barvy terénu a drobné dekorace (hra.js) */
export const BARVY = { trava: '#eef4fa', louka: '#c9d6b4', pisek: '#d9e4ee', pisekOkraj: '#c3d2e0', voda: '#3f86c4', vodaOkraj: '#a9d4f0', cesta: '#dfe7f0', cestaOkraj: '#b9c8d8',
  led: '#bfe3f5', ledOkraj: '#e6f5fd', les: '#dde8f1', pozadi: '#dfe8f2', mini: { trava: '#eef4fa', louka: '#c9d6b4', voda: '#3f86c4', cesta: '#c9d5e2', pisek: '#d9e4ee', led: '#9fd3ee', les: '#3f7a5a' } };
export const DEKOR = { trs: { barva: '#9fb38c' }, mech: '#8fa577', vlnky: '#cfdbe7', hustota: { trava: 0.22, louka: 2, kvety: 0.25 },
  kvety: ['#ffffff', '#f4c64e', '#ffffff', '#d9a0c8'], sparkle: true };
export const DOMOV = 'kota';   // kde se spí „doma“
export const NAZEV = 'Sever';

const LED_D = [19, 23];                   // zamrzlá zátoka: pás x − y v tomto rozmezí (od horního okraje k pravému)
const MORE_D = 31;                        // moře: x − y ≥ 31
export const CESTY = [
  [[4, 24], [6, 22], [9, 20], [12, 18], [15, 16], [18, 14], [21, 12], [24, 10], [26, 8]],
  [[15, 16], [19, 17], [22, 19], [25, 20]],
];
export const CESTA = CESTY[0];

export function vytvorMapu() {
  const N = NX * NY, at = (x, y) => y * NX + x;
  const ter = new Uint8Array(N), hust = new Uint8Array(N), cesta = new Uint8Array(N);
  for (const C of CESTY) for (let i = 0; i < C.length - 1; i++) {
    let [x, y] = C[i]; const [x1, y1] = C[i + 1];
    cesta[at(x, y)] = 1;
    while (x !== x1 || y !== y1) {
      const dx = x1 - x, dy = y1 - y;
      if (Math.abs(dx) >= Math.abs(dy)) x += Math.sign(dx); else y += Math.sign(dy);
      cesta[at(x, y)] = 1;
    }
  }
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = at(x, y), d = x - y, w = sum2(x, y, 13) > 0.6 ? 1 : 0;   // mírně zvlněný okraj ledu
    ter[i] = sum2(x, y, 3) > 0.57 ? T.LOUKA : T.TRAVA;
    if (d >= MORE_D) ter[i] = T.VODA;
    else if (d === MORE_D - 1) ter[i] = T.PISEK;
    else if (d >= LED_D[0] - w && d <= LED_D[1]) ter[i] = T.LED;
    else if (d === LED_D[0] - 1 - w || d === LED_D[1] + 1) ter[i] = T.PISEK;
    const okraj = Math.min(x, y, NX - 1 - x, NY - 1 - y);
    if (ter[i] !== T.VODA && ter[i] !== T.LED && okraj < 2 - (sum2(x, y, 9) > 0.55 ? 1 : 0)) hust[i] = 1;
    if (y >= 25 && sum2(x, y, 17) > 0.42 && ter[i] !== T.LED) hust[i] = 1;   // tajga na jihu
    if (cesta[i]) { hust[i] = 0; if (ter[i] === T.TRAVA || ter[i] === T.LOUKA) ter[i] = T.CESTA; }
  }

  const obj = [];
  const add = (typ, x, y, extra = {}) => { const o = { id: typ + '_' + x + '_' + y, typ, x, y, ...extra }; obj.push(o); return o; };

  /* příběh Severu */
  add('balon', 4, 23);
  add('kota', 7, 19); add('pastevkyne', 9, 18);
  add('ohrada', 12, 22);
  add('sane', 9, 21, { pryc: true });                      // saně se objeví u koty, až je Áila půjčí
  for (const [x, y, n] of [[3, 12, 1], [18, 24, 2], [15, 5, 3]]) add('sob', x, y, { n });   // utečení sobi
  add('sova_snezna', 13, 9);
  add('liska_polarni', 21, 16);
  add('stanice', 27, 20); add('polarnice', 25, 21);
  add('tabor', 31, 5);
  for (const [x, y, n] of [[29, 3, 1], [32, 7, 2], [34, 4, 3]]) add('klec', x, y, { n });
  add('medvedice_ledni', 30, 2);
  add('medvide_kra', 32, 0, { pryc: true });               // kra s medvídětem až po otevření klecí
  /* fáze G3: pátrání – strýc Niila, rybář Oskar s boudou u zátoky, střípky u hnízda Bělky a stopy saní k ledu */
  add('niila', 5, 21); add('bouda', 24, 8); add('rybar', 23, 10);
  add('lahvicka', 11, 9); add('stopa_m', 14, 7); add('stopy_sani', 21, 6);
  add('truhla', 3, 25, { obsah: { mince: 5, svacina: 1 } });
  add('truhla', 34, 9, { obsah: { mince: 8 } });
  for (const [x, y] of [[2, 20], [17, 3], [33, 10]]) add('poklad', x, y);
  for (const id of naMape(MAPA_ID)) { const d = ZVIRATA[id].domov; add('domov', d.x, d.y, { zvire: id }); }
  for (const [x, y] of [[6, 15], [10, 11], [17, 9], [19, 21], [24, 15], [8, 6]]) add('lisejnik', x, y);
  /* fáze G2: materiál na přestavbu koty – dřevo v tajze, kameny na břehu zátoky a v tundře */
  for (const [x, y] of [[9, 25], [14, 26], [20, 25]]) add('drevo', x, y);
  for (const [x, y] of [[22, 4], [14, 14]]) add('kameni', x, y);
  for (const [x, y] of [[4, 17], [11, 14], [16, 12], [20, 7], [14, 21], [25, 17], [30, 4], [8, 9]]) add('mince', x, y);

  const volno = new Uint8Array(N);
  for (const o of obj) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = o.x + dx, y = o.y + dy; if (x >= 0 && y >= 0 && x < NX && y < NY) volno[at(x, y)] = 1;
  }
  for (let i = 0; i < N; i++) if (cesta[i]) volno[i] = 1;
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = at(x, y);
    if (obj.some(o => o.x === x && o.y === y && o.typ !== 'mince')) continue;
    if (ter[i] === T.VODA || ter[i] === T.LED || ter[i] === T.PISEK) continue;
    const r = hash(x, y, 11);
    if (hust[i]) { add('jehlicnan', x, y, { v: hash(x, y, 5) }); continue; }
    if (volno[i]) continue;
    const n = sum2(x, y, 21);
    if (n > 0.7 && r < 0.6 && x - y < 15) add('jehlicnan', x, y, { v: hash(x, y, 5) });
    else if (r < 0.035) add('kamen', x, y, { v: hash(x, y, 6) });
    else if (r > 0.94 && ter[i] === T.LOUKA) add('ker', x, y, { v: hash(x, y, 6) });
  }
  return { ter, obj, at, start: { x: 5, y: 24 } };
}

export function blokuje(o) {
  switch (o.typ) {
    case 'mince': case 'lisejnik': case 'poklad': case 'stopa': case 'lahvicka': case 'stopa_m': case 'stopy_sani': return false;
    case 'domov': return !!o.stoji;
    case 'sane': case 'medvide_kra': return false;   // saně jsou malé, kra je na vodě
    default: return !o.pryc;
  }
}
export const INTERAKCE = new Set(['domov', 'balon', 'kota', 'pastevkyne', 'ohrada', 'sane', 'sob', 'sova_snezna', 'liska_polarni', 'stanice', 'polarnice', 'tabor', 'klec',
  'medvedice_ledni', 'medvide_kra', 'niila', 'rybar', 'bouda', 'lahvicka', 'stopa_m', 'stopy_sani', 'truhla', 'lisejnik', 'drevo', 'kameni']);
