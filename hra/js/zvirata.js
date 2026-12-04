/* Rejstřík zvířat – jedno místo pro Knihu zvířat, domovy na mapě, návštěvy a hádanky (přiřazování, třídění).
   Funguje pro všechny mapy: zvíře má `oblast` a domov `domov.mapa`; nová oblast jen přidá záznamy.
   pole Knihy: text = co se zapíše; zdroj = čím se políčko vyplní (cteni = knihovna, domov = návštěva domova,
   stopy = hádanka se stopami, trideni = hádanka třídění). */

export const POLE = {
  jidlo: { n: 'Co jí', ik: '🍽️', zdroj: 'cteni', kde: 'Přečti si o mně v knihovně.' },
  domov: { n: 'Kde bydlí', ik: '🏠', zdroj: 'domov', kde: 'Navštiv můj domov na mapě.' },
  stopa: { n: 'Stopa', ik: '🐾', zdroj: 'stopy', kde: 'Najdi mou stopu v hádance se stopami.' },
  mlade: { n: 'Mládě', ik: '🍼', zdroj: 'cteni', kde: 'Přečti si o mně v knihovně.' },
  zima: { n: 'V zimě', ik: '❄️', zdroj: 'cteni', kde: 'Přečti si o mně v knihovně.' },
  aktivni: { n: 'Kdy je vzhůru', ik: '🌗', zdroj: 'cteni', kde: 'Přečti si o mně v knihovně.' },
  puvod: { n: 'Odkud pochází', ik: '🌍', zdroj: 'cteni', kde: 'Přečti si o mně v knihovně.' },
  zajimavost: { n: 'Zajímavost', ik: '💡', zdroj: 'domov', kde: 'Zastav se u mě doma, něco ti prozradím.' },
  trida: { n: 'Skupina', ik: '🏷️', zdroj: 'trideni', kde: 'Zatřiď mě ve hře Savci, ptáci, plazi.' },
};
export const TRIDY = {
  savec: { n: 'savec', mn: 'Savci', znak: 'srst, mláďata pijí mléko', em: '🐾', barva: '#d9862a' },
  ptak: { n: 'pták', mn: 'Ptáci', znak: 'peří, zobák, snáší vejce', em: '🪶', barva: '#4a90d9' },
  plaz: { n: 'plaz', mn: 'Plazi', znak: 'suchá kůže se šupinami', em: '🦎', barva: '#5aa04a' },
  obojzivelnik: { n: 'obojživelník', mn: 'Obojživelníci', znak: 'vlhká holá kůže, mládě žije ve vodě', em: '💧', barva: '#2fa39a' },
  ryba: { n: 'ryba', mn: 'Ryby', znak: 'šupiny, ploutve, dýchá žábrami', em: '🐟', barva: '#5d7fc4' },
};
export const STRAVA = {
  bylozravec: { n: 'býložravec', znak: 'jí rostliny' },
  masozravec: { n: 'masožravec', znak: 'jí jiná zvířata' },
  vsezravec: { n: 'všežravec', znak: 'jí rostliny i živočichy' },
  hmyzozravec: { n: 'hmyzožravec', znak: 'jí hmyz, červy a plže' },
};
export const AKTIVNI = { den: '☀️ ve dne', noc: '🌙 v noci', soumrak: '🌒 za soumraku a v noci' };

/* zvíře s Knihou zvířat (stránka) ------------------------------------------------------------------------ */
export const ZVIRATA = {
  jezek: { n: 'Ježek', kr: { jidlo: 'žížaly a brouci', domov: 'hnízdo z listí pod keřem' }, jmeno: 'Bodlinka', rod: 'm', sp: 'jezek_zdravy', em: '🦔', oblast: 'udoli', trida: 'savec', strava: 'hmyzozravec', prostredi: 'les',
    hotovo: S => !!S.q.jezek, nocni: true,
    pole: { jidlo: 'žížaly, slimáci a brouci (mléko mu škodí)', domov: 'hnízdo ze suchého listí pod keřem', stopa: 'jezek',
      mlade: 'ježčata – rodí se s měkkými bílými bodlinkami', zima: 'zimní spánek v hnízdě z listí', aktivni: 'noc', puvod: 'Evropa – žije i u nás',
      zajimavost: 'Na zádech má asi 6 000 bodlin.' },
    domov: { mapa: 'udoli', x: 4, y: 17, zx: 5, zy: 17, obr: 'dom_jezek', typ: 'hnízdo z listí', sloveso: 'si postavil' },
    stripky: [
      { id: 'd_jezek1', ik: '🦇', t: 'Bodlinka: „Když v noci lovím brouky, slýchám nad lesem velká křídla. Krákor létá každou noc k rybníku.“' },
      { id: 'd_jezek2', ik: '🧤', kdy: S => !!S.p.odhaleno, t: 'Bodlinka: „U rozbité bedny ležela černá rukavice. Voněla lektvarem – stejně jako ta zrníčka.“' },
      { id: 'd_jezek3', ik: '🧭', kdy: S => !!S.p.mapa1, t: 'Bodlinka: „Krákor odletěl tam, kde v zimě nikdy neroztaje sníh. Prý na sever.“' }],
    ukoly: [
      { typ: 'prines', vec: 'slama', n: 1, t: 'Na zimu si potřebuju vystlat hnízdo. Přineseš mi otep slámy?', dik: 'Je to měkoučké! Tady máš heřmánek z mé zahrádky.', odmena: { bylinka: 2 } },
      { typ: 'hadanka', h: 'priradit', rezim: 'potrava', t: 'Lidé ježkům nosí mléko a jablka, ale to nám nedělá dobře. Pomůžeš mi zjistit, co kdo z nás opravdu jí?', odmena: { mince: 3 } }],
    darky: [['bylinka', 1], ['mince', 2], ['jitrocel', 1]],
    prevence: [
      { q: 'Bodlinka je hubený a bolí ho bříško. Někdo mu na zahradě nechává misku mléka. Co mu dáš místo mléka?', o: ['Misku čisté vody', 'Ještě víc mléka', 'Sladkou limonádu'], n: 'Ježci mléko nesnesou. Napít se potřebují čisté vody.' },
      { q: 'Bodlinka se zamotal do síťky na zahradě. Jak tomu příště předejdeme?', o: ['Uklidíme síťky a provázky ze zahrady', 'Dáme mu sladkosti', 'Zavřeme ho do krabice'], n: 'Síťky a provázky jsou pro ježky past. Uklizená zahrada je bezpečná.' }] },

  bobr: { n: 'Bobr', kr: { jidlo: 'kůra a větvičky', domov: 'hrad z větví u vody' }, jmeno: 'Bořek', rod: 'm', sp: 'bobr', em: '🦫', oblast: 'udoli', trida: 'savec', strava: 'bylozravec', prostredi: 'voda',
    hotovo: S => S.q.bobr === 2,
    pole: { jidlo: 'kůra, větvičky a vodní rostliny', domov: 'hrad z větví a bahna u vody, vchod má pod vodou', stopa: 'bobr',
      mlade: 'bobříci', zima: 'nespí, jí zásoby větví schované pod ledem', aktivni: 'soumrak', puvod: 'Evropa – žije u našich řek',
      zajimavost: 'Zuby mu rostou celý život, proto pořád hlodá.' },
    domov: { mapa: 'udoli', x: 27, y: 22, zx: 27, zy: 23, obr: 'dom_bobr', typ: 'bobří hrad', sloveso: 'si postavil' },
    stripky: [
      { id: 'd_bobr1', ik: '🧪', t: 'Bořek: „Při stavění hráze jsem v bahně našel fialovou lahvičku. Sama by do řeky nespadla.“' },
      { id: 'd_bobr2', ik: '🧺', kdy: S => !!S.p.odhaleno, t: 'Bořek: „Do řeky spadl kus koše z vrbového proutí. Takový koš mívají balóny.“' }],
    ukoly: [
      { typ: 'prines', vec: 'drevo', n: 2, t: 'Voda mi podemlela hráz. Přineseš mi 2 polínka?', dik: 'Hráz drží jako přibitá! Tady máš mince, co jsem vylovil z řeky.', odmena: { mince: 4 } },
      { typ: 'hadanka', h: 'trideni', t: 'U řeky se hádá kachna, žába a užovka, kdo je kdo. Rozsoudíš je?', odmena: { mince: 3 } }],
    darky: [['drevo', 2], ['mince', 2]],
    prevence: [
      { q: 'Bořka bolí zuby – jsou moc dlouhé. Co mu pomůže?', o: ['Okusovat větve a kůru', 'Měkký chleba', 'Sladkosti'], n: 'Bobrovi zuby rostou celý život. Hlodáním dřeva se obrušují.' },
      { q: 'V řece plave plastová taška a Bořek se do ní zamotal. Jak tomu předejdeme?', o: ['Odpadky nevyhazujeme do přírody', 'Hodíme do řeky víc tašek', 'Bobra vytáhneme na souš navždy'], n: 'Odpadky ve vodě zvířatům ubližují. Patří do koše.' }] },

  zajic: { n: 'Zajíc', kr: { jidlo: 'tráva a jetel', domov: 'pelech v trávě' }, jmeno: 'Ušák', rod: 'm', sp: 'zajic', em: '🐇', oblast: 'udoli', trida: 'savec', strava: 'bylozravec', prostredi: 'louka',
    hotovo: S => S.q.zajic === 2 && S.p.komiksy.includes('stopy'),
    pole: { jidlo: 'tráva, jetel a byliny, v zimě kůra', domov: 'pelech – mělký důlek v trávě, noru nemá', stopa: 'zajic',
      mlade: 'zajíčata – rodí se osrstěná a s otevřenýma očima', zima: 'nespí, okusuje kůru', aktivni: 'soumrak', puvod: 'Evropa – žije na našich polích a loukách',
      zajimavost: 'Když utíká, běží až 70 km/h a kličkuje.' },
    domov: { mapa: 'udoli', x: 16, y: 9, zx: 16, zy: 10, obr: 'dom_zajic', typ: 'pelech', sloveso: 'si vyhrabal' },
    stripky: [
      { id: 'd_zajic1', ik: '🐾', kdy: S => !S.tyg, t: 'Ušák: „Ty velké kočičí stopy jsou čím dál menší. Vedou k jihovýchodu, ke skalám.“' },
      { id: 'd_zajic2', ik: '🗺️', kdy: S => !!S.tyg, t: 'Ušák: „Mrak si v mlze něco kreslil do mapy. Slyšel jsem, jak si mumlá: Sever… sněžné sovy…“' }],
    ukoly: [
      { typ: 'prines', vec: 'jitrocel', n: 2, t: 'Jitrocel je moje nejoblíbenější bylinka. Přineseš mi dva?', dik: 'Mňam! Tady máš, co jsem našel v trávě.', odmena: { mince: 3 } },
      { typ: 'hadanka', h: 'priradit', rezim: 'stopa', t: 'Na louce je v blátě spousta stop. Pomůžeš mi zjistit, čí jsou?', odmena: { mince: 3 } }],
    darky: [['jitrocel', 1], ['mince', 2]],
    prevence: [
      { q: 'Ušáka bolí bříško. Někdo mu na louku vysypal starý chleba. Co mu prospěje?', o: ['Čerstvá tráva a byliny', 'Chleba a rohlíky', 'Sušenky'], n: 'Zajíci jedí trávu a byliny. Pečivo jim škodí.' },
      { q: 'Zajíčata se schovávají v trávě a máma odběhla. Co uděláš, když je najdeš?', o: ['Nechám je být, máma se vrátí', 'Odnesu je domů', 'Budu je hladit'], n: 'Zajíčata máma nechává o samotě schválně. Nesahat a odejít!' }] },

  veverka: { n: 'Veverka', kr: { jidlo: 'oříšky a semena', domov: 'hnízdo v koruně stromu' }, jmeno: 'Oříška', rod: 'f', sp: 'veverka', spK: 'veverka_sama', em: '🐿️', oblast: 'udoli', trida: 'savec', strava: 'bylozravec', prostredi: 'les',
    hotovo: S => S.q.veverka === 2, zustava: true,   // stánek zůstává na svém místě
    pole: { jidlo: 'semena ze šišek, oříšky, žaludy a houby', domov: 'kulaté hnízdo z větviček v koruně stromu', stopa: 'veverka',
      mlade: 'veveřata', zima: 'nespí, jí zásoby schované na podzim', aktivni: 'den', puvod: 'Evropa – žije v našich lesích a parcích',
      zajimavost: 'Zapomenuté oříšky vyklíčí – veverka tak sází nové stromy.' },
    domov: { mapa: 'udoli', x: 26, y: 10, obr: 'dom_veverka', typ: 'hnízdo v koruně', sloveso: 'si upletla' },
    stripky: [
      { id: 'd_veverka1', ik: '🪙', kdy: S => !!S.p.odhaleno, t: 'Oříška: „Ty cizí mince od pána v cylindru jsem prohlédla. Je na nich napsáno INDIA!“' },
      { id: 'd_veverka2', ik: '🎈', kdy: S => !!S.tyg, t: 'Oříška: „Náhradní balón pana Mraka byl malinký. S tygrem by neunesl ani klec.“' }],
    ukoly: [
      { typ: 'hadanka', h: 'trideni', rezim: 'strava', t: 'Zákazníci se mě ptají, kdo jí rostliny a kdo maso. Pomůžeš mi je roztřídit?', odmena: { mince: 4 } },
      { typ: 'hadanka', h: 'priradit', rezim: 'domov', t: 'Píšu pozvánky na hostinu, ale pletou se mi adresy. Kdo kde bydlí?', odmena: { mince: 3 } }],
    darky: [['mince', 3], ['jablko', 1]],
    prevence: [
      { q: 'Oříška je unavená a hladová. Co jí v zimě dát do krmítka?', o: ['Nesolené lískové a vlašské ořechy', 'Solené arašídy', 'Čokoládu'], n: 'Veverkám se dávají nesolené ořechy. Sůl a čokoláda jim škodí.' }] },

  sova: { n: 'Sova', kr: { jidlo: 'myši a hraboši', domov: 'dutina ve stromě' }, jmeno: 'Moudrá', rod: 'f', sp: 'sova_zdravy', em: '🦉', oblast: 'udoli', trida: 'ptak', strava: 'masozravec', prostredi: 'les',
    hotovo: S => !!S.q.sova, nocni: true,
    pole: { jidlo: 'myši a hraboši', domov: 'dutina ve starém stromě', stopa: 'sova',
      mlade: 'sovíčata – líhnou se z vajec', zima: 'nespí, loví i v zimě', aktivni: 'noc', puvod: 'Evropa – žije v našich lesích',
      zajimavost: 'Hlavu otočí skoro dozadu a létá úplně potichu.' },
    domov: { mapa: 'udoli', x: 35, y: 17, zx: 36, zy: 17, obr: 'dom_sova', typ: 'dutina ve stromě', sloveso: 'si našla' },
    stripky: [
      { id: 'd_sova1', ik: '✨', t: 'Moudrá: „Z výšky vidím celé údolí. Krákor schovává lesklé věci na střechu mlýna.“' },
      { id: 'd_sova2', ik: '❄️', kdy: S => !!S.p.mapa1, t: 'Moudrá: „Na severu žijí moje sestřenice, sněžné sovy. Bojím se o jejich mláďata.“' }],
    ukoly: [
      { typ: 'hadanka', h: 'priradit', rezim: 'potrava', t: 'Učím sovíčata, kdo co loví a jí. Pomůžeš mi s úkolem pro ně?', odmena: { mince: 3 } },
      { typ: 'hadanka', h: 'trideni', t: 'Sovíčata si myslí, že netopýr je pták. Kdo má pravdu?', odmena: { mince: 3 } }],
    darky: [['mince', 2], ['bylinka', 1]],
    prevence: [
      { q: 'Moudrá je slabá. Snědla myš, která byla otrávená jedem na hlodavce. Jak tomu předejít?', o: ['Nedávat jed na myši – myši chytí sovy a kočky', 'Dát víc jedu', 'Zavřít sovu do klece'], n: 'Otrávená myš otráví i sovu. Sovy jsou nejlepší lovci myší.' }] },

  jezevec: { n: 'Jezevec', kr: { jidlo: 'žížaly, kořínky, plody', domov: 'nora s mnoha vchody' }, jmeno: 'Bručoun', rod: 'm', sp: 'jezevec', em: '🦡', oblast: 'udoli', trida: 'savec', strava: 'vsezravec', prostredi: 'les',
    hotovo: S => !!S.q.jezevec, nocni: true,
    pole: { jidlo: 'žížaly, kořínky, plody a houby', domov: 'nora s mnoha chodbami a několika vchody', stopa: 'jezevec',
      mlade: 'jezevčata', zima: 'hodně spí v noře, ale opravdovým zimním spánkem nespí', aktivni: 'noc', puvod: 'Evropa – žije v našich lesích',
      zajimavost: 'Je velmi čistotný – stelivo z nory pravidelně vynáší a větrá.' },
    domov: { mapa: 'udoli', x: 24, y: 20, zx: 24, zy: 21, obr: 'dom_jezevec', typ: 'nora', sloveso: 'si vyhrabal' },
    stripky: [
      { id: 'd_jezevec1', ik: '🏮', t: 'Bručoun: „Ta cizí lucerna u rybníka svítila fialově. Takové světlo v údolí nikdo nemá.“' },
      { id: 'd_jezevec2', ik: '🕳️', kdy: S => !!S.tyg, t: 'Bručoun: „Mrak hledal tygříka i v mé noře. Jenže vchod je pro něj moc malý!“' }],
    ukoly: [
      { typ: 'prines', vec: 'slama', n: 1, t: 'Vyměňuju stelivo v noře. Přineseš mi otep suché slámy?', dik: 'Hned se mi líp spí! Při hrabání jsem našel tyhle kameny.', odmena: { kamen: 2, mince: 2 } },
      { typ: 'hadanka', h: 'priradit', rezim: 'domov', t: 'Kamarádi z lesa se ptají, kdo kde bydlí. Pomůžeš mi jim to ukázat?', odmena: { mince: 3 } }],
    darky: [['kamen', 2], ['mince', 2]],
    prevence: [
      { q: 'Bručoun kýchá. V noře má vlhkou plesnivou trávu. Co mu poradíš?', o: ['Vyměnit stelivo za suchou trávu', 'Nechat to tak', 'Zalít noru vodou'], n: 'Jezevec si stelivo vynáší ven a nosí nové, suché.' }] },

  netopyr: { n: 'Netopýr', kr: { jidlo: 'komáři a můry', domov: 'půda, jeskyně, budka' }, jmeno: 'Pípa', rod: 'm', sp: 'netopyr', em: '🦇', oblast: 'udoli', trida: 'savec', strava: 'hmyzozravec', prostredi: 'les',
    hotovo: S => !!S.q.netopyr, nocni: true,
    pole: { jidlo: 'komáři, můry a jiný hmyz', domov: 'půdy, jeskyně, dutiny stromů a budky', stopa: null,
      mlade: 'netopýřata – máma je nosí na sobě', zima: 'zimní spánek v jeskyni, visí hlavou dolů', aktivni: 'noc', puvod: 'Evropa – žije i u nás',
      zajimavost: 'Je to jediný savec, který opravdu létá. Za noc sní stovky komárů.' },
    domov: { mapa: 'udoli', x: 32, y: 11, zx: 33, zy: 11, obr: 'dom_netopyr', typ: 'netopýří budka', sloveso: 'se nastěhoval do' },
    stripky: [
      { id: 'd_netopyr1', ik: '🔊', kdy: S => !!S.tyg, t: 'Pípa: „Slyším ozvěnou i vysoko na nebi. Mrakův balón vrzal a letěl na sever.“' },
      { id: 'd_netopyr2', ik: '🧪', t: 'Pípa: „Komáři se rybníku vyhýbají. Voda tam voní po lektvarech – někdo do ní něco vylil.“' }],
    ukoly: [
      { typ: 'hadanka', h: 'trideni', t: 'Ptáci mi nevěří, že jsem savec. Pomůžeš mi to vysvětlit?', odmena: { mince: 3 } },
      { typ: 'hadanka', h: 'priradit', rezim: 'potrava', t: 'Noční kamarádi mají hlad. Kdo co jí?', odmena: { mince: 3 } }],
    darky: [['mince', 2]],
    prevence: [
      { q: 'Pípa je zesláblý. V zimě ho v jeskyni vzbudili lidé s baterkou. Jak netopýry chránit?', o: ['V zimě je nerušit – spí zimním spánkem', 'Budit je a krmit', 'Svítit na ně baterkou'], n: 'Každé probuzení stojí netopýra spoustu sil. Zimující netopýry nerušíme.' }] },

  liska: { n: 'Liška', kr: { jidlo: 'myši a bobule', domov: 'doupě v zemi' }, rod: 'f', sp: 'liska', em: '🦊', oblast: 'udoli', trida: 'savec', strava: 'vsezravec', prostredi: 'les',
    pole: { jidlo: 'myši, hmyz, ale i plody a bobule', domov: 'doupě (nora)', stopa: 'liska', mlade: 'lišťata', zima: 'nespí',
      aktivni: 'soumrak', puvod: 'Evropa – žije i u nás', zajimavost: 'Myš uslyší i pod sněhem.' } },
  havran: { n: 'Havran', kr: { jidlo: 'semena a červi', domov: 'hnízda v korunách, v hejnu' }, rod: 'm', sp: 'krakor', em: '🐦‍⬛', oblast: 'udoli', trida: 'ptak', strava: 'vsezravec', prostredi: 'louka',
    pole: { jidlo: 'semena, červi a brouci', domov: 'hnízda vysoko v korunách stromů, v hejnech', stopa: null, mlade: 'havraňata',
      zima: 'na zimu k nám přilétají havrani ze severu a východu', aktivni: 'den', puvod: 'Evropa a Asie', zajimavost: 'Pamatuje si lidské tváře.' } },
  medved: { n: 'Medvěd hnědý', kr: { jidlo: 'plody, med, kořínky', domov: 'doupě v jeskyni' }, rod: 'm', sp: 'medvedice', em: '🐻', oblast: 'udoli', trida: 'savec', strava: 'vsezravec', prostredi: 'les',
    pole: { jidlo: 'plody, kořínky, med, hmyz i ryby', domov: 'doupě v jeskyni nebo pod vyvráceným stromem', stopa: 'medved',
      mlade: 'medvíďata – rodí se v zimě v doupěti, malá a slepá', zima: 'zimní klid v doupěti', aktivni: 'soumrak', puvod: 'Evropa – u nás vzácně v Beskydech',
      zajimavost: 'Je to největší šelma, která žije v Česku.' } },
  /* ---------- Sever (fáze G) ---------- */
  sob: { n: 'Sob', kr: { jidlo: 'lišejník a mech', domov: 'stádo v tundře' }, jmeno: 'Paroháček', rod: 'm', sp: 'sob', em: '🦌', oblast: 'sever', trida: 'savec', strava: 'bylozravec', prostredi: 'tundra',
    pole: { jidlo: 'lišejník (sobí mech), který vyhrabe kopyty zpod sněhu; v létě tráva a lístky', domov: 'putuje ve stádech po tundře a tajze', stopa: 'sob',
      mlade: 'sobí tele – za hodinu po narození už běhá', zima: 'nespí; má hustou srst, která drží teplo jako peřina', aktivni: 'den', puvod: 'Sever – Laponsko, Arktida (Evropa, Asie, Amerika)',
      zajimavost: 'Paroží mají samci i samice – jako jediní z jelenů.' } },
  liska_polarni: { n: 'Polární liška', kr: { jidlo: 'lumíci a ptačí vejce', domov: 'nora ve sněhu' }, jmeno: 'Jinovatka', rod: 'f', sp: 'liska_polarni', em: '🦊', oblast: 'sever', trida: 'savec', strava: 'masozravec', prostredi: 'tundra',
    hotovo: S => S.sev?.liska >= 2,
    pole: { jidlo: 'lumíci, ptáci a vejce; v zimě jde za ledním medvědem a dojídá zbytky', domov: 'nora ve svahu, má mnoho chodeb', stopa: 'liska',
      mlade: 'lišťata – narodí se jich i deset najednou', zima: 'nespí; v zimě má srst bílou, v létě hnědou', aktivni: 'den', puvod: 'Sever – Arktida',
      zajimavost: 'Srstnaté má i chodidla tlapek, aby jí nemrzly.' },
    domov: { mapa: 'sever', x: 24, y: 16, zx: 23, zy: 16, obr: 'dom_liska_polarni', typ: 'nora ve sněhu', sloveso: 'si vyhrabala' },
    stripky: [
      { id: 'd_jinovatka1', ik: '🎈', t: 'Jinovatka: „Ten pruhovaný balón přistál v noci za zátokou. Muž v cylindru tam postavil stan a zapálil lucernu.“' },
      { id: 'd_jinovatka2', ik: '🧭', kdy: S => !!S.sev?.utrzek, t: 'Jinovatka: „Krákor odletěl k západu slunce. Tam, kde začíná velký oceán.“' }],
    ukoly: [
      { typ: 'prines', vec: 'lisejnik', n: 2, t: 'Lumíci mají v zimě hlad. Přineseš jim dvě hrsti lišejníku k noře?', dik: 'Lumíci jsou spokojení! Tady máš mince, co jsem našla u stanu.', odmena: { mince: 3 } },
      { typ: 'hadanka', h: 'priradit', rezim: 'potrava', t: 'Mláďata se ptají, kdo co v tundře jí. Pomůžeš mi?', odmena: { mince: 3 } }],
    darky: [['mince', 2], ['lisejnik', 1]],
    prevence: [
      { q: 'Jinovatka našla u stanu pytlík bonbonů. Co s ním?', o: ['Odneseme ho pryč, lišce sladkosti škodí', 'Dáme jí ho celý', 'Necháme ho ležet'], n: 'Lidské jídlo a odpadky divokým zvířatům škodí.' }] },
  sova_snezna: { n: 'Sněžná sova', kr: { jidlo: 'lumíci', domov: 'hnízdo na zemi v tundře' }, jmeno: 'Bělka', rod: 'f', sp: 'sova_snezna_zdrava', em: '🦉', oblast: 'sever', trida: 'ptak', strava: 'masozravec', prostredi: 'tundra',
    hotovo: S => (S.sev?.klece || []).length >= 3,
    pole: { jidlo: 'lumíci a jiní malí hlodavci', domov: 'hnízdo přímo na zemi na vyvýšeném místě v tundře (stromy tam nerostou)', stopa: 'sova',
      mlade: 'sovíčata – šedá a chlupatá, líhnou se z bílých vajec', zima: 'nespí; když je hodně sněhu, odletí kousek na jih', aktivni: 'den',
      puvod: 'Sever – Arktida', zajimavost: 'Na rozdíl od našich sov loví i ve dne – v létě tam slunce vůbec nezapadá.' },
    domov: { mapa: 'sever', x: 12, y: 8, zx: 13, zy: 8, obr: 'dom_sova_snezna', typ: 'hnízdo v tundře', sloveso: 'si upravila' },
    stripky: [
      { id: 'd_bela1', ik: '🪶', t: 'Bělka: „Mrak dával mláďatům uspávací zrníčka – stejná jako v bednách v Mlžném údolí.“' },
      { id: 'd_bela2', ik: '🗺️', kdy: S => !!S.sev?.utrzek, t: 'Bělka: „Na Mrakově mapě byl nakreslený orel. Prý míří pro orlí vejce.“' }],
    ukoly: [
      { typ: 'prines', vec: 'lisejnik', n: 2, t: 'Hnízdo na zemi potřebuje měkkou výstelku. Přineseš dvě hrsti lišejníku?', dik: 'Sovíčata mají teplo! Vem si mé pírko pro štěstí.', odmena: { pero_sova: 1, mince: 2 } }],
    darky: [['mince', 2], ['pero_sova', 1]],
    prevence: [
      { q: 'U hnízda Bělky se fotí turisté a chtějí si sovíčata pohladit. Co jim řekneš?', o: ['Ať jdou dál a nerušíme – sova by hnízdo opustila', 'Ať je klidně vezmou do ruky', 'Ať jim nabídnou chleba'], n: 'Hnízdo se nesmí rušit. Mláďata potřebují klid a mámu.' }] },
  medved_ledni: { n: 'Lední medvěd', kr: { jidlo: 'tuleni a ryby', domov: 'sněžné doupě, led na moři' }, jmeno: 'Ledňa', rod: 'f', sp: 'medvedice_ledni', em: '🐻‍❄️', oblast: 'sever', trida: 'savec', strava: 'masozravec', prostredi: 'tundra',
    hotovo: S => S.sev?.medved >= 2,
    pole: { jidlo: 'tuleni a ryby, které loví u děr v ledu', domov: 'kry na moři; mláďata se rodí ve sněžném doupěti', stopa: 'medved',
      mlade: 'medvíďata – rodí se v zimě ve sněžném doupěti, malá jako morče', zima: 'samice s mláďaty přečká zimu ve sněžném doupěti, ostatní loví na ledu', aktivni: 'den',
      puvod: 'Sever – Arktida, kolem severního pólu', zajimavost: 'Pod bílou srstí má černou kůži, která chytá teplo ze slunce. Výborně plave.' },
    domov: { mapa: 'sever', x: 27, y: 1, zx: 28, zy: 1, obr: 'dom_medved_ledni', typ: 'sněžné doupě', sloveso: 'si vyhrabala' },
    stripky: [
      { id: 'd_ledna1', ik: '🧊', t: 'Ledňa: „Když roztává led, máme méně místa na lov. Kry jsou každým rokem menší.“' }],
    ukoly: [
      { typ: 'hadanka', h: 'trideni', rezim: 'trida', t: 'Medvídě se učí, kdo je savec a kdo pták. Pomůžeš mu?', odmena: { mince: 4 } }],
    darky: [['mince', 3]],
    prevence: [
      { q: 'Na kře u Ledni plave igelitový sáček. Co s ním?', o: ['Vytáhneme ho a odneseme do koše', 'Necháme ho plavat', 'Dáme ho medvíděti na hraní'], n: 'Plasty v moři zvířatům ublíží – mohou je spolknout nebo se do nich zamotat.' }] },
  tygr: { n: 'Bílý tygr', kr: { jidlo: 'maso – jeleni, ryby', domov: 'prales v Indii' }, rod: 'm', sp: 'tygrik', em: '🐯', oblast: 'vychod', trida: 'savec', strava: 'masozravec', prostredi: 'les',
    pole: { jidlo: 'maso – jeleni, divoká prasata, ryby', domov: 'pralesy a mokřady v Indii', stopa: 'kocka',
      mlade: 'tygříčata – u mámy zůstávají asi dva roky', zima: 'nespí, v Indii je teplo', aktivni: 'soumrak',
      puvod: 'Asie – Indie. Bílý tygr není samostatný druh: je to vzácná barevná varianta tygra indického (bílá srst, modré oči).',
      zajimavost: 'Na rozdíl od kočky rád plave.' } },
};

/* další zvířata jen pro hádanky (bez stránky v Knize) */
export const DALSI = {
  jesterka: { n: 'ještěrka', em: '🦎', trida: 'plaz', strava: 'hmyzozravec', prostredi: 'louka', jidlo: 'hmyz a pavouci', domov: 'škvíry mezi kameny na slunci' },
  uzovka: { n: 'užovka', em: '🐍', trida: 'plaz', strava: 'masozravec', prostredi: 'voda', jidlo: 'žáby a ryby', domov: 'břehy rybníků' },
  zelva: { n: 'želva bahenní', em: '🐢', trida: 'plaz', strava: 'masozravec', prostredi: 'voda', jidlo: 'vodní hmyz, šneci, rybky', domov: 'tůně a slepá ramena řek' },
  zaba: { n: 'skokan', em: '🐸', trida: 'obojzivelnik', strava: 'hmyzozravec', prostredi: 'voda', jidlo: 'mouchy a komáři', domov: 'rybník – pulci žijí ve vodě' },
  kachna: { n: 'kachna', em: '🦆', trida: 'ptak', strava: 'vsezravec', prostredi: 'voda', jidlo: 'vodní rostliny, semena, drobní živočichové', domov: 'hnízdo v rákosí u vody', stopa: 'kachna' },
  sykorka: { n: 'sýkorka', em: '🐦', trida: 'ptak', strava: 'hmyzozravec', prostredi: 'les', jidlo: 'hmyz, v zimě semena', domov: 'dutina stromu nebo budka' },
  kapr: { n: 'kapr', em: '🐟', trida: 'ryba', strava: 'vsezravec', prostredi: 'voda', jidlo: 'larvy, červi a rostlinky ze dna', domov: 'rybník' },
  srnka: { n: 'srnka', em: '🦌', trida: 'savec', strava: 'bylozravec', prostredi: 'les', jidlo: 'tráva, listy a pupeny', domov: 'les a jeho okraje' },
  krtek: { n: 'krtek', em: '🐭', trida: 'savec', strava: 'hmyzozravec', prostredi: 'louka', jidlo: 'žížaly a larvy', domov: 'chodby pod zemí' },
};

/* všechna zvířata pro hádanky: { id, n, em, sp, trida, strava, jidlo, domov, stopa, prostredi, kniha } */
export function vsechna() {
  return [
    ...Object.entries(ZVIRATA).map(([id, z]) => ({ id, n: z.n.toLowerCase(), em: z.em, sp: z.spK || z.sp, trida: z.trida, strava: z.strava, prostredi: z.prostredi,
      jidlo: z.kr.jidlo, domov: z.kr.domov, stopa: z.pole.stopa, kniha: true })),
    ...Object.entries(DALSI).map(([id, z]) => ({ id, ...z, stopa: z.stopa || null, kniha: false })),
  ];
}
/* zvířata s domovem na dané mapě */
export const naMape = mapa => Object.entries(ZVIRATA).filter(([, z]) => z.domov?.mapa === mapa).map(([id]) => id);
