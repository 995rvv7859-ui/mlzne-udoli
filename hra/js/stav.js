/* Jeden uložený stav celé hry: mapa (pozice, den, mlha, objekty, questy) + mince, statistika, nastavení učiva, vylepšení. */

/* ?sever = zkušební hra rovnou na Severu (pro rodiče/vývoj): vlastní uložení, skutečná hra zůstane nedotčená */
export const ZKOUSKA = (() => { try { return new URLSearchParams(location.search).has('sever'); } catch (e) { return false; } })();
export const KEY = ZKOUSKA ? 'zverolekarka.hra.zkouska' : 'zverolekarka.hra.v2';
const HLAVNI = 'zverolekarka.hra.v2';
const STARY = 'zverolekarka.hra.v1';      // stará jednosouborová hra – převezmeme z ní nastavení

export const NAST0 = {
  predmety: { mat: true, cj: true, pr: true, aj: false },
  mat: { nasobeni: true, deleni: true, scitani: false, odcitani: false, max: 10, do: 1000 },
  cj: { B: true, L: true, M: true, P: true, S: true, V: true, Z: true },
  pr: { les: true, louka: true, voda: true },
  pexeso: { aj: true, cj: true, stopy: true, mat: true, svet: true },   // sady pexesa v herně
  zvuk: { zap: true, hlasitost: 70, ambient: true, hudba: true, hudbaHl: 45 },                      // zvuky (js/zvuk.js)
};
export const PREDMETY = { matika: 'Matika', cestina: 'Čeština', priroda: 'Přírodověda', anglictina: 'Angličtina', vlastiveda: 'Vlastivěda' };
export const MECHANIKY = { kapatko: 'Kapátko', diagnoza: 'Diagnóza', kameny: 'Kameny přes řeku', zamek: 'Zámek i/y',
  stopy: 'Stopy a potrava', vahy: 'Váhy', trziste: 'Tržiště', obvod: 'Plot (obvod)', plocha: 'Podlaha (plocha)', rozpocet: 'Rozpočet stavby',
  prijem: 'Příjem pacienta', vizita: 'Ranní vizita', byliny: 'Třídění bylin', receptura: 'Receptura (lékárna)', cteni: 'Čtení (knihovna)', vareni: 'Vaření (recept)', zahradka: 'Zahrádka v řadách', denanoc: 'Den a noc',
  vypoved: 'Výpověď (čtení)', detektiv: 'Detektiv (vyřazování)', krakor: 'Krákorova sbírka (porovnávání)', miska: 'Miska pro tygříka', duvera: 'Důvěra (chování zvířat)',
  ohrada: 'Ohrada (dělení se zbytkem)', retezec: 'Potravní řetězec', sane: 'Saně (světové strany)', klec: 'Číselný zámek klece', vysilacka: 'Vysílačka (angličtina)', kry: 'Skákání po krách',
  tkani: 'Tkaní vzoru (osová souměrnost)', polarka: 'Polárka (světové strany)', sprezeni: 'Spřežení (čas a jízdní plán)',
  jmeno: 'Jméno (velké písmeno)', lana: 'Lana (jednotky délky)', kompas: 'Kompas (světové strany)', schovavana: 'Schovávaná (světové strany)', kurz: 'Kurz balónu (8 světových stran)', let_kurz: 'Let: kurz podle kompasu', let_km: 'Let: měřítko mapy (km)', let_vitr: 'Let: vítr a jeho směr',
  kniha: 'Kniha zvířat (nálepky)', priradit: 'Kdo kde bydlí (přiřazování)', trideni: 'Savci, ptáci, plazi (třídění)', prevence: 'Kontrola a prevence', pexeso: 'Pexeso (herna)' };
export const RANO = 7 * 60;
/* počítadla jednoho dne (pro souhrn při spánku) */
export const novyDen = () => ({ hadanky: {}, predmety: {}, mince: 0, kroky: 0, zvirata: [], jidlo: 0, uvareno: 0, sklizeno: 0, chyby: 0, start: RANO });

/* herna s tygříkem (fáze F): odehrané hry, výhry, úroveň (0 Kotě, 1 Tygřík, 2 Velký tygr), tiché ladění síly, série výher/proher */
export const novaHerna = () => ({ hrano: { pexeso: 0, dama: 0, sachy: 0 }, vyhry: { pexeso: 0, dama: 0, sachy: 0 }, uroven: { pexeso: 0, dama: 0, sachy: 0 },
  ladeni: { pexeso: 0, dama: 0, sachy: 0 }, serie: { pexeso: 0, dama: 0, sachy: 0 }, sada: 'aj', dvojic: 8, srdceDen: 0, srdci: 0, utechaDen: 0, odemceno: [] });
const kopie = o => JSON.parse(JSON.stringify(o));
/* mapa 2 – Sever (fáze G): postup příběhu */
/* fáze G3: pátrání na Severu – případ „Prázdné hnízdo“ (patrani po komiksu Bělky, stripky, vypovedi, nevinni, odhaleno, denik, mapaNora) */
export const novyPripad = () => ({ patrani: 0, stripky: [], vypovedi: {}, nevinni: [], odhaleno: 0, denik: 0, mapaNora: 0 });
export const novySever = () => ({ pr: novyPripad(), aila: 0, sobi: [], ohrada: 0, bela: 0, liska: 0, sane: 0, klece: [], tabor: 0, medved: 0, utrzek: 0, stanice: 0, polevkaDen: 0, cajDen: 0, kota: novaKota() });
/* fáze G2: Áilina kota – přátelství se počítá z příběhu (kota.js pratel), kamaradka = plán odemčen, varila = společné vaření, přestavba (faze 0–4, rozest), sušák (zásoba lišejníku), denní činnosti */
export const novaKota = () => ({ kamaradka: 0, varila: 0, faze: 0, rozest: null, susak: 0, jizdaDen: 0, tkaniDen: 0, pasky: 0, hvezdyDen: 0, polarka: 0 });
export const novyPribeh = () => ({ stripky: [], vypovedi: {}, nevinni: [], komiksy: [], volby: {}, krakor: null, balon: {} });
export function novyStav(start, mp = 36) {
  return {
    v: 2, hx: start.x, hy: start.y, den: 1, min: RANO, en: 100, dnes: novyDen(), denik: [], inv: { svacina: 1, kniha: 1, zapisnik: 1 }, q: {}, ob: {}, fog: '',
    hv: { matika: 0, cestina: 0, priroda: 0, anglictina: 0, vlastiveda: 0 },
    stat: { matika: [0, 0], cestina: [0, 0], priroda: [0, 0], anglictina: [0, 0], vlastiveda: [0, 0] },   // [správně, chyby]
    statM: {},                       // podle mechaniky: { kapatko: [správně, chyby] }
    chyby: [],                       // posledních 30 chyb {d, p, m, q}
    vyl: [], komiks: null,
    stavba: { faze: 0, rozest: null }, osetrovna: [], lekarna: {}, kniha: {}, domovy: {}, nalepky: [],
    dop: { mam: [], kde: 'jeskyne', mista: [], kotviste: 0 }, svet: { utrzky: [], byla: [], kde: 'udoli' },   // fáze E: doprava a mapa světa
    mapa: 'udoli', mapy: {}, sev: novySever(),   // fáze G: hx/hy/ob/fog patří aktivní mapě (S.mapa), ostatní mapy čekají v S.mapy[id]
    p: { ...novyPribeh(), patrani: 0 }, tyg: null, herna: novaHerna(),      // příběh mapy 1 (střípky, výpovědi, komiksy) a tygřík parťák
    cas: { den: '', s: 0 },          // odehraný čas dnes (s)
    nast: kopie(NAST0),
  };
}

/* sloučí uložené nastavení s výchozím (nové klíče doplní) */
const slucNast = n => {
  const v = kopie(NAST0);
  if (n) for (const k of Object.keys(v)) Object.assign(v[k], n[k] || {});
  return v;
};

export function nacti(start, mp) {
  let S = novyStav(start, mp);
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && v.v === 2) {
      S = { ...S, ...v, nast: slucNast(v.nast) };
      if (S.min == null) { S.min = RANO; S.en = 100; }     // starší uložená hra (jen „síla na cestu“)
      delete S.mp;
      S.dnes = { ...novyDen(), ...(S.dnes || {}) }; S.denik ||= [];
      S.stavba ||= { faze: 0, rozest: null }; S.osetrovna ||= []; S.lekarna ||= {}; S.kniha ||= {}; if (!v.domovy) S.domovy = null; S.nalepky ||= [];   // domovy null = hra z doby před fází D (domovy se postaví hned)
      S.p = { ...novyPribeh(), ...(S.p || {}) }; S.herna = { ...novaHerna(), ...(S.herna || {}) }; S.tyg ||= null; S.stat.vlastiveda ||= [0, 0]; S.hv.vlastiveda ||= 0;
      if (S.komiks && !S.p.komiksy.includes('balon')) { S.p.komiksy.push('balon'); S.p.volby.balon = typeof S.komiks === 'string' ? S.komiks : S.komiks.volba || 'hned'; if (!S.p.stripky.includes('noc')) S.p.stripky.push('noc'); }   // starý komiks u rybníka
      S.dop ||= { mam: [], kde: 'jeskyne', mista: [], kotviste: 0 }; S.svet ||= { utrzky: [], byla: [], kde: 'udoli' };
      if (S.p.mapa1 && !S.dop.mam.includes('balon')) { S.dop.mam.push('balon'); if (!S.dop.mista.includes('jeskyne')) S.dop.mista.push('jeskyne'); }   // hra před fází E
      if (S.p.mapa1 && !S.svet.utrzky.includes('sever')) S.svet.utrzky.push('sever');
      if ((S.q?.zajic || 0) >= 2 && !S.inv.zapisnik) { S.inv.zapisnik = 1; if (!S.p.komiksy.includes('stopy')) S.p.komiksy.push('stopy'); }   // zajíc hotový ve staré hře → zápisník
      if (S.p.patrani == null) S.p.patrani = S.inv.zapisnik ? 1 : 0;   // pátrání začalo = dřív „má zápisník“; zápisník a kniha jsou teď v batohu od začátku
      S.inv.zapisnik = 1; S.inv.kniha = 1;
      S.mapa ||= 'udoli'; S.mapy ||= {}; S.sev = { ...novySever(), ...(S.sev || {}) };   // hra před fází G (vše na mapě údolí)
      S.sev.kota = { ...novaKota(), ...(S.sev.kota || {}) };   // hra před fází G2
      S.sev.pr = { ...novyPripad(), ...(S.sev.pr || {}) };       // hra před fází G3 (co už je hotové, doplní sever.js)
    }
    else {
      const old = JSON.parse(localStorage.getItem(STARY));
      if (old && old.nast) S.nast = slucNast(old.nast);
    }
    if (!v && ZKOUSKA) zkouskaSever(S);
  } catch (e) {}
  return S;
}
/* zkušební start na Severu: mapa 1 dohraná (balón, útržek Sever), tygřík Rádža, nastavení převzaté ze skutečné hry */
function zkouskaSever(S) {
  try { const h = JSON.parse(localStorage.getItem(HLAVNI)); if (h?.nast) S.nast = slucNast(h.nast); } catch (e) {}
  Object.assign(S.p, { patrani: 1, odhaleno: 1, mapa1: 1, komiksy: ['stopy', 'balon', 'odhaleni', 'tygrik', 'utek', 'sever'] });
  S.svet.utrzky = ['sever']; S.svet.kde = 'sever'; S.dop = { ...S.dop, mam: ['balon'], mista: ['jeskyne'], kde: 'jeskyne' };
  S.tyg = { jmeno: 'Rádža', hlad: 20, pratelstvi: 30, napovedaDen: 0, pohlazeno: 0, krmeno: 0 };
  S.inv.mince = 20;
}
/* na jaké mapě hra pokračuje (hra.js podle toho načte mapový modul ještě před stavem) */
export function kdeJsem() {
  try { if (new URLSearchParams(location.search).has('nova')) return ZKOUSKA ? 'sever' : 'udoli'; const v = JSON.parse(localStorage.getItem(KEY)); if (!v) return ZKOUSKA ? 'sever' : 'udoli'; return v?.svet?.kde === 'sever' ? 'sever' : 'udoli'; } catch (e) { return 'udoli'; }
}
/* přepnutí aktivní mapy: pozice, objekty a mlha odejdou do S.mapy[stará], nová mapa se vrátí (nebo začne od startu) */
const MAPOVE = ['hx', 'hy', 'ob', 'fog'];
export function prepniMapu(S, id, start) {
  if (S.mapa === id) return false;
  S.mapy[S.mapa] = Object.fromEntries(MAPOVE.map(k => [k, S[k]]));
  const m = S.mapy[id] || { hx: start.x, hy: start.y, ob: {}, fog: '' };
  for (const k of MAPOVE) S[k] = m[k];
  delete S.mapy[id]; S.mapa = id;
  return true;
}
export function zapis(S) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
export function smaz() { try { localStorage.removeItem(KEY); } catch (e) {} }

/* zápis výsledku jedné hádanky do statistiky */
export function zaznamenej(S, predmet, mechanika, ok, popis) {
  S.stat[predmet] ||= [0, 0]; S.statM[mechanika] ||= [0, 0];
  S.stat[predmet][ok ? 0 : 1]++; S.statM[mechanika][ok ? 0 : 1]++;
  if (ok) {
    S.hv[predmet] = (S.hv[predmet] || 0) + 1;
    if (S.dnes) { S.dnes.hadanky[mechanika] = (S.dnes.hadanky[mechanika] || 0) + 1; S.dnes.predmety[predmet] = (S.dnes.predmety[predmet] || 0) + 1; }
  } else if (S.dnes) S.dnes.chyby++;
  if (!ok) {
    const d = new Date();
    S.chyby.unshift({ d: d.getDate() + '. ' + (d.getMonth() + 1) + '.', p: predmet, m: mechanika, q: popis });
    S.chyby.length = Math.min(S.chyby.length, 30);
  }
}
