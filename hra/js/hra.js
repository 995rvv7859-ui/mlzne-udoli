/* Průzkum údolí – izometrická mapa ve stylu Heroes: posun/zoom, plánování cesty, body pohybu na den, mlha, předměty, questy. */
import * as MU from './mapa.js';
import * as SEVM from './sever.js';
import * as DMV from './domovy.js';
import { ZVIRATA } from './zvirata.js';
import { priradit as priradit0 } from './hadanky/priradit.js';
import { trideni as trideni0 } from './hadanky/trideni.js';
import { najdiCestu, dosah } from './cesta.js';
import * as K from './kresby.js';
import * as ST from './stav.js';
import * as SAT from './satnik.js';
import { ordinace, rodice, VYL } from './obrazovky.js';
import { komiks } from './komiks.js';
import * as PRB from './pribeh.js';
import * as TY from './tygrik.js';
import { vypoved as vypoved0 } from './hadanky/vypoved.js';
import { detektiv as detektiv0 } from './hadanky/detektiv.js';
import { krakor as krakor0 } from './hadanky/krakor.js';
import { miska as miska0 } from './hadanky/miska.js';
import { duvera as duvera0 } from './hadanky/duvera.js';
import { jmeno as jmeno0 } from './hadanky/jmeno.js';
import { lana as lana0 } from './hadanky/lana.js';
import { kompas as kompas0 } from './hadanky/kompas.js';
import { naplast as naplast0 } from './hadanky/osetrovna.js';
import * as STB from './stavba.js';
import { interier, panel } from './interier.js';
import * as OSE from './osetrovna.js';
import * as LEK from './lekarna.js';
import * as KNI from './kniha.js';
import { nactiMapu, obrVylepseni, pozadiHadanky, obrPozadi, obrKomiks, obrSvet } from './obrazky.js';
import { ctx as HCTX } from './hadanky/zaklad.js';
import { kapatko as kapatko0 } from './hadanky/kapatko.js';
import { diagnoza as diagnoza0 } from './hadanky/diagnoza.js';
import { kameny as kameny0 } from './hadanky/kameny.js';
import { zamek as zamek0 } from './hadanky/zamek.js';
import { vahy as vahy0 } from './hadanky/vahy.js';
import { stopy as stopy0 } from './hadanky/stopy.js';
import { trziste as trziste0 } from './hadanky/trziste.js';
import * as C from './cas.js';
import * as ZV from './zvuk.js';
import { vareni as vareni0, coUvarit, RECEPTY } from './hadanky/vareni.js';
import { zahradka as zahradka0 } from './hadanky/zahradka.js';
import { denanoc as denanoc0 } from './hadanky/denanoc.js';
import * as STH from './hadanky/stavba.js';
import { souhrn, zapisDne } from './souhrn.js';
import { vytvorVrstvy } from './svetlo.js';
import * as TO from './tygokno.js';
import * as BAL from './balon.js';
import * as DOP from './doprava.js';
import * as SVT from './svet.js';
import * as HER from './herna.js';

/* fáze G: mapa podle toho, kde hrdinka je (údolí / Sever); přelet mezi oblastmi uloží a načte stránku znovu */
const MM = ST.kdeJsem() === 'sever' ? await import('./mapa_sever.js') : MU;
const { NX, NY, TW, TH, T, CENA, CESTY, vytvorMapu, blokuje, INTERAKCE, nahoda, sum2, MAPA_ID } = MM;
const BARVY = { trava: '#9ccf6a', louka: '#a9d56f', pisek: '#f0dca0', pisekOkraj: '#e3c98a', voda: '#5bbbe8', vodaOkraj: '#bfe6f5', cesta: '#ecd29c', cestaOkraj: '#d4b077', les: '#91c763', pozadi: '#e3e9f1',
  mini: { trava: '#9ccf6a', voda: '#59b9e6', cesta: '#e2bd7f', pisek: '#f0dca0', les: '#4f9a50' }, ...(MM.BARVY || {}) };
const DEKOR_CFG = { trs: { barva: '#7fb653' }, kvety: ['#ffffff', '#ffd56a', '#ff8fab', '#b8a4f0'], ...(MM.DEKOR || {}) };
const SEVER = MAPA_ID === 'sever';
const $ = id => document.getElementById(id);
const cv = $('mapa'), g = cv.getContext('2d');
const MAPA = vytvorMapu();
const at = MAPA.at;
const DOHLED = 4.3;              // poloměr odkrývání mlhy (v noci jen kam dosvítí lucerna)
const dohled = () => C.jeNoc(S.min) ? 3 : DOHLED;

/* ---------- stav hry (ukládá se, viz stav.js) ---------- */
if (new URLSearchParams(location.search).has('nova')) {   // ?nova = nová hra (postup pryč, nastavení a postava zůstanou)
  if (ST.ZKOUSKA) { ST.smaz(); history.replaceState(null, '', location.pathname + '?sever'); }   // zkouška Severu: začít znovu od příletu
  else { const st = ST.nacti(MU.START); ST.zapis({ ...ST.novyStav(MU.START), nast: st.nast }); history.replaceState(null, '', location.pathname); }
}
let S = ST.nacti(MU.START);
if (ST.ZKOUSKA) {   // štítek zkušební hry (?sever) – skutečné uložení zůstává nedotčené
  const z = document.createElement('div'); z.id = 'zkouska'; z.textContent = 'ZKOUŠKA SEVERU';
  z.style.cssText = 'position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:5;background:#d64a2ccc;color:#fff;font:800 12px "Baloo 2",sans-serif;padding:2px 10px;border-radius:9px;pointer-events:none;letter-spacing:.05em';
  document.body.append(z);
}
/* uložená hra je z jiné mapy (právě se přiletělo): uložit tu starou, načíst tuhle. Návrat do údolí = vystoupit u balónu. */
const PREPNUTO = ST.prepniMapu(S, MAPA_ID, MAPA.start);
if (PREPNUTO && !SEVER) { const m = DOP.MISTA[S.dop.kde]; if (m) { S.hx = m.h[0]; S.hy = m.h[1]; } }
ZV.nastav(S.nast.zvuk);
document.addEventListener('click', e => { if (e.target.closest?.('button, .btn, .kvolba')) ZV.zvuk('klik'); }, true);
const ulozit = () => {
  S.fog = Array.from(odkryto, b => b ? 1 : 0).join('');
  ST.zapis(S);
};
/* stav objektů (sebráno, otevřeno…) */
for (const o of MAPA.obj) Object.assign(o, S.ob[o.id] || {});
const zmenObj = (o, z) => { Object.assign(o, z); S.ob[o.id] = { ...(S.ob[o.id] || {}), ...z }; };

const odkryto = new Uint8Array(NX * NY);
let miniZmena = true;
if (S.fog && S.fog.length === NX * NY) for (let i = 0; i < odkryto.length; i++) odkryto[i] = S.fog[i] === '1';

/* rychlý přístup k objektům podle políčka */
const naPolicku = new Map();
for (const o of MAPA.obj) { const k = at(o.x, o.y); if (!naPolicku.has(k)) naPolicku.set(k, []); naPolicku.get(k).push(o); }
const objekty = (x, y) => naPolicku.get(at(x, y)) || [];

function cena(x, y) {
  if (x < 0 || y < 0 || x >= NX || y >= NY) return Infinity;
  if (zabrano(x, y)) return Infinity;
  let most = false;
  for (const o of objekty(x, y)) { if (o.typ === 'most' && o.cely) most = true; else if (blokuje(o)) return Infinity; }
  const t = MAPA.ter[at(x, y)];
  const ct = MM.cenaTerenu(t, S); if (ct !== undefined) return ct;
  if (t === T.VODA) return most ? CENA[T.MOST] : Infinity;
  return CENA[t];
}
/* políčka zabraná přístavbami ordinace */
const DOMEK = MAPA.obj.find(o => o.typ === 'domek');
function zabrano(x, y) { const d = DOMEK; if (!d) return false; return STB.pudorys(S).some(([dx, dy]) => d.x + dx === x && d.y + dy === y); }
const odkryte = (x, y) => x >= 0 && y >= 0 && x < NX && y < NY && odkryto[at(x, y)] === 1;

/* ---------- sprity ---------- */
const SP = {};
const varianty = (f, n = 4) => Array.from({ length: n }, (_, i) => f((i + 0.5) / n));
SP.strom = varianty(K.strom, 8); SP.jehlicnan = varianty(K.jehlicnan, 8); SP.kamen = varianty(K.kamen, 3); SP.ker = varianty(K.ker, 3);
SP.domek = K.domek(); SP.truhla = K.truhla(false); SP.truhlaOtevrena = K.truhla(true); SP.mince = K.mince(); SP.mrkev = K.mrkev();
SP.bylinka = K.bylinka(); SP.stopa = K.stopa(); SP.strom_spadly = K.stromSpadly(); SP.parez = K.parez(); SP.plot = K.plot();
SP.brana = K.brana(false); SP.branaOtevrena = K.brana(true); SP.most = K.most(false); SP.mostCely = K.most(true);
SP.drevo = K.hromadaDrev(true); SP.drevo_pr = K.hromadaDrev(false); SP.kameni = K.hromadaKameni(true); SP.kameni_pr = K.hromadaKameni(false);
SP.slama = K.snop(true); SP.slama_pr = K.snop(false); SP.jitrocel = K.bylinka(); SP.jitrocel_pr = K.sprite(20, 20, 10, 18, () => {});
SP.jezek = K.jezek(); SP.bobr = K.bobr(); SP.zajic = K.zajic(); SP.sova = K.sova(); SP.veverka = K.veverka();
const CHOMAC = K.mlhaChomac();
const OBR = await nactiMapu(SP, TW, SEVER ? ['mapa', 'zvirata', 'sever'] : ['mapa', 'zvirata']);
if (SEVER) {   // stromy, kameny a keře Severu: AI obrázky se sněhem, jinak kresby se sněhovou čepicí
  SP.jehlicnan = SP.smrk_snih || SP.jehlicnan.map(K.zasnezit); SP.kamen = SP.balvan || SP.kamen.map(K.zasnezit); SP.ker = SP.briza || SP.ker.map(K.zasnezit);
  SP.balon = SP.balon_opraveny;
}   // obrázky z AI přepíšou kresby, které už existují
window.HRA_OBR = OBR;
await TY.nactiTygrika();
SP.tygrik = TY.tygSprite('telo', 120);
SP.kstopa = K.kocStopy(); SP.poklad = K.jiskra(); SP.stopa_m = K.botaSnih(); SP.stopy_sani = K.saneStopy();
for (const [k, e, b] of [['bedna', '📦', '#b97a45'], ['mlyn', '🏠', '#b97a45'], ['myslivna', '🏡', '#4f9a50'], ['doupe', '🕳️', '#8a5530'], ['jeskyne', '🪨', '#8e98a6'],
  ['vrak_balonu', '🎈', '#8a5bd6'], ['balon_opraveny', '🎈', '#8a5bd6'], ['mlynar', '👨‍🌾', '#e2bd7f'], ['myslivec', '🧔', '#4f9a50'], ['medvedice', '🐻', '#8a5530'], ['krakor', '🐦‍⬛', '#3a3550'], ['pristani', '🚩', '#f08a3c'], ['kotviste', '⚓', '#b97a45']]) SP[k] ||= K.znacka(e, 80, b);
for (const [k, e, b] of [['kota', '⛺', '#b97a45'], ['pastevkyne', '👩', '#2f5fa8'], ['ohrada', '🦌', '#b97a45'], ['sane', '🛷', '#d0544a'], ['sob', '🦌', '#a7744a'],
  ['sova_snezna', '🦉', '#c9d6e2'], ['sova_snezna_zdrava', '🦉', '#c9d6e2'], ['liska_polarni', '🦊', '#dfe8f2'], ['stanice', '📡', '#d0544a'], ['polarnice', '👩‍🔬', '#f08a3c'], ['tabor', '⛺', '#8a5bd6'],
  ['klec', '🐣', '#3a3550'], ['klec_otevrena', '🔓', '#3a3550'], ['medvedice_ledni', '🐻‍❄️', '#dfe8f2'], ['medvide_kra', '🧊', '#7fc0e8'], ['lisejnik', '🌿', '#9fb38c'], ['balon', '🎈', '#8a5bd6']]) SP[k] ||= K.znacka(e, 80, b);
for (const Z of Object.values(ZVIRATA)) if (Z.domov) SP[Z.domov.obr] ||= K.znacka('🏠', 80, '#9bd06a');
for (const v of VYL) v.i = obrVylepseni(v.id) || v.i;

/* hádanky stojí čas a energii */
/* hádanka v obalu: ubehne čas; křížek v okně (HCTX.zrus) ji přeruší výjimkou PRESKOK – úkol, který ji spustil, skončí bez odměny */
const PRESKOK = { preskoceno: true };
const hadanka = (f, min = C.TRVANI.hadanka, en = 5) => async (...a) => {
  let zrus; const pryc = new Promise((_, rej) => { zrus = () => rej(PRESKOK); });
  const predtim = HCTX.zrus; HCTX.zrus = zrus;
  try { const v = await Promise.race([f(...a), pryc]); ubehne(min, en); return v; }
  finally { HCTX.zrus = predtim; }
};
window.addEventListener('unhandledrejection', e => { if (e.reason === PRESKOK) { e.preventDefault(); toast('Úkol jsi přeskočila. Můžeš se k němu kdykoli vrátit.'); hud(); } });
/* pojistka: zámek „okno otevřené“ (dlgOtevreny) bez jediného viditelného okna = zaseklá hra (výjimka uprostřed úkolu) → po 3 s uvolnit */
const OKNA_ZAMEK = ['dlg', 'souhrn', 'had', 'komiks', 'ordinace', 'interier', 'zapisnik', 'jeskyne', 'kniha', 'svet', 'prilet', 'plan', 'rodice', 'satnik'];
let zamekBez = 0;
setInterval(() => {
  const okno = OKNA_ZAMEK.some(id => { const e = $(id); return e && !e.hidden; });
  if (!dlgOtevreny || spim || BL.leti || okno || document.querySelector('.hzrus')) { zamekBez = 0; return; }
  if (++zamekBez >= 3) { console.warn('Uvolněn zaseklý zámek okna'); dlgOtevreny = false; zamekBez = 0; hud(); }
}, 1000);
const stavHadanka = f => hadanka(f, 20, 4);
const kapatko = hadanka(kapatko0), diagnoza = hadanka(diagnoza0), kameny = hadanka(kameny0), zamek = hadanka(zamek0),
  vahy = hadanka(vahy0), stopy = hadanka(stopy0), trziste = hadanka(trziste0), denanoc = hadanka(denanoc0),
  vareni = hadanka(vareni0, C.TRVANI.vareni, 3), zahradka = hadanka(zahradka0, C.TRVANI.zahradka, 4);
const HP = { vypoved: hadanka(vypoved0), detektiv: hadanka(detektiv0), krakor: hadanka(krakor0), miska: hadanka(miska0, 10, 2), duvera: hadanka(duvera0), jmeno: hadanka(jmeno0, 5, 0),
  lana: hadanka(lana0, 20, 4), kompas: hadanka(kompas0), plocha: hadanka(STH.plocha, 20, 4), vahy: hadanka(vahy0, 20, 4), diagnoza: hadanka(diagnoza0), naplast: hadanka(naplast0), trziste: hadanka(trziste0) };
/* noční zvířata jsou vzhůru od soumraku do svítání */
const bdiVNoci = () => S.min >= 19 * 60 || S.min < 5 * 60;
const pomohla = typ => { if (!S.dnes.zvirata.includes(typ)) S.dnes.zvirata.push(typ); };
/* uplyne čas (min) a ubude energie */
function ubehne(min, en = 0) {
  S.min += min; S.en = Math.max(0, Math.min(100, S.en - en));
  TY.cas(S.tyg, min);
  hud();
}

/* napojení obrazovek (ordinace, rodiče) */
const H = {
  S, ulozit: () => ulozit(), hud: () => hud(), jmeno: () => SAT.jmeno(), spat: () => spat(true),
  satnik: () => SAT.otevri(() => obnovHrdinku()),
  novaHra: () => { ST.zapis({ ...ST.novyStav(MU.START), nast: S.nast }); location.reload(); },
  sprite: typ => SP[typ] || null, hrdinka: (vyska, poza) => SAT.sprite(vyska, poza), pozy: () => SAT.pozy(),
  pridejMince: n => pridej('mince', n), tygJmeno: () => S.tyg?.jmeno, tyg: (v, h) => TY.tygSprite(v, h), obr: id => obrKomiks(id),
  varit: id => kuchyn(id), cas: () => S.min,
  toast: (t, ms) => toast(t, ms), pozadi: id => obrPozadi(id), panel: h => panel(h),
  pozadiHadanky: id => { HCTX.pozadi = obrPozadi(id); }, hadanka: (f, min, en) => hadanka(f, min, en), pomohla: t => pomohla(t), pridej: (k, n) => pridej(k, n),
  rekni: (o, t, a) => rekni(o, t, a), interier: m => interier(H, m),
  ikona: (k, px) => K.ikona(k, px), nahledFaze: f => nahledFaze(f), stavet: f => stavet(f), doOrdinace: () => doOrdinace(), plan: () => otevriPlan(), stavetGaraz: id => stavetGaraz(id),
};

H.osetrovna = OSE.vytvor(H); H.lekarna = LEK.vytvor(H); H.knihovna = KNI.vytvor(H);
Object.assign(H, { pratelstvi: n => pratelstvi(n), ubehne: (m, e) => ubehne(m, e), tygrMenu: () => tygrMenu(), herniPozadi: () => { HCTX.pozadi = obrPozadi('h_stul'); } });
H.herna = HER.vytvor(H);

/* napojení hádanek na hru */
Object.assign(HCTX, {
  S, ulozit: () => ulozit(), sprite: typ => SP[typ] || null, hrdinka: () => HRDINKA,
  pridejMince: n => pridej('mince', n), nalepka: (z, p) => H.knihovna.nalepka(z, p, false, true), ikona: (k, px) => K.ikona(k, px),
});

/* zvíře se dívá k cestě: vlevo od cesty (na obrazovce) doprava a naopak */
const sx = (x, y) => (x - y) * TW / 2;
function koukej(o) {
  let best = null, bd = 1e9;
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (MAPA.ter[at(x, y)] === T.CESTA) {
    const d = Math.hypot(x - o.x, y - o.y); if (d < bd) { bd = d; best = [x, y]; } }
  o.kouka = best && sx(o.x, o.y) < sx(...best) ? 'vpravo' : 'vlevo';
}
for (const o of MAPA.obj) if (['jezek', 'sova', 'bobr', 'zajic', 'veverka', 'jezevec', 'mlynar', 'myslivec', 'medvedice', ...SEVM.KOUKAJI].includes(o.typ)) koukej(o);
function keCeste(o, k) {
  const s = SP[k]; if (!s || !s.smer || s.smer === o.kouka) return s;
  return SP[k + '@z'] || s;
}
function spriteObj(o) {
  if (o.doma && ZVIRATA[o.typ]?.nocni && !bdiVNoci()) return null;   // noční zvíře ve dne spí doma
  switch (o.typ) {
    case 'domov': return o.stoji ? SP[ZVIRATA[o.zvire].domov.obr] : null;
    case 'strom': case 'jehlicnan': { const a = SP[o.typ]; return a[(o.v * a.length) | 0]; }
    case 'kamen': case 'ker': { const a = SP[o.typ]; return a[(o.v * a.length) | 0]; }
    case 'truhla': return o.otevreno ? SP.truhlaOtevrena : SP.truhla;
    case 'brana': return o.otevrena ? SP.branaOtevrena : SP.brana;
    case 'most': {
      const s = o.cely ? SP.mostCely : SP.most;
      if (!s?.obr) return s;
      // AI most je jeden obrázek přes všechna políčka mostu: kreslí se jen u posledního, posunutý na střed skupiny
      const sk = MAPA.obj.filter(m => m.typ === 'most' && m.y === o.y && Math.abs(m.x - o.x) < 4);
      const last = sk.reduce((a, b) => (b.x + b.y > a.x + a.y ? b : a));
      if (last !== o) return null;
      const cx = sk.reduce((t, m) => t + m.x, 0) / sk.length, [mx, my] = svet(cx, o.y), [lx, ly] = svet(o.x, o.y);
      return { ...s, ax: s.ax - (mx - lx), ay: s.ay - (my - ly) };
    }
    case 'strom_spadly': return o.pryc ? SP.parez : SP.strom_spadly;
    case 'plot': {   // díl plotu vedle brány se odsune od otvoru, aby jeho sloupek nestál na cestě
      const b = najdi('brana'), s = SP.plot; if (!s?.obr || o.x !== b.x || Math.abs(o.y - b.y) !== 1) return s;
      const k = 0.35 * (o.y - b.y), dx = -k * TW / 2, dy = k * TH / 2;
      return { ...s, ax: s.ax - dx, ay: s.ay - dy };
    }
    case 'jezek': return keCeste(o, S.q.jezek && SP.jezek_zdravy ? 'jezek_zdravy' : 'jezek');
    case 'sova': return keCeste(o, S.q.sova && SP.sova_zdravy ? 'sova_zdravy' : 'sova');
    case 'bobr': case 'zajic': case 'veverka': return o.pryc ? null : keCeste(o, o.typ);
    case 'jezevec': case 'netopyr': return bdiVNoci() ? keCeste(o, o.typ) : null;   // ve dne spí (v noře / v dutině stromu)
    case 'boruvci': return (o.dalsi || 0) > S.den ? SP.ker[0] : SP.boruvci || SP.ker[1];
    case 'jablon': return (o.dalsi || 0) > S.den ? SP.strom[2] : SP.jablon || SP.strom[0];
    case 'zahon': return zahonSprite();
    case 'drevo': case 'kameni': case 'slama': case 'jitrocel': return (o.dalsi || 0) > S.den ? SP[o.typ + '_pr'] : SP[o.typ];
    case 'domek': return spriteFaze(S.stavba.faze);
    case 'mlynar': case 'myslivec': case 'medvedice': return keCeste(o, o.typ);
    case 'vrak': return o.pryc || (o.opraven && (BL.vzduch || S.svet.kde !== 'udoli')) ? null : o.opraven ? SP.balon_opraveny : SP.vrak_balonu;
    case 'pristani': {   // přistávací místo: po opravě balónu; kotviště u ordinace až po stavbě
      if (!DOP.mam(S, 'balon')) return null;
      if (DOP.MISTA[o.misto].kotviste) return S.dop.kotviste ? SP.kotviste : null;
      const v = najdi('vrak'); return v.x === o.x && v.y === o.y && S.svet.kde === 'udoli' && !BL.vzduch ? null : SP.pristani;
    }
    case 'kstopa': return PR.viditelny(o) ? SP.kstopa : null;
    case 'stopa': return o.pryc || !S.q.sova ? null : SP.stopa;   // stopu u rybníka ukáže až vyléčená sova
    case 'balon': return BL.vzduch ? null : SP.balon;
    case 'sova_snezna': return keCeste(o, S.sev.bela >= 2 && SP.sova_snezna_zdrava ? 'sova_snezna_zdrava' : 'sova_snezna');
    case 'klec': return S.sev.klece.includes(o.n) ? SP.klec_otevrena : SP.klec;
    case 'kota': return SP['kota_' + Math.min(S.sev?.kota?.faze || 0, 4)] || SP.kota;   // přestavba koty (fáze 1–4 z grafika/sever.json)
    case 'lisejnik': return (o.dalsi || 0) > S.den ? null : SP.lisejnik;
    case 'sob': case 'liska_polarni': case 'pastevkyne': case 'polarnice': case 'medvedice_ledni': case 'niila': case 'rybar': return o.pryc ? null : keCeste(o, o.typ);
    case 'lahvicka': case 'stopa_m': case 'stopy_sani': return SEV && SEV.viditelny(o) ? SP[o.typ] || null : null;   // střípky pátrání na Severu (fáze G3)
    case 'poklad': return !o.pryc && TY.uroven(S.tyg) >= 2 && Math.max(Math.abs(o.x - hr.x), Math.abs(o.y - hr.y)) <= 4 ? SP.poklad : null;
    default: return o.pryc ? null : SP[o.typ];
  }
}

/* ---------- hrdinka: ze šatníku (dily/hra + uložené oblečení), jinak náhradní panáček ---------- */
let HRDINKA = null;
const VYSKA = 88;   // výška postavy na mapě (px při zoomu 1)
let HRD_POHLED = {};   // sprity pohledů pro chůzi (bok, ctvrt, ctvrt_zezadu, zezadu) – jen pokud má póza všechny díly
const obnovHrdinku = () => {
  HRDINKA = SAT.sprite(VYSKA, '', K.SC) || HRDINKA;
  HRD_POHLED = {}; for (const pz of ['bok', 'ctvrt', 'ctvrt_zezadu', 'zezadu']) if (SAT.pozy().includes(pz)) HRD_POHLED[pz] = SAT.sprite(VYSKA, pz, K.SC);
};
/* pohled podle směru kroku na obrazovce: [póza, zrcadlit]; obrázky pohledů koukají doprava */
function pohled(dx, dy) {
  const sx = Math.sign(dx - dy), sy = Math.sign(dx + dy);
  if (sy > 0) return sx ? ['ctvrt', sx < 0] : ['', false];
  if (sy < 0) return sx ? ['ctvrt_zezadu', sx < 0] : ['zezadu', false];
  return ['bok', sx < 0];
}
/* chůze bez nových obrázků: nohy pod kyčlí (výška `noha` px nad chodidly) se střídavě zvedají a kmitají.
   Levá a pravá půlka (podle kotvy) = levá/pravá noha, u tygříka z boku přední/zadní pár. */
function kresliKrok(s, f, noha, zdvih, kmit) {
  const R2 = s.c.width / s.w, N = nohy(s, noha), syH = N.y; noha = s.ay - syH / R2;
  if (noha < 6) { g.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); return; }   // dlouhá sukně: nohy nejsou vidět
  for (const [c, z, k] of [[N.L, Math.max(0, Math.cos(f)), Math.sin(f)], [N.P, Math.max(0, -Math.cos(f)), -Math.sin(f)]]) {
    g.save(); g.translate(0, syH / R2 - s.ay); g.transform(1, 0, k * kmit / noha, 1 - z * zdvih / noha, 0, 0);
    g.drawImage(c, -s.ax, 0, s.w, c.height / R2); g.restore();
  }
  g.drawImage(s.c, 0, 0, s.c.width, syH + 2 * R2, -s.ax, -s.ay, s.w, syH / R2 + 2);   // trup přes švy
}
/* nohy rozdělené švem: nejlevnější cesta shora dolů pásem nohou (seam carving, krok ±1 px na řádek),
   cena = krytí pixelu + vzdálenost od kotvy. Vlevo od švu jedna noha (pár), vpravo druhá. Počítá se jednou na sprite. */
function nohy(s, noha) {
  if (s.nohy && s.nohy.noha === noha) return s.nohy;
  const c = s.c, W2 = c.width, R2 = W2 / s.w, sax = s.ax * R2, ayR = Math.round(s.ay * R2);
  let syH = Math.max(0, Math.round((s.ay - noha * 1.5) * R2)), H2 = c.height - syH;
  const L = document.createElement('canvas'), P = document.createElement('canvas');
  try {
    let d = c.getContext('2d').getImageData(0, syH, W2, H2).data;
    const x0 = Math.max(1, Math.round(sax - W2 * 0.22)), x1 = Math.min(W2 - 2, Math.round(sax + W2 * 0.22)), n = x1 - x0 + 1;
    const cena = new Float32Array(n * H2), od = new Int8Array(n * H2);
    const lo = new Int32Array(H2).fill(W2), hi = new Int32Array(H2).fill(-1);   // obrys postavy v řádku
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) if (d[(y * W2 + x) * 4 + 3] > 40) { if (x < lo[y]) lo[y] = x; hi[y] = x; }
    for (let y = 0; y < H2; y++) for (let i = 0; i < n; i++) {
      const vne = x0 + i <= lo[y] || x0 + i >= hi[y];   // šev musí vést mezi nohama, ne kolem postavy
      const q = (y * W2 + x0 + i) * 4, plny = d[q - 1] > 200 && d[q + 7] > 200;
      const hr2 = plny ? Math.abs(d[q - 4] - d[q + 4]) + Math.abs(d[q - 3] - d[q + 5]) + Math.abs(d[q - 2] - d[q + 6]) : 0;
      const v = (d[q + 3] > 40 ? 80 - Math.min(60, hr2 * 2) : vne && hi[y] >= 0 ? 200 : 0) + Math.abs(x0 + i - sax);   // nejlevnější mezera, pak obrys mezi nohama
      if (!y) { cena[i] = v; continue; }
      let b = cena[(y - 1) * n + i], o = 0;
      if (i > 0 && cena[(y - 1) * n + i - 1] < b) { b = cena[(y - 1) * n + i - 1]; o = -1; }
      if (i < n - 1 && cena[(y - 1) * n + i + 1] < b) { b = cena[(y - 1) * n + i + 1]; o = 1; }
      cena[y * n + i] = v + b; od[y * n + i] = o;
    }
    let i = 0; for (let j = 1; j < n; j++) if (cena[(H2 - 1) * n + j] < cena[(H2 - 1) * n + i]) i = j;
    const sev = new Int32Array(H2);
    for (let y = H2 - 1; y >= 0; y--) { sev[y] = x0 + i; i += od[y * n + i]; }
    // začátek nohou: po švu od chodidel nahoru přes boty do mezery mezi nohama a dál až k rozkroku / lemu sukně či kraťasů.
    // Z boku (nohy se dotýkají, mezera chybí) zůstane pevná výška `noha`.
    const pruh = y => d[(y * W2 + sev[y]) * 4 + 3] > 20, paty = Math.min(H2 - 1, ayR - syH - 1);
    let rez = Math.round(noha * R2), mezera = 0, plnych = 0;
    for (let y = paty; y > 0; y--) {
      if (!pruh(y)) { mezera++; plnych = 0; continue; }
      if (++plnych >= 3 && mezera >= 3 * R2) { rez = paty - y - 2; break; }   // nad mezerou zase látka: rozkrok / lem
    }
    const top = Math.max(0, paty - rez);
    syH += top; H2 -= top;
    const sev2 = sev.subarray(top);
    if (top) d = c.getContext('2d').getImageData(0, syH, W2, H2).data;
    // strana pixelu (0 = levá noha, 1 = pravá); tenké proužky u švu (málo sousedů své strany v okolí 5×5) přejdou na druhou stranu
    const st = new Uint8Array(W2 * H2), plne = q => d[q * 4 + 3] > 20;
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) st[y * W2 + x] = x < sev2[y] ? 0 : 1;
    const st2 = st.slice();
    for (let y = 0; y < H2; y++) for (let x = Math.max(2, sev2[y] - 4); x < Math.min(W2 - 2, sev2[y] + 4); x++) {
      const q = y * W2 + x; if (!plne(q)) continue;
      let moje = 0, cizi = 0;
      for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const yy = y + v; if (yy < 0 || yy >= H2 || (!u && !v)) continue; const r = yy * W2 + x + u; if (!plne(r)) continue; if (st[r] === st[q]) moje++; else cizi++; }
      if (moje < 11 && cizi > moje) st2[q] = 1 - st[q];
    }
    // malé souvislé ostrůvky jedné strany (kousek druhé boty za švem) patří druhé noze
    const lab = new Int32Array(W2 * H2).fill(-1), fronta = new Int32Array(W2 * H2), vel = [0, 0], kusy = [];
    for (let q = 0; q < W2 * H2; q++) if (plne(q)) vel[st2[q]]++;
    for (let q0 = 0; q0 < W2 * H2; q0++) {
      if (!plne(q0) || lab[q0] >= 0) continue;
      let n = 0, k = 0; fronta[n++] = q0; lab[q0] = kusy.length;
      while (k < n) { const q = fronta[k++], x = q % W2; for (const r of [q - 1, q + 1, q - W2, q + W2]) if (r >= 0 && r < W2 * H2 && Math.abs((r % W2) - x) <= 1 && lab[r] < 0 && plne(r) && st2[r] === st2[q0]) { lab[r] = kusy.length; fronta[n++] = r; } }
      kusy.push(n < vel[st2[q0]] * 0.04);
    }
    for (let q = 0; q < W2 * H2; q++) if (lab[q] >= 0 && kusy[lab[q]]) st2[q] = 1 - st2[q];
    const dl = new ImageData(new Uint8ClampedArray(d), W2, H2), dp = new ImageData(new Uint8ClampedArray(d), W2, H2);
    for (let q = 0; q < W2 * H2; q++) (st2[q] ? dl : dp).data[q * 4 + 3] = 0;
    L.width = P.width = W2; L.height = P.height = H2;
    L.getContext('2d').putImageData(dl, 0, 0); P.getContext('2d').putImageData(dp, 0, 0);
  } catch {   // canvas bez přístupu k pixelům: šev svisle v kotvě
    syH = Math.round((s.ay - noha) * R2); H2 = c.height - syH; L.width = P.width = W2; L.height = P.height = H2;
    L.getContext('2d').drawImage(c, 0, syH, sax, H2, 0, 0, sax, H2); P.getContext('2d').drawImage(c, sax, syH, W2 - sax, H2, sax, 0, W2 - sax, H2);
  }
  return (s.nohy = { noha, y: syH, L, P });
}
const ujdi = (o, x, y) => { const [ax, ay] = svet(o.fx ?? x, o.fy ?? y), [bx, by] = svet(x, y); o.fx = x; o.fy = y; o.faze = ((o.faze || 0) + Math.hypot(bx - ax, by - ay) / 72 * Math.PI * 2) % (Math.PI * 2); };
SAT.priZmene(obnovHrdinku);
const nahradni = () => K.sprite(60, 120, 30, 112, q => {
  q.fillStyle = '#ff8fab'; q.beginPath(); q.roundRect(-14, -66, 28, 40, 10); q.fill();
  q.fillStyle = '#3a5fa8'; q.fillRect(-12, -30, 10, 30); q.fillRect(2, -30, 10, 30);
  q.fillStyle = '#e6a582'; q.beginPath(); q.arc(0, -82, 16, 0, 7); q.fill();
  q.fillStyle = '#5a3522'; q.beginPath(); q.arc(0, -86, 16, Math.PI, 0); q.fill();
});

/* ---------- kamera ---------- */
let VW = 0, VH = 0, DPR = 1;
const cam = { x: 0, y: 0, z: 0.9 };
const ZMIN = 0.45, ZMAX = 1.6;
const svet = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
const zObrazovky = (sx, sy) => { const wx = (sx - VW / 2) / cam.z + cam.x, wy = (sy - VH / 2) / cam.z + cam.y; return [wx, wy]; };
const naPole = (wx, wy) => { const a = wx / (TW / 2), b = wy / (TH / 2); return [Math.round((a + b) / 2), Math.round((b - a) / 2)]; };
function omez() {
  const minX = -NY * TW / 2, maxX = NX * TW / 2, maxY = (NX + NY) * TH / 2;
  cam.z = Math.min(ZMAX, Math.max(ZMIN, cam.z));
  cam.x = Math.min(maxX - 200, Math.max(minX + 200, cam.x));
  cam.y = Math.min(maxY - 100, Math.max(100, cam.y));
}
function velikost() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; omez();
}
addEventListener('resize', velikost); velikost();

/* ---------- hrdinka na mapě ---------- */
const hr = { x: S.hx, y: S.hy, px: S.hx, py: S.hy, zrcadlo: false, jde: false, faze: 0 };
[cam.x, cam.y] = svet(hr.x, hr.y); omez();
let plan = null;              // { cil:{x,y}, kroky:[{x,y,c}], obj }
let stop = false;

function odkryj(cx, cy) {
  let zmena = false;
  const D = dohled(), r = Math.ceil(D);
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    if (x < 0 || y < 0 || x >= NX || y >= NY) continue;
    if (Math.hypot(x - cx, y - cy) <= D && !odkryto[at(x, y)]) { odkryto[at(x, y)] = 1; zmena = true; }
  }
  if (zmena) miniZmena = true;
  return zmena;
}
odkryj(hr.x, hr.y);

/* ---------- HUD ---------- */
const IK = {};
const NAZVY = { mince: 'mince', bylinka: 'heřmánek', sirup: 'sirup', stopa: 'stopa', svacina: 'svačina', boruvky: 'borůvky', jablko: 'jablko', mrkev: 'mrkev',
  polevka: 'polévka', livance: 'lívance', kase: 'kaše', kolac: 'jablečný koláč', jitrocel: 'jitrocel', kniha: 'Kniha zvířat', drevo: 'dřevo', kamen: 'kámen', slama: 'sláma',
  zapisnik: 'Detektivní zápisník', utrzek: 'útržek mapy', lisejnik: 'sobí lišejník', caj: 'horký čaj', pero_sova: 'pírko sněžné sovy', maso: 'maso', ryba: 'ryba', platno: 'plátno', lano: 'lano', kos: 'koš', mapa_nora: 'Nořina mapa hnízd' };
/* jídlo: kolik energie doplní */
const JIDLO = { caj: 25, svacina: 20, boruvky: 10, jablko: 10, mrkev: 8, polevka: 35, livance: 35, kase: 35, kolac: 45 };
const PORADI = ['zapisnik', 'utrzek', 'mapa_nora', 'kniha', 'mince', 'maso', 'ryba', 'platno', 'lano', 'kos', 'drevo', 'kamen', 'slama', 'lisejnik', 'pero_sova', 'caj', 'svacina', 'polevka', 'livance', 'kase', 'kolac', 'jablko', 'boruvky', 'mrkev', 'bylinka', 'jitrocel', 'sirup', 'stopa'];
function hud(nova) {
  $('denTxt').textContent = 'Den ' + S.den;
  $('naSvet').hidden = !S.p.mapa1;
  $('castTxt').textContent = C.cast(S.min) + ' · ' + C.hhmm(S.min);
  C.hodiny($('hodiny'), S.min);
  const f = S.en / 100; $('bar').firstElementChild.style.width = (f * 100) + '%';
  $('bar').classList.toggle('malo', f < 0.2); $('bar').classList.toggle('pul', f >= 0.2 && f < 0.5);
  $('spat').classList.toggle('unaveny', S.min >= C.NOC);
  const th = $('tygHud'); th.hidden = !S.tyg;
  if (S.tyg) {
    const T = S.tyg, c = th.querySelector('canvas'), R2 = window.devicePixelRatio || 1, ts = TY.tygSprite(TY.vyraz(T), 110);
    c.width = c.height = 56 * R2; const q = c.getContext('2d'); q.setTransform(R2, 0, 0, R2, 0, 0); q.clearRect(0, 0, 56, 56);
    q.drawImage(ts.c, 28 - ts.ax * 0.95, 96 - ts.ay * 0.95, ts.w * 0.95, ts.h * 0.95);   // jen hlava a hrudník
    th.querySelector('b').textContent = T.jmeno; th.querySelector('.tsrd').textContent = '❤'.repeat(TY.uroven(T)) + '♡'.repeat(4 - TY.uroven(T));
    const f = th.querySelector('.bar'); f.firstElementChild.style.width = (100 - T.hlad) + '%'; f.classList.toggle('malo', T.hlad >= 70); f.classList.toggle('pul', T.hlad >= 45 && T.hlad < 70);
  }
  const inv = $('inv'); inv.textContent = '';
  for (const k of PORADI) {
    if (!S.inv[k]) continue;
    const d = document.createElement('div'); d.className = 'vec' + (k === nova ? ' nova' : '') + (JIDLO[k] ? ' jidlo' : ''); d.title = NAZVY[k]; d.dataset.k = k;
    d.append(IK[k] ||= K.ikona(k)); if (S.inv[k] > 1 || k === 'mince') d.append(S.inv[k]);
    inv.append(d);
  }
}
let toastT = 0;
function toast(t, ms = 2600) { ZV.zvuk('toast', { odstup: 300 }); const e = $('toast'); e.hidden = true; void e.offsetWidth; e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, ms); }
const pridej = (k, n = 1) => { S.inv[k] = (S.inv[k] || 0) + n; if (k === 'mince' && n > 0) S.dnes.mince += n; hud(k); };
/* klepnutí na jídlo v batohu = sníst */
$('inv').addEventListener('click', e => {
  const k = e.target.closest('.vec')?.dataset.k;
  if (k === 'kniha' && !dlgOtevreny) { H.knihovna.otevri(); return; }
  if (k === 'zapisnik' && !dlgOtevreny) { PR.otevriZapisnik(); return; }
  if (k === 'utrzek' && !dlgOtevreny) { toast('Útržek mapy od Krákora. Natočíš ho podle kompasu, až bude balón opravený.', 3200); return; }
  if ((k === 'maso' || k === 'ryba') && !dlgOtevreny) { if (S.tyg) tygrMenu(); else toast('Tohle není pro tebe – je to pro šelmu.'); return; }
  if (!k || !JIDLO[k] || dlgOtevreny) return;
  if (S.en >= 100) { toast('Teď nemáš hlad. Energie je plná.'); return; }
  S.inv[k]--; const pred = S.en; S.en = Math.min(100, S.en + JIDLO[k]); S.dnes.jidlo++; hr.hlad = false;
  ubehne(C.TRVANI.jidlo); ulozit();
  efekty.push({ x: hr.px, y: hr.py, t: 0, typ: 'text', text: '+' + Math.round(S.en - pred), barva: '#2fa35a' });
  toast(`Mňam, ${NAZVY[k]}! Energie +${Math.round(S.en - pred)}.`);
});

/* ---------- rozhovory ---------- */
const JMENA = { mlynar: 'Mlynář Matěj', mlyn: 'Mlýn', myslivec: 'Myslivec Matouš', myslivna: 'Myslivna', medvedice: 'Medvědice Marta', doupe: 'Doupě', krakor: 'Havran Krákor',
  bedna: 'Rozbitá bedna', jeskyne: 'Jeskyně ve skalách', vrak: 'Mrakův balón', kstopa: 'Kočičí stopy', jezevec: 'Jezevec Bručoun', veverka: 'Veverka Oříška', jezek: 'Ježek Bodlinka', bobr: 'Bobr Bořek', zajic: 'Zajíc Ušák', sova: 'Sova Moudrá', domek: 'Tvoje ordinace', truhla: 'Truhla', strom_spadly: 'Spadlý strom', brana: 'Brána', most: 'Most', stopa: 'Záhadná stopa' };
let dlgOtevreny = false;
let rekniPosl = null, rekniT = 0;
function rekni(o, text, akce = [{ t: 'Dál' }]) {
  const zv = o && ZV.ZVIRE[o.typ], ted = performance.now();
  if (zv && (o !== rekniPosl || ted - rekniT > 8000)) ZV.zvuk(zv);
  rekniPosl = o; rekniT = ted;
  return new Promise(ok => {
    dlgOtevreny = true;
    const p = $('dlgPortret'), s = (o && o.typ === 'tygrik' ? TY.tygSprite(TY.vyraz(S.tyg) === 'telo' ? 'mluvi' : TY.vyraz(S.tyg), 120) : o && (spriteObj(o) || SP[o.typ])) || HRDINKA, R = window.devicePixelRatio || 1;
    p.width = p.height = 120 * R; const pg = p.getContext('2d'); pg.setTransform(R, 0, 0, R, 0, 0);
    if (s) { const k = Math.min(140 / s.w, 120 / s.h, 1.8); pg.drawImage(s.c, 60 - s.ax * k, 104 - s.ay * k, s.w * k, s.h * k); }
    const tg = o && o.typ === 'tygrik';
    $('dlgJmeno').innerHTML = tg ? (S.tyg?.jmeno || 'Tygřík') : ((o && JMENA[o.typ]) || '');
    $('dlgTxt').textContent = text;
    const a = $('dlgAkce'); a.textContent = '';
    akce.forEach((x, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 0 ? ' go' : ''); b.textContent = x.t;
      b.onclick = () => { $('dlg').hidden = true; dlgOtevreny = false; ok(i); }; a.append(b); });
    $('dlg').hidden = false; a.firstElementChild.focus({ preventScroll: true });
  });
}
const najdi = typ => MAPA.obj.find(o => o.typ === typ);
/* přesun objektu na jiné políčko (Krákor) */
function presun(o, x, y) {
  const a = naPolicku.get(at(o.x, o.y)); if (a) { const i = a.indexOf(o); if (i >= 0) a.splice(i, 1); }
  o.x = x; o.y = y; const k = at(x, y); if (!naPolicku.has(k)) naPolicku.set(k, []); naPolicku.get(k).push(o);
}
/* náhodné volné odkryté políčko ve vzdálenosti dmin–dmax od hrdinky */
function volnePole(dmin, dmax) {
  const k = [];
  for (let y = hr.y - dmax; y <= hr.y + dmax; y++) for (let x = hr.x - dmax; x <= hr.x + dmax; x++) {
    const d = Math.max(Math.abs(x - hr.x), Math.abs(y - hr.y));
    if (d >= dmin && odkryte(x, y) && isFinite(cena(x, y)) && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => !objekty(x + a, y + b).some(o => blokuje(o)))) k.push([x, y]);
  }
  return k.length ? k[Math.random() * k.length | 0] : null;
}

/* ---------- příběh mapy 1 a tygřík ---------- */
const PR = PRB.vytvor({
  S, H, rekni: (o, t, a) => rekni(o, t, a), ukazNa: (x, y, ms) => ukazNa(x, y, ms), zmenObj: (o, z) => zmenObj(o, z), prach: (x, y, b) => prach(x, y, b),
  najdi, presun, volnePole, pridej: (k, n) => pridej(k, n), toast: (t, ms) => toast(t, ms), ulozit: () => ulozit(), hud: () => hud(), hr, h: HP,
  pripad: () => SEV ? SEV.pripad() : null,   // fáze G3: stránka případu Severu v zápisníku
  sprite: id => SP[id] || null, tygS: v => TY.tygSprite(v, 160), obr: id => obrKomiks(id), jmeno: () => SAT.jmeno(), pomohla: t => pomohla(t),
  pozadi: id => { HCTX.pozadi = pozadiHadanky(id) || obrPozadi(id); },
  komiks: async id => { const d = dlgOtevreny; dlgOtevreny = true; try { await komiks(H, id); } finally { dlgOtevreny = d; } ulozit(); },
  balon: o => BL.nabidka(o), svet: () => SVM.otevri(true), dop: () => { DOP.ziskej(S, 'balon'); DOP.odemkniMisto(S, 'jeskyne'); S.dop.kde = 'jeskyne'; if (!S.svet.utrzky.includes('sever')) S.svet.utrzky.push('sever'); },
});
/* fáze D: domovy zvířat a návštěvy */
const DOM = DMV.vytvor({
  S, mapa: MAPA_ID, objekty: MAPA.obj, hr, rekni: (o, t, a) => rekni(o, t, a), ukazNa: (x, y, ms) => ukazNa(x, y, ms), zmenObj: (o, z) => zmenObj(o, z),
  presun: (o, x, y) => presun(o, x, y), koukej: o => koukej(o), prach: (x, y, b) => prach(x, y, b), pridej: (k, n) => pridej(k, n), toast: (t, ms) => toast(t, ms),
  ulozit: () => ulozit(), hud: () => hud(), bdiVNoci: () => bdiVNoci(), pomohla: t => pomohla(t), pratel: n => pratelstvi(n), stripek: id => PR.stripek(id),
  kniha: H.knihovna, diagnoza: a => hadanka(diagnoza0)(a),
  hadanky: { priradit: a => hadanka(priradit0)(a), trideni: a => hadanka(trideni0)(a) },
});
DOM.postav(false);   // hra z doby před fází D: domovy už vyléčených zvířat stojí hned
/* fáze E: balón v údolí a mapa světa */
const BL = BAL.vytvor({
  S, najdi, presun: (o, x, y) => presun(o, x, y), rekni: (o, t, a) => rekni(o, t, a), toast: (t, ms) => toast(t, ms), ulozit: () => ulozit(), prach: (x, y, b) => prach(x, y, b),
  ukazNa: (x, y, ms) => ukazNa(x, y, ms), svet: (x, y) => svet(x, y), odkryj: (x, y) => odkryj(x, y), ubehne: (m, e) => ubehne(m, e),
  naObr: (wx, wy) => { const r = cv.getBoundingClientRect(); return [r.left + (wx - cam.x) * cam.z + VW / 2, r.top + (wy - cam.y) * cam.z + VH / 2]; },
  zapis: (p, m, ok, t) => { ST.zaznamenej(S, p, m, ok, t); ulozit(); }, dlg: v => { dlgOtevreny = v; },
  zoom: z => { cam.z = z; omez(); }, sleduj: (x, y) => { const [a, b] = svet(x, y); cam.x += (a - cam.x) * 0.15; cam.y += (b - 120 - cam.y) * 0.15; omez(); },
  vystup: (x, y) => { plan = null; hr.x = hr.px = S.hx = x; hr.y = hr.py = S.hy = y; tg.stopa.length = 0; tg.x = tg.px = tg.cx = x; tg.y = tg.py = tg.cy = y + 1; odkryj(x, y); sleduj = true; hud(); },
  svetMapa: l => SVM.otevri(l),
});
const SVM = SVT.vytvor({
  S, ulozit: () => ulozit(), hud: () => hud(), toast: (t, ms) => toast(t, ms), ubehne: (m, e) => ubehne(m, e), pridejMince: n => pridej('mince', n),
  obr: id => obrSvet(id), hrdinka: (v, p) => SAT.sprite(v, p), tyg: (v, h) => TY.tygSprite(v, h), jmeno: () => SAT.jmeno(), tygJmeno: () => S.tyg?.jmeno,
  prepni: cil => { ulozit(); ZV.ambient(null); $('noc').classList.add('on'); $('nocTxt').textContent = cil === 'udoli' ? 'Mlžné údolí' : SVT.OBLASTI[cil].n; $('nocPod').textContent = 'Balón klesá k zemi…';
    setTimeout(() => location.reload(), 900); },
  prilet: (id, prvni) => { if (SEV) SEV.poPriletu(prvni); },
});
BL.umisti();
/* fáze G: příběh Severu (jen na mapě Severu) */
const SEV = SEVER ? SEVM.vytvor({
  S, H, najdi, presun: (o, x, y) => presun(o, x, y), rekni: (o, t, a) => rekni(o, t, a), toast: (t, ms) => toast(t, ms), ulozit: () => ulozit(), hud: () => hud(),
  prach: (x, y, b) => prach(x, y, b), plovak: (x, y, t) => plovak(x, y, t), zmenObj: (o, z) => zmenObj(o, z), ukazNa: (x, y, ms) => ukazNa(x, y, ms), pridej: (k, n) => pridej(k, n),
  pomohla: t => pomohla(t), ubehne: (m, e) => ubehne(m, e), koukej: o => koukej(o), objekty: MAPA.obj, hr, svetMapa: () => SVM.otevri(true), sprite: id => SP[id] || null,
  pozadi: id => { HCTX.pozadi = obrPozadi(id); }, pratelstvi: n => pratelstvi(n), nalepka: (z, p) => H.knihovna.nalepka(z, p, false, false),
  komiks: async id => { const d = dlgOtevreny; dlgOtevreny = true; try { await komiks(H, id); } finally { dlgOtevreny = d; } ulozit(); },
  dlg: v => { dlgOtevreny = v; },
  vystup: (x, y) => { plan = null; hr.x = hr.px = S.hx = x; hr.y = hr.py = S.hy = y; tg.stopa.length = 0; tg.x = tg.px = tg.cx = x; tg.y = tg.py = tg.cy = y + 1; odkryj(x, y); sleduj = true; hud(); },
  h: { diagnoza: a => hadanka(diagnoza0)(a), naplast: a => hadanka(naplast0)(a), stopy: a => stopy(a), vypoved: a => HP.vypoved(a), detektiv: a => HP.detektiv(a), zamek: a => hadanka(zamek0)(a), kameny: a => hadanka(kameny0)(a), priradit: a => hadanka(priradit0)(a) },
}) : null;
Object.assign(JMENA, SEVM.JMENA);
/* tygřík na mapě: jde o políčko za hrdinkou */
const tg = { x: S.hx, y: S.hy + 1, px: S.hx, py: S.hy + 1, cx: S.hx, cy: S.hy + 1, stopa: [], rych: 4, tPosl: 0 };   // stopa = políčka, kudy šla hrdinka
let schov = null;   // schovávaná: { x, y, chyby }
function pratelstvi(n) {
  if (!S.tyg) return;
  if (TY.pratel(S.tyg, n)) { const u = TY.uroven(S.tyg); setTimeout(() => toast(`❤ Přátelství s ${S.tyg.jmeno}em roste! Nová schopnost: ${TY.SCHOPNOSTI[u - 1]}.`, 4200), 600); }
  ulozit(); hud();
}
async function tygrMenu(rovnouJist = false) {
  const T = S.tyg; if (!T || dlgOtevreny) return;
  dlgOtevreny = true;
  let r;
  try {
    r = await TO.otevri({
      S, hrdinka: (v, p) => SAT.sprite(v, p), pozy: () => SAT.pozy(), pozadi: () => { HCTX.pozadi = pozadiHadanky('tygrik'); },
      ulozit, hud, pratelstvi, ubehne, nazvy: NAZVY,
    }, rovnouJist);
  } finally { dlgOtevreny = false; }
  if (r.dalsi === 'miska') {   // 1. krmení dne: hádanka Miska, pak tygřík jí
    HCTX.pozadi = pozadiHadanky('tygrik');
    await HP.miska({ jmeno: T.jmeno, sprite: TY.tygSprite('hlad', 160), kratka: true });
    S.inv[r.k]--; T.miskaDen = S.den; ulozit(); hud();
    return tygrMenu(r.k);
  }
  if (r.dalsi === 'schovavana') return schovavana();
  if (r.dalsi === 'zapisnik') return PR.otevriZapisnik();
}
async function schovavana() {
  const sm = [];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if ((!dx && !dy) || Math.abs(dx) + Math.abs(dy) < 2) continue;
    const x = hr.x + dx, y = hr.y + dy; if (odkryte(x, y) && isFinite(cena(x, y))) sm.push([dx, dy]);
  }
  if (!sm.length) { await rekni({ typ: 'tygrik' }, 'Tady se nemám kde schovat. Pojďme jinam!'); return; }
  const [dx, dy] = sm[Math.random() * sm.length | 0];
  const cast = (n, a, b) => n ? `${Math.abs(n)} ${Math.abs(n) === 1 ? 'políčko' : Math.abs(n) < 5 ? 'políčka' : 'políček'} na ${n < 0 ? a : b}` : '';
  const kde = [cast(dy, 'sever', 'jih'), cast(dx, 'západ', 'východ')].filter(Boolean).join(' a ');
  await rekni({ typ: 'tygrik' }, `Zavři oči a počítej do deseti! … Schoval jsem se ${kde} od tebe. Najdi mě! (Sever ukazuje kompas u tvých nohou.)`, [{ t: 'Hledám!' }]);
  schov = { x: hr.x + dx, y: hr.y + dy, kde, chyby: 0 };
}
function hledej(x, y) {
  if (x === schov.x && y === schov.y) {
    ST.zaznamenej(S, 'vlastiveda', 'schovavana', true, ''); tg.stopa.length = 0; tg.px = tg.cx = x; tg.py = tg.cy = y; prach(x, y, '#ffffff');
    const hra = (S.tyg.hryDen === S.den ? S.tyg.hry : 0); S.tyg.hryDen = S.den; S.tyg.hry = hra + 1;
    schov = null; pridej('mince', 2); if (hra < 2) pratelstvi(10);
    efekty.push({ x, y, t: 0, typ: 'text', text: 'Našla jsi mě!', barva: '#2fa35a' });
    setTimeout(() => { tg.cx = hr.x; tg.cy = hr.y; }, 1600); ulozit(); return;
  }
  schov.chyby++; ST.zaznamenej(S, 'vlastiveda', 'schovavana', false, `${schov.kde}`);
  toast(schov.chyby >= 2 ? `Tady nejsem! Jsem ${schov.kde}. Sever je šipka S u tvých nohou – vyznačil jsem ti políčko.` : `Tady nejsem! Jsem ${schov.kde} od tebe. Počítej políčka od svých nohou.`, 3600);
}
/* nápověda tygříka v hádankách (úroveň 4, 1× za den) a přátelství za vyřešené hádanky */
Object.assign(HCTX, {
  tygr: {
    muze: () => TY.uroven(S.tyg) >= 4 && S.tyg.napovedaDen !== S.den,
    jmeno: () => S.tyg?.jmeno, pouzij: () => { S.tyg.napovedaDen = S.den; ulozit(); },
  },
  poHadance: () => { if (S.tyg) pratelstvi(2); },
});
async function ukazNa(x, y, ms = 700) {   // plynulý přejezd kamery
  const [tx, ty] = svet(x, y), sx = cam.x, sy = cam.y, t0 = performance.now();
  await new Promise(ok => { const f = t => { const k = Math.min(1, (t - t0) / ms), e = k * k * (3 - 2 * k); cam.x = sx + (tx - sx) * e; cam.y = sy + (ty - sy) * e; if (k < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
}

/* ---------- kuchyň (z ordinace) ---------- */
async function kuchyn(id0) {   // id0 = rovnou tento recept (Áila učí vařit vývar)
  const moz = id0 ? [id0] : coUvarit(S.inv, S.stavba.faze, MAPA_ID);
  let id = moz[0];
  if (moz.length > 1) {
    const i = await rekni(najdi('domek') || najdi('pastevkyne'), 'Co uvaříš? ' + (S.inv.mrkev || S.inv.jablko || S.inv.boruvky ? 'Suroviny máš v batohu.' : ''), moz.map(m => ({ t: RECEPTY[m].n })).concat([{ t: 'Nic' }]));
    if (i >= moz.length) return;
    id = moz[i];
  }
  const R = RECEPTY[id];
  HCTX.pozadi = SEVER ? obrPozadi('h_kota') || pozadiHadanky('kuchyn') : pozadiHadanky('kuchyn');
  const v = await vareni({ id, maKusu: S.inv[R.kus.id] || 0 });
  if (v.spotreba) S.inv[v.kusId] = Math.max(0, (S.inv[v.kusId] || 0) - v.spotreba);
  if (v.navic) S.inv[v.navic] = Math.max(0, (S.inv[v.navic] || 0) - 1);
  pridej(v.jidlo, v.porci); S.dnes.uvareno += v.porci; ulozit();
  toast(`V batohu máš ${v.porci}× ${NAZVY[v.jidlo]}. Klepni na jídlo a najez se.`, 3600);
}
/* ---------- záhon u ordinace ---------- */
const zahonRozmer = () => S.vyl.includes('zahradka') ? [6, 9] : [4, 6];
async function zahonAkce(o) {
  const Z = S.zahon;
  if (!Z) {
    const i = await rekni(o, 'Prázdný záhon. Semínka máš v ordinaci. Co zasadíš?', [{ t: 'Mrkev' }, { t: 'Heřmánek' }, { t: 'Teď ne' }]);
    if (i === 2) return;
    const [R, C2] = zahonRozmer();
    HCTX.pozadi = pozadiHadanky('zahon');
    const v = await zahradka({ plodina: i === 0 ? 'mrkev' : 'bylinka', R, C: C2 });
    S.zahon = { r: v.r, s: v.s, plodina: v.plodina, rust: 0, zalito: S.den };
    zahonSp = null; ulozit();
    await rekni(o, 'Zaseto a zalito! Zalévej záhon každý den. Za tři rána bude úroda.', [{ t: 'Super' }]);
    return;
  }
  const n = Z.r * Z.s, co = Z.plodina === 'mrkev' ? 'mrkví' : 'heřmánků';
  if (Z.rust >= 3) {
    pridej(Z.plodina, n); S.dnes.sklizeno += n; S.zahon = null; zahonSp = null; prach(o.x, o.y, '#f08a2c'); ubehne(C.TRVANI.zalit, 1); ulozit();
    await rekni(o, `Sklizeň! ${Z.r} ${Z.r < 5 ? 'řady' : 'řad'} po ${Z.s} – to je ${n} ${co}. Všechno máš v batohu.`, [{ t: 'Hurá' }]);
    return;
  }
  if (Z.zalito === S.den) { await rekni(o, `Záhon je dnes zalitý. ${['Semínka jsou v zemi.', 'Vyrostly klíčky.', 'Rostliny rostou.'][Z.rust]} Do sklizně zbývá ${3 - Z.rust} ${3 - Z.rust === 1 ? 'ráno' : 'rána'}.`); return; }
  if (await rekni(o, 'Hlína je suchá. Zaliješ záhon? Rostliny bez vody nerostou.', [{ t: 'Zalít' }, { t: 'Teď ne' }]) !== 0) return;
  Z.zalito = S.den; zahonSp = null; ubehne(C.TRVANI.zalit, 1); prach(o.x, o.y, '#7cc6f0'); ulozit();
  toast('Zalito! Ráno to povyroste.');
}
/* ---------- borůvčí a jabloň ---------- */
async function trhej(o) {
  const ja = o.typ === 'jablon', co = ja ? 'jablko' : 'boruvky', n = ja ? 3 : 2, za = ja ? 3 : 2;
  if ((o.dalsi || 0) > S.den) { const z = o.dalsi - S.den; await rekni(o, `${ja ? 'Jablka' : 'Borůvky'} jsou otrhané. Nové dozrají za ${z} ${z === 1 ? 'den' : 'dny'} – ${z === 1 ? 'zítra' : 'v den ' + o.dalsi}.`); return; }
  zmenObj(o, { dalsi: S.den + za }); pridej(co, n); ubehne(C.TRVANI.sber, 1); prach(o.x, o.y, ja ? '#e2463a' : '#4f5bd5');
  plovak(o.x, o.y, '+' + n);
  toast(ja ? `Utrhla jsi ${n} jablka. Na zub, nebo do kaše.` : `Natrhala jsi ${n} hrsti borůvek. Na lívance jako dělané!`);
}

/* ---------- materiál ke stavbě ---------- */
const SBER = {
  drevo: { k: 'drevo', n: 2, txt: SEVER ? 'Naložila jsi 2 polínka z tajgy. Strýc Niila z nich postaví cokoli!' : 'Naložila jsi 2 polínka. Dřevo na stavbu ordinace!', zbyt: 'Dřevo je odvezené. Nová polena tu dřevorubci nachystají za', barva: '#b97a45' },
  kameni: { k: 'kamen', n: 2, txt: SEVER ? 'Dva hladké kameny z břehu – na ohniště jako dělané!' : 'Dva pěkné kameny do batohu. Na základy jako dělané!', zbyt: 'Kamení je posbírané. Voda nanese nové za', barva: '#a4adb9' },
  slama: { k: 'slama', n: 1, txt: 'Otep slámy! Na střechu a do pelíšků.', zbyt: 'Sláma je pryč. Nový snop tu bude za', barva: '#e8c25a' },
  jitrocel: { k: 'jitrocel', n: 2, txt: 'Dva listy jitrocele – na sirup i na mast.', zbyt: 'Jitrocel je otrhaný. Nové listy dorostou za', barva: '#4c9a45' },
  lisejnik: { k: 'lisejnik', n: 2, txt: 'Dvě hrsti sobího lišejníku! Sobi ho v zimě vyhrabávají kopyty zpod sněhu.', zbyt: 'Lišejník roste moc pomalu. Tady zase bude za', barva: '#9fb38c' },
};
async function naberMaterial(o) {
  const m = SBER[o.typ];
  if ((o.dalsi || 0) > S.den) { const z = o.dalsi - S.den; await rekni(o, `${m.zbyt} ${z} ${z === 1 ? 'den' : 'dny'}.`); return; }
  const navic = TY.uroven(S.tyg) >= 3 ? 1 : 0;
  zmenObj(o, { dalsi: S.den + 2 }); pridej(m.k, m.n + navic); ubehne(C.TRVANI.sber, 3); prach(o.x, o.y, m.barva);
  plovak(o.x, o.y, '+' + (m.n + navic)); toast(m.txt + (navic ? ` ${S.tyg.jmeno} přinesl ještě jeden kus navíc!` : ''));
}
/* ---------- ordinace: fáze na mapě, plán, stavba ---------- */
function spriteFaze(f) { return SP['ordinace_' + Math.min(f, 4)] || SP.domek; }   // herna (fáze 5) je v podkroví – venku beze změny
function nahledFaze(f) {   // náhled fáze do stavebního plánu
  const s = spriteFaze(f), c = document.createElement('canvas'), v = 110, k = v / s.h;
  c.width = Math.ceil(s.w * k * 2); c.height = v * 2; c.style.width = s.w * k + 'px'; c.style.height = v + 'px';
  const q = c.getContext('2d'); q.drawImage(s.c, 0, 0, c.width, c.height);
  if (f > S.stavba.faze) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(40,90,150,.55)'; q.fillRect(0, 0, c.width, c.height); }
  return c;
}
const uOrdinace = () => sousedi(najdi('domek'), hr);
function otevriPlan() { dlgOtevreny = false; STB.plan(H, { doma: uOrdinace() }); }
async function stavet(f) {
  const c = STB.cenaFaze(S, f); if (STB.chybi(S, c).length) return;
  const F = STB.FAZE[f]; dlgOtevreny = true; HCTX.pozadi = null;
  // stavba je hádanka: účet od tesaře, pak tvar (plot = obvod, podlaha = plocha)
  try {
    await stavHadanka(STH.rozpocet)({ faze: f, cena: c.mince, nazev: F.n.toLowerCase(), ma: S.inv.mince });
    if (F.hadanka === 'obvod') await stavHadanka(STH.obvod)(f === 1 ? { typ: 'plot', co: 'chalupy' } : { typ: 'zahon' });
    else await stavHadanka(STH.plocha)({ tvarL: f === 4, co: { 4: 'věžičky', 5: 'herny' }[f] || 'ošetřovny' });
  } finally { dlgOtevreny = false; }
  for (const [k, v] of Object.entries(c)) S.inv[k] -= v;
  S.stavba.rozest = { faze: f, den: S.den }; hud(); ulozit();
  const d = najdi('domek'); await ukazNa(d.x, d.y); prach(d.x, d.y, '#d6a066');
  toast(`Tesař začal stavět: ${STB.FAZE[f].n}. Ráno bude hotovo!`, 3600);
}
/* přístavba pro dopravu (kotviště balónu): hádanka Lana, pak hned stojí */
async function stavetGaraz(id) {
  const gz = DOP.GARAZE[id]; if (!gz.cena || STB.chybi(S, gz.cena).length) return;
  dlgOtevreny = true; HCTX.pozadi = pozadiHadanky('jezek');   // lana se měří venku (les)
  try { await HP.lana({ titul: 'Kotevní lana', co: 'Každé kotevní lano' }); } finally { dlgOtevreny = false; }
  for (const [k, v] of Object.entries(gz.cena)) S.inv[k] -= v;
  S.dop.kotviste = 1; DOP.odemkniMisto(S, 'ordinace'); hud(); ulozit();
  const m = DOP.MISTA.ordinace; await ukazNa(m.b[0], m.b[1]); prach(m.b[0], m.b[1], '#d6a066');
  toast('Kotviště balónu stojí! U ordinace je nové přistávací místo.', 3600);
}
function doOrdinace() {
  const d = najdi('domek');
  if (uOrdinace()) { pouzij(d); return; }
  naplanuj(d.x, d.y, d); if (plan) jdi();
}

async function pouzij(o) {
  const q = S.q;
  HCTX.pozadi = pozadiHadanky(o.typ);
  if (await DOM.pouzij(o)) { ubehne(C.TRVANI.rozhovor); ulozit(); return; }
  if (await PR.pouzij(o)) { ulozit(); return; }
  if (SEVER && await SEV.pouzij(o)) { ulozit(); return; }
  switch (o.typ) {
    case 'domek':
      interier(H);
      break;
    case 'zahon': await zahonAkce(o); break;
    case 'pristani': await BL.pristani(o); break;
    case 'drevo': case 'kameni': case 'slama': case 'jitrocel': case 'lisejnik': await naberMaterial(o); break;
    case 'boruvci': case 'jablon': await trhej(o); break;
    case 'jezevec':
      if (S.q.jezevec) { await rekni(o, 'Brum… dobrou noc, doktorko. Já jdu čenichat žížaly.'); break; }
      await rekni(o, 'Brum, brum. Já jsem jezevec Bručoun. Ve dne spím v noře, v noci čenichám po žížalách a kořínkách.');
      if (await rekni(o, 'Mláďata v lese se mě pořád ptají, kdo je vzhůru v noci a kdo ve dne. Pomůžeš mi jim to vysvětlit?', [{ t: 'Pomůžu' }, { t: 'Teď ne' }]) !== 0) break;
      await denanoc({ rezim: 'aktivita', jmeno: 'Bručoun' });
      q.jezevec = 1; pomohla('jezevec'); ulozit();
      await rekni(o, 'Brum, díky! A něco ti povím: minulou noc svítila u rybníka cizí lucerna. A ráno tam byly ty divné stopy.');
      break;
    case 'netopyr':
      if (S.q.netopyr) { await rekni(o, 'Píp! Nad rybníkem je pořád málo komárů. Něco s tou vodou není v pořádku.'); break; }
      await rekni(o, 'Píp, píp! Já jsem netopýr Pípa. Visím hlavou dolů a v noci lovím hmyz. Vidím ušima – pípnu a poslouchám ozvěnu!');
      if (await rekni(o, 'Moji noční kamarádi mají hlad. Pomůžeš mi rozdat jim večeři?', [{ t: 'Pomůžu' }, { t: 'Teď ne' }]) !== 0) break;
      await denanoc({ rezim: 'potrava', jmeno: 'Pípa' });
      q.netopyr = 1; pomohla('netopyr'); ulozit();
      await rekni(o, 'Díky! Víš, nad rybníkem teď létá málo komárů. Jako by se jim tam nelíbilo. Něco s tou vodou není v pořádku…');
      break;
    case 'jezek':
      if (!q.jezek) {
        await rekni(o, 'Paní doktorko, pomoc! Bolí mě bříško a celý se třesu. V údolí je divná mlha a zvířátka stůňou.');
        if (await rekni(o, 'Podíváš se na mě?', [{ t: 'Vyšetřit' }, { t: 'Za chvíli' }]) !== 0) break;
        await diagnoza({ zvire: 'jezek', jmeno: 'Ježek Bodlinka', koho: 'Bodlinku' });
        await kapatko({ zvire: 'jezek', jmeno: 'Bodlinka' });
        q.jezek = 1; pomohla('jezek'); ulozit();
        await rekni(o, 'Víš, proč mě bolelo bříško? U cesty leží rozbitá bedna a v ní barevná zrníčka. Byla sladká, tak jsem je snědl…');
        await rekni(o, 'Už je mi líp! Víš, že zdravý ježek ve dne spí? Ježci chodí na žížaly a brouky v noci. Když je ježek venku ve dne, bývá nemocný.');
        await rekni(o, 'Zajíc za lesem prý v noci něco viděl. Jenže cestu zatarasil spadlý strom.');
        await rekni(o, 'Bobr Bořek bydlí kousek na jih. Ten by si se stromem poradil!');
      } else if (!bdiVNoci()) await rekni(o, 'Chrrr… (Bodlinka spí stočený v listí. Ježci jsou vzhůru v noci.)');
      else if (!najdi('strom_spadly').pryc) await rekni(o, 'Bobr Bořek bydlí kousek na jih. Strom na cestě překouše raz dva.');
      else await rekni(o, 'Dobrý večer! Jdu na brouky. Jsi moc šikovná, jen tak dál!');
      break;
    case 'bobr': {
      const strom = najdi('strom_spadly');
      if (strom.pryc) { await rekni(o, 'Hráz roste! Díky za pomoc s vážením. Cesta na sever je volná.'); break; }
      await rekni(o, 'Ahoj! Já jsem bobr Bořek. Spadlý strom? Ten překousnu raz dva. Jenže teď stavím hráz a nevím, kolik váží můj náklad.');
      if (await rekni(o, 'Pomůžeš mi s vážením?', [{ t: 'Pomůžu' }, { t: 'Teď ne' }]) !== 0) { q.bobr = 1; break; }
      await vahy({ jmeno: 'Bořek' });
      q.bobr = 2; pomohla('bobr');
      await rekni(o, 'Paráda, hráz bude pevná! A teď ten strom. Pozoruj!', [{ t: 'Díky, Bořku!' }]);
      await ukazNa(strom.x, strom.y);
      zmenObj(strom, { pryc: true }); prach(strom.x, strom.y); ZV.zvuk('kamen'); ulozit();
      toast('Křup, křup! Cesta je volná.');
      await new Promise(r => setTimeout(r, 900)); await ukazNa(hr.px, hr.py, 600);
      break;
    }
    case 'strom_spadly':
      if (!o.pryc) await rekni(o, 'Na cestě leží spadlý strom. Sama ho neodtáhneš. Kdo umí překousat dřevo?');
      break;
    case 'truhla':
      if (o.otevreno) { toast('Truhla je prázdná.'); break; }
      zmenObj(o, { otevreno: true }); ZV.zvuk('truhla');
      for (const [k, n] of Object.entries(o.obsah)) pridej(k, n);
      prach(o.x, o.y, '#f6b830');
      await rekni(o, 'V truhle je: ' + Object.entries(o.obsah).map(([k, n]) => (n > 1 ? n + '× ' : '') + NAZVY[k]).join(' a ') + '!');
      break;
    case 'zajic':
      if (q.zajic === 2 && !S.p.komiksy.includes('stopy')) { await rekni(o, 'Pojď se podívat, co jsem v noci viděl na louce!', [{ t: 'Ukaž' }]); await PR.zapisnikZajic(); break; }
      if (q.zajic === 2) { await rekni(o, 'Obří kočičí stopy a bota s písmenem M… Zeptej se Mlynáře, Myslivce a Medvědice Marty, kde byli v noci.'); break; }
      await rekni(o, 'Ahoj, já jsem zajíc Ušák. V noci jsem slyšel dupání! Na louce zůstala spousta stop a ohryzaných zbytků.');
      if (await rekni(o, 'Pomůžeš mi zjistit, kdo tu chodil?', [{ t: 'Prozkoumat stopy' }, { t: 'Teď ne' }]) !== 0) { q.zajic = 1; break; }
      await stopy();
      q.zajic = 2; pomohla('zajic'); ulozit();
      await rekni(o, 'Bota s písmenem M! A ty obří kočičí stopy… Takové zvíře tu nikdo nezná!');
      await PR.poStopach();
      break;
    case 'veverka':
      if (q.veverka === 2 && S.tyg && !S.inv.platno && !S.p.balon.zaplaty) {
        await rekni(o, 'Plátno na záplaty pro balón? Mám krásné fialové! Jen mi zase pomoz s vracením peněz.', [{ t: 'Koupit plátno' }]);
        await trziste({ zbozi: 'Fialové plátno' }); pridej('platno'); ulozit();
        await rekni(o, 'Tady je plátno. Ať záplaty drží!'); break;
      }
      if (q.veverka === 2) { await rekni(o, S.p.odhaleno ? 'Ten pán v cylindru se mi od začátku nelíbil!' : 'Sirup už máš. Sova Moudrá bydlí za řekou – navštiv ji večer, ve dne spí.'); PR.poVeverce(); break; }
      await rekni(o, 'Vítej u mého stánku! Já jsem veverka Oříška. Prý jsi zvěrolékařka? Sova Moudrá za řekou je hrozně nachlazená.');
      await rekni(o, 'Mám pro ni sirup z jitrocele. Jen… já moc neumím vracet peníze. Pomůžeš mi?', [{ t: 'Koupit sirup' }]);
      await trziste({ zbozi: 'Sirup z jitrocele' });
      pridej('sirup'); q.veverka = 2; pomohla('veverka'); ulozit();
      await rekni(o, 'Tady máš sirup. Za řekou je rozbitý most, ale přes kameny se dá přeskákat.');
      await rekni(o, 'A pozor: sovy ve dne spí. Za Moudrou jdi až večer, po sedmé hodině.');
      await rekni(o, 'Ještě něco: v noci se tu zastavil vysoký pán v cylindru. Ptal se, jestli jsem neviděla bílé kotě s pruhy. Platil divnými cizími penězi!'); PR.poVeverce();
      break;
    case 'brana':
      if (o.otevrena) break;
      if (await rekni(o, 'Brána v plotě má zvláštní zámek se třemi kolečky s písmenky. Kdo ji zamkl?', [{ t: 'Zkusit odemknout' }, { t: 'Odejít' }]) !== 0) break;
      await zamek();
      zmenObj(o, { otevrena: true }); prach(o.x, o.y, '#d6a066'); ZV.zvuk('brana');
      break;
    case 'most':
      if (o.cely) break;
      await rekni(o, 'Most je rozbitý, chybí prkna. Přes řeku ale vedou kameny – jenže některé se viklají!');
      if (await rekni(o, 'Zkusíš přeskákat po těch pevných?', [{ t: 'Skočit' }, { t: 'Odejít' }]) !== 0) break;
      await kameny();
      MAPA.obj.filter(m => m.typ === 'most').forEach(m => { zmenObj(m, { cely: true }); prach(m.x, m.y, '#d6a066'); }); ZV.zvuk('stavba');
      await rekni(null, 'Hop, hop, hop! Na druhém břehu ležela hromada prken – Bořek je tu nechal. Most je zase celý.', [{ t: 'Super!' }]);
      break;
    case 'sova':
      if (!bdiVNoci()) { await rekni(o, 'Chrrr… (Sova spí. Sovy jsou vzhůru v noci – přijď po setmění, od 19:00.)'); break; }
      if (q.sova) { await rekni(o, 'Húú, už je mi líp. Ta stopa s písmenem M vede k rybníku na severu. A ten pruhovaný balón padal do skal na jihovýchodě!'); PR.poSove(); break; }
      await rekni(o, 'Húú… kchí! Ty jsi ta malá zvěrolékařka? Jsem nachlazená a vůbec nevidím na myši.');
      if (!S.inv.sirup) { await rekni(o, 'Veverka Oříška u plotu prodává sirup z jitrocele. Ten by mi pomohl.'); q.sova = 0; break; }
      if (await rekni(o, 'Máš sirup od Oříšky? Vyšetříš mě?', [{ t: 'Vyšetřit' }, { t: 'Za chvíli' }]) !== 0) break;
      await diagnoza({ zvire: 'sova', jmeno: 'Sova Moudrá', koho: 'sovu' });
      await kapatko({ zvire: 'sova', jmeno: 'Sova Moudrá' });
      S.inv.sirup--; hud(); q.sova = 1; pomohla('sova'); ulozit();
      await rekni(o, 'Děkuju! Zvířátka stůňou od té doby, co se u rybníka objevil někdo neznámý.');
      await rekni(o, 'Podepisuje se jen písmenem M. Podívej se k rybníku, tam najdeš jeho stopu.');
      await rekni(o, 'A ještě něco: jedné noci, ještě než mi bylo zle, jsem viděla obrovský balón s pruhy. Padal dolů do skal na jihovýchodě – a padaly z něj bedny!'); PR.poSove();
      break;
  }
  if (['jezek', 'bobr', 'zajic', 'veverka', 'sova', 'jezevec', 'netopyr', 'mlynar', 'myslivec', 'medvedice', 'mlyn', 'myslivna', 'doupe'].includes(o.typ)) ubehne(C.TRVANI.rozhovor);
  ulozit();
}

async function seber(o) {
  zmenObj(o, { pryc: true });
  if (o.typ === 'stopa') {
    pridej('stopa');
    await rekni(o, 'Stopa s písmenem M! Kdo to může být? Stopa vede přímo do rybníka…');
    dlgOtevreny = true; try { await PR.poStopeURybnika(); } finally { dlgOtevreny = false; } ulozit();
  } else if (o.typ === 'poklad') {
    pridej('mince', 4); TY.pratel(S.tyg, 1); ZV.zvuk('poklad'); toast(`${S.tyg.jmeno} vyčenichal schovaný poklad: 4 mince!`); prach(o.x, o.y, '#f6b830');
  } else {
    pridej(o.typ); ZV.zvuk(o.typ === 'mince' ? 'mince' : 'sebrat');
    if (o.typ === 'mrkev') toast(`Mrkev! (${S.inv.mrkev} ze 3)`);
    if (o.typ === 'bylinka') toast('Heřmánek – na bolavá bříška.');
  }
  plovak(o.x, o.y, o.typ === 'mince' ? '+1' : '');
}

/* ---------- efekty ---------- */
const efekty = [];
function prach(x, y, barva = '#c8b48a') { for (let i = 0; i < 14; i++) efekty.push({ x, y, t: 0, typ: 'prach', a: i / 14 * 6.28, r: 10 + Math.random() * 30, barva }); }
function plovak(x, y, t) { efekty.push({ x, y, t: 0, typ: 'text', text: t }); }

/* ---------- pohyb ---------- */
const sousedi = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;
async function jdi() {
  if (!plan || hr.jde) return;
  hr.jde = true; stop = false;
  while (plan && plan.kroky.length) {
    const k = plan.kroky[0];
    if (!isFinite(k.c)) { const o = plan.obj; plan = null; hr.jde = false; if (o) { natoc(o.x, o.y); await pouzij(o); } return; }
    const dt = C.minutKroku(S, k.c);
    if (S.min + dt > C.PULNOC) { toast('Je skoro půlnoc. Oči se ti klíží…'); plan = null; hr.jde = false; hud(); setTimeout(() => spat(false), 900); return; }
    natoc(k.x, k.y); hr.pohled = pohled(k.x - hr.x, k.y - hr.y);
    tg.stopa.push([hr.x, hr.y]); if (tg.stopa.length > 3) tg.stopa.shift(); tg.cx = hr.x; tg.cy = hr.y;   // tygřík jde po její stopě o krok za ní
    krokZvuk(k.x, k.y, 200 * k.c * C.tempo(S) / 2 + 50);
    await krok(k.x, k.y, k.c * C.tempo(S));
    plan.kroky.shift(); ubehne(dt, k.c * C.EN_KROK); S.dnes.kroky++; hr.x = k.x; hr.y = k.y; S.hx = k.x; S.hy = k.y;
    if (S.en < 20 && !hr.hlad) { hr.hlad = true; toast('Jsi unavená a jde se ti pomalu. Měla by ses najíst.'); }
    odkryj(k.x, k.y); BL.poKroku(k.x, k.y);
    for (const o of objekty(k.x, k.y)) if (!o.pryc && (['mince', 'mrkev', 'bylinka'].includes(o.typ) || (o.typ === 'stopa' && S.q.sova) || (o.typ === 'poklad' && spriteObj(o)))) { hr.jde = false; await seber(o); hr.jde = true; }
    for (const o of objekty(k.x, k.y)) if ((o.typ === 'jitrocel' || o.typ === 'lisejnik') && !((o.dalsi || 0) > S.den)) { hr.jde = false; await naberMaterial(o); hr.jde = true; }
    hud(); ulozit();
    if (stop) break;
  }
  if (plan && !plan.kroky.length) plan = null;
  hr.jde = false; hud();
}
/* dva kroky na políčko, zvuk podle terénu cílového políčka (voda s mostem = most) */
function krokZvuk(x, y, ms) {
  const t = MAPA.ter[at(x, y)];
  if (SEVER && t === T.LED) { ZV.zvuk('sane_led', { vyska: 0.92 + Math.random() * 0.16, odstup: 0 }); return; }   // na ledu jede na saních: jeden skluz na políčko
  const n = SEVER ? 'krok_snih' : t === T.VODA || t === T.MOST ? 'krok_most' : t === T.CESTA ? 'krok_cesta' : t === T.PISEK ? 'krok_pisek' : 'krok_trava';
  ZV.zvuk(n, { vyska: (SEVER && t === T.CESTA ? 1.2 : 1) * (0.92 + Math.random() * 0.16), odstup: 0 });
  setTimeout(() => ZV.zvuk(n, { vyska: (SEVER && t === T.CESTA ? 1.2 : 1) * (0.92 + Math.random() * 0.16), odstup: 0 }), ms / 2);
}
function natoc(x, y) { const dx = (x - y) - (hr.x - hr.y); if (dx) hr.zrcadlo = dx < 0; }
function krok(x, y, c) {
  const sx = hr.px, sy = hr.py, ms = 200 * c / 2 + 50, t0 = performance.now();
  tg.rych = Math.max(1.5, Math.hypot(x - sx, y - sy) / (ms / 1000));   // tygřík chodí stejně rychle
  return new Promise(ok => { const f = t => { const k = Math.min(1, (t - t0) / ms); hr.px = sx + (x - sx) * k; hr.py = sy + (y - sy) * k; hr.faze += 0; if (k < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
}
function naplanuj(x, y, o) {
  const kroky = najdiCestu(NX, NY, hr.x, hr.y, x, y, cena, odkryte);
  if (!kroky || !kroky.length) { plan = null; toast(o ? 'Tam se odsud nedostaneš.' : 'Tam se nedá dojít.'); return; }
  plan = { cil: { x, y }, kroky, obj: o }; ZV.zvuk('tik');
}
let spim = false;
async function spat(doma) {
  if (spim) return; spim = true;
  plan = null; dlgOtevreny = true; ZV.zvuk('spanek'); ZV.ambient(null);
  const d = najdi(MM.DOMOV); doma = doma || (!!d && Math.abs(hr.x - d.x) <= 1 && Math.abs(hr.y - d.y) <= 1);
  S.denik = [zapisDne(S, doma), ...(S.denik || [])].slice(0, 7);
  ulozit();
  await souhrn({ S, doma, sprite: k => SP[k] || null, hrdinka: (v, p) => SAT.sprite(v, p) });
  // ráno
  $('nocTxt').textContent = 'Den ' + (S.den + 1); $('nocPod').textContent = doma ? (SEVER ? 'Dobré ráno! V kotě u Áily bylo teplo, energie je plná.' : 'Dobré ráno! Vyspala ses doma, energie je plná.') : 'Dobré ráno! Pod širákem to nebylo nejpohodlnější.';
  $('noc').classList.add('on'); ZV.zvuk('rano');
  await new Promise(r => setTimeout(r, 700));
  const Z = S.zahon; if (Z && Z.rust < 3 && Z.zalito === S.den) Z.rust++;
  const postaveno = S.stavba.rozest; if (postaveno) { setTimeout(() => ZV.zvuk('stavba'), 1600); S.stavba.faze = postaveno.faze; S.stavba.rozest = null; }
  if (S.stavba.faze >= 4) S.inv.kniha = 1;
  S.den++; S.min = C.RANO; S.en = doma ? 100 : 70; S.dnes = ST.novyDen(); zahonSp = null; hr.hlad = false;
  zobrMin = S.den * 1440 + 4.5 * 60;     // svítání se rozjasní plynule
  if (!S.inv.svacina) S.inv.svacina = 1;
  if (S.tyg) { S.tyg.hlad = Math.min(100, S.tyg.hlad + 15); S.tyg.pohlazeno = 0; tg.x = tg.cx = hr.x; tg.y = tg.cy = hr.y; }
  if (S.vyl.includes('zahradka')) pridej('bylinka');
  odkryj(hr.x, hr.y); hud(); ulozit();
  await new Promise(r => setTimeout(r, 1400));
  $('noc').classList.remove('on'); dlgOtevreny = false; spim = false;
  if (S.zahon && S.zahon.rust >= 3) toast('Na záhonu je úroda!', 3000);
  PR.rano();
  if (SEVER) await SEV.rano();   // nejdřív dostavěná kota (stav hned), pak domovy zvířat (můžou čekat na rozhovor)
  await DOM.rano();
  if (postaveno && !SEVER) { const d = najdi('domek'); await ukazNa(d.x, d.y); prach(d.x, d.y, '#f6b830'); toast(`Hotovo! ${STB.FAZE[postaveno.faze].n} stojí. Podívej se dovnitř.`, 3600); }
}

/* ---------- klepnutí na mapu ---------- */
function objektNaObrazovce(sx, sy) {
  const [wx, wy] = zObrazovky(sx, sy); let best = null, bd = -1;
  for (const o of MAPA.obj) {
    if (!INTERAKCE.has(o.typ) || !odkryte(o.x, o.y)) continue;
    if (o.typ === 'strom_spadly' && o.pryc) continue;
    if ((o.typ === 'brana' && o.otevrena) || (o.typ === 'most' && o.cely)) continue;
    const s = spriteObj(o); if (!s) continue;
    const [ox, oy] = svet(o.x, o.y), pad = 6;
    const l = ox - s.ax * 0.7 - pad, r = ox + (s.w - s.ax) * 0.7 + pad, t = oy - s.ay * 0.9, b = oy + 14;
    if (wx >= l && wx <= r && wy >= t && wy <= b && o.x + o.y > bd) { best = o; bd = o.x + o.y; }
  }
  return best;
}
function klepnuti(sx, sy) {
  if (dlgOtevreny || BL.vzduch) return;
  if (hr.jde) { stop = true; return; }
  if (S.tyg && !schov) {   // klepnutí na tygříka = jeho nabídka
    const [wx, wy] = zObrazovky(sx, sy), [tx, ty] = svet(tg.px, tg.py);
    if (Math.abs(wx - tx) < 30 && wy > ty - 62 && wy < ty + 8) { plan = null; tygrMenu(); return; }
  }
  const o = schov ? null : objektNaObrazovce(sx, sy);   // při schovávané se hledá políčko, ne objekt (strom přes políčko by klepnutí vzal)
  let x, y;
  if (o) { x = o.x; y = o.y; } else { [x, y] = naPole(...zObrazovky(sx, sy)); }
  if (x < 0 || y < 0 || x >= NX || y >= NY) return;
  if (!odkryte(x, y)) { toast('Tam je ještě mlha. Musíš blíž.'); return; }
  if (schov) { if (x === hr.x && y === hr.y) { toast(`Hledáš tygříka: je ${schov.kde} od tebe.`); return; } hledej(x, y); return; }
  if (x === hr.x && y === hr.y) { plan = null; return; }
  if (plan && plan.cil.x === x && plan.cil.y === y) { ZV.zvuk('vyraz'); jdi(); return; }
  if (o && o.typ === 'most' && !o.cely) {   // most má víc políček: jít k tomu nejbližšímu, z obou břehů
    const dily = MAPA.obj.filter(m => m.typ === 'most');
    const u = dily.find(m => sousedi(m, hr)); if (u) { plan = null; natoc(u.x, u.y); pouzij(u); return; }
    let best = null; for (const m of dily) { const c = najdiCestu(NX, NY, hr.x, hr.y, m.x, m.y, cena, odkryte); if (c && (!best || c.length < best.c.length)) best = { m, c }; }
    if (!best) { toast('Tam se odsud nedostaneš.'); return; }
    if (plan && plan.cil.x === best.m.x && plan.cil.y === best.m.y) { ZV.zvuk('vyraz'); jdi(); return; }
    plan = { cil: { x: best.m.x, y: best.m.y }, kroky: best.c, obj: best.m }; ZV.zvuk('tik'); return;
  }
  if (o && o.typ === 'domek' && !sousedi(o, hr)) { plan = null; otevriPlan(); return; }   // stavební plán odkudkoli
  if (o && sousedi(o, hr)) { plan = null; natoc(o.x, o.y); pouzij(o); return; }
  if (o) { naplanuj(x, y, o); return; }
  if (!isFinite(cena(x, y))) { toast('Tam se nedá stoupnout.'); return; }
  naplanuj(x, y, null);
}

/* ---------- ovládání: tah = posun, dva prsty = zoom, klepnutí = cesta ---------- */
const prsty = new Map(); let tah = null, pinch = null;
/* zvýraznění: myš = objekt pod kurzorem, prst = objekt pod prstem při stisku; na tabletu navíc věci kolem hrdinky občas probliknou */
let zvyr = null, zvyrT = 0;
const zvyrazni = o => { zvyr = o; zvyrT = performance.now(); cv.style.cursor = o ? 'pointer' : ''; };
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !prsty.size && !dlgOtevreny) { const o = objektNaObrazovce(e.clientX, e.clientY); if (o !== zvyr) zvyrazni(o); } });
cv.addEventListener('pointerleave', () => zvyrazni(null));
cv.addEventListener('pointerdown', e => {
  if (!dlgOtevreny && !schov) zvyrazni(objektNaObrazovce(e.clientX, e.clientY));
  cv.setPointerCapture(e.pointerId); prsty.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (prsty.size === 1) tah = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, pohyb: false };
  if (prsty.size === 2) { const [a, b] = [...prsty.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; tah = null; }
});
cv.addEventListener('pointermove', e => {
  if (!prsty.has(e.pointerId)) return; prsty.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && prsty.size === 2) {
    const [a, b] = [...prsty.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    zoomNa(mx, my, pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d);
  } else if (tah) {
    const dx = e.clientX - tah.x, dy = e.clientY - tah.y;
    if (!tah.pohyb && Math.hypot(dx, dy) > 9) { tah.pohyb = true; cv.classList.add('tah'); if (e.pointerType !== 'mouse') zvyrazni(null); }
    if (tah.pohyb) { cam.x = tah.cx - dx / cam.z; cam.y = tah.cy - dy / cam.z; omez(); sleduj = false; }
  }
});
const konec = e => {
  if (!prsty.has(e.pointerId)) return; prsty.delete(e.pointerId);
  if (tah && !tah.pohyb && e.type === 'pointerup') klepnuti(e.clientX, e.clientY);
  if (prsty.size < 2) pinch = null;
  tah = null; cv.classList.remove('tah');
  if (e.pointerType !== 'mouse') setTimeout(() => { if (performance.now() - zvyrT > 350) zvyrazni(null); }, 400);
};
cv.addEventListener('pointerup', konec); cv.addEventListener('pointercancel', konec);
cv.addEventListener('wheel', e => { e.preventDefault(); zoomNa(e.clientX, e.clientY, cam.z * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
function zoomNa(sx, sy, z) {
  const [wx, wy] = zObrazovky(sx, sy); cam.z = Math.min(ZMAX, Math.max(ZMIN, z));
  cam.x = wx - (sx - VW / 2) / cam.z; cam.y = wy - (sy - VH / 2) / cam.z; omez();
}
$('zoomPlus').onclick = () => zoomNa(VW / 2, VH / 2, cam.z * 1.25);
$('zoomMinus').onclick = () => zoomNa(VW / 2, VH / 2, cam.z / 1.25);
$('naSvet').onclick = () => { if (!hr.jde && !dlgOtevreny) SVM.otevri(false); };
$('naHrdinku').onclick = () => { sleduj = true; ukazNa(hr.px, hr.py, 500); };
$('spat').onclick = () => {
  if (hr.jde || dlgOtevreny) return;
  if (S.min < 17 * 60) { toast('Ještě je den. Spát se chodí večer – od 17:00.'); return; }
  spat(false);
};
/* o půlnoci hrdinka usne sama, kde je */
setInterval(() => { if (S.min >= C.PULNOC && !hr.jde && !dlgOtevreny && !spim && $('had').hidden && $('ordinace').hidden && $('plan').hidden && $('interier').hidden && $('kniha').hidden) { toast('Je půlnoc. Hrdinka usnula únavou.'); spat(false); } }, 1500);
/* rodičovský panel: podržet kolečko 1,5 s */
{
  const b = $('naRodice'); let t = 0;
  const pust = () => { clearTimeout(t); b.classList.remove('drzi'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('drzi'); t = setTimeout(() => { pust(); rodice(H); }, 1500); });
  b.addEventListener('pointerup', pust); b.addEventListener('pointerleave', pust); b.addEventListener('pointercancel', pust);
  b.addEventListener('click', () => { if (!$('rodice').hidden) return; toast('Pro rodiče: podrž kolečko.'); });
}
/* odehraný čas dnes */
setInterval(() => {
  if (document.hidden) return;
  const d = new Date().toDateString();
  if (S.cas.den !== d) S.cas = { den: d, s: 0 };
  S.cas.s += 15; ulozit();
}, 15000);
let sleduj = true;   // kamera sleduje hrdinku, dokud hráč mapou neposune

/* ---------- minimapa ---------- */
const mc = $('miniC'), mg = mc.getContext('2d'), MW = 210, MH = 110;
mc.width = MW * DPR; mc.height = MH * DPR;
const MS = Math.min((MW - 8) / ((NX + NY) * TW / 2), (MH - 8) / ((NX + NY) * TH / 2));
const MOX = MW / 2 - (NX - NY) * TW / 4 * MS, MOY = (MH - (NX + NY) * TH / 2 * MS) / 2;
const miniBod = (wx, wy) => [MOX + wx * MS, MOY + wy * MS];
const miniPodklad = document.createElement('canvas'); miniPodklad.width = mc.width; miniPodklad.height = mc.height;
function kresliMini() {
  if (miniZmena) {
    miniZmena = false; const q = miniPodklad.getContext('2d'); q.setTransform(DPR, 0, 0, DPR, 0, 0); q.clearRect(0, 0, MW, MH);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = at(x, y), [wx, wy] = svet(x, y), [mx, my] = miniBod(wx, wy);
      let f = '#cdd6e2';
      if (odkryto[i]) {
        const t = MAPA.ter[i], M = BARVY.mini; f = t === T.VODA ? M.voda : t === T.CESTA ? M.cesta : t === T.PISEK ? M.pisek : t === T.LED ? M.led : t === T.LOUKA && M.louka ? M.louka : M.trava;
        for (const o of objekty(x, y)) { if (o.typ === 'strom' || o.typ === 'jehlicnan') f = M.les; if (o.typ === 'domek') f = '#e2553f'; if (o.typ === 'most' && o.cely) f = '#c99158'; if (o.typ === 'plot' || o.typ === 'brana') f = '#a86f3e'; }
      }
      q.fillStyle = f; q.beginPath(); q.moveTo(mx, my - TH / 2 * MS - 0.3); q.lineTo(mx + TW / 2 * MS + 0.3, my); q.lineTo(mx, my + TH / 2 * MS + 0.3); q.lineTo(mx - TW / 2 * MS - 0.3, my); q.fill();
    }
  }
  mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, mc.width, mc.height); mg.drawImage(miniPodklad, 0, 0);
  mg.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [a, b] = miniBod(cam.x - VW / 2 / cam.z, cam.y - VH / 2 / cam.z), [c, d] = miniBod(cam.x + VW / 2 / cam.z, cam.y + VH / 2 / cam.z);
  mg.strokeStyle = '#2a2340'; mg.lineWidth = 1.5; mg.strokeRect(a, b, c - a, d - b);
  { const ox = 22, oy = 22, d = 13;   // růžice: sever = -y (nahoru doprava)
    for (const [vx, vy, t, f] of [[1, -0.5, 'S', '#e2553f'], [1, 0.5, 'V', '#2a2340'], [-1, 0.5, 'J', '#2a2340'], [-1, -0.5, 'Z', '#2a2340']]) {
      const l = Math.hypot(vx, vy), ex = ox + vx / l * d, ey = oy + vy / l * d;
      mg.strokeStyle = f; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(ox, oy); mg.lineTo(ex, ey); mg.stroke();
      mg.fillStyle = f; mg.font = '800 10px "Baloo 2",sans-serif'; mg.textAlign = 'center'; mg.fillText(t, ox + vx / l * (d + 6), oy + vy / l * (d + 6) + 3.5); } }
  const [hx, hy] = miniBod(...svet(hr.px, hr.py)); mg.fillStyle = '#ff6b4a'; mg.beginPath(); mg.arc(hx, hy, 3.5, 0, 7); mg.fill(); mg.strokeStyle = '#fff'; mg.lineWidth = 1.5; mg.stroke();
}
mc.addEventListener('pointerdown', e => {
  const r = mc.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  cam.x = (mx - MOX) / MS; cam.y = (my - MOY) / MS; omez(); sleduj = false;
});

/* ---------- vykreslení mapy ---------- */
/* dekorace na políčkách (trs trávy, kytky) – předpočítané */
const DEKOR = [];
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
  const i = at(x, y), t = MAPA.ter[i]; if (t !== T.TRAVA && t !== T.LOUKA) continue;
  const H = DEKOR_CFG.hustota || { trava: 0.5, louka: 4, kvety: 1 };
  const n = t === T.LOUKA ? H.louka : (nahoda(x, y, 3) < H.trava ? 1 : 0);
  for (let k = 0; k < n; k++) {
    const u = nahoda(x, y, 30 + k) - 0.5, v = nahoda(x, y, 50 + k) - 0.5;
    const kvet = t === T.LOUKA && nahoda(x, y, 90 + k) < H.kvety;
    DEKOR.push({ x: x + u * 0.8, y: y + v * 0.8, typ: kvet ? (k % 2 ? 'kvet' : 'kvet2') : (t === T.LOUKA ? 'mech' : 'trs'), b: nahoda(x, y, 70 + k) });
  }
}
const KVETY = DEKOR_CFG.kvety;

function kosoctverec(x, y, k = 1) { const [cx, cy] = svet(x, y); g.moveTo(cx, cy - TH / 2 * k); g.lineTo(cx + TW / 2 * k, cy); g.lineTo(cx, cy + TH / 2 * k); g.lineTo(cx - TW / 2 * k, cy); g.closePath(); }
function elipsa(x, y, k) { const [cx, cy] = svet(x, y); g.moveTo(cx + TW / 2 * k, cy); g.ellipse(cx, cy, TW / 2 * k, TH / 2 * k, 0, 0, 7); }

let cas = 0;
/* zvuky prostředí: noc / u vody / les, v interiéru a na mapě světa ticho; otevřené okno ztlumí */
let ambT = 0;
function ambientKontrola(t) {
  if (t - ambT < 1000) return; ambT = t;
  const uvnitr = !$('interier').hidden || !$('svet').hidden || !$('prilet').hidden || spim;
  let n = null;
  if (!uvnitr) {
    if (SEVER) n = C.jeNoc(S.min) ? 'tundra_noc' : 'tundra';   // na Severu fouká vítr ve dne i v noci (cvrčci tu nežijí), v noci k tomu třpyt polární záře
    else if (C.jeNoc(S.min)) n = 'noc';
    else { n = 'les'; for (let y = hr.y - 3; y <= hr.y + 3 && n === 'les'; y++) for (let x = hr.x - 3; x <= hr.x + 3; x++) if (x >= 0 && y >= 0 && x < NX && y < NY && MAPA.ter[at(x, y)] === T.VODA) { n = 'rybnik'; break; } }
  }
  ZV.ambient(n);
  ZV.ztlum(dlgOtevreny || !$('had').hidden || !$('komiks').hidden);
  /* hudba: napětí v noci venku v údolí, v napínavých komiksech a když je blízko Krákor (jeskyně, stopy M. a hádanka s Krákorem si to řídí samy) */
  ZV.napeti('noc', !uvnitr && C.jeNoc(S.min));
  ZV.napeti('komiks', !$('komiks').hidden && $('komiks').dataset.napeti === '1');
  const kr = MAPA.obj.find(o => o.typ === 'krakor' && !o.pryc);
  const dk = kr && odkryto[at(kr.x, kr.y)] && S.svet.kde === 'udoli' ? Math.hypot(kr.x - hr.x, kr.y - hr.y) : 99;
  ZV.napeti('krakorBlizko', dk <= (ZV.hudba().duvody.includes('krakorBlizko') ? 7 : 5));
  if ($('had').hidden) ZV.napeti('stopy', false);
}
function kresli(t) {
  cas = t / 1000;
  try { ambientKontrola(t); } catch (e) { console.warn('zvuk', e); }   // zvuk nesmí zastavit vykreslování
  if (sleduj && hr.jde) { const [tx, ty] = svet(hr.px, hr.py); cam.x += (tx - cam.x) * 0.12; cam.y += (ty - cam.y) * 0.12; omez(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = BARVY.pozadi; g.fillRect(0, 0, cv.width, cv.height);
  const z = cam.z * DPR; g.setTransform(z, 0, 0, z, (VW / 2 - cam.x * cam.z) * DPR, (VH / 2 - cam.y * cam.z) * DPR);
  const L = cam.x - VW / 2 / cam.z - TW, R = cam.x + VW / 2 / cam.z + TW, Tt = cam.y - VH / 2 / cam.z - TH * 3, B = cam.y + VH / 2 / cam.z + TH;
  const vidim = (x, y) => { const [wx, wy] = svet(x, y); return wx > L && wx < R && wy > Tt && wy < B; };
  const V = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (vidim(x, y)) V.push([x, y]);

  /* 1. tráva – celý kosočtverec mapy */
  g.beginPath(); { const [ax, ay] = svet(0, 0), [bx, by] = svet(NX - 1, 0), [cx, cy] = svet(NX - 1, NY - 1), [dx, dy] = svet(0, NY - 1);
    g.moveTo(ax, ay - TH / 2); g.lineTo(bx + TW / 2, by); g.lineTo(cx, cy + TH / 2); g.lineTo(dx - TW / 2, dy); g.closePath(); }
  g.fillStyle = BARVY.trava; g.fill();
  /* 2.–5. plochy terénu: zaoblené tahy mezi sousedními políčky v prostoru mřížky (izometrie převede kruh na elipsu 2:1) */
  const plocha = (je, w, barva) => {
    g.save(); g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = barva; g.beginPath();
    for (const [x, y] of V) { if (!je(x, y)) continue; g.moveTo(x, y); g.lineTo(x + 0.001, y);
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) if (je(x + dx, y + dy)) { g.moveTo(x, y); g.lineTo(x + dx, y + dy); } }
    g.stroke(); g.restore();
  };
  const ter = (x, y) => x >= 0 && y >= 0 && x < NX && y < NY ? MAPA.ter[at(x, y)] : -1;
  const lesni = (x, y) => objekty(x, y).some(o => o.typ === 'strom' || o.typ === 'jehlicnan');
  plocha((x, y) => ter(x, y) === T.LOUKA, 1.25, BARVY.louka);
  plocha(lesni, 1.15, BARVY.les);
  const breh = (x, y) => ter(x, y) === T.PISEK || ter(x, y) === T.VODA;
  plocha(breh, 1.7, BARVY.pisekOkraj);
  plocha(breh, 1.55, BARVY.pisek);
  /* cesta: hladká křivka přes body cesty (Catmull-Rom) */
  g.save(); g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0); g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (const CESTA of CESTY) { g.moveTo(...CESTA[0]);
  for (let i = 0; i < CESTA.length - 1; i++) {
    const p0 = CESTA[Math.max(0, i - 1)], p1 = CESTA[i], p2 = CESTA[i + 1], p3 = CESTA[Math.min(CESTA.length - 1, i + 2)];
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  } }
  g.strokeStyle = BARVY.cestaOkraj; g.lineWidth = 0.74; g.stroke(); g.strokeStyle = BARVY.cesta; g.lineWidth = 0.62; g.stroke(); g.restore();
  const voda = (x, y) => ter(x, y) === T.VODA;
  plocha(voda, 1.45, BARVY.vodaOkraj);
  plocha(voda, 1.25, BARVY.voda);
  // odlesky na vodě
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath();
  for (const [x, y] of V) if (MAPA.ter[at(x, y)] === T.VODA) {
    const f = (cas * 0.35 + nahoda(x, y, 9)) % 1, [cx, cy] = svet(x + (nahoda(x, y, 8) - 0.5) * 0.5, y + (nahoda(x, y, 7) - 0.5) * 0.5);
    const w = 10 * Math.sin(f * Math.PI); if (w > 1) { g.moveTo(cx - w, cy + f * 6); g.lineTo(cx + w, cy + f * 6); }
  }
  g.stroke();
  if (T.LED != null) kresliLed(V, ter);
  /* 6. trsy trávy a kytky */
  for (const d of DEKOR) {
    const [cx, cy] = svet(d.x, d.y); if (cx < L || cx > R || cy < Tt || cy > B) continue;
    if (d.typ === 'trs' && DEKOR_CFG.vlnky) { g.strokeStyle = DEKOR_CFG.vlnky; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 9, cy); g.quadraticCurveTo(cx - 3, cy - 4, cx + 2, cy - 1); g.quadraticCurveTo(cx + 6, cy + 1, cx + 10, cy - 2); g.stroke(); }
    else if (d.typ === 'trs' || d.typ === 'mech') { g.strokeStyle = d.typ === 'mech' ? (DEKOR_CFG.mech || DEKOR_CFG.trs.barva) : DEKOR_CFG.trs.barva; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx - 5, cy - 7); g.lineTo(cx - 1, cy); g.lineTo(cx + 1, cy - 9); g.moveTo(cx + 1, cy); g.lineTo(cx + 6, cy - 6); g.stroke(); }
    else { const f = KVETY[(d.b * 4) | 0]; g.fillStyle = '#6fae4c'; g.fillRect(cx - 0.8, cy - 6, 1.6, 6); g.fillStyle = f; g.beginPath(); g.arc(cx, cy - 7, 3.2, 0, 7); g.fill(); g.fillStyle = '#f6b830'; g.beginPath(); g.arc(cx, cy - 7, 1.2, 0, 7); g.fill(); }
  }
  /* 7. naplánovaná cesta */
  let stitek = null;
  if (plan) {
    let t = S.min, tp = C.tempo(S);
    plan.kroky.forEach((k, i) => {
      const [cx, cy] = svet(k.x, k.y), posl = i === plan.kroky.length - 1;
      if (isFinite(k.c)) t += Math.max(5, Math.round(k.c * C.MIN_KROK * tp / 5) * 5);
      const barva = t > C.PULNOC ? '#e0912f' : C.jeNoc(t) ? '#5b6fe0' : '#2fa35a';
      if (posl) stitek = { cx, cy, barva, txt: t > C.PULNOC ? 'nestihneš' : C.hhmm(t) };   // čas příchodu – kreslí se až nad objekty
      if (posl) {
        g.lineWidth = 4; g.strokeStyle = barva; g.fillStyle = barva + '33'; g.beginPath(); g.ellipse(cx, cy, 30 + Math.sin(cas * 5) * 3, 15 + Math.sin(cas * 5) * 1.5, 0, 0, 7); g.fill(); g.stroke();
        if (!isFinite(k.c)) return;
        g.fillStyle = barva; g.fillRect(cx - 1.5, cy - 38, 3, 38); g.beginPath(); g.moveTo(cx + 1.5, cy - 38); g.lineTo(cx + 22, cy - 31); g.lineTo(cx + 1.5, cy - 24); g.fill();
      } else {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, cy, 9, 5, 0, 0, 7); g.fill();
        g.fillStyle = barva; g.beginPath(); g.ellipse(cx, cy, 6.5, 3.4, 0, 0, 7); g.fill();
      }
    });
  }
  /* 8. objekty a hrdinka podle hloubky */
  const D = [];
  for (const [x, y] of V) {
    const md = odkryto[at(x, y)] ? 0 : mlhaVzd(x, y);   // u okraje mlhy (1–2 políčka) jsou věci vidět přes řidší mlhu
    if (md < 3) for (const o of objekty(x, y)) { const s = spriteObj(o); if (s) D.push({ h: x + y + (o.typ === 'most' ? -0.6 : 0), o, s }); }
    if (md) D.push({ h: x + y + (md < 3 ? 0.45 : -0.5), mlha: [x, y, md] });
  }
  if (!BL.vzduch) D.push({ h: hr.px + hr.py + 0.01, hrdinka: true });   // v letu jsou hrdinka i tygřík v koši
  if (S.tyg && !schov && !BL.vzduch) D.push({ h: tg.px + tg.py + 0.005, tyg: true });
  D.sort((a, b) => a.h - b.h);
  for (const d of D) {
    if (d.hrdinka) { kresliHrdinku(); continue; }
    if (d.tyg) { kresliTygrika(); continue; }
    if (d.mlha) { mlha(...d.mlha); continue; }
    const { o, s } = d; let [cx, cy] = svet(o.x, o.y), dy = 0;
    if (o.typ === 'mince' || o.typ === 'mrkev' || o.typ === 'bylinka') dy = Math.sin(cas * 3 + o.x) * 2.5;
    if (o.typ === 'mince') dy -= 2 + Math.sin(cas * 3 + o.x) * 2;
    if (o.typ === 'krakor') dy = -(Math.max(0, Math.sin(cas * 5)) ** 3) * 9;   // Krákor poskakuje
    const zv = zare(o);
    if (zv > 0.02) {   // zlatavá záře kolem obrysu (stín obrázku bez posunu)
      g.save(); g.shadowColor = `rgba(255,226,120,${zv})`; g.shadowBlur = 20 * DPR * Math.min(1.4, cam.z);
      g.drawImage(s.c, cx - s.ax, cy - s.ay + dy, s.w, s.h); g.drawImage(s.c, cx - s.ax, cy - s.ay + dy, s.w, s.h); g.restore();
    }
    g.drawImage(s.c, cx - s.ax, cy - s.ay + dy, s.w, s.h);
    if (zv > 0.02 && o === zvyr) { g.save(); g.globalAlpha = 0.08; g.globalCompositeOperation = "lighter"; g.drawImage(s.c, cx - s.ax, cy - s.ay + dy, s.w, s.h); g.restore(); }
    if ((o.typ === 'domek' && S.stavba.rozest) || (o.typ === 'kota' && S.sev?.kota?.rozest)) leseni(cx, cy, s);
    if (o.typ === 'vrak' && o.opraven) BAL.plamen(g, cx - s.ax + s.w * 0.5, cy - s.ay + dy + s.h * 0.725, s.w / 265, cas);
    // spící zvířátko (sova ve dne, vyléčený ježek ve dne)
    if (!bdiVNoci() && ((o.typ === 'sova' && !o.doma) || (o.typ === 'jezek' && S.q.jezek && !o.doma) || (o.typ === 'domov' && ZVIRATA[o.zvire].nocni))) {
      g.font = '800 22px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#5b6fe0'; g.strokeStyle = '#fff'; g.lineWidth = 4;
      for (let i = 0; i < 3; i++) { const f = (cas * 0.5 + i / 3) % 1, zx = cx + 14 + f * 22, zy = cy - s.ay + 10 - f * 34; g.globalAlpha = Math.sin(f * Math.PI);
        g.font = `800 ${14 + f * 12}px "Baloo 2",sans-serif`; g.strokeText('z', zx, zy); g.fillText('z', zx, zy); }
      g.globalAlpha = 1;
    }
    // vykřičník nad zvířátkem, které má pro hrdinku úkol
    const oq = odkryte(o.x, o.y) && otazka(o);
    if (oq) {
      const by = cy - s.ay + 8 + Math.sin(cas * 4) * 3, nem = oq === 'nemoc';
      g.fillStyle = nem ? '#e0533d' : '#f6b830'; g.beginPath(); g.arc(cx, by - 10, 13, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
      g.fillStyle = nem ? '#fff' : '#2a2340'; g.font = '800 20px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText(nem ? '+' : '!', cx, by - 3);
    }
  }
  if (schov) kresliKompas();
  BL.kresliVzduch(g, SP.balon_opraveny, cas); BL.kresliKurz(g, cas);
  if (stitek) { const { cx, cy, txt, barva } = stitek;
    g.font = '800 22px "Baloo 2",sans-serif'; g.textAlign = 'center'; const w = g.measureText(txt).width + 22;
    g.fillStyle = '#fffaf0'; g.strokeStyle = barva; g.lineWidth = 3; g.beginPath(); g.roundRect(cx - w / 2, cy - 84, w, 32, 16); g.fill(); g.stroke();
    g.fillStyle = barva; g.fillText(txt, cx, cy - 61); }
  /* 9. efekty */
  for (let i = efekty.length - 1; i >= 0; i--) {
    const e = efekty[i]; e.t += 1 / 60; const [cx, cy] = svet(e.x, e.y);
    if (e.typ === 'prach') { const k = e.t / 0.8; g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = e.barva; g.beginPath(); g.arc(cx + Math.cos(e.a) * e.r * (0.4 + k), cy - 14 + Math.sin(e.a) * e.r * 0.5 * (0.4 + k) - k * 16, 7 * (1 - k * 0.6), 0, 7); g.fill(); g.globalAlpha = 1; if (k > 1) efekty.splice(i, 1); }
    else { const k = e.t / 1; g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = e.barva || '#d9982a'; g.font = '800 24px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText(e.text, cx, cy - 40 - k * 30); g.globalAlpha = 1; if (k > 1) efekty.splice(i, 1); }
  }
  kresliMini();
  kresliSvetlo(t);
  requestAnimationFrame(kresli);
}
/* lešení před rozestavěnou ordinací */
function leseni(cx, cy, s) {
  const w = s.w * 0.86, l = cx - w / 2, h = s.h * 0.62, top = cy - h;
  g.save(); g.lineCap = 'round';
  g.strokeStyle = '#7a4c2c'; g.lineWidth = 6;
  for (let i = 0; i <= 3; i++) { const x = l + w * i / 3, yb = cy + 10 - Math.abs(i - 1.5) * 18; g.beginPath(); g.moveTo(x, yb); g.lineTo(x, top + 10); g.stroke(); }
  g.strokeStyle = '#d6a066'; g.lineWidth = 9;
  for (const f of [0.35, 0.72]) { g.beginPath(); g.moveTo(l - 6, cy - h * f + 8); g.lineTo(l + w + 6, cy - h * f + 8); g.stroke(); }
  g.strokeStyle = '#9a6640'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(l, cy - h * 0.35 + 8); g.lineTo(l + w / 3, cy - h * 0.72 + 8); g.moveTo(l + w * 2 / 3, cy - h * 0.72 + 8); g.lineTo(l + w, cy - h * 0.35 + 8); g.stroke();
  g.restore();
}
/* ---------- záhon (kreslený kódem podle stavu) ---------- */
let zahonSp = null;
function zahonSprite() {
  if (zahonSp) return zahonSp;
  const Z = S.zahon, w = TW * 1.25, h = TH * 1.25 + 46, ay = h - TH * 0.62 - 4;
  const mokro = Z && Z.zalito === S.den;
  zahonSp = K.sprite(w, h, w / 2, ay, q => {
    const dx = w / 2 - 6, dy = TH * 0.62 - 3;
    // vyvýšený záhon: dřevěný okraj a hlína
    q.fillStyle = '#8a5a35'; q.beginPath(); q.moveTo(0, -dy + 8); q.lineTo(dx, 8); q.lineTo(0, dy + 8); q.lineTo(-dx, 8); q.closePath(); q.fill();
    q.fillStyle = '#b97a45'; q.beginPath(); q.moveTo(0, -dy); q.lineTo(dx, 0); q.lineTo(0, dy); q.lineTo(-dx, 0); q.closePath(); q.fill();
    q.fillStyle = mokro ? '#5e3a20' : '#8a5f3c'; q.beginPath(); q.moveTo(0, -dy + 7); q.lineTo(dx - 13, 0); q.lineTo(0, dy - 7); q.lineTo(-dx + 13, 0); q.closePath(); q.fill();
    const R = Z ? Math.min(Z.r, 6) : 4, Sl = Z ? Math.min(Z.s, 9) : 5;
    const bod = (u, v) => [(u - v) * (dx - 16), (u + v - 1) * (dy - 8)];
    // brázdy
    q.strokeStyle = mokro ? '#4a2c16' : '#74492b'; q.lineWidth = 2.2;
    for (let i = 0; i < R; i++) { const u = (i + 0.5) / R, [ax, ay2] = bod(u, 0.04), [bx, by] = bod(u, 0.96); q.beginPath(); q.moveTo(ax, ay2); q.lineTo(bx, by); q.stroke(); }
    if (!Z) return;
    const pts = []; for (let i = 0; i < R; i++) for (let j = 0; j < Sl; j++) pts.push(bod((i + 0.5) / R, (j + 0.5) / Sl));
    pts.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of pts) {
      if (Z.rust === 0) { q.fillStyle = '#3a2412'; q.beginPath(); q.ellipse(x, y, 2.6, 1.6, 0, 0, 7); q.fill(); continue; }
      const v = Z.rust === 1 ? 6 : Z.rust === 2 ? 11 : 14;
      q.strokeStyle = '#3f9a3f'; q.lineWidth = 2.4;
      for (const a of [-0.5, 0, 0.5]) { q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + a * v * 0.5, y - v * 0.6, x + a * v, y - v); q.stroke(); }
      if (Z.rust === 3) {
        if (Z.plodina === 'mrkev') { q.fillStyle = '#f08a2c'; q.beginPath(); q.ellipse(x, y + 1, 3.4, 2.2, 0, 0, 7); q.fill(); }
        else { q.fillStyle = '#fff'; q.beginPath(); q.arc(x, y - v - 1, 3.6, 0, 7); q.fill(); q.fillStyle = '#f6b830'; q.beginPath(); q.arc(x, y - v - 1, 1.6, 0, 7); q.fill(); }
      }
    }
  });
  return zahonSp;
}

/* ---------- světlo podle času ---------- */
const SV = vytvorVrstvy(cv);
let zobrMin = S.den * 1440 + S.min, tPosl = 0;     // zobrazený čas dojíždí skutečný plynule
const SVETLUSKY = SEVER ? [] : DEKOR.filter(d => d.typ !== 'trs' && nahoda(d.x * 7 | 0, d.y * 7 | 0, 91) < 0.35).map((d, i) => ({ x: d.x, y: d.y, f: i * 1.7 }));
const naObr = (wx, wy) => [(wx - cam.x) * cam.z + VW / 2, (wy - cam.y) * cam.z + VH / 2];
function kresliSvetlo(t) {
  const dt = Math.min(0.1, (t - (tPosl || t)) / 1000); tPosl = t;
  const cil = S.den * 1440 + S.min; zobrMin += (cil - zobrMin) * Math.min(1, dt * (cil - zobrMin > 200 ? 0.6 : 2.2));
  if (Math.abs(cil - zobrMin) < 0.5) zobrMin = cil;
  const m = zobrMin % 1440, z = cam.z, L = [];
  // lucerna hrdinky
  { const [x, y] = naObr(...svet(hr.px, hr.py)); L.push({ x, y: y - 40 * z, r: 300 * z, jadro: 60 * z }); }
  // okna ordinace
  if (SEVER) { const d = najdi('kota'), [x, y] = naObr(...svet(d.x, d.y)); if (odkryte(d.x, d.y)) { L.push({ x, y: y + 16 * z, r: 200 * z, sila: 0.8 }); L.push({ x: x + 6 * z, y: y - 24 * z, r: 36 * z, jadro: 26 * z, sila: 1 }); } }
  else { const d = najdi('domek'), k = (SP.domek?.w || 176) / 176, [x, y] = naObr(...svet(d.x, d.y));
    if (odkryte(d.x, d.y)) {
      L.push({ x: x + 10 * k * z, y: y + 20 * z, r: 230 * z, sila: 0.85 });                 // světlo z oken dopadá na zem před domem
      for (const [ox, oy] of [[-40, -14], [44, -14]]) L.push({ x: x + ox * k * z, y: y + oy * k * z, r: 40 * z, jadro: 34 * z, sila: 1 });
      const f = S.stavba.faze, pristavby = [[2, -90, -41], [3, 98, -67], [4, -1, -122]];   // okna přístaveb (ošetřovna, lékárna, věžička)
      for (const [ff, ox, oy] of pristavby) if (f >= ff) L.push({ x: x + ox * z, y: y + oy * z, r: 44 * z, jadro: 30 * z, sila: 0.9 });
    } }
  const SL = [];
  for (const s of SVETLUSKY) {
    if (!odkryte(Math.round(s.x), Math.round(s.y))) continue;
    const [wx, wy] = svet(s.x + Math.sin(cas * 0.5 + s.f) * 0.3, s.y + Math.cos(cas * 0.4 + s.f * 1.3) * 0.3);
    const [x, y] = naObr(wx, wy - 30 - Math.sin(cas * 0.9 + s.f) * 12); if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue;
    SL.push({ x, y, r: 3 * z, a: Math.max(0, Math.sin(cas * 1.6 + s.f * 2.3)) });
  }
  SV.kresli(m, VW, VH, DPR, L, SL);
  if (SEVER) polarniZare(m);
}

/* mlha – měkký chomáč na neodkrytém políčku (kreslí se v hloubkovém pořadí, takže koruny stromů před ní zůstanou celé) */
const ZVYR_NE = new Set(['strom_spadly', 'brana', 'most', 'domek']);   // velké věci jen při najetí, ne v probliknutí
function zare(o) {
  if (dlgOtevreny || BL.vzduch || !odkryte(o.x, o.y)) return 0;
  if (o === zvyr) return 1;
  if (!INTERAKCE.has(o.typ) || ZVYR_NE.has(o.typ) || hr.jde || schov) return 0;
  if (Math.hypot(o.x - hr.x, o.y - hr.y) > 4.5) return 0;
  const f = (cas / 4 + nahoda(o.x, o.y, 7) * 0.35) % 1;   // každé 4 s krátké probliknutí, mírně rozfázované
  return f < 0.3 ? Math.sin(f / 0.3 * Math.PI) * 0.75 : 0;
}
function mlhaVzd(x, y) {   // vzdálenost k nejbližšímu odkrytému políčku (1, 2, jinak 3)
  for (let r = 1; r < 3; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++)
    if ((Math.abs(i) === r || Math.abs(j) === r) && Math.hypot(i, j) < r + 0.5 && odkryte(x + i, y + j)) return r;
  return 3;
}
function mlha(x, y, md) {
  const [cx, cy] = svet(x, y), h = nahoda(x, y, 4), dx = Math.sin(cas * 0.4 + h * 6.28) * 10, dy = Math.cos(cas * 0.3 + h * 6.28) * 4;
  const s = md === 1 ? 2.2 : md === 2 ? 2.4 : 2.5;
  g.globalAlpha = md === 1 ? 0.3 : md === 2 ? 0.62 : 1;
  g.drawImage(CHOMAC, cx - TW * s / 2 + dx, cy - TH * s / 2 - TH * 0.8 + dy, TW * s, TH * s * 1.25);
  if (md === 2) { g.globalAlpha = 0.35; g.fillStyle = '#ecf1f8'; g.beginPath(); kosoctverec(x, y - 0.6, 1.02); g.fill(); }
  g.globalAlpha = 1;
  if (md === 3) { g.fillStyle = '#ecf1f8'; g.beginPath(); kosoctverec(x, y - 0.6, 1.02); g.fill(); }
}
function otazka(o) {
  const q = S.q;
  if (o.typ === 'domov' || o.doma) return DOM.otazka(o);
  if (PR.otazka(o)) return true;
  if (SEV) { const v = SEV.otazka(o); if (v != null) return v; }
  if (o.typ === 'jezek') return !q.jezek;
  if (o.typ === 'bobr') return !najdi('strom_spadly').pryc;
  if (o.typ === 'brana') return !o.otevrena;
  if (o.typ === 'most') return !o.cely && o === najdi('most');
  if (o.typ === 'zajic') return q.zajic !== 2 || !S.p.komiksy.includes('stopy');
  if (o.typ === 'veverka' && S.tyg && !S.inv.platno && !S.p.balon.zaplaty) return true;
  if (o.typ === 'veverka') return q.veverka !== 2;
  if (o.typ === 'sova') return !q.sova && !!S.inv.sirup && bdiVNoci();
  if (o.typ === 'jezevec' || o.typ === 'netopyr') return !q[o.typ];
  if (o.typ === 'zahon') return !!S.zahon && S.zahon.rust >= 3;
  return false;
}
function kresliTygrika() {
  /* chůze stálou rychlostí po stopě hrdinky (políčko po políčku), ne klouzání */
  const ted = performance.now(), dt = Math.min(0.05, (ted - (tg.tPosl || ted)) / 1000); tg.tPosl = ted;
  const sx0 = tg.px, sy0 = tg.py;
  let zbyva = tg.rych * (tg.stopa.length > 1 ? 1.25 : 1) * dt;   // když zaostává, trochu přidá
  while (zbyva > 0) {
    const [cx, cy] = tg.stopa.length ? tg.stopa[0] : [tg.cx, tg.cy], dx = cx - tg.px, dy = cy - tg.py, d = Math.hypot(dx, dy);
    if (d < 1e-4) { if (tg.stopa.length) { tg.stopa.shift(); continue; } break; }
    const k = Math.min(d, zbyva); tg.px += dx / d * k; tg.py += dy / d * k; zbyva -= k;
    if (k === d && tg.stopa.length) tg.stopa.shift();
  }
  const jde = Math.hypot(tg.px - sx0, tg.py - sy0) > 1e-4;
  if (jde) { tg.jdeT = ted; tg.smer = [tg.px - sx0, tg.py - sy0]; }
  const jdeV = jde || ted - (tg.jdeT || 0) < 120;   // krátké zastávky mezi políčky nepřepínají pózu
  if (jde) { const [dx, dy] = tg.smer; if (Math.abs(dx - dy) > 1e-5) tg.zrc = dx - dy > 0; }
  if (jde && !spim) { const [dx, dy] = tg.smer, m = Math.max(Math.abs(dx), Math.abs(dy)); tg.pohled = pohled(Math.abs(dx) > m * 0.4 ? dx : 0, Math.abs(dy) > m * 0.4 ? dy : 0); }
  ujdi(tg, tg.px, tg.py);
  let [pz, zrc] = jdeV && !spim && tg.pohled ? tg.pohled : ['', false];
  if (pz === '') [pz, zrc] = ['ctvrt', !!tg.zrcK];   // přímo dolů: tygřík nemá pohled zepředu v chůzi → 3/4 po poslední straně
  else tg.zrcK = zrc;
  if (pz === 'ctvrt_zezadu') zrc = !zrc;   // tygřík 3/4 zezadu kouká doleva
  if (!jdeV) zrc = !!tg.zrc;   // stojí: přední obrázek, otočený po směru poslední chůze
  const v = spim ? 'spi' : pz || TY.vyraz(S.tyg), s = TY.tygSprite(v, v === 'spi' ? 40 : 56), [cx, cy] = svet(tg.px, tg.py);
  const skok = jdeV ? Math.abs(Math.sin(tg.faze)) * 2 : 0;
  g.fillStyle = 'rgba(38,66,30,.22)'; g.beginPath(); g.ellipse(cx, cy, 20, 7, 0, 0, 7); g.fill();
  g.save(); g.translate(cx, cy - skok); if (zrc) g.scale(-1, 1);
  if (jdeV) kresliKrok(s, tg.faze, s.h * 0.3, 3, pz === 'bok' ? 3 : 1.5);
  else { g.scale(1, 1 + Math.sin(cas * 2.6) * 0.015); g.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); }
  g.restore();
  if (S.tyg.hlad >= 70 && !spim) { g.font = '22px sans-serif'; g.textAlign = 'center'; g.fillText('🍖', cx + 22, cy - 58 + Math.sin(cas * 3) * 3); }
}
function kresliKompas() {   // růžice u nohou hrdinky + mřížka políček kolem (schovávaná)
  g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2;
  for (let y = hr.y - 4; y <= hr.y + 4; y++) for (let x = hr.x - 4; x <= hr.x + 4; x++) { if (!odkryte(x, y)) continue; g.beginPath(); kosoctverec(x, y, 0.96); g.stroke(); }
  if (schov.chyby >= 2) { g.fillStyle = 'rgba(246,184,48,.35)'; g.beginPath(); kosoctverec(schov.x, schov.y, 0.9); g.fill(); }
  const [cx, cy] = svet(hr.px, hr.py);
  for (const [dx, dy, t, f] of [[0, -1, 'S', '#e2553f'], [1, 0, 'V', '#2a2340'], [0, 1, 'J', '#2a2340'], [-1, 0, 'Z', '#2a2340']]) {
    const [ex, ey] = svet(hr.px + dx * 1.15, hr.py + dy * 1.15);
    g.strokeStyle = f; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(ex, ey, 15, 0, 7); g.fill(); g.strokeStyle = f; g.lineWidth = 3; g.stroke();
    g.fillStyle = f; g.font = '800 18px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText(t, ex, ey + 6);
  }
  g.restore();
}
function kresliHrdinku() {
  if (!HRDINKA) return;
  const [cx, cy] = svet(hr.px, hr.py); ujdi(hr, hr.px, hr.py);
  const [pz, zrc] = hr.jde && hr.pohled ? hr.pohled : ['', hr.zrcadlo], s = (pz && HRD_POHLED[pz]) || HRDINKA;
  const krokF = hr.jde ? Math.abs(Math.sin(hr.faze)) : 0;   // tělo nahoře, když noha míjí druhou
  const dech = hr.jde ? 0 : Math.sin(cas * 2.2) * 0.012;
  g.fillStyle = 'rgba(38,66,30,.25)'; g.beginPath(); g.ellipse(cx + 2, cy, 22 - krokF * 2, 9, 0, 0, 7); g.fill();
  if (naSanich()) {   // na ledu hrdinka stojí na saních a klouže (bez kroků)
    const sn = SP.sane; g.save(); g.translate(cx, cy); if (hr.zrcadlo) g.scale(-1, 1); g.drawImage(sn.c, -sn.ax, -sn.ay, sn.w, sn.h); g.restore();
    g.save(); g.translate(cx, cy - 10); if (zrc) g.scale(-1, 1); g.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); g.restore(); return;
  }
  g.save(); g.translate(cx, cy - krokF * 2.5); if (zrc) g.scale(-1, 1);
  if (hr.jde) kresliKrok(s, hr.faze, 30, 4, pz === 'bok' ? 5 : pz.startsWith('ctvrt') ? 3 : 0.8);
  else { g.scale(1, 1 + dech); g.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); }
  g.restore();
}

/* ---------- Sever: zamrzlá zátoka, kry na moři, polární záře ---------- */
const naSanich = () => SEVER && MAPA.ter[at(Math.round(hr.px), Math.round(hr.py))] === T.LED;
function kresliLed(V, ter) {
  const led = (x, y) => ter(x, y) === T.LED;
  const plocha = (je, w, barva) => {
    g.save(); g.transform(TW / 2, TH / 2, -TW / 2, TH / 2, 0, 0); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = barva; g.beginPath();
    for (const [x, y] of V) { if (!je(x, y)) continue; g.moveTo(x, y); g.lineTo(x + 0.001, y);
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) if (je(x + dx, y + dy)) { g.moveTo(x, y); g.lineTo(x + dx, y + dy); } }
    g.stroke(); g.restore();
  };
  plocha(led, 1.5, BARVY.ledOkraj); plocha(led, 1.3, BARVY.led);
  g.lineCap = 'round';
  for (const [x, y] of V) {
    const [cx, cy] = svet(x, y), r = nahoda(x, y, 41);
    if (led(x, y)) {   // praskliny a lesk na ledu
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 22 + r * 10, cy - 6); g.lineTo(cx - 4, cy + 2 - r * 6); g.lineTo(cx + 18, cy - 2 + r * 4); g.stroke();
      if (r > 0.55) { g.strokeStyle = 'rgba(80,140,190,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 8, cy + 8); g.lineTo(cx + 6 * r, cy - 10); g.stroke(); }
    } else if (ter(x, y) === T.VODA && r > 0.55) {   // kry na moři
      const w = 18 + r * 16; g.fillStyle = '#cfe6f4'; g.beginPath(); g.ellipse(cx + (r - 0.7) * 40, cy + 4, w, w * 0.45, 0, 0, 7); g.fill();
      g.fillStyle = '#f4fbff'; g.beginPath(); g.ellipse(cx + (r - 0.7) * 40, cy, w, w * 0.45, 0, 0, 7); g.fill();
    }
  }
}
const ZARE = $('polarni');
function polarniZare(m) {   // polární záře v noci (zelené pruhy nad mapou, režim screen)
  if (!ZARE) return;
  const k = m >= 20 * 60 || m < 5 * 60 ? 1 : m >= 19 * 60 ? (m - 19 * 60) / 60 : m < 6 * 60 ? 1 - (m - 5 * 60) / 60 : 0;
  ZARE.style.opacity = (k * 0.85).toFixed(3); ZARE.hidden = k <= 0;
}

/* ---------- start ---------- */
hud(); ulozit(); requestAnimationFrame(kresli);
const uvod = () => {
  if (SEVER) return;
  if (!S.q.uvod) { S.q.uvod = 1; ulozit(); setTimeout(() => rekni(null, `Vítej v Mlžném údolí, ${SAT.jmeno()}! Klepni na místo na mapě – ukáže se cesta. Klepni na něj znovu a hrdinka vyrazí. Zvířátka s vykřičníkem potřebují pomoc.`, [{ t: 'Jdeme na to!' }]), 400); }
};
SAT.nacti().then(({ ulozena }) => {
  obnovHrdinku();
  /* šatník při startu jen u nové hry – po přeletu na jinou mapu (znovunačtení) už ne, i když postava nemá jméno */
  if (ulozena || S.q.uvod || SEVER || PREPNUTO) uvod(); else SAT.otevri(() => { obnovHrdinku(); uvod(); });
}).catch(e => { console.warn('Šatník se nenačetl', e); HRDINKA = nahradni(); uvod(); });

/* pro testy a ladění */
$('tygHud').onclick = () => { if (!hr.jde) tygrMenu(); };
if (PREPNUTO && SEVER) setTimeout(() => SVM.prilet('sever', !S.sev.aila), 300);   // právě přiletěla: scéna příletu, pak mapa
else if (PREPNUTO) setTimeout(() => toast('Jsme doma v údolí! Balón přistál: ' + (DOP.MISTA[S.dop.kde]?.n || '').toLowerCase() + '.', 3200), 600);
window.HRA = { SEV, MAPA_ID, ST, zvyr: () => zvyr && zvyr.typ, zare, HER: H.herna, BL, SV: SVM, DOP, DOM, ZVIRATA, HAD: { priradit: a => hadanka(priradit0)(a), trideni: a => hadanka(trideni0)(a), stopy }, chod: (x, y) => { naplanuj(x, y); const ok = !!plan; void jdi(); return ok; }, PR, TY, tg, tygrMenu, hledej, schov: () => schov, presun, pratelstvi, interier: m => interier(H, m), H, STB, otevriPlan, stavet, C, ubehne, spat, hud, kuchyn, zahonAkce, najdi, SP, seber, SAT, S, MAPA, hr, cam, cena, odkryto, pouzij, klepnuti, svet, zObrazovky, ulozit, dosah: () => dosah(NX, NY, hr.x, hr.y, (x, y) => isFinite(cena(x, y))), objekty, sum2 };
