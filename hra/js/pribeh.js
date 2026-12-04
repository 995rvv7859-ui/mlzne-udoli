/* Fáze C – příběh mapy 1: Doktor Mortimer Mrak, havran Krákor, podezřelí na M., jeskyně a bílý tygřík, oprava balónu.
   Stav v S.p (stav.js novyPribeh): patrani (0/1 – zápisník je v batohu od začátku, výpovědi až po zajíci), stripky, vypovedi, nevinni, komiksy, volby, krakor, balon, jes, odhaleno, mapa1.
   hra.js volá: pouzij(o) (true = vyřízeno), otazka(o), viditelny(o), poJezkovi/poStopach/poStopeURybnika/poSove/poVeverce, rano(). */
import { TEXTY } from './texty.js';
import { novyTygrik, uroven, SCHOPNOSTI, doDalsi, nalada, vyraz } from './tygrik.js';
import { STRANKY } from './komiks.js';
import { spriteCanvas } from './hadanky/zaklad.js';
import { napeti } from './zvuk.js';

const $ = id => document.getElementById(id);

/* střípky do zápisníku; fakt = karta „Co víme o M.“ do hádanky Detektiv */
export const STRIPKY = {
  lektvar: { ik: '🧪', t: 'Štítek z rozbité bedny: „…ÁVACÍ LEKTVAR – NEJÍST! Dr. M. M…“', fakt: 'M. vozí lahvičky s lektvary.', kde: 'rozbitá bedna u ježka' },
  bota: { ik: '👞', t: 'Stopa boty s písmenem M je obrovská: bota velikosti 46.', fakt: 'M. nosí boty velikosti 46.', kde: 'stopy u zajíce' },
  kocka: { ik: '🐾', t: 'Obří kočičí stopy – kulaté prsty, žádné drápy. Takové zvíře v údolí nežije.', kde: 'stopy u zajíce' },
  noc: { ik: '🪶', t: 'U rybníka leží havraní pero a rozbitá fialová lahvička. M. tu byl v noci.', fakt: 'M. byl v noci u rybníka.', kde: 'stopa u rybníka' },
  balon: { ik: '🎈', t: 'Sova jedné noci viděla pruhovaný balón, jak padá do skal na jihovýchodě. Padaly z něj bedny.', fakt: 'M. přiletěl balónem.', kde: 'sova Moudrá (v noci)' },
  krmivo: { ik: '📦', t: 'Druhá bedna: „KRMIVO PRO EXOTICKÁ ZVÍŘATA – TYGR“. Kdo by v údolí krmil tygra?', kde: 'bedna za řekou' },
  cylindr: { ik: '🎩', t: 'Oříška: v noci se u stánku ptal vysoký pán v cylindru, jestli neviděla bílé kotě s pruhy. Platil cizími penězi.', kde: 'veverka Oříška' },
};
const FAKTY = ['lektvar', 'bota', 'noc', 'balon'];

export const PODEZRELI = {
  mlynar: { jmeno: 'Mlynář Matěj', kratce: 'Mlynář', dum: 'mlyn',
    vety: ['Dobrý den, malá doktorko!', 'Já jsem mlynář Matěj a melu mouku pro celé údolí.', 'Včera v noci jsem vůbec nespal, celou noc jsem mlel mouku a mlýn klapal až do rána.',
      'Na nohou nosím dřevěné dřeváky, velikost čtyřicet dva.', 'A boty s písmenem M? Takové nemám, to by mi žena hned řekla!'],
    otazky: [{ q: 'Najdi větu, kde Mlynář říká, <b>co dělal v noci</b>.', s: 2 }, { q: 'Najdi větu, kde je napsáno, <b>jaké boty nosí</b>.', s: 3 }],
    fakty: { noc: 'Celou noc mlel mouku ve mlýně.', bota: 'Nosí dřeváky velikosti 42.' },
    uvod: 'Mouka, mouka, samá mouka! Dobrý den. Prý zvířátkům v údolí není dobře? To je mi líto.' },
  myslivec: { jmeno: 'Myslivec Matouš', kratce: 'Myslivec', dum: 'myslivna',
    vety: ['Zdravím tě, děvče.', 'Jsem myslivec Matouš a starám se o zvěř v lese.', 'Zvířátka léčím jen bylinkami a heřmánkem, žádné lahvičky s lektvary nemám.',
      'Na posed lezu jen nerad, bojím se výšek – i z žebříku se mi točí hlava!', 'Včera jsem celý den nosil seno do krmelce.'],
    otazky: [{ q: 'Najdi větu, kde Myslivec říká, <b>čím zvířata léčí</b>.', s: 2 }, { q: 'Najdi větu, kde Myslivec říká, <b>čeho se bojí</b>.', s: 3 }],
    fakty: { lektvar: 'Léčí jen bylinkami, lektvary nemá.', balon: 'Bojí se výšek – i ze žebříku se mu točí hlava.' },
    uvod: 'Dobrý den, malá doktorko! Zvířátka v lese jsou nějak ospalá a malátná. Kdybys na něco přišla, dej mi vědět.' },
  medvedice: { jmeno: 'Medvědice Marta', kratce: 'Marta', dum: 'doupe',
    vety: ['Mrmm… dobrý den.', 'Jsem medvědice Marta a bydlím tady v doupěti s medvíďaty.', 'Celou noc jsem spala s medvíďaty v doupěti, chrápali jsme jako o závod.',
      'Boty? Medvědi přece žádné boty nenosí, máme tlapy s drápy!', 'K rybníku chodím jen ráno na ryby.'],
    otazky: [{ q: 'Najdi větu, kde Marta říká, <b>kde byla v noci</b>.', s: 2 }, { q: 'Najdi větu o <b>botách</b>.', s: 3 }],
    fakty: { noc: 'Celou noc spala v doupěti s medvíďaty.', bota: 'Medvědi nenosí boty.' },
    uvod: 'Mrmm… medvíďata spinkají. Mluv potichu, ano?' },
};
const OSOBA = { mlyn: 'mlynar', myslivna: 'myslivec', doupe: 'medvedice' };
const CENA_MASO = 4;   // mince za 2 kusy masa u Myslivce

const ZAPISNIK_MRAKA = ['Zápisník Dr. Mortimera Mraka – PŘÍSNĚ TAJNÉ!', 'Exponát č. 1: bílý tygřík z Indie – ULOVEN.', 'Exponát č. 2: mláďata sněžné sovy na Severu.',
  'Exponát č. 3: orlí vejce na Západě.', 'Exponát č. 4: slůně na Jihu.', 'Exponát č. 5: pralesničky na Rovníku.', 'Všechny exponáty odvézt do mého Zvěřince divů v Himálaji!', '…zbytek stránky je utržený.'];

/* A = napojení z hra.js */
export function vytvor(A) {
  const S = A.S, P = S.p;
  const ma = id => P.stripky.includes(id);
  const tygJm = () => S.tyg?.jmeno || 'tygřík';
  const muzeDetektiv = () => FAKTY.every(ma) && Object.keys(PODEZRELI).every(k => P.vypovedi[k]);
  const chybi = () => [...FAKTY.filter(k => !ma(k)).map(k => STRIPKY[k].kde), ...Object.keys(PODEZRELI).filter(k => !P.vypovedi[k]).map(k => 'výpověď: ' + PODEZRELI[k].jmeno)];

  function stripek(id, tiše) {
    if (ma(id)) return false;
    P.stripky.push(id); A.ulozit();
    if (!tiše) A.toast(`${STRIPKY[id].ik} Nový střípek v zápisníku!`, 2800);
    if (P.patrani && muzeDetektiv() && !P.odhaleno) setTimeout(() => A.toast('Máš všechno! Otevři zápisník a vyřaď podezřelé.', 3600), 3000);
    return true;
  }
  /* starší uložená hra: střípky za kroky, které už má hotové */
  if (S.q.zajic === 2) { stripek('bota', 1); stripek('kocka', 1); }
  if (S.q.sova) stripek('balon', 1);
  if (S.q.veverka === 2) stripek('cylindr', 1);
  if (najdiStopu()) stripek('noc', 1);
  function najdiStopu() { const o = A.najdi('stopa'); return o && o.pryc; }

  /* ---------- detektivní zápisník ---------- */
  function otevriZapisnik() {
    const el = $('zapisnik'), ob = el.querySelector('.obal');
    const T = S.tyg, pr = A.pripad?.();   // pr = stránka případu z jiné mapy (Sever: { html, bind(ob, zavri) })
    ob.innerHTML = `<div class="ohlava"><h2>Detektivní zápisník</h2><span class="pill">${P.stripky.length + (pr?.n || 0)} střípků</span></div>
      ${T ? `<div class="blok ztyg"><div class="ztygobr"></div><div><h3>${T.jmeno} – parťák</h3><p>${nalada(T)} · hlad ${Math.round(T.hlad)} % · přátelství ${'❤'.repeat(uroven(T))}${'♡'.repeat(4 - uroven(T))}${doDalsi(T) != null ? ` <small>(do další úrovně ${doDalsi(T)} bodů)</small>` : ''}</p>
        <ul class="zschop">${SCHOPNOSTI.map((s, i) => `<li class="${i < uroven(T) ? 'ok' : ''}">${i < uroven(T) ? '✔' : '🔒'} ${s}</li>`).join('')}</ul>
        <p class="pozn">Přátelství roste krmením (maso koupíš u Myslivce za mince, rybu vyměníš u Marty za borůvky), hrou na schovávanou a společnými hádankami.</p></div></div>` : ''}
      ${pr ? pr.html : ''}
      <div class="blok"><h3>${pr ? 'Mlžné údolí – střípky' : 'Střípky'}</h3><div class="zstripky">${P.stripky.map(k => `<div class="zstr"><span>${STRIPKY[k].ik}</span><p>${STRIPKY[k].t}</p></div>`).join('') || '<p class="pozn">Zatím nic. Až v údolí narazíš na něco podivného, zapíše se to sem.</p>'}</div></div>
      ${P.patrani || P.odhaleno ? `<div class="blok"><h3>Podezřelí na M.</h3><div class="zpodez">${Object.entries(PODEZRELI).map(([k, p]) => `<div class="zpod${P.nevinni.includes(k) ? ' nevinny' : ''}" data-k="${k}"><div class="zpobr"></div><b>${p.jmeno}</b>
        <small>${P.vypovedi[k] ? Object.values(p.fakty).map(f => '• ' + f).join('<br>') : 'Výpověď zatím chybí – zajdi za ním.'}</small>${P.nevinni.includes(k) ? '<i>NEVINNÝ</i>' : ''}</div>`).join('')}</div>
        ${P.odhaleno ? `<p class="zmrak">${S.tyg ? '<b>M. = Doktor Mortimer Mrak.</b> Bývalý zvěrolékař, který krade vzácná zvířata do svého Zvěřince divů.' : '<b>M. = „Dr. M. M…“</b> – někdo cizí s balónem. Kočičí stopy vedou ke skalám na jihovýchodě!'}</p>`
          : muzeDetektiv() ? '<button class="btn go" id="zDetektiv">Vyřadit podezřelé</button>' : `<p class="pozn">Ještě chybí: ${chybi().join(' · ')}</p>`}</div>` : ''}
      <div class="blok"><h3>Komiksy</h3><div class="zkomiksy">${P.komiksy.map(k => `<button class="btn" data-komiks="${k}">${STRANKY[k]?.n || k}</button>`).join('') || '<p class="pozn">Zatím žádný.</p>'}</div></div>`;
    ob.querySelectorAll('.zpod').forEach(d => { const s = A.sprite(d.dataset.k); if (s) d.querySelector('.zpobr').append(spriteCanvas(s, 80)); });
    if (T) ob.querySelector('.ztygobr').append(spriteCanvas(A.tygS(vyraz(T)), 110));
    ob.querySelector('#zDetektiv')?.addEventListener('click', () => { el.hidden = true; vyradit(); });
    pr?.bind(ob, () => { el.hidden = true; });
    ob.querySelectorAll('[data-komiks]').forEach(b => b.onclick = async () => { el.hidden = true; await A.komiks(b.dataset.komiks); otevriZapisnik(); });
    $('zZpet').onclick = () => { el.hidden = true; };
    el.hidden = false; el.scrollTop = 0;
  }
  async function vyradit() {
    A.pozadi('h_vypoved');
    await A.h.detektiv({
      podezreli: Object.entries(PODEZRELI).map(([id, p]) => ({ id, jmeno: p.kratce, sprite: A.sprite(id), fakty: p.fakty })),
      karty: [...FAKTY.map(k => ({ id: k, text: STRIPKY[k].fakt })), { id: 'nic', text: 'M. má rád borůvky.' }],
    });
    P.nevinni = Object.keys(PODEZRELI); P.odhaleno = 1; A.ulozit();
    await A.komiks('odhaleni');
    const j = A.najdi('jeskyne'); await A.ukazNa(37, 16, 900); A.toast('Obří kočičí stopy vedou ke skalám!', 3000);
    await new Promise(r => setTimeout(r, 1400)); await A.ukazNa(j.x, j.y, 900); await new Promise(r => setTimeout(r, 900)); await A.ukazNa(A.hr.px, A.hr.py, 700);
  }

  /* ---------- podezřelí ---------- */
  async function podezrely(k, o) {
    const p = PODEZRELI[k], osoba = A.najdi(k) || o;
    if (P.odhaleno) return pomocnik(k, osoba);
    if (!P.patrani) { await A.rekni(osoba, p.uvod); return; }
    if (P.vypovedi[k]) { await A.rekni(osoba, 'Už jsem ti řekl všechno, co vím. Hodně štěstí v pátrání!'); return; }
    await A.rekni(osoba, p.uvod);
    if (await A.rekni(osoba, `Ptáš se, kde jsem byl${k === 'medvedice' ? 'a' : ''} v noci? Dobrá, poslouchej pozorně.`, [{ t: 'Poslouchat' }, { t: 'Teď ne' }]) !== 0) return;
    A.pozadi('h_vypoved');
    await A.h.vypoved({ jmeno: p.jmeno, sprite: A.sprite(k), vety: p.vety, otazky: p.otazky });
    P.vypovedi[k] = 1; A.ulozit();
    A.toast(`Výpověď: ${p.jmeno} je v zápisníku.`, 2600);
    if (muzeDetektiv()) setTimeout(() => A.toast('Máš všechno! Otevři zápisník a vyřaď podezřelé.', 3600), 2800);
  }
  /* po odhalení pomáhají: lano, koš, maso, ryba */
  async function pomocnik(k, o) {
    const T = S.tyg;
    if (!T) { await A.rekni(o, { mlynar: 'Tak to nebyl nikdo z nás! Ale kdo tedy? Ty stopy vedou ke skalám…', myslivec: 'Cizí pán s balónem? Ve skalách na jihovýchodě je jeskyně. Dávej pozor!', medvedice: 'Mrmm, já to nebyla. Ale v noci něco mňoukalo ve skalách…' }[k]); return; }
    if (k === 'myslivec') {
      if (!S.inv.lano && !P.balon.lana) { A.pridej('lano'); await A.rekni(o, `Bílý tygr? Ten tedy patří do Indie! Opravit balón? Tady máš lano. Měř pořádně – metr je sto centimetrů!`); }
      if (P.masoDen === S.den) { await A.rekni(o, 'Dnes už jsem ti maso prodal. Přijď zítra, budu mít čerstvé!'); return; }
      const m = S.inv.mince || 0;
      if (m < CENA_MASO) { await A.rekni(o, `Maso pro tygříka ti rád prodám – dva kusy za ${CENA_MASO} mince. Máš jen ${m}. Mince dostaneš za vyřešené úkoly.`); return; }
      if (await A.rekni(o, `Maso pro tygříka? Dva kusy za ${CENA_MASO} mince. Máš ${m} mincí.`, [{ t: `Koupit 2× maso (${CENA_MASO} mince)` }, { t: 'Teď ne' }]) !== 0) return;
      S.inv.mince = m - CENA_MASO; P.masoDen = S.den; A.pridej('maso', 2); A.hud(); A.ulozit();
      await A.rekni(o, 'Tady máš. Ať mu chutná!');
      return;
    }
    if (k === 'mlynar') {
      if (!S.inv.kos && !P.balon.kos) { A.pridej('kos'); await A.rekni(o, 'Na balón potřebuješ pevný koš? Ten starý je rozbitý. Upletl jsem nový z proutí – vezmi si ho!'); }
      else await A.rekni(o, 'Ať vám ten balón pěkně letí! A pozdravuj tygříka.');
      return;
    }
    if (P.rybaDen === S.den) { await A.rekni(o, 'Další rybu chytím až zítra ráno. Mrmm.'); return; }
    if (!S.inv.boruvky) { await A.rekni(o, 'Mrmm, rybu pro tygříka? Vyměním ji za hrst borůvek – ty mám nejradši! Natrhej je v borůvčí.'); return; }
    if (await A.rekni(o, 'Mrmm, borůvky! Vyměníme? Hrst borůvek za jednu rybu.', [{ t: 'Vyměnit borůvky za rybu' }, { t: 'Teď ne' }]) !== 0) return;
    S.inv.boruvky--; if (!S.inv.boruvky) delete S.inv.boruvky; P.rybaDen = S.den; A.pridej('ryba'); A.hud(); A.ulozit();
    await A.rekni(o, 'Mňam, děkuju! Tady je ryba, ráno čerstvě chycená.');
  }

  /* ---------- Krákor ---------- */
  const krakorObj = () => A.najdi('krakor');
  const VECI = [['jablko', 1, 'jablko'], ['boruvky', 1, 'borůvky'], ['svacina', 1, 'svačinu'], ['mince', 3, 'tři mince'], ['maso', 1, 'maso']];
  function krakorPrilet() {
    if (!P.komiksy.includes('balon') || P.mapa1 || P.krakor) return;
    const v = VECI.find(([k]) => (S.inv[k] || 0) > 0); if (!v) return;
    const pole = A.volnePole(3, 6); if (!pole) return;
    const n = Math.min(v[1], S.inv[v[0]]); S.inv[v[0]] -= n; A.hud();
    P.krakor = { vec: v[0], n, txt: v[2], den: S.den };
    A.presun(krakorObj(), pole[0], pole[1]); A.zmenObj(krakorObj(), { pryc: false, x: pole[0], y: pole[1] });
    A.prach(pole[0], pole[1], '#3a3550');
    A.toast(`Krá! Havran Krákor ti z batohu čmajzl ${v[2]}! Sedí kousek od tebe.`, 3600);
    A.ulozit();
  }
  function krakorPryc() { A.zmenObj(krakorObj(), { pryc: true }); P.krakor = null; A.ulozit(); }
  async function krakorAkce(o) {
    const K = P.krakor; if (!K) return;
    if (await A.rekni(o, `Krá-krá! Lesklé, lesklé! ${K.txt[0].toUpperCase() + K.txt.slice(1)} je teď moje! …Leda bys mi pomohla s mou sbírkou knoflíků.`, [{ t: 'Pomůžu' }, { t: 'Nech si to' }]) !== 0) return;
    A.pozadi('krakor');
    napeti('krakor');
    try { await A.h.krakor({ vec: K.txt }); } finally { napeti('krakor', false); }
    A.pridej(K.vec, K.n); A.prach(o.x, o.y, '#3a3550'); krakorPryc();
    await A.rekni(null, 'Krákor zamával křídly a odletěl k jihovýchodu – tam, kam padal ten balón…', [{ t: 'Dál' }]);
  }
  function rano() {
    if (P.krakor && P.krakor.den < S.den) { A.toast(`Krákor v noci odletěl – i s tím, co ukradl (${P.krakor.txt}).`, 3400); krakorPryc(); }
    else if (!P.krakor && P.komiksy.includes('balon') && !P.mapa1 && (!P.krakorBylo || Math.random() < 0.5)) setTimeout(() => { krakorPrilet(); P.krakorBylo = 1; }, 2200);
  }

  /* ---------- jeskyně ---------- */
  P.jes ||= {};
  function jeskyne() {
    const el = $('jeskyne');
    const kresli = () => {
      const sc = el.querySelector('.iscena'), url = A.obr('i_jeskyne');
      sc.style.backgroundImage = url ? `linear-gradient(var(--ton,#fff),var(--ton,#fff)),url(${url})` : ''; sc.classList.toggle('bezobr', !url);
      const vr = el.querySelector('.imista'); vr.textContent = '';
      const r = sc.getBoundingClientRect(), k = Math.max(r.width / 16, r.height / 9), iw = 16 * k, ih = 9 * k;
      const bod = (x, y) => [(r.width - iw) / 2 + iw * x / 100, (r.height - ih) / 2 + ih * y / 100];
      const J = P.jes;
      const mista = [
        { x: 18, y: 30, t: 'Vrak balónu', s: 'Fialový s černými pruhy', f: vrakText },
        { x: 48, y: 74, t: 'Roztrhaný zápisník', s: J.zapisnik ? 'Seznam „exponátů“' : 'Něco je v něm napsané…', pozor: !J.zapisnik, f: ctiZapisnik },
      ];
      if (!S.tyg) mista.push({ x: 72, y: 58, t: 'Vyděšený tygřík', s: !J.miska ? 'Má hlad' : !J.osetren ? 'Kulhá' : !J.duvera ? 'Bojí se' : 'Jak se jmenuje?', pozor: true, f: tygrik, sp: true });
      else if (J.zapisnik && !S.inv.utrzek && !P.balon.hotovo) mista.push({ x: 72, y: 66, t: 'Útržek mapy', s: 'Upustil ho Krákor', pozor: true, f: utrzek });
      for (const m of mista) {
        if (m.sp) { const c = spriteCanvas(A.tygS(J.duvera ? 'smutek' : 'vydeseny'), Math.round(ih * 0.28), 'ipac'); const [px, py] = bod(m.x, m.y + 8); c.style.left = px + 'px'; c.style.top = py + 'px'; vr.append(c); }
        const b = document.createElement('button'); b.className = 'imisto' + (m.pozor ? ' pozor' : '');
        const [x, y] = bod(m.x, m.y); b.style.left = x + 'px'; b.style.top = y + 'px';
        b.innerHTML = `<i></i><span><b>${m.t}</b><small>${m.s}</small></span>`;
        b.onclick = async () => { el.hidden = true; await m.f(); if (!el._konec) { el.hidden = false; kresli(); } else napeti('jeskyne', false); el._konec = false; };
        vr.append(b);
      }
    };
    el.querySelector('#jZpet').onclick = () => { el.hidden = true; napeti('jeskyne', false); };
    el._kresli = kresli; el.hidden = false; kresli(); napeti('jeskyne');
    if (!el._resize) { el._resize = true; addEventListener('resize', () => { if (!el.hidden) el._kresli(); }); }
  }
  async function vrakText() { await A.rekni(null, 'Roztrhaný fialový balón s černými pruhy. Na koši je mosazná cedulka: „Dr. M. Mrak – Zvěřinec divů“. Balón by se dal opravit…', [{ t: 'Dál' }]); }
  async function ctiZapisnik() {
    A.pozadi('jeskyne');
    if (!P.jes.zapisnik) {
      await A.h.vypoved({ titul: 'Mrakův zápisník', jmeno: 'Dr. Mortimer Mrak', nadpis: 'Zápisník Dr. Mortimera Mraka:', radky: true, sprite: null, vety: ZAPISNIK_MRAKA,
        otazky: [{ q: 'Najdi, <b>které zvíře</b> chce Mrak ukrást na <b>Severu</b>.', s: 2 }, { q: 'Najdi, <b>kam</b> chce Mrak všechna zvířata odvézt.', s: 6 }] });
      P.jes.zapisnik = 1; A.ulozit();
    }
    await A.rekni(null, 'Mrakův seznam: tygřík, mláďata sněžné sovy (Sever), orlí vejce (Západ), slůně (Jih), pralesničky (Rovník). Všechno do Zvěřince divů v Himálaji. Zbytek mapy je utržený.', [{ t: 'Dál' }]);
  }
  async function tygrik() {
    const J = P.jes, tyg = { typ: 'tygrik' };
    A.pozadi('jeskyne');
    if (!J.miska) {
      await A.rekni(tyg, '(Tygřík se krčí pod plachtou a vrčí. Bříško mu kručí.) V rozbité bedně je sušené maso pro tygra… a taky spousta jiných věcí.', [{ t: 'Připravit misku' }]);
      await A.h.miska({ jmeno: 'tygříka', sprite: A.tygS('hlad') });
      J.miska = 1; A.ulozit(); await A.rekni(tyg, '(Tygřík opatrně snědl maso. Pořád se ale bojí a kulhá na přední tlapku.)'); return;
    }
    if (!J.osetren) {
      if (await A.rekni(tyg, '(Tygřík kulhá a olizuje si tlapku.)', [{ t: 'Ošetřit' }, { t: 'Za chvíli' }]) !== 0) return;
      await A.h.diagnoza({ zvire: 'tygrik', jmeno: 'Tygřík', koho: 'tygříka' });
      await A.h.naplast({ zvire: 'tygrik', jmeno: 'Tygřík' });
      J.osetren = 1; A.ulozit(); await A.rekni(tyg, '(Tlapka je ošetřená. Tygřík tě pozoruje velkýma modrýma očima – ale pořád se drží daleko.)'); return;
    }
    if (!J.duvera) {
      await A.h.duvera({ sprite: A.tygS('vydeseny'), spriteOk: A.tygS('smutek') });
      J.duvera = 1; A.ulozit();
    }
    const r = await A.h.jmeno({ sprite: A.tygS('mluvi') });
    S.tyg = novyTygrik(r.jmeno); S.tyg.hlad = 20; A.hud();
    A.ulozit();
    await A.komiks('tygrik');
    await A.rekni(tyg, `Děkuju, ${A.jmeno()}! Mě ukradl zlý Doktor Mortimer Mrak. Vzal mě mámě v Indii a vezl mě do svého Zvěřince divů.`);
    await A.rekni(tyg, 'Jeho bedny s lektvary se tu rozbily. Proto jsou zvířátka v údolí nemocná – snědla, co jim nepatří!');
    await A.komiks('utek');
    await A.rekni(tyg, 'Můžu jít s tebou? Když mě nakrmíš a budeš si se mnou hrát, naučím se čenichat skryté věci a pomáhat ti!');
    const v = A.najdi('vrak'); A.zmenObj(v, { pryc: false }); A.presun(v, v.x, v.y);
    A.pomohla('tygrik'); A.ulozit();
    A.toast('Tygřík je tvůj parťák! Vrak balónu teď leží před jeskyní.', 3600);
  }
  async function utrzek() {
    A.pridej('utrzek'); A.ulozit();
    await A.rekni({ typ: 'tygrik' }, 'Útržek mapy! Krákor ho upustil, když se sem vrátil pro lesklé věci. Až opravíme balón, ukáže nám, kam Mrak letí.');
  }

  /* ---------- oprava balónu ---------- */
  const DILY = [
    { id: 'zaplaty', n: 'Záplaty na plátno', mat: 'platno', kde: 'plátno prodává veverka Oříška' },
    { id: 'lana', n: 'Lana ke koši', mat: 'lano', kde: 'lano má Myslivec' },
    { id: 'kos', n: 'Nový koš a zátěž', mat: 'kos', kde: 'koš uplete Mlynář' },
  ];
  async function vrak(o) {
    const B = P.balon;
    if (B.hotovo) {
      if (P.mapa1) return A.balon(o);   // fáze E: nabídka balónu (údolí / mapa světa)
      return letime(o);
    }
    const dalsi = DILY.find(d => !B[d.id]);
    const seznam = DILY.map(d => `${B[d.id] ? '✔' : S.inv[d.mat] ? '•' : '✗'} ${d.n}${B[d.id] ? '' : S.inv[d.mat] ? ' (materiál máš)' : ` – ${d.kde}`}`).join('\n');
    const lze = DILY.filter(d => !B[d.id] && S.inv[d.mat]);
    if (!lze.length) { await A.rekni(o, `Mrakův balón. Na opravu potřebuješ:\n${seznam}`); return; }
    const i = await A.rekni(o, `Oprava balónu:\n${seznam}`, [...lze.map(d => ({ t: d.n })), { t: 'Později' }]);
    const d = lze[i]; if (!d) return;
    A.pozadi('vrak');
    if (d.id === 'zaplaty') await A.h.plocha({ tvarL: Math.random() < 0.5, titul: 'Záplaty na balón',
      nahrad: [['Věžička má podlahu ve tvaru', 'Díra v balónu má tvar'], ['Podlaha balónu', 'Díra v balónu'], ['Jedna dlaždice má', 'Jeden čtvereček látky má'], ['položí se dlaždice', 'položí se čtverečky látky'], ['Přepočítej dlaždice', 'Přepočítej čtverečky'], ['dlaždice uvnitř', 'čtverečky uvnitř'], ['dlaždicích', 'čtverečcích'], ['Podlaha je hotová', 'Záplata je přišitá'], ['Podlaha', 'Díra'], ['podlahu', 'díru'], ['dlaždic', 'čtverečků látky'], ['Lišta vede', 'Lem vede'], ['lišty', 'lemu'], ['lišta', 'lem'], ['Lišta', 'Lem']],
      co: 'balónu', konecText: 'Záplata drží!' });
    if (d.id === 'lana') await A.h.lana();
    if (d.id === 'kos') await A.h.vahy({ jmeno: 'Koš balónu', nahrad: [['Bořek nese na hráz dva pytle s kůrou', 'Do koše balónu přivážeš dva pytle s pískem'], ['s kůrou', 's pískem'], ['Bořek rozdělil', 'Rozdělila jsi'], ['větví', 'písku']] });
    S.inv[d.mat]--; B[d.id] = 1; A.hud(); A.prach(o.x, o.y, '#8a5bd6');
    A.ulozit();
    if (DILY.every(x => B[x.id])) { B.hotovo = 1; A.zmenObj(o, { opraven: true }); A.ulozit(); await A.rekni({ typ: 'tygrik' }, 'Hurá! Balón je celý! Teď ještě zjistit, kam Mrak letí…'); return letime(o); }
    A.toast(`${d.n}: hotovo!`, 2400);
  }
  async function letime(o) {
    if (!S.inv.utrzek) { await A.rekni({ typ: 'tygrik' }, !P.jes.zapisnik ? 'Bez mapy nevíme, kam letět. Přečti v jeskyni Mrakův zápisník – a pořádně se tam rozhlédni!' : 'Bez mapy nevíme, kam letět. V jeskyni ležel útržek, který upustil Krákor!'); return; }
    if (await A.rekni({ typ: 'tygrik' }, 'Podíváme se na útržek mapy? Musíme ho natočit podle kompasu.', [{ t: 'Ukázat útržek' }, { t: 'Později' }]) !== 0) return;
    A.pozadi('vrak');
    await A.h.kompas();
    P.mapa1 = 1; A.dop(); A.hud(); if (P.krakor) krakorPryc(); A.ulozit();
    await A.komiks('sever');
    await A.rekni({ typ: 'tygrik' }, `${A.jmeno()}, letíme na SEVER! Tam chce Mrak ukrást mláďata sněžné sovy. Útržek odkryl kus mapy světa – podíváme se?`, [{ t: '🌍 Mapa světa' }]);
    A.toast('Balón teď umí létat i po údolí: dojdi k větrnému rukávu a odemkneš další přistávací místo.', 4200);
    A.svet();
  }

  /* ---------- napojení ---------- */
  async function pouzij(o) {
    switch (o.typ) {
      case 'bedna':
        if (o.stripek === 'lektvar') await A.rekni(o, 'Rozbitá dřevěná bedna. Vysypaly se z ní barevné kuličky a fialové lahvičky. Na roztrženém štítku stojí: „…ÁVACÍ LEKTVAR – NEJÍST! Dr. M. M…“');
        else await A.rekni(o, 'Další rozbitá bedna! Na boku je nápis: „KRMIVO PRO EXOTICKÁ ZVÍŘATA – TYGR“. Kdo by v našem údolí krmil tygra?');
        if (stripek(o.stripek)) await A.rekni(null, 'Cizí jídlo a léky zvířatům nepatří! Proto jsou zvířátka v údolí nemocná. Uklidím to, ať to nikdo další nesní.', [{ t: 'Uklidit' }]);
        A.zmenObj(o, { pryc: true }); A.prach(o.x, o.y, '#b97a45');
        return true;
      case 'mlyn': case 'myslivna': case 'doupe': await podezrely(OSOBA[o.typ], o); return true;
      case 'mlynar': case 'myslivec': case 'medvedice': await podezrely(o.typ, o); return true;
      case 'jeskyne':
        if (!P.odhaleno) { await A.rekni(o, 'Ve skalách je tmavá jeskyně. Zevnitř je slyšet tiché… vrčení? Nejdřív zjisti, kdo je ten tajemný M. Pomůže ti zápisník.'); return true; }
        jeskyne(); return true;
      case 'kstopa': await A.rekni(o, 'Obří kočičí stopy. Vedou ke skalám na jihovýchodě.'); return true;
      case 'krakor': await krakorAkce(o); return true;
      case 'vrak': await vrak(o); return true;
    }
    return false;
  }
  function otazka(o) {
    switch (o.typ) {
      case 'bedna': return !ma(o.stripek);
      case 'myslivec': case 'mlynar': case 'medvedice': return (!!P.patrani && !P.vypovedi[o.typ]) || (!!S.tyg && ((o.typ === 'myslivec' && ((P.masoDen !== S.den && (S.inv.mince || 0) >= CENA_MASO) || (!S.inv.lano && !P.balon.lana))) || (o.typ === 'mlynar' && !S.inv.kos && !P.balon.kos) || (o.typ === 'medvedice' && P.rybaDen !== S.den && !!S.inv.boruvky)));
      case 'jeskyne': return !!P.odhaleno && !S.tyg;
      case 'vrak': return !P.mapa1;
      case 'krakor': return true;
    }
    return false;
  }
  /* kočičí stopy jsou vidět až po odhalení, bedna zůstává (uklizená = bez vykřičníku) */
  const viditelny = o => o.typ === 'kstopa' ? !!P.odhaleno && !S.tyg : true;

  return {
    pouzij, otazka, viditelny, otevriZapisnik, stripek, rano, krakorPrilet, muzeDetektiv,
    async poStopach() {   // zajíc vyřešil stopy
      stripek('bota', 1); stripek('kocka', 1);
      await A.komiks('stopy');
      if (!P.patrani) { P.patrani = 1; S.inv.zapisnik = 1; A.hud(); A.ulozit(); await A.rekni(null, 'Pátrání začíná! Do Detektivního zápisníku v batohu zapisuj střípky a vyslechni podezřelé na M.: Mlynáře, Myslivce a Medvědici Martu.', [{ t: 'Jdu pátrat!' }]); }
    },
    async poStopeURybnika() { stripek('noc', 1); await A.komiks('balon'); },
    poSove() { stripek('balon'); },
    poVeverce() { stripek('cylindr'); },
    async zapisnikZajic() {   // starší hra: zajíc už stopy měl, komiks a zápisník ještě ne
      if (!P.komiksy.includes('stopy')) await this.poStopach();
    },
  };
}
