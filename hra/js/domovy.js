/* Fáze D – domovy vyléčených zvířat a návštěvy u nich. Nezávislé na mapě: zvířata a místa bere z rejstříku (zvirata.js).
   Zvíře, kterému hrdinka pomohla, si do příštího rána postaví domov (objekt `domov` na mapě) a přestěhuje se k němu.
   Návštěva (1 událost za den): první návštěva (nálepky domov + zajímavost), kontrola zdraví, úkol, střípek o Mrakovi, dárek.
   Stav S.domovy[id] = { den, prvni, nav, ukol, uk, nemoc, nemocMinule }. S.domovy === null → hra z doby před fází D.
   A = napojení z hra.js (viz hra.js „DOM = DMV.vytvor“). */
import { ZVIRATA } from './zvirata.js';
import { STRIPKY } from './pribeh.js';
import { pick } from './ucivo.js';

const NAZVY = { mince: ['mince', 'mince', 'mincí'], drevo: ['polínko', 'polínka', 'polínek'], kamen: ['kámen', 'kameny', 'kamenů'], slama: ['otep slámy', 'otepi slámy', 'otepí slámy'],
  bylinka: ['heřmánek', 'heřmánky', 'heřmánků'], jitrocel: ['jitrocel', 'jitrocele', 'jitrocelů'], jablko: ['jablko', 'jablka', 'jablek'] };
const kus = (k, n) => { const t = NAZVY[k] || [k, k, k]; return `${n} ${n === 1 ? t[0] : n < 5 ? t[1] : t[2]}`; };
const seznam = o => Object.entries(o).map(([k, n]) => kus(k, n)).join(' a ');
const KOMU = { jezek: 'Bodlinkovi', bobr: 'Bořkovi', zajic: 'Ušákovi', veverka: 'Oříšce', sova: 'Moudré', jezevec: 'Bručounovi', netopyr: 'Pípovi', liska_polarni: 'Jinovatce', sova_snezna: 'Bělce', medved_ledni: 'Ledni' };
const ODSTUP_NEMOCI = 4, SAMO_SE_UZDRAVI = 2;

/* střípky od zvířat do zápisníku (zobrazí se mezi ostatními) */
for (const [id, Z] of Object.entries(ZVIRATA)) for (const s of Z.stripky || []) STRIPKY[s.id] = { ik: s.ik, t: s.t, kde: `${Z.jmeno} (domov)` };

export function vytvor(A) {
  const S = A.S;
  const D = id => S.domovy[id];
  const domovObj = id => A.objekty.find(o => o.typ === 'domov' && o.zvire === id);
  const zvireObj = id => A.objekty.find(o => o.typ === id);
  const stoji = id => !!D(id) && S.den >= D(id).den;
  const spi = id => ZVIRATA[id].nocni && !A.bdiVNoci();
  const tyg = () => S.tyg?.jmeno;
  const mluvci = id => zvireObj(id) || { typ: id };

  /* domov stojí → objekt na mapě, zvíře se přestěhuje */
  function ukaz(id) {
    const Z = ZVIRATA[id], d = domovObj(id); if (!d) return;
    if (!d.stoji) A.zmenObj(d, { stoji: true });
    const z = zvireObj(id);
    if (z && !Z.zustava && Z.domov.zx != null && !z.doma) { A.presun(z, Z.domov.zx, Z.domov.zy); A.zmenObj(z, { x: Z.domov.zx, y: Z.domov.zy, doma: true }); A.koukej(z); }
  }
  /* kontrola, kdo si má postavit domov. rano = po probuzení (nové domovy stojí ode dneška) */
  function postav(rano) {
    const stara = S.domovy === null; if (stara) S.domovy = {};
    const nove = [];
    for (const [id, Z] of Object.entries(ZVIRATA)) {
      if (!Z.domov || Z.domov.mapa !== A.mapa || D(id) || !Z.hotovo?.(S)) continue;
      if (!rano && !stara) continue;            // pomohla dnes → domov až zítra ráno
      S.domovy[id] = { den: S.den, prvni: 0, nav: 0, uk: 0 };
      nove.push(id);
    }
    for (const id of Object.keys(S.domovy)) if (stoji(id)) ukaz(id);
    A.ulozit();
    return stara ? [] : nove;
  }
  /* ráno: domovy, kontrola zdraví (nejvýš jedno zvíře, ne často), samovolné uzdravení */
  async function rano() {
    const nove = postav(true);
    for (const id of Object.keys(S.domovy)) { const d = D(id); if (d.nemoc && S.den - d.nemoc >= SAMO_SE_UZDRAVI) { d.nemoc = 0; d.uzdravil = 1; } }
    const nemocne = Object.keys(S.domovy).some(id => D(id).nemoc);
    const minule = Math.max(0, ...Object.values(S.domovy).map(d => d.nemocMinule || 0));
    const kandidati = Object.keys(S.domovy).filter(id => D(id).prvni && ZVIRATA[id].prevence?.length && S.den - D(id).den >= 2);
    if (!nemocne && kandidati.length && S.den - minule >= ODSTUP_NEMOCI && Math.random() < 0.4) { const id = pick(kandidati); D(id).nemoc = S.den; D(id).nemocMinule = S.den; }
    A.ulozit();
    for (const id of nove) {
      const Z = ZVIRATA[id], d = domovObj(id);
      await A.ukazNa(d.x, d.y); A.prach(d.x, d.y, '#9bd06a');
      A.toast(`${Z.n} ${Z.jmeno} ${Z.domov.sloveso} ${Z.domov.typ}! Zastav se u ${Z.rod === 'f' ? 'ní' : 'něj'}.`, 3600);
      await new Promise(r => setTimeout(r, 1800));
    }
    if (nove.length) await A.ukazNa(A.hr.px, A.hr.py, 600);
  }

  /* ---------- návštěva ---------- */
  const id0 = o => o.typ === 'domov' ? o.zvire : (o.doma && ZVIRATA[o.typ] ? o.typ : null);
  async function pouzij(o) {
    const id = id0(o); if (!id || !S.domovy || !stoji(id)) return false;
    await navsteva(id);
    return true;
  }
  async function odmen(odm) { for (const [k, n] of Object.entries(odm)) A.pridej(k, n); A.hud(); }

  async function navsteva(id, vynut) {
    const Z = ZVIRATA[id], d = D(id), m = mluvci(id), T = tyg();
    const dnes = d.nav === S.den;
    /* 1. první návštěva: ukáže domov, prozradí zajímavost → nálepky */
    if (!d.prvni) {
      if (spi(id)) await A.rekni(null, `Tohle je ${Z.domov.typ}. Bydlí tu ${Z.n.toLowerCase()} ${Z.jmeno} – je to noční zvíře, a tak teď uvnitř spí.`);
      else await A.rekni(m, `Vítej u mě doma! Tady bydlím: ${Z.pole.domov}.`);
      await A.rekni(spi(id) ? null : m, `${spi(id) ? 'Víš, co je na něm zajímavé?' : 'A víš co?'} ${Z.pole.zajimavost}`);
      d.prvni = S.den; d.nav = S.den;
      A.kniha.nalepka(id, 'domov', true); A.kniha.nalepka(id, 'zajimavost', true);
      A.toast(`📒 Nové nálepky do Knihy zvířat: ${Z.n}`, 2600);
      if (T) { A.pratel(1); await A.rekni({ typ: 'tygrik' }, `Tady se mi líbí! Až budu doma v Indii, taky si najdu pelíšek.`); }
      A.ulozit(); return;
    }
    /* 2. kontrola zdraví (jemně, bez trestu) */
    if (d.nemoc) {
      if (spi(id)) { await A.rekni(null, `${Z.jmeno} v ${Z.domov.typ === 'nora' ? 'noře' : 'domově'} pokašlává, ale spí. Přijď večer, až bude vzhůru.`); return; }
      await A.rekni(m, 'Kchí… doktorko, dneska mi není moc dobře. Podíváš se na mě?', [{ t: 'Vyšetřit' }]);
      await A.diagnoza({ zvire: Z.sp || id, jmeno: `${Z.n} ${Z.jmeno}`, koho: Z.jmeno, banka: Z.prevence, titul: 'Kontrola a prevence', mech: 'prevence', zadani: `Poraď, co ${KOMU[id] || Z.jmeno} pomůže a jak se příště nerozstonat. <b>Přetáhni správnou radu na pacienta.</b>` });
      d.nemoc = 0; d.nav = S.den; A.pomohla(id);
      await A.rekni(m, 'Už je mi líp. Díky, že mi radíš, jak se příště nerozstonat!');
      if (T) await A.rekni({ typ: 'tygrik' }, 'Prevence je lepší než léčení – to říkala moje máma.');
      A.ulozit(); return;
    }
    if (d.uzdravil) { d.uzdravil = 0; await A.rekni(m, 'Pár dní jsem pokašlával, ale už je to dobré. Hodně jsem spal a pil čistou vodu.'); }
    /* 3. rozdělaný úkol „přines“ */
    if (d.ukol != null) {
      const u = Z.ukoly[d.ukol];
      if ((S.inv[u.vec] || 0) >= u.n) {
        S.inv[u.vec] -= u.n; await odmen(u.odmena); d.ukol = null; d.nav = S.den; A.pomohla(id);
        await A.rekni(m, `${u.dik} (+${seznam(u.odmena)})`, [{ t: 'Rádo se stalo' }]);
        A.ulozit(); return;
      }
      if (!spi(id)) { await A.rekni(m, `Ještě pořád potřebuju ${kus(u.vec, u.n)}. Najdeš ${u.n === 1 ? 'ho' : 'je'} na mapě.`); return; }
    }
    if (spi(id)) {   // noční zvíře ve dne spí – tygřík aspoň vyčenichá dárek u vchodu
      if (!dnes && T && Math.random() < 0.6) { d.nav = S.den; const [k, n] = pick(Z.darky); await odmen({ [k]: n }); await A.rekni({ typ: 'tygrik' }, `Psst, ${Z.jmeno} spí. Ale u vchodu jsem vyčenichal dárek: ${kus(k, n)}!`); A.ulozit(); }
      else await A.rekni(null, `Psst… ${Z.jmeno} spí. ${Z.n} je vzhůru v noci – přijď po setmění.`);
      return;
    }
    if (dnes) { await A.rekni(m, pick(['Ráda tě vidím! Přijď zase zítra.', 'Ahoj! Dneska už nic nového. Zastav se zítra.', 'Díky, že se stavuješ!']).replace('Ráda', Z.rod === 'f' ? 'Ráda' : 'Rád')); return; }
    /* 4. dnešní událost */
    d.nav = S.den;
    const stripky = (Z.stripky || []).filter(s => !S.p.stripky.includes(s.id) && (!s.kdy || s.kdy(S)));
    const moznosti = [];
    if (stripky.length) moznosti.push(['stripek', 3]);
    if (Z.ukoly?.length) moznosti.push(['ukol', 2]);
    moznosti.push(['darek', 2]);
    let r = Math.random() * moznosti.reduce((a, [, v]) => a + v, 0), ud = moznosti[0][0];
    for (const [k, v] of moznosti) { if ((r -= v) < 0) { ud = k; break; } }
    if (vynut) ud = vynut;   // test
    if (ud === 'stripek' && stripky.length) {
      const s = stripky[0];
      await A.rekni(m, s.t.replace(/^[^:]+: „|“$/g, ''));
      A.stripek(s.id);
      if (T) await A.rekni({ typ: 'tygrik' }, pick(['To si musíme zapsat do zápisníku!', 'Mrak… brrr. Ale my na něj vyzrajeme!', 'Každý střípek nás vede blíž k mojí mámě.']));
    } else if (ud === 'ukol') {
      const i = d.uk % Z.ukoly.length, u = Z.ukoly[i];
      if (await A.rekni(m, u.t, [{ t: 'Pomůžu' }, { t: 'Teď ne' }]) !== 0) { d.nav = 0; A.ulozit(); return; }
      d.uk++;
      if (u.typ === 'prines') {
        if ((S.inv[u.vec] || 0) >= u.n) { S.inv[u.vec] -= u.n; await odmen(u.odmena); await A.rekni(m, `Ty už ${u.n === 1 ? 'ho' : 'je'} máš u sebe? Paráda! ${u.dik} (+${seznam(u.odmena)})`); }
        else { d.ukol = i; await A.rekni(m, `Díky! Až budeš mít ${kus(u.vec, u.n)}, přines mi ${u.n === 1 ? 'ho' : 'je'}.`); }
      } else {
        await A.hadanky[u.h]({ rezim: u.rezim, jmeno: Z.jmeno, zvire: id });
        await odmen(u.odmena); A.pomohla(id);
        await A.rekni(m, `Děkuju, teď už to víme všichni! Tady máš odměnu: ${seznam(u.odmena)}.`);
      }
    } else {
      const [k, n] = pick(Z.darky); await odmen({ [k]: n });
      await A.rekni(m, `Mám pro tebe dárek: ${kus(k, n)}. Za to, jak ses o mě starala!`, [{ t: 'Děkuju!' }]);
      if (T) A.pratel(1);
    }
    A.ulozit();
  }

  /* značka nad domovem: '!' = něco čeká (první návštěva, splněný úkol), 'nemoc' = kontrola zdraví */
  function otazka(o) {
    const id = id0(o); if (!id || !S.domovy || !stoji(id)) return false;
    if (o.typ !== 'domov' && !ZVIRATA[id].zustava) return false;   // značka jen nad domovem
    if (o.typ !== 'domov') return false;
    const d = D(id), Z = ZVIRATA[id];
    if (d.nemoc) return 'nemoc';
    if (!d.prvni) return true;
    if (d.ukol != null && (S.inv[Z.ukoly[d.ukol].vec] || 0) >= Z.ukoly[d.ukol].n) return true;
    return false;
  }
  return { postav, rano, pouzij, otazka, navsteva, stoji, spi };
}
