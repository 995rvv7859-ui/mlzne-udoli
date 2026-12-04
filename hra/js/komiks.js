/* Komiksové stránky z dat: 4 panely s pozadím (obr/komiks), postavami, bublinami a titulky.
   Panel s `volba` nabídne výběr, panel s `podle` se dokreslí podle zvolené možnosti. Volby se ukládají do S.p.volby.
   Hrdinka se skládá ze šatníku, tygřík ze svých vrstev, Mrak a ostatní z obrázků (obr/komiks, mapa/zvířata). */
import { kresbaStopy } from './kresby.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const obr = (s, vyska, cls) => {
  const c = el('canvas', 'kpost ' + (cls || ''));
  if (!s) return c;
  const k = vyska / s.h, R = Math.min(2, devicePixelRatio || 1);
  c.width = s.w * k * R; c.height = vyska * R; c.style.width = s.w * k + 'px'; c.style.height = vyska + 'px';
  c.getContext('2d').drawImage(s.c, 0, 0, c.width, c.height);
  return c;
};

/* {J} = jméno hrdinky, {T} = jméno tygříka */
import { zvuk } from './zvuk.js';
export const STRANKY = {
  stopy: { n: 'První stopy', panely: [
    { bg: 'k_louka_noc', tit: 'Noc na louce za lesem…', post: [{ k: 'hrdinka', h: 0.78, x: 6 }], bub: [{ t: 'Tolik stop! A tyhle jsou obrovské…', css: 'left:38%;top:14%' }] },
    { bg: 'k_bahno', tit: 'Kulaté tlapky, žádné drápy. Jako kočka – ale velká jako talíř!', stopa: ['kocka', 170], zvuk: 'ŠUST!' },
    { bg: 'k_stin_trava', mysl: 'vlevo', volba: { otazka: 'V trávě se mihlo něco bílého s pruhy! Co udělá {J}?', moznosti: [['jit', 'Jít potichu za tím'], ['zapsat', 'Zapsat všechno do zápisníku']] } },
    { podle: {
      jit: { bg: 'k_louka_noc', post: [{ k: 'hrdinka', h: 0.7, x: 8 }], bub: [{ t: 'Stopy mizí u potoka. Kdo to byl?', css: 'left:34%;top:10%' }], tit2: 'Bílý stín zmizel ve tmě. A zvířátka si šeptají o někom, kdo se podepisuje M.' },
      zapsat: { bg: 'h_vypoved', ikona: 'zapisnik', tit: 'Do zápisníku: obří kočičí stopy, bota s písmenem M.', tit2: 'Kdo je M.? Mlynář? Myslivec? Medvědice Marta? <b>Pátrání začíná!</b>' } } },
  ] },
  balon: { n: 'Stín balónu', panely: [
    { bg: 'k_noc', tit: 'Večer u rybníka…', post: [{ k: 'hrdinka', h: 0.78, x: 10 }], bub: [{ t: 'Stopa s písmenem M vede až sem.', css: 'left:40%;top:14%' }] },
    { bg: 'k_balon_mesic', tit: 'Sova vyprávěla: jedné noci – ještě než zvířátka onemocněla – přeletěl přes měsíc obří balón s pruhy… a padal ke skalám.', zvuk: 'KRÁ!' },
    { bg: 'k_pero', mysl: 'detail', volba: { otazka: 'Na mole leží havraní pero a rozbitá lahvička. Co udělá {J}?', moznosti: [['hned', 'Jít za světlem lucerny v mlze'], ['rano', 'Vzít pero a lahvičku jako důkaz']] } },
    { podle: {
      hned: { bg: 'k_mlha_noc', post: [{ k: 'hrdinka', h: 0.7, x: 8 }], bub: [{ t: 'Haló! Kdo jste?', css: 'left:8%;top:10%' }], tit2: 'Postava zmizela v mlze. Jen v dálce zakrákal havran…' },
      rano: { bg: 'k_rano', post: [{ k: 'hrdinka', h: 0.7, x: 8, poza: 'mavani' }, { k: 'sprite', id: 'sova_zdravy', h: 0.55, x: 60 }],
        bub: [{ t: 'Havraní pero a fialový lektvar? Tohle do údolí nepatří!', css: 'right:5%;top:8%', cls: 'vpravo' }], tit2: 'Druhý den ráno. Důkazy jsou v zápisníku.' } } },
  ] },
  odhaleni: { n: 'Odhalení', panely: [
    { bg: 'k_tri_podezreli', tit: 'Mlynář, Myslivec, Medvědice Marta…', post: [{ k: 'sprite', id: 'mlynar', h: 0.42, x: 4, raz: 1 }, { k: 'sprite', id: 'myslivec', h: 0.44, x: 36, raz: 1 }, { k: 'sprite', id: 'medvedice', h: 0.32, x: 66, raz: 1 }] },
    { bg: 'h_vypoved', tit: 'Nikdo z nich to nebyl!', bub: [{ t: 'Bota 46, lektvary, balón, noc u rybníka… M. je někdo CIZÍ!', css: 'left:8%;top:30%' }] },
    { bg: 'k_silueta_cylindr', tit: 'Vysoký pán v cylindru, s havranem na rameni. Přiletěl balónem s pruhy…', zvuk: 'KRÁ!' },
    { bg: 'k_louka_noc', post: [{ k: 'hrdinka', h: 0.7, x: 6 }], stopa: ['kocka', 90, 'right:12%;bottom:12%'], bub: [{ t: 'A ty obří kočičí stopy vedou ke skalám na jihovýchodě. Jdu tam!', css: 'left:34%;top:10%' }] },
  ] },
  tygrik: { n: 'Setkání s tygříkem', panely: [
    { bg: 'k_jeskyne_tygrik', tit: 'V jeskyni pod roztrhaným balónem…', bub: [{ t: 'Neboj se. Já ti neublížím.', css: 'left:6%;bottom:10%' }] },
    { bg: 'k_jeskyne_svetlo', tit: 'Pomaloučku, potichoučku…', post: [{ k: 'hrdinka', h: 0.72, x: 4, poza: 'kleknuti' }, { k: 'tyg', v: 'vydeseny', h: 0.42, x: 58 }] },
    { bg: 'k_jeskyne_svetlo', post: [{ k: 'hrdinka', h: 0.72, x: 4 }, { k: 'tyg', v: 'mluvi', h: 0.62, x: 56 }], bub: [{ t: 'Ty mi rozumíš? Tak od teď jsem {T}! A jsem až z daleké Indie.', css: 'right:4%;top:6%', cls: 'vpravo' }] },
    { bg: 'k_jeskyne_svetlo', post: [{ k: 'hrdinka', h: 0.72, x: 4, poza: 'radost' }, { k: 'tyg', v: 'radost', h: 0.62, x: 56 }], tit2: '{J} a {T} jsou od teď <b>parťáci</b>!' },
  ] },
  utek: { n: 'Útěk Mraka', panely: [
    { bg: 'k_jeskyne_svetlo', tit: '{T} vypráví: Doktor Mortimer Mrak…', post: [{ k: 'img', src: 'komiks/mrak', h: 0.92, x: 52 }], bub: [{ t: 'Vzácná zvířata patří do mého Zvěřince divů! Chi-chi-chi!', css: 'left:4%;top:16%' }] },
    { bg: 'k_balon_mesic', tit: 'Nad údolím se balón roztrhl o skálu. Mrak shazoval bedny s lektvary, aby balón odlehčil… a pak spadl do skal.', zvuk: 'BUM!' },
    { bg: 'k_mlha', tit: '{T} se schoval v jeskyni. Mrak ho každou noc hledal s lucernou…', post: [{ k: 'img', src: 'komiks/mrak_balon', h: 0.62, x: 60, y: 20 }], tit2: 'Když se objevila {J}, dostal strach a uletěl v malém náhradním balónu. Krákor nesl jeho mapu.' },
    { bg: 'k_mlha_hory', post: [{ k: 'hrdinka', h: 0.62, x: 8 }, { k: 'tyg', v: 'mluvi', h: 0.4, x: 44 }], bub: [{ t: 'Opravíme jeho velký balón a poletíme za ním!', css: 'left:4%;top:8%' }], tit2: 'Krákor se ale do údolí vrací krást lesklé věci… a útržek mapy upustil! Pokračování příště!' },
  ] },
  sever: { n: 'Na sever!', panely: [
    { bg: 'k_mlha_hory', tit: 'Záplaty, lana, nový koš… Mrakův balón je opravený!', post: [{ k: 'img', src: 'mapa/balon_opraveny', h: 0.9, x: 40 }, { k: 'hrdinka', h: 0.6, x: 4, poza: 'radost' }] },
    { bg: 'h_vypoved', ikona: 'utrzek', tit: 'Útržek mapy natočený podle kompasu ukazuje na SEVER.' },
    { bg: 'k_utek_balon', tit: 'Někde tam na severu je Mrak. Chce ukrást mláďata sněžné sovy!', zvuk: 'KRÁ!' },
    { bg: 'k_mlha_hory', post: [{ k: 'hrdinka', h: 0.62, x: 8, poza: 'mavani' }, { k: 'tyg', v: 'radost', h: 0.42, x: 46 }], bub: [{ t: 'Sever, čekej na nás!', css: 'left:4%;top:8%' }], tit2: '<b>Konec mapy 1.</b> Příště: Sever – tundra, sobi a sněžné sovy!' },
  ] },
  /* ---------- mapa 2 – Sever (fáze G3): S1–S6 ---------- */
  tundra: { n: 'Přílet do tundry', panely: [
    { bg: 'k_s_vanice', bgZal: 'p_sever', tit: 'Balón klesá do sněhové vánice nad tajgou…', zvuk: 'KRÁ!', tit2: 'Ve sněžení se mihl stín druhého balónu – fialového!' },
    { bg: 'h_tundra', bgZal: 'p_sever', post: [{ k: 'hrdinka', h: 0.66, x: 6 }, { k: 'tyg', v: 'mluvi', h: 0.42, x: 50 }], bub: [{ t: 'Brr, tady je zima! Čuch… Mrak tu byl před námi!', css: 'right:4%;top:6%', cls: 'vpravo' }] },
    { bg: 'h_tundra', bgZal: 'p_sever', tit: 'U kraje tajgy stojí kota pastevců. Z jejího vrcholku stoupá kouř.', post: [{ k: 'sprite', id: 'kota', h: 0.62, x: 30 }] },
    { bg: 'h_tundra', bgZal: 'p_sever', post: [{ k: 'hrdinka', h: 0.66, x: 6, poza: 'mavani' }, { k: 'sprite', id: 'pastevkyne', h: 0.6, x: 62 }], bub: [{ t: 'Haló! Je tu někdo?', css: 'left:4%;top:8%' }],
      tit2: 'Vítej na <b>Severu</b> – v zemi sobů, sněžných sov a polární záře.' },
  ] },
  hnizdo: { n: 'Prázdné hnízdo', panely: [
    { bg: 'k_s_hnizdo_noc', tit: 'Bělka vzpomíná: v noci se u hnízda rozsvítila lucerna a ozvalo se syčení hořáku…' },
    { bg: 'k_silueta_cylindr', tit: 'Vysoký stín v klobouku. Havran mi klovl do křídla – a mláďata byla pryč!', zvuk: 'KRÁ!' },
    { bg: 'k_s_hnizdo_prazdne', mysl: 'vlevo', volba: { otazka: 'Hnízdo je prázdné. Co udělá {J}?', moznosti: [['zapsat', 'Založit v zápisníku nový případ'], ['slib', 'Slíbit Bělce, že mláďata najde']] } },
    { podle: {
      zapsat: { bg: 'h_vypoved', ikona: 'zapisnik', tit: 'Případ: Prázdné hnízdo. Kdo prozradil, kde sovy hnízdí? A kam mláďata odvezl?', tit2: '<b>Pátrání na Severu začíná!</b>' },
      slib: { bg: 'h_tundra', bgZal: 'p_sever', post: [{ k: 'hrdinka', h: 0.66, x: 6 }, { k: 'sprite', id: 'sova_snezna_zdrava', h: 0.42, x: 60 }],
        bub: [{ t: 'Najdu je, Bělko. Slibuju!', css: 'left:4%;top:8%' }], tit2: 'Kdo prozradil, kde sovy hnízdí? <b>Pátrání začíná!</b>' } } },
  ] },
  kradez: { n: 'Krákorova krádež', panely: [
    { bg: 'k_s_stanice_noc', tit: 'Před pár nocemi u polární stanice… Nora spala a okno zůstalo pootevřené.', zvuk: 'KRÁ!' },
    { bg: 'h_stanice', bgZal: 'p_sever', tit: 'Lesklý kompas na deskách! Krákor neodolal a odnesl celou mapu hnízd.', post: [{ k: 'sprite', id: 'polarnice', h: 0.58, x: 58 }],
      bub: [{ t: 'Kde je moje mapa hnízd?!', css: 'left:6%;top:34%' }] },
    { bg: 'k_s_stan_noc', tit: 'Ve fialovém stanu za zátokou…', bub: [{ t: 'Chi-chi-chi! Teď vím, kde hnízdí sněžné sovy!', css: 'left:4%;top:22%' }] },
    { bg: 'h_tundra', bgZal: 'p_sever', post: [{ k: 'hrdinka', h: 0.66, x: 6 }, { k: 'tyg', v: 'mluvi', h: 0.42, x: 50 }], bub: [{ t: 'Nikdo z místních to neprozradil. Byl to Krákor!', css: 'left:4%;top:8%' }],
      tit2: 'Úzké stopy saní a fialové světlo vedou přes zátoku na <b>severovýchod</b>.' },
  ] },
  tabor_s: { n: 'Tábor za zátokou', panely: [
    { bg: 'k_s_tabor_soumrak', tit: 'Za zátokou, pod polární září…', post: [{ k: 'img', src: 'komiks/mrak', h: 0.62, x: 6, sil: 1 }], bub: [{ t: 'Rychle, Krákore, nakládej klece!', css: 'left:28%;top:10%' }] },
    { bg: 'h_led', bgZal: 'p_sever', post: [{ k: 'hrdinka', h: 0.66, x: 6 }, { k: 'tyg', v: 'mluvi', h: 0.42, x: 50 }], bub: [{ t: 'Stůjte, pane Mraku! Ta mláďata patří mámě!', css: 'right:4%;top:6%', cls: 'vpravo' }] },
    { bg: 'k_s_more_balon', tit: 'Mrak se lekl bílého tygříka, skočil do balónu a odletěl. Klece se sovíčaty nechal na sněhu!', zvuk: 'KRÁ!' },
    { bg: 'k_s_stan_noc', post: [{ k: 'tyg', v: 'mluvi', h: 0.42, x: 6 }], bub: [{ t: 'Pííp! Slyšíš? Sovíčata jsou venku! A tady na stolku něco leží…', css: 'left:34%;top:8%' }] },
  ] },
  more: { n: 'Útěk nad mořem', panely: [
    { bg: 'k_s_more_balon', tit: 'Krákor letí za Mrakem nad moře a v zobáku nese útržek mapy…', zvuk: 'KRÁ!' },
    { bg: 'h_more', bgZal: 'p_sever', post: [{ k: 'sprite', id: 'medvedice_ledni', h: 0.5, x: 6 }], bub: [{ t: 'Grrrr!', css: 'left:40%;top:14%' }], tit2: 'Medvědice Ledňa zavrčela, Krákor se lekl – a útržek mu vypadl!' },
    { bg: 'k_s_kra_medvide', mysl: 'vlevo', volba: { otazka: 'Útržek chytilo medvídě na kře – a kra odplouvá! Co udělá {J}?', moznosti: [['skok', 'Doskákat k medvíděti po krách'], ['ledna', 'Zeptat se Ledni, které kry jsou pevné']] } },
    { podle: {
      skok: { bg: 'h_more', bgZal: 'p_sever', post: [{ k: 'hrdinka', h: 0.62, x: 6 }], bub: [{ t: 'Vydrž, medvídě! Už jdu!', css: 'left:4%;top:8%' }], tit2: 'Kry se houpou. Unese jen ta pevná…' },
      ledna: { bg: 'h_more', bgZal: 'p_sever', post: [{ k: 'sprite', id: 'medvedice_ledni', h: 0.5, x: 56 }], bub: [{ t: 'Brumm. Skákej jen na kry, které se nehoupou!', css: 'left:4%;top:8%' }], tit2: 'Medvědice ukazuje cestu po krách.' } } },
  ] },
  zapad: { n: 'Na západ!', panely: [
    { bg: 'k_sever_tabor', bgZal: 'p_sever', tit: 'Tři sovíčata jsou zpátky u mámy Bělky. Mrakův tábor zůstal prázdný.', post: [{ k: 'img', src: 'sever/dom_sova_snezna', h: 0.5, x: 30 }] },
    { bg: 'h_stanice', bgZal: 'p_sever', post: [{ k: 'sprite', id: 'polarnice', h: 0.6, x: 60 }], bub: [{ t: 'Moje mapa hnízd! Teď ji před havrany schovám do bedny.', css: 'left:4%;top:8%' }] },
    { bg: 'k_s_kra_medvide', ikona: 'utrzek', tit: 'Na útržku je nakreslený orel a šipka na ZÁPAD – přes oceán. Mrak letí pro orlí vejce!', zvuk: 'KRÁ!' },
    { bg: 'p_sever', post: [{ k: 'hrdinka', h: 0.62, x: 6, poza: 'mavani' }, { k: 'tyg', v: 'radost', h: 0.42, x: 40 }, { k: 'sprite', id: 'pastevkyne', h: 0.56, x: 70 }], bub: [{ t: 'Díky, Áilo! Saně si nechám – a teď na Západ!', css: 'left:4%;top:8%' }],
      tit2: '<b>Sever je zachráněný!</b> Saně jsou tvoje a na mapě světa se odkryl Západ.' },
  ] },
};

/* komiksy, při kterých hraje napínavá hudba (stopy M., Mrak v mlze, odhalení, útěk) */
const NAPETI = ['stopy', 'balon', 'odhaleni', 'utek', 'hnizdo', 'kradez', 'tabor_s', 'more'];

/* H: { S, ulozit, jmeno(), tygJmeno(), hrdinka(vyska, poza), pozy(), sprite(id), tyg(vyraz, vyska), obr(cesta) → url|null, ikona(k, px), pridejMince(n) } */
export function komiks(H, id = 'balon') {
  const S = H.S, P = STRANKY[id], box = $('komiks');
  box.textContent = ''; box.hidden = false; zvuk('stranka');
  box.dataset.napeti = NAPETI.includes(id) ? '1' : '';   // hra.js podle toho přepne hudbu
  const str = el('div', 'kstrana');
  const txt = t => (t || '').replaceAll('{J}', H.jmeno()).replaceAll('{T}', H.tygJmeno() || 'tygřík');
  const pozy = H.pozy();
  const panely = [];

  const vyplnit = (p, d) => {
    p.textContent = '';
    const url = d.bg && (H.obr(d.bg) || (d.bgZal && H.obr(d.bgZal)));
    p.className = 'kpanel ' + (url ? 'sobr' : 'bezobr ' + (d.bg || ''));
    if (url) p.style.backgroundImage = `url(${url})`;
    const ph = () => p.clientHeight || 300;
    requestAnimationFrame(() => {
      for (const o of d.post || []) {
        const v = Math.round(ph() * o.h); let c;
        if (o.k === 'hrdinka') c = obr(H.hrdinka(v, o.poza && pozy.includes(o.poza) ? o.poza : ''), v);
        else if (o.k === 'tyg') c = obr(H.tyg(o.v, v), v);
        else if (o.k === 'sprite') c = obr(H.sprite(o.id), v);
        else if (o.k === 'img') { c = el('img', 'kpost'); const u = H.obr(o.src); if (u) c.src = u; else if (o.src.startsWith('sever/')) c.style.display = 'none'; else c.className = 'kpost kpostava-m'; c.style.height = v + 'px'; }
        c.style.left = o.x + '%';
        if (o.sil) c.style.filter = 'brightness(0.12) saturate(0)';   // Mrak jen jako silueta
        if (o.y != null) c.style.bottom = o.y + '%';   // výš nad zemí (letící balón)
        if (o.raz) { const w = el('div', 'kraz', 'NEVINNÝ'); w.style.left = o.x + 2 + '%'; p.append(w); }
        p.prepend(c);
      }
    });
    if (d.tit) p.append(el('div', 'ktitulek', txt(d.tit)));
    if (d.tit2) p.append(el('div', 'ktitulek dole', txt(d.tit2)));
    for (const b of d.bub || []) { const e = el('div', 'kbublina ' + (b.cls || ''), txt(b.t)); e.style.cssText = b.css; p.append(e); }
    if (d.zvuk) p.append(el('div', 'kzvuk', d.zvuk));
    if (d.stopa) { const s = kresbaStopy(d.stopa[0], d.stopa[1]); s.classList.add('kstopa'); if (d.stopa[2]) { s.style.cssText += ';position:absolute;' + d.stopa[2]; } p.append(s); if (!d.stopa[2]) p.classList.add('kstred'); }
    if (d.ikona) { const i = H.ikona(d.ikona, 150); i.classList.add('kikona'); p.append(i); }
  };

  for (const d of P.panely) { const p = el('div', 'kpanel'); panely.push([p, d]); str.append(p); }
  const zpet = el('button', 'btn go kzpet', 'Zpět na mapu'); zpet.hidden = true;
  box.append(str, zpet);

  return new Promise(hotovo => {
    const volba = P.panely.find(d => d.volba)?.volba;
    const podleP = panely.find(([, d]) => d.podle);
    const dokresli = v => { if (podleP) { const pp = podleP[1].podle; vyplnit(podleP[0], pp[v] || Object.values(pp)[0]); podleP[0].classList.add('kodhal'); } zpet.hidden = false; };
    for (const [p, d] of panely) if (d.podle) { p.className = 'kpanel cekani'; p.innerHTML = '<div class="kotaznik">?</div>'; }
    panely.forEach(([, d], i) => { const z = { 'KRÁ!': 'krakor', 'BUM!': 'bum', 'ŠUST!': 'sust' }[d.zvuk]; if (z && !d.podle) setTimeout(() => zvuk(z), 250 + i * 500); });
    for (const [p, d] of panely) {
      if (d.podle) continue;
      vyplnit(p, d);
      if (d.volba) {
        const mysl = el('div', 'kmysl' + (d.mysl ? ' ' + d.mysl : ''), `<b>${txt(d.volba.otazka)}</b>`), volby = el('div', 'kvolby');
        mysl.append(volby); p.append(mysl);
        for (const [v, t] of d.volba.moznosti) {
          const b = el('button', 'kvolba', t); b.dataset.v = v;
          b.onclick = () => {
            if (S.p.volby[id]) return;
            S.p.volby[id] = v; H.pridejMince(5); H.ulozit();
            volby.querySelectorAll('.kvolba').forEach(x => { x.disabled = true; x.classList.toggle('kvybrana', x === b); });
            zvuk('mince'); dokresli(v);
          };
          volby.append(b);
        }
        if (S.p.volby[id]) { volby.querySelectorAll('.kvolba').forEach(x => { x.disabled = true; x.classList.toggle('kvybrana', x.dataset.v === S.p.volby[id]); }); dokresli(S.p.volby[id]); }
      }
    }
    if (!volba) setTimeout(() => { zpet.hidden = false; }, 2000);
    if (!S.p.komiksy.includes(id)) { S.p.komiksy.push(id); H.ulozit(); }
    zpet.onclick = () => { zvuk('stranka'); box.hidden = true; box.textContent = ''; hotovo(S.p.volby[id]); };
  });
}
