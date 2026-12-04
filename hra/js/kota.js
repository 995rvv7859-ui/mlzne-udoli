/* Fáze G2 – kota zvěrolékařky: Áila jí hned při prvním setkání nabídne volnou kotu pastevců (bydlí v ní přechodně a vylepšuje ji,
   jako ordinaci v údolí, jen s jinými funkcemi). „Moje kota“ = V.aila ≥ 1 (i u starých uložení).
   Přátelství s Áilou se počítá z příběhu Severu (pratel): 1 sobi doma → 2 sova + saně (Áila vaří s hrdinkou) → 3 Mrakův tábor („jsi moje kamarádka“, dárek).
   Stupně přestavby: 1 ohniště (vaření), 2 sušák na lišejník (zásoba → sobí spřežení), 3 tkalcovský stav (osová souměrnost), 4 pozorovatelna (Polárka).
   Staví Áilin strýc Niila přes noc (stav K.rozest, hotovo v rano()). Interiér přes interier.js (dům KOTA: místnosti „kota“ a „dvur“).
   A = napojení ze sever.js (A.H = H z hra.js). Stav S.sev.kota (stav.js novaKota). */
import { MAT, tvar, chybi } from './stavba.js';
import { rozpocet, obvod, plocha } from './hadanky/stavba.js';
import { tkani, polarka, sprezeni } from './hadanky/kota.js';
import { interier, panel } from './interier.js';
import { jeNoc } from './cas.js';
import { zvuk } from './zvuk.js';

const $ = id => document.getElementById(id);
export const pratel = V => V.tabor ? 3 : V.bela >= 2 && V.sane >= 2 ? 2 : V.ohrada ? 1 : 0;
export const STUPNE = ['Cizinka', 'Pomocnice se soby', 'Přítelkyně z tundry', 'Kamarádka'];

/* rozpočet a obvod staví strýc Niila (ne tesař Hoblík z údolí) */
const NIILA = [['Tesař Hoblík napsal', 'Áilin strýc Niila napsal'], ['Tesař', 'Strýc Niila'], ['tesař', 'strýc Niila']];
const DESKY = [['Jedna dlaždice má', 'Jedna deska má'], ['dlaždicích', 'deskách'], ['dlaždice', 'desky'], ['dlaždic', 'desek'], ['Dlaždice', 'Desky']];
export const FAZE = [
  { n: 'Tvoje kota', ik: '⛺', p: 'Volná kota pastevců z dlouhých tyčí a sobích kůží. Uvnitř se dá v teple vyspat.' },
  { n: 'Ohniště', ik: '🔥', p: 'Kamenné ohniště uprostřed koty. Kouř odchází otvorem nahoře.', cena: { mince: 12, drevo: 4, kamen: 4 },
    odemkne: 'vaření v kotě – sobí vývar dodá energii', ukol: 'kamenný lem ohniště (obvod)',
    stavba: { h: 'obvod', a: { typ: 'plot', co: 'ohniště', titul: 'Lem ohniště = obvod', konecText: 'Kamenný lem je hotový!',
      nahrad: [['postavíme plůtek', 'položíme kamenný lem'], ['Pozemek je', 'Ohniště je'], ['metrů plotu', 'metrů kamenného lemu'], ['Plot jde', 'Lem jde'], ['Plot vede', 'Lem vede']] } } },
  { n: 'Sušák na lišejník', ik: '🌿', p: 'Dřevěný rošt před kotou. Lišejník na něm uschne a vydrží sobům celou zimu.', cena: { mince: 15, drevo: 6, kamen: 2 },
    odemkne: 'zásoba lišejníku → sobí spřežení (rychlá jízda ke stanici a k táboru)', ukol: 'podlážka sušáku (plocha)',
    stavba: { h: 'plocha', a: { co: 'sušáku', titul: 'Podlážka sušáku = plocha', konecText: 'Podlážka je hotová!', nahrad: DESKY } } },
  { n: 'Tkalcovský stav', ik: '🧶', p: 'Áila na něm tká barevné pásky. Vzor musí být souměrný – pomůžeš jí?', cena: { mince: 15, drevo: 5 },
    odemkne: 'tkaní pásků s Áilou (osová souměrnost), 1× za den', ukol: 'podlaha pod stavem (plocha)',
    stavba: { h: 'plocha', a: { co: 'pod tkalcovským stavem', titul: 'Podlaha pod stavem = plocha', konecText: 'Stav stojí pevně!', nahrad: DESKY } } },
  { n: 'Pozorovatelna', ik: '🔭', p: 'Vyvýšená plošina vedle koty. V noci odtud uvidíš polární záři a hvězdy.', cena: { mince: 20, drevo: 6, kamen: 4 },
    odemkne: 'v noci hledání Polárky – kde je sever', ukol: 'zábradlí pozorovatelny (obvod)',
    stavba: { h: 'obvod', a: { typ: 'plot', co: 'pozorovatelny', titul: 'Zábradlí = obvod', konecText: 'Zábradlí je hotové!',
      nahrad: [['postavíme plůtek', 'postavíme zábradlí'], ['Pozemek je', 'Plošina je'], ['metrů plotu', 'metrů zábradlí'], ['Plot jde', 'Zábradlí jde'], ['Plot vede', 'Zábradlí vede']] } } },
];
const MIST = {
  kota: { n: 'V kotě', faze: 0, ik: '⛺' },
  dvur: { n: 'Před kotou', faze: 2, ik: '🦌' },
};
/* sobí spřežení: zastávky (políčko, kam hrdinka vystoupí) a doba jízdy v minutách */
export const ZASTAVKY = {
  kota: { n: 'Tvoje kota', x: 8, y: 20 },
  stanice: { n: 'Polární stanice', x: 26, y: 21 },
  tabor: { n: 'Mrakův tábor', x: 30, y: 6, led: true },
};
const JIZDA = { 'kota-stanice': 35, 'kota-tabor': 55, 'stanice-tabor': 40 };
const doba = (a, b) => JIZDA[a + '-' + b] || JIZDA[b + '-' + a];
const LISEJNIK_JIZDA = 2;

export function vytvorKotu(A) {
  const S = A.S, V = S.sev, K = V.kota, H = A.H;
  const h = { rozpocet: H.hadanka(rozpocet, 20, 4), obvod: H.hadanka(obvod, 20, 4), plocha: H.hadanka(plocha, 20, 4),
    tkani: H.hadanka(tkani, 30, 3), polarka: H.hadanka(polarka, 20, 2), sprezeni: H.hadanka(sprezeni, 5, 0) };
  const dalsi = () => K.rozest ? null : K.faze + 1 < FAZE.length ? K.faze + 1 : null;
  const kota = () => A.najdi('kota');
  const moje = () => !!V.aila;   // kotu dostane hned od Áily

  /* ---------- stavební plán koty ---------- */
  function plan() {
    if (!moje()) { A.toast('Nejdřív pozdrav pastevkyni Áilu.'); return; }
    const el = $('plan'), u = uKoty();
    const kresli = () => {
      const d = dalsi();
      el.querySelector('.obal').innerHTML = `
        <div class="ohlava"><h2>Přestavba tvé koty</h2><div class="pmat">${Object.keys(MAT).filter(k => k !== 'slama').map(k => `<span class="pill" data-ik="${k}">${S.inv[k] || 0}</span>`).join('')}</div></div>
        <div class="pfaze">${FAZE.map((f, i) => {
          const st = i <= K.faze ? 'hotovo' : K.rozest?.faze === i ? 'stavi' : i === d ? 'dalsi' : 'zamc';
          return `<div class="pf ${st}" data-f="${i}"><div class="pfobr kfik">${f.ik}</div><b>${f.n}</b><small>${{ hotovo: 'Hotovo ✓', stavi: 'Staví se…', dalsi: 'Další stavba', zamc: 'Později' }[st]}</small></div>`;
        }).join('')}</div>
        ${K.rozest ? `<div class="blok pdetail"><h3>Staví se: ${FAZE[K.rozest.faze].n}</h3><p class="pozn">Strýc Niila pracuje přes noc. Ráno bude hotovo – stačí se vyspat.</p></div>` : ''}
        ${d != null ? (() => {
          const f = FAZE[d], ch = chybi(S, f.cena);
          return `<div class="blok pdetail"><h3>Další stavba: ${f.n}</h3><p>${f.p}</p><p class="pozn">Odemkne: ${f.odemkne}</p>
            <div class="pcena">${Object.entries(f.cena).map(([k, v]) => { const ma = (S.inv[k] || 0) >= v;
              return `<div class="pc ${ma ? 'ok' : 'ne'}"><span data-ik="${k}"></span><b>${v}</b><small>${tvar(k, v)}</small><i>${ma ? '✓' : 'máš ' + (S.inv[k] || 0)}</i></div>`; }).join('')}</div>
            ${ch.length ? `<p class="pchybi">Ještě chybí: ${ch.map(([k, n]) => n + ' ' + tvar(k, n)).join(', ')}. ${ch.some(([k]) => k !== 'mince') ? 'Dřevo leží na hromadách v tajze na jihu, kameny v tundře a na břehu zátoky.' : 'Mince dostaneš za hádanky.'}</p>` : ''}
            <div class="radek"><span class="pozn">Stavba je hádanka: rozpočet a ${f.ukol}.</span><button class="btn go" id="pStavet"${ch.length ? ' disabled' : ''}>Stavět</button></div></div>`;
        })() : !K.rozest ? '<div class="blok"><h3>Kota je celá přestavěná!</h3><p class="pozn">Áila s Niilou na ni nemůžou vynachválit – a na tebe taky.</p></div>' : ''}
        <div class="blok"><h3>Co v kotě je</h3><div class="pmist">${FAZE.slice(1).map((f, i) => `<div class="pm ${K.faze > i ? 'ok' : ''}"><b>${f.ik} ${f.n}</b><small>${K.faze > i ? f.odemkne : 'Postav: ' + f.n}</small></div>`).join('')}</div>
          <div class="radek"><span class="pozn">${u ? 'Jsi u koty.' : 'Dovnitř můžeš, když jsi u koty.'}</span><button class="btn go" id="pDovnitr"${u ? '' : ' disabled'}>Jít dovnitř</button></div></div>`;
      el.querySelectorAll('[data-ik]').forEach(e => { const c = H.ikona(e.dataset.ik, 30); c.className = 'pik'; e.prepend(c); });
      const b = el.querySelector('#pStavet'); if (b) b.onclick = () => { el.hidden = true; stavet(d); };
      el.querySelector('#pDovnitr').onclick = () => { el.hidden = true; dovnitr(); };
    };
    el.onclick = null; $('pZpet').onclick = () => { el.hidden = true; };
    kresli(); el.hidden = false; el.scrollTop = 0;
  }
  async function stavet(f) {
    const F = FAZE[f]; if (f !== dalsi() || chybi(S, F.cena).length) return;   // jen další stupeň a nic rozestavěného
    A.dlg(true); A.pozadi(null);
    try {
      await h.rozpocet({ faze: f, cena: F.cena.mince, nazev: F.n.toLowerCase(), ma: S.inv.mince, nahrad: NIILA });
      await h[F.stavba.h](F.stavba.a);
    } finally { A.dlg(false); }
    for (const [k, v] of Object.entries(F.cena)) S.inv[k] -= v;
    K.rozest = { faze: f, den: S.den }; A.hud(); A.ulozit();
    const k = kota(); await A.ukazNa(k.x, k.y); A.prach(k.x, k.y, '#d6a066'); zvuk('stavba');
    A.toast(`Strýc Niila začal stavět: ${F.n}. Ráno bude hotovo!`, 3600);
  }
  async function rano() {
    if (!K.rozest) return;
    const f = K.rozest.faze; K.faze = f; K.rozest = null; A.ulozit();
    const k = kota(); await A.ukazNa(k.x, k.y); A.prach(k.x, k.y, '#f6b830'); zvuk('stavba');
    A.toast(`Hotovo! ${FAZE[f].n} u tvé koty stojí. ${f === 4 ? 'V noci se podívej na hvězdy.' : 'Podívej se dovnitř.'}`, 3800);
  }

  /* ---------- interiér ---------- */
  const uKoty = () => { const k = kota(); return !!k && Math.abs(A.hr.x - k.x) <= 1 && Math.abs(A.hr.y - k.y) <= 1; };
  const DUM = {
    id: 'kota', mistnosti: MIST, vychozi: 'kota', pozadi: { kota: 'i_kota', dvur: 'i_kota_dvur' },
    postaveno: (S, k) => K.faze >= MIST[k].faze,
    zatluceno: () => 'Postav: ' + FAZE[2].n, zatlucenoTxt: () => `Před kotou zatím nic není. Postav ${FAZE[2].n.toLowerCase()} ve stavebním plánu koty.`,
    plan: null,
    mista: (H, m) => m === 'kota' ? mistaKota() : mistaDvur(),
  };
  function dovnitr(m) { if (!K.byla) { K.byla = 1; A.ulozit(); } DUM.plan = moje() ? () => plan() : null; interier(H, m, DUM); }
  function mistaKota() {
    const vecer = S.min >= 17 * 60 || S.min < 5 * 60;
    const r = [
      { x: 16, y: 82, t: 'Kožešiny na spaní', s: vecer ? 'Vyspat se do rána' : 'Spát se chodí od 17:00', off: !vecer, f: () => H.spat() },
      K.faze >= 1 ? { x: 50, y: 80, t: 'Ohniště', s: 'Uvařit sobí vývar', zpet: true, f: () => varit() }
        : { x: 50, y: 80, t: 'Malý oheň', s: 'Postav kamenné ohniště – pak se tu dá vařit', off: true, f: () => {} },
      { x: 68, y: 86, t: 'Áila', s: 'Sousedka na návštěvě – popovídat si', zpet: true, sp: 'pastevkyne', spV: 0.4, spX: 66, spY: 88, f: () => A.aila(A.najdi('pastevkyne')) },
    ];
    if (K.faze >= 3) r.push({ x: 15, y: 50, t: 'Tkalcovský stav', s: K.tkaniDen === S.den ? 'Dnes už je utkáno – zítra zase' : 'Utkat s Áilou pásek', off: K.tkaniDen === S.den, zpet: true, pozor: K.tkaniDen !== S.den, f: () => tkat() });
    if (K.faze >= 2) r.push({ x: 92, y: 62, t: 'Ven před kotu', s: 'Sušák a spřežení', zustan: true, f: () => dovnitr('dvur') });
    return r;
  }
  function mistaDvur() {
    const noc = jeNoc(S.min);
    const r = [
      { x: 20, y: 42, t: 'Sušák na lišejník', s: `Zásoba: ${K.susak} ${tvarL(K.susak)}${S.inv.lisejnik ? ' · přidat z batohu' : ''}`, zustan: true, f: () => susak() },
      { x: 70, y: 76, t: 'Sobí spřežení', s: K.susak >= LISEJNIK_JIZDA ? 'Jet ke stanici nebo k táboru' : `Sobi potřebují ${LISEJNIK_JIZDA} hrsti lišejníku ze sušáku`, off: K.susak < LISEJNIK_JIZDA, f: () => jizda('kota') },
    ];
    if (K.faze >= 4) r.push({ x: 87, y: 32, t: 'Pozorovatelna', s: !noc ? 'Hvězdy jsou vidět až v noci (od 20:30)' : K.hvezdyDen === S.den ? 'Dnes už jsi Polárku našla' : 'Hledat Polárku', off: !noc || K.hvezdyDen === S.den, pozor: noc && K.hvezdyDen !== S.den, zpet: true, f: () => hvezdy() });
    return r;
  }
  const tvarL = n => n === 1 ? 'hrst' : n >= 2 && n <= 4 ? 'hrsti' : 'hrstí';

  /* ---------- činnosti ---------- */
  async function varit() { await H.varit(); }
  async function tkat() {
    A.pozadi(null);
    await h.tkani({ jmeno: 'Áila' });
    K.tkaniDen = S.den; K.pasky++; A.pridej('mince', 3); A.ulozit();
    const t = K.pasky === 1 ? 'Áila ti uvázala pásek kolem zápěstí. „Ten vzor je souměrný jako křídla sněžné sovy!“'
      : K.pasky % 3 === 0 ? `Už ${K.pasky} pásků! Áila je pověsila nad vchod – vítr s nimi hraje.` : 'Další pásek je hotový. Áila ho dá do truhly na zimu.';
    A.toast(t + ' (+3 mince)', 3800);
  }
  function susak() {
    const n = S.inv.lisejnik || 0;
    if (n) { S.inv.lisejnik = 0; K.susak += n; A.hud(); A.ulozit(); zvuk('sebrat'); }
    panel(`<h3>🌿 Sušák na lišejník</h3><p>${n ? `Rozvěsila jsi ${n} ${tvarL(n)} lišejníku. ` : ''}Na sušáku je <b>${K.susak} ${tvarL(K.susak)}</b>.</p>
      <p class="pozn">Sobí spřežení sní na jednu jízdu ${LISEJNIK_JIZDA} hrsti. Lišejník roste v tundře (šedozelené trsy) a dorůstá pomalu – za 2 dny.</p>`);
    $('interier')._kresli?.();
  }
  /* jízda spřežením odkud → nabídka zastávek; první jízda dne je hádanka (čas), další už jen jízda */
  async function jizda(odkud) {
    if (K.faze < 2) return false;
    if (K.susak < LISEJNIK_JIZDA) { A.toast(`Sobi mají hlad – na sušáku chybí lišejník (potřeba ${LISEJNIK_JIZDA} hrsti).`, 3200); return true; }
    const cile = Object.entries(ZASTAVKY).filter(([k, z]) => k !== odkud && (!z.led || V.sane >= 2));
    const i = await A.rekni(A.najdi('pastevkyne'), 'Sobi jsou zapražení. Kam pojedeme?', cile.map(([k, z]) => ({ t: `🛷 ${z.n} (${doba(odkud, k)} min)` })).concat([{ t: 'Nikam' }]));
    if (i >= cile.length) return true;
    const [kam, Z] = cile[i], t = doba(odkud, kam);
    if (K.jizdaDen !== S.den) { A.pozadi('h_tundra'); await h.sprezeni({ odjezd: S.min, trvani: t, cil: Z.n }); K.jizdaDen = S.den; }
    K.susak -= LISEJNIK_JIZDA;
    $('interier').hidden = true;
    A.ubehne(t, 2); A.vystup(Z.x, Z.y); zvuk('vyraz'); await A.ukazNa(Z.x, Z.y, 700); A.prach(Z.x, Z.y, '#ffffff');
    A.ulozit(); A.toast(`Spřežení tě dovezlo: ${Z.n}. Sobi si zase odfrkli.`, 3000);
    return true;
  }
  async function hvezdy() {
    A.pozadi(null);
    await h.polarka();
    K.hvezdyDen = S.den; const prvni = !K.polarka; K.polarka++; A.pridej('mince', 4); A.ulozit();
    A.toast(prvni ? 'Polárka = sever. Teď se v noci neztratíš ani bez kompasu! (+4 mince)' : 'Polárka svítí na svém místě. (+4 mince)', 3800);
  }

  /* ---------- přátelství s Áilou (volá sever.js aila) ---------- */
  async function rozhovor(o) {
    const p = pratel(V);
    if (p >= 2 && !K.varila) {
      await A.rekni(o, 'Ty jsi zachránila Bělku a jezdíš na mých saních jako opravdová pastevkyně! Pojď do koty, uvaříme spolu sobí vývar. Naučím tě to.', [{ t: 'Jdu vařit!' }]);
      await H.varit('vyvar');
      K.varila = 1; A.ulozit();
      await A.rekni(o, 'Mňam! U nás se říká: kdo spolu vařil, ten spolu i zpívá. A ty už vaříš skoro jako moje babička.');
      return true;
    }
    if (p >= 3 && !K.kamaradka) {
      await A.rekni(o, 'Viděla jsem, jak jsi u Mrakova tábora vysvobodila sovíčata. Jsi moje kamarádka! Kota už není jen na přespání – je tvoje, kdykoli se na Sever vrátíš.');
      await A.rekni(o, 'Tady máš na památku sobí zvoneček a pár mincí na vylepšování koty. Niila ti rád postaví, co budeš chtít!', [{ t: 'Děkuju, Áilo!' }]);
      K.kamaradka = 1; A.pridej('mince', 8); A.hud(); A.ulozit();
      A.toast('Áila ti dala 8 mincí na přestavbu koty.', 3000);
      return true;
    }
    return false;
  }
  /* akce do Áilina běžného rozhovoru */
  const akce = () => moje() ? [{ t: '🏕️ Přestavba koty', f: () => plan() }] : [];

  return { plan, dovnitr, rano, rozhovor, akce, jizda, uKoty, stavet, DUM };
}
