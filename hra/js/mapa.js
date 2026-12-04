/* Mapa údolí: terén na políčkách + objekty. Vše deterministické (stejná mapa při každém spuštění). */
import { ZVIRATA, naMape } from './zvirata.js';
import { MISTA } from './doprava.js';
export const MAPA_ID = 'udoli';

export const NX = 44, NY = 30;          // rozměr mapy v políčkách
export const TW = 128, TH = 64;         // izometrické políčko (šířka, výška kosočtverce)

export const T = { TRAVA: 0, LOUKA: 1, CESTA: 2, VODA: 3, PISEK: 4, MOST: 5 };
/* cena kroku podle terénu (rovně; šikmo ×1,5) */
export const CENA = { [T.TRAVA]: 3, [T.LOUKA]: 3, [T.CESTA]: 2, [T.PISEK]: 3, [T.MOST]: 2 };

/* ---------- šum ---------- */
const hash = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const nahoda = hash;
const sm = t => t * t * (3 - 2 * t);
function sum(x, y, f, s) {
  x /= f; y /= f;
  const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}
export const sum2 = (x, y, s) => sum(x, y, 5, s) * 0.65 + sum(x, y, 2.3, s + 7) * 0.35;

/* ---------- osy krajiny ---------- */
const les1 = y => 12 + Math.round(1.2 * Math.sin(y / 3.3));        // hustý les mezi oblastí A a B
const PLOT_X = 22;                                                  // plot s branou mezi B a C
const reka = y => 29 + 1.6 * Math.sin(y / 4.2 + 0.6);               // osa řeky
const RYBNIK = { x: 37.5, y: 7.5, r: 2.9 };
export const DOMOV = 'domek', NAZEV = 'Mlžné údolí';   // kde se spí „doma“; mapa Severu má svou (mapa_sever.js)
export const CESTA = [[3, 13], [5, 14], [8, 16], [15, 16], [17, 14], [21, 13], [23, 13], [25, 15], [33, 15], [35, 12], [36, 11]];

export const CESTY = [CESTA];
export const START = { x: 4, y: 14 };
export const cenaTerenu = () => undefined;
export function vytvorMapu() {
  const N = NX * NY, at = (x, y) => y * NX + x;
  const ter = new Uint8Array(N), hust = new Uint8Array(N), cesta = new Uint8Array(N);

  /* cesta: 4-souvislá čára mezi body (v izometrii jinak vypadá jako řetízek kosočtverců) */
  for (let i = 0; i < CESTA.length - 1; i++) {
    let [x, y] = CESTA[i]; const [x1, y1] = CESTA[i + 1];
    cesta[at(x, y)] = 1;
    while (x !== x1 || y !== y1) {
      const dx = x1 - x, dy = y1 - y;
      if (Math.abs(dx) >= Math.abs(dy)) x += Math.sign(dx); else y += Math.sign(dy);
      cesta[at(x, y)] = 1;
    }
  }

  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = at(x, y);
    ter[i] = sum2(x, y, 3) > 0.6 ? T.LOUKA : T.TRAVA;
    const dr = Math.abs(x - reka(y));
    const dp = Math.hypot(x - RYBNIK.x, y - RYBNIK.y);
    if (dr < 1.25 || dp < RYBNIK.r) ter[i] = T.VODA;
    else if (dr < 2.2 || dp < RYBNIK.r + 1.1) ter[i] = T.PISEK;
    // okraj mapy a lesní pás = neprůchodný hustý les
    const okraj = Math.min(x, y, NX - 1 - x, NY - 1 - y);
    if (okraj < 2 - (sum2(x, y, 9) > 0.55 ? 1 : 0)) hust[i] = 1;
    if (Math.abs(x - les1(y)) <= 1) hust[i] = 1;
    if (cesta[i]) { hust[i] = okraj < 1 ? 1 : 0; if (ter[i] !== T.VODA) ter[i] = T.CESTA; }
  }

  const obj = [];
  const add = (typ, x, y, extra = {}) => { const o = { id: typ + '_' + x + '_' + y, typ, x, y, ...extra }; obj.push(o); return o; };

  /* klíčové objekty a příběh */
  add('domek', 3, 12);
  add('jezek', 6, 16);
  add('bobr', 8, 20);
  add('truhla', 3, 21, { obsah: { mince: 5, bylinka: 1, drevo: 2 } });
  add('strom_spadly', les1(16), 16);
  add('zajic', 17, 10);
  for (let y = 2; y < NY - 2; y++) if (y !== 13) add('plot', PLOT_X, y);
  add('brana', PLOT_X, 13);
  add('truhla', 25, 21, { obsah: { mince: 6 } });
  for (let x = 0; x < NX; x++) if (cesta[at(x, 15)] && ter[at(x, 15)] === T.VODA) add('most', x, 15, { cely: false });
  add('veverka', 25, 12);
  add('sova', 34, 16);
  add('jezevec', 24, 18);
  add('netopyr', 33, 12);
  add('zahon', 5, 11);
  /* fáze C – příběh Doktora Mraka: bedny, podezřelí, skály s jeskyní, kočičí stopy, Krákor, skryté věci pro tygříka */
  add('bedna', 7, 18, { stripek: 'lektvar' });
  add('bedna', 36, 13, { stripek: 'krmivo' });
  add('myslivna', 9, 4); add('myslivec', 7, 6);
  add('mlyn', 27, 5); add('mlynar', 26, 7);
  add('doupe', 20, 21); add('medvedice', 18, 23);
  add('jeskyne', 36, 22);
  add('vrak', 34, 24, { pryc: true });
  /* fáze E: přistávací místa balónu (viditelná po opravě balónu; u ordinace kotviště) */
  for (const [id, m] of Object.entries(MISTA)) add('pristani', m.b[0], m.b[1], { misto: id });
  for (const [x, y] of [[36, 12], [37, 14], [37, 16], [37, 18], [37, 20]]) add('kstopa', x, y);
  add('krakor', 0, 0, { pryc: true });
  for (const [x, y] of [[13, 20], [20, 6], [31, 26], [41, 12], [5, 25]]) add('poklad', x, y);
  /* jídlo: borůvčí a jabloně (obrané se za pár dní obnoví) */
  for (const [x, y] of [[6, 9], [16, 19], [27, 9], [35, 20]]) add('boruvci', x, y);
  for (const [x, y] of [[9, 12], [19, 11], [31, 21]]) add('jablon', x, y);   // ne u mostu – zakrývala by ho
  add('stopa', 35, 10);
  /* fáze D: domovy zvířat (neviditelné, dokud si je zvíře nepostaví) */
  for (const id of naMape(MAPA_ID)) { const d = ZVIRATA[id].domov; add('domov', d.x, d.y, { zvire: id }); }
  /* materiál ke stavbě ordinace (obnoví se za 2 dny) */
  for (const [x, y] of [[7, 5], [16, 22], [31, 17]]) add('drevo', x, y);
  for (const [x, y] of [[4, 19], [25, 19]]) add('kameni', x, y);
  for (const [x, y] of [[7, 22], [17, 24]]) add('slama', x, y);
  for (const [x, y] of [[9, 15], [18, 8], [30, 20], [38, 14]]) add('jitrocel', x, y);
  /* sbíratelné věci */
  for (const [x, y] of [[7, 9], [9, 23], [15, 8], [19, 23], [26, 8], [24, 25], [33, 22], [39, 18]]) add('mince', x, y);
  for (const [x, y] of [[5, 7], [18, 20], [32, 20]]) add('bylinka', x, y);

  /* volno kolem klíčových objektů */
  const volno = new Uint8Array(N);
  for (const o of obj) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = o.x + dx, y = o.y + dy; if (x >= 0 && y >= 0 && x < NX && y < NY) volno[at(x, y)] = 1;
  }
  for (let i = 0; i < N; i++) if (cesta[i]) volno[i] = 1;

  /* hustý les → stromy (husté), jinde řídké stromy, keře a kameny podle šumu */
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = at(x, y);
    if (obj.some(o => o.x === x && o.y === y && o.typ !== 'mince')) continue;
    if (ter[i] === T.VODA || ter[i] === T.PISEK) continue;
    const r = hash(x, y, 11);
    if (hust[i] && !cesta[i]) {
      // u spadlého stromu jen nízké houští, aby překážka byla vidět
      if (Math.hypot(x - les1(16), y - 16) < 2.5) add('ker', x, y, { v: hash(x, y, 6) });
      else add(r < 0.55 ? 'jehlicnan' : 'strom', x, y, { v: hash(x, y, 5) });
      continue;
    }
    if (volno[i]) continue;
    const n = sum2(x, y, 21);
    if (n > 0.66 && r < 0.85) add(r < 0.4 ? 'jehlicnan' : 'strom', x, y, { v: hash(x, y, 5) });
    else if (r < 0.025) add('kamen', x, y, { v: hash(x, y, 6) });
    else if (r > 0.95) add('ker', x, y, { v: hash(x, y, 6) });
  }
  // řeka/písek s cestou: cesta přes vodu je most, na písku cesta
  return { ter, obj, at, start: { x: 4, y: 14 } };
}

/* blokuje objekt průchod? (stav objektu se mění během hry) */
export function blokuje(o) {
  switch (o.typ) {
    case 'mince': case 'mrkev': case 'bylinka': case 'jitrocel': case 'stopa': case 'parez': case 'jezevec': case 'netopyr':
    case 'kstopa': case 'krakor': case 'poklad': case 'pristani': return false;   // noční zvířata ve dne nejsou vidět
    case 'domov': return !!o.stoji;
    case 'brana': return !o.otevrena;
    case 'most': return !o.cely;
    default: return !o.pryc;
  }
}
/* lze s objektem mluvit / použít ho */
export const INTERAKCE = new Set(['domov', 'jitrocel', 'drevo', 'kameni', 'slama', 'netopyr', 'zahon', 'boruvci', 'jablon', 'jezevec', 'veverka', 'domek', 'jezek', 'bobr', 'truhla', 'strom_spadly', 'zajic', 'brana', 'most', 'sova',
  'bedna', 'myslivna', 'myslivec', 'mlyn', 'mlynar', 'doupe', 'medvedice', 'jeskyne', 'vrak', 'krakor', 'kstopa', 'pristani']);
