/* Učivo 4. třídy: banky a generátory úloh podle nastavení z rodičovského panelu.
   Hádanky si odsud berou čísla / slova / otázky, mechaniku si dělají samy. */

export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = a => a[Math.random() * a.length | 0];
export const zamichej = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- matika ---------- */
/* povolene: které operace mechanika umí; vrátí jednu z nich podle nastavení (když žádná nesedí, první povolenou) */
export function operace(nast, povolene) {
  const z = povolene.filter(k => nast.mat[k]);
  return pick(z.length ? z : [povolene[0]]);
}
export const maxNasob = nast => Math.max(3, Math.min(10, +nast.mat.max || 10));

/* a·b nebo (a·b):a – čísla z násobilky podle nastavení */
export function nasobilka(nast, op) {
  const mx = maxNasob(nast), a = rnd(2, mx), b = rnd(2, mx);
  return op === 'deleni' ? { op, a: a * b, b: a, v: b, zn: `${a * b} : ${a} = ${b}` } : { op, a, b, v: a * b, zn: `${a} · ${b} = ${a * b}` };
}
/* sčítání/odčítání v rozsahu (do 100 / 1000 / 10000) */
export function scitani(nast, op, strop) {
  const lim = Math.min(+nast.mat.do || 1000, strop || 1e9);
  const r = lim >= 10000 ? [1000, 4999] : lim >= 1000 ? [100, 499] : [10, 49];
  const x = rnd(...r), y = rnd(...r);
  if (op === 'odcitani') { const a = Math.max(x, y) + rnd(r[0], r[1]), b = Math.min(x, y); return { op, a, b, v: a - b, zn: `${a} − ${b} = ${a - b}` }; }
  return { op, a: x, b: y, v: x + y, zn: `${x} + ${y} = ${x + y}` };
}
export function priklad(nast, povolene = ['nasobeni', 'deleni', 'scitani', 'odcitani']) {
  const op = operace(nast, povolene);
  return op === 'nasobeni' || op === 'deleni' ? nasobilka(nast, op) : scitani(nast, op);
}
export const ZNAK = { nasobeni: '·', deleni: ':', scitani: '+', odcitani: '−' };
/* rušivé (typicky chybné) výsledky */
export function rusive(p, n = 2) {
  const s = new Set(), v = p.v;
  const kand = p.op === 'nasobeni' ? [v + p.a, v - p.a, v + p.b, v - p.b, (p.a + 1) * p.b, v + 1, v - 1]
    : p.op === 'deleni' ? [v + 1, v - 1, v + 2, p.b, v * 2]
    : [v + 10, v - 10, v + 1, v - 1, v + 100, v - 100];
  for (const k of zamichej(kand)) { if (k > 0 && k !== v) s.add(k); if (s.size >= n) break; }
  while (s.size < n) s.add(v + s.size + 2);
  return [...s];
}
export const napovedaMat = p => ({
  nasobeni: `Zkus to po kouskách: ${p.a} + ${p.a} + … (${p.b}krát), nebo násobilka ${p.a} · ${p.b}.`,
  deleni: `Kolikrát se ${p.b} vejde do ${p.a}? Pomůže násobilka ${p.b}.`,
  scitani: 'Sečti zvlášť jednotky, desítky a stovky – a nezapomeň přenést, co přeteče.',
  odcitani: 'Odečítej odzadu: jednotky, desítky, stovky. Když nestačí, půjč si od vedlejšího místa.',
}[p.op]);

/* ---------- čeština: vyjmenovaná slova ---------- */
const CJ = {
  B: ['Ježek b[y]dlí pod starým pařezem.', 'Na pasece b[y]l malý zajíček.', 'Liška má b[í]lou špičku ocasu.', 'Ježek je b[y]strý a mrštný.', 'Kob[y]la se pase na louce.', 'Zajíc má b[ý]t opatrný.', 'Na stromě b[i]je datel do kůry.'],
  L: ['L[i]ška se schovala v noře.', 'Na zemi leží suché l[i]stí.', 'Potok kl[i]dně pl[y]ne lesem.', 'Ježek usl[y]šel šustění.', 'Sl[i]mák leze po listu.', 'Na louce rostou l[i]lie.'],
  M: ['Ml[y]nář mele mouku.', 'Pod kořenem se skrývá m[y]š.', 'Ježek rád jí hm[y]z.', 'Ten ježek je moc m[i]lý.', 'Hlem[ý]žď nese svůj domeček.', 'Sova se nikdy nem[ý]lí.', 'Bobr si m[y]je tlapky.'],
  P: ['Netop[ý]r létá v noci.', 'Včela sbírá p[y]l.', 'Mravenci p[i]lně pracují.', 'Srnka má malá kop[y]tka.', 'Ježek p[í]chá bodlinami.', 'Kachna se čepýří a p[y]šně plave.', 'Zajíc p[i]je z potoka.'],
  S: ['S[ý]kora sedí na větvi.', 'S[y]sel si dělá zásoby.', 'Foukal s[i]lný vítr.', 'Had s[y]čí v trávě.', 'Venku je s[y]chravo.', 'Myška si dala s[ý]r.'],
  V: ['V[y]dra plave v potoce.', 'Smrk je v[y]soký strom.', 'Ježek je malé zv[í]ře.', 'Z vajíčka se v[y]líhlo mládě.', 'Sova v[i]dí i ve tmě.', 'V[ý]r houká v lese.', 'Ve v[í]ru se točí listí.'],
  Z: ['Ještěrka má rychlý jaz[y]k.', 'Venku je z[i]ma.', 'Ježek v z[i]mě spí.', 'Brz[y] ráno zpívají ptáci.', 'Na jaz[y]ku mě štípe kopřiva.'],
};

/* rozloží větu s [x] na: před slovem, slovo před mezerou, správné písmeno, slovo za mezerou, za slovem */
function rozloz(veta) {
  const i = veta.indexOf('['), j = veta.indexOf(']');
  const spr = veta.slice(i + 1, j);
  let a = i; while (a > 0 && /[\p{L}]/u.test(veta[a - 1])) a--;
  let b = j + 1; while (b < veta.length && /[\p{L}]/u.test(veta[b])) b++;
  const rest = s => s.replace(/\[(.)\]/g, '$1');
  return { pred: rest(veta.slice(0, a)), zac: veta.slice(a, i), spr, kon: rest(veta.slice(j + 1, b)), za: rest(veta.slice(b)) };
}
const PAR = { i: 'y', y: 'i', í: 'ý', ý: 'í' };
/* n vět s vyjmenovanými slovy podle nastavení, každé {pred, zac, spr, kon, za, slovo, spatne} */
export function vyjmenovana(nast, n = 3) {
  const pis = Object.keys(nast.cj).filter(k => nast.cj[k]);
  const pool = (pis.length ? pis : ['B']).flatMap(k => CJ[k]);
  return zamichej(pool).slice(0, n).map(v => {
    const r = rozloz(v);
    return { ...r, veta: v, slovo: r.zac + r.spr + r.kon, spatne: r.zac + PAR[r.spr] + r.kon };
  });
}

/* ---------- přírodověda ---------- */
/* o[0] je správně */
export const PR = [
  { t: 'les', q: 'Čím se ježek nejčastěji živí?', o: ['Hmyzem a žížalami', 'Šiškami', 'Trávou'], n: 'Ježek je hmyzožravec.' },
  { t: 'les', q: 'Co dělá ježek v zimě?', o: ['Spí zimním spánkem', 'Odlétá na jih', 'Staví si hnízdo v koruně'], n: 'Na zimu si ježek najde pelíšek v listí.' },
  { t: 'les', q: 'Ježek je…', o: ['savec', 'pták', 'plaz'], n: 'Mláďata ježka pijí mléko.' },
  { t: 'les', q: 'Který strom je jehličnatý?', o: ['Smrk', 'Dub', 'Buk'], n: 'Jehličnaté stromy mají místo listů jehlice.' },
  { t: 'les', q: 'Jak se jmenuje mládě srny?', o: ['Srnče', 'Hříbě', 'Tele'], n: 'Hříbě je mládě koně, tele krávy.' },
  { t: 'les', q: 'Které zvíře je aktivní hlavně v noci?', o: ['Sova', 'Motýl', 'Včela'], n: 'Sova má velké oči a vidí i ve tmě.' },
  { t: 'les', q: 'Co z toho je houba?', o: ['Hřib', 'Kapradí', 'Mech'], n: 'Kapradí i mech jsou rostliny.' },
  { t: 'louka', q: 'Kdo opyluje květy na louce?', o: ['Včely', 'Krtci', 'Slimáci'], n: 'Včely přenášejí pyl z květu na květ.' },
  { t: 'louka', q: 'Která rostlina roste na louce?', o: ['Pampeliška', 'Leknín', 'Smrk'], n: 'Leknín roste ve vodě, smrk v lese.' },
  { t: 'louka', q: 'Kdo si hrabe chodbičky pod loukou?', o: ['Krtek', 'Kos', 'Kapr'], n: 'Krtek žije pod zemí a dělá krtince.' },
  { t: 'voda', q: 'Kdo dýchá žábrami?', o: ['Kapr', 'Kachna', 'Vydra'], n: 'Ryby dýchají žábrami pod vodou.' },
  { t: 'voda', q: 'Co je pulec?', o: ['Mládě žáby', 'Druh ryby', 'Vodní brouk'], n: 'Z pulce vyroste žába.' },
  { t: 'voda', q: 'Které zvíře si staví hráze z větví?', o: ['Bobr', 'Kachna', 'Volavka'], n: 'Bobr hlodá stromy svými silnými zuby.' },
];

/* diagnóza: otázka k danému zvířeti, odpověď = věc, kterou hráč přetáhne na pacienta. o[0] je správně. */
export const DIAG = {
  jezek: [
    { t: 'les', q: 'Bodlinku bolí bříško. Někdo mu dal misku mléka! Co ježkovi opravdu chutná?', o: ['Brouci a žížaly', 'Mléko a rohlík', 'Šišky'], n: 'Ježek je hmyzožravec. Mléko mu dělá bolení bříška.' },
    { t: 'les', q: 'Bodlinka je slabý a venku začíná zima. Co mu pomůže nejvíc?', o: ['Pelíšek ze suchého listí', 'Studená voda', 'Hnízdo na stromě'], n: 'Ježek v zimě spí zimním spánkem v listí.' },
    { t: 'les', q: 'Bodlinka se nemůže zachumlat. Kdo je ježek?', o: ['Savec – mláďata pijí mléko', 'Pták – snáší vejce', 'Plaz – má šupiny'], n: 'Ježek je savec, má srst a bodliny.' },
  ],
  sova: [
    { t: 'les', q: 'Sova Moudrá je nachlazená a celou noc nemohla lovit. Čím se sova živí?', o: ['Myšmi', 'Trávou', 'Jahodami'], n: 'Sova je dravý pták, loví hlavně myši.' },
    { t: 'les', q: 'Sova přes den nevidí dobře na lék. Kdy je sova vzhůru?', o: ['V noci', 'Jen v poledne', 'Jen v zimě'], n: 'Sova je noční pták, vidí i ve tmě.' },
    { t: 'les', q: 'Sově je zima. Čím má sova pokryté tělo?', o: ['Peřím', 'Srstí', 'Šupinami'], n: 'Ptáci mají peří.' },
  ],
};
DIAG.tygrik = [
  { t: 'les', q: 'Tygřík má hlad a bolí ho bříško z cizích lektvarů. Co mu dáš k jídlu?', o: ['Maso – tygr je masožravec', 'Čokoládu', 'Trávu a seno'], n: 'Tygr je šelma a masožravec. Čokoláda je pro kočkovité šelmy jedovatá.' },
  { t: 'les', q: 'Tygřík má v tlapce trn a kulhá. Co uděláš nejdřív?', o: ['Opatrně vytáhnu trn a ranku umyju', 'Nechám ho běhat', 'Namažu ji čokoládou'], n: 'Ranku je potřeba vyčistit, aby se nezanítila.' },
  { t: 'les', q: 'Tygřík se klepe zimou. Odkud tygři pocházejí?', o: ['Z Asie – například z Indie', 'Z Antarktidy', 'Z našeho lesa'], n: 'Tygři žijí v Asii. Bílý tygr je vzácná barevná varianta tygra indického.' },
];
export function diagnoza(nast, zvire) {
  const b = DIAG[zvire] || [];
  if (zvire === 'tygrik') return pick(b);
  const temata = Object.keys(nast.pr).filter(k => nast.pr[k]);
  const pr = PR.filter(x => (temata.length ? temata : ['les']).includes(x.t));
  return pick(b.length && Math.random() < 0.75 ? b : pr.length ? pr : PR);
}

/* stopy a potrava – zvířata, která se dají kreslit kódem (stopa = tvar v kresby, potrava = text) */
export const ZVIRATA = [
  { id: 'jezek', nazev: 'ježek', t: 'les', potrava: 'brouci a žížaly' },
  { id: 'zajic', nazev: 'zajíc', t: 'louka', potrava: 'tráva a mrkev' },
  { id: 'bobr', nazev: 'bobr', t: 'voda', potrava: 'kůra a větvičky' },
  { id: 'sova', nazev: 'sova', t: 'les', potrava: 'myši' },
  { id: 'jezevec', nazev: 'jezevec', t: 'les', potrava: 'žížaly a kořínky' },
  { id: 'medved', sp: 'medvedice', nazev: 'medvěd', t: 'les', potrava: 'plody a med' },
];
export function stopyKolo(nast, n = 3) {
  const t = Object.keys(nast.pr).filter(k => nast.pr[k]);
  let z = ZVIRATA.filter(x => t.includes(x.t));
  if (z.length < n) z = ZVIRATA;
  return zamichej(z).slice(0, n);
}
