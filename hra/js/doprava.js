/* Dopravní prostředky (fáze E): datový rejstřík jako zvirata.js. Balón je první; saně, kánoe, džíp a loďka se získají
   příběhem v oblastech světa (fáze G) – stačí je tu odemknout přes ziskej(S, id) a doplnit terén/hádanku.
   Stav: S.dop = { mam: ['balon'], kde: 'jeskyne', mista: ['jeskyne'], kotviste: 0 } */

export const VOZIDLA = {
  balon: { n: 'Balón', ik: '🎈', obr: 'svet/balon_let', jezdi: ['udoli', 'svet'], garaz: 'kotviste', hadanka: 'let',
    ziska: 'opravený Mrakův balón (Mlžné údolí)', umi: 'Rychlý přelet mezi přistávacími místy a let na mapě světa.',
    ucivo: 'vlastivěda: světové strany, kompas, měřítko mapy, vítr' },
  sane: { n: 'Saně', ik: '🛷', oblast: 'sever', jezdi: ['sever'], teren: ['snih', 'led'], garaz: 'pristresek', hadanka: 'sane',
    ziska: 'od pastevců sobů na Severu', umi: 'Jízda po zamrzlé pláni.', ucivo: 'přírodověda: sníh a led, polární zvířata' },
  kanoe: { n: 'Kánoe', ik: '🛶', oblast: 'zapad', jezdi: ['zapad'], teren: ['reka'], garaz: 'pristresek', hadanka: 'kanoe',
    ziska: 'od místních na Západě', umi: 'Sjíždění řeky.', ucivo: 'vlastivěda: tok řeky, po proudu a proti proudu' },
  dzip: { n: 'Džíp', ik: '🚙', oblast: 'jih', jezdi: ['jih'], teren: ['savana'], garaz: 'pristresek', hadanka: 'dzip',
    ziska: 'od strážců parku na Jihu', umi: 'Jízda savanou.', ucivo: 'matika: rychlost, čas a vzdálenost' },
  lodka: { n: 'Loďka', ik: '⛵', oblast: 'rovnik', jezdi: ['rovnik'], teren: ['voda'], garaz: 'pristresek', hadanka: 'lodka',
    ziska: 'od rybářů na Rovníku', umi: 'Plavba pralesem po vodě.', ucivo: 'přírodověda: deštný prales, voda' },
};

/* garáže ve stavebním plánu ordinace (přístavby mimo fáze) */
export const GARAZE = {
  kotviste: { n: 'Kotviště balónu', p: 'Dřevěná plošina se stožárem vedle ordinace. Balón tu může přistát a přenocovat.',
    cena: { mince: 10, drevo: 4, kamen: 2 }, hadanka: 'lana', ukol: 'Kotevní lana – správná délka (m, dm, cm)', vozidlo: 'balon' },
  pristresek: { n: 'Přístřešek na vozidla', p: 'Kryté stání pro saně, kánoi, džíp a loďku.', vozidlo: 'sane', zamceno: 'Až získáš saně na Severu.' },
};

/* přistávací místa v údolí: b = políčko balónu, h = kam vystoupí hrdinka */
export const MISTA = {
  jeskyne: { n: 'U jeskyně', kam: 'jeskyně', b: [34, 24], h: [34, 25] },
  ordinace: { n: 'Kotviště u ordinace', kam: 'ordinace', b: [6, 12], h: [6, 13], kotviste: true },
  mlyn: { n: 'U mlýna', kam: 'mlýn', b: [29, 4], h: [28, 5] },
  rybnik: { n: 'U rybníka', kam: 'rybník', b: [33, 8], h: [33, 9] },
  myslivna: { n: 'U myslivny', kam: 'myslivna', b: [10, 6], h: [9, 6] },
};

export const novaDoprava = () => ({ mam: [], kde: 'jeskyne', mista: [], kotviste: 0 });
export const mam = (S, id) => !!S.dop?.mam.includes(id);
export function ziskej(S, id) { if (!mam(S, id)) S.dop.mam.push(id); }
/* vozidlo odemkne terén (pro A* v oblastech fáze G) */
export const terenOK = (S, teren) => Object.entries(VOZIDLA).some(([id, v]) => v.teren?.includes(teren) && mam(S, id));
export const odemcenaMista = S => Object.keys(MISTA).filter(k => S.dop.mista.includes(k) && (!MISTA[k].kotviste || S.dop.kotviste));
export function odemkniMisto(S, id) { if (S.dop.mista.includes(id)) return false; S.dop.mista.push(id); return true; }

/* 8 světových stran podle vektoru (dx na východ, dy na sever) */
export const STRANY = ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'];
export const NAZEV_STRANY = { S: 'sever', SV: 'severovýchod', V: 'východ', JV: 'jihovýchod', J: 'jih', JZ: 'jihozápad', Z: 'západ', SZ: 'severozápad' };
export function strana(dx, dsever) {
  const u = (Math.atan2(dx, dsever) * 180 / Math.PI + 360) % 360;
  return STRANY[Math.round(u / 45) % 8];
}
export const uhelStrany = s => STRANY.indexOf(s) * 45;
