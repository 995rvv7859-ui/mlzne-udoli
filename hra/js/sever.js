/* Příběh mapy 2 – Sever (fáze G). Řetěz:
   přílet → pastevkyně Áila (kota = spaní) → 3 utečení sobi (nabídnout lišejník) → Ohrada (dělení se zbytkem)
   → sněžná sova Bělka (diagnóza + obvaz) – Mrak jí vzal 3 mláďata v klecích za zamrzlou zátoku
   → polární liška Jinovatka (potravní řetězec) – zná bezpečnou cestu po ledu → Áila půjčí saně → Saně (světové strany)
   → Mrakův tábor (prázdný stan, seznam „exponátů“) → 3 klece (číselný zámek) → Krákor upustí útržek nad mořem
   → medvědice Ledňa: medvídě na kře s útržkem → Skákání po krách → komiks „Na západ“ (útržek Západ, saně navždy).
   Vedlejší: polárnice Nora ve stanici (vysílačka – angličtina, horký čaj), lišejník, truhly, domovy (sova, liška, medvědice).
   Fáze G3 – pátrání „Prázdné hnízdo“ (S.sev.pr): komiks Přílet → střípek stužka na ohradě → Bělka + komiks Prázdné hnízdo (pátrání začíná)
   → střípky lahvička, bota M (hádanka Stopy ve sněhu), stopy saní → výpovědi Niila, rybář Oskar, Nora → vyřazování (zápisník) → komiks Krákorova krádež
   → Jinovatka ukáže směr → saně → komiks Tábor za zátokou → Mrakův lodní deník + Nořina mapa → klece → komiks Útěk nad mořem → kry → komiks Na západ.
   Stav S.sev (stav.js novySever). A = napojení z hra.js („SEV = SEVM.vytvor“). */
import * as DOP from './doprava.js';
import { zvuk } from './zvuk.js';
import { ohrada, retezec, sane, klec, vysilacka } from './hadanky/sever.js';
import { vytvorKotu, pratel } from './kota.js';

export const KOUKAJI = ['sob', 'sova_snezna', 'liska_polarni', 'pastevkyne', 'polarnice', 'medvedice_ledni', 'niila', 'rybar'];
export const JMENA = { pastevkyne: 'Pastevkyně Áila', kota: 'Tvoje kota', ohrada: 'Ohrada pro soby', sane: 'Saně', sob: 'Sob', sova_snezna: 'Sněžná sova Bělka',
  liska_polarni: 'Polární liška Jinovatka', stanice: 'Polární stanice', polarnice: 'Polárnice Nora', tabor: 'Mrakův tábor', klec: 'Klec', medvedice_ledni: 'Lední medvědice Ledňa',
  medvide_kra: 'Medvídě na kře', balon: 'Mrakův balón', lisejnik: 'Sobí lišejník', niila: 'Strýc Niila', rybar: 'Rybář Oskar', bouda: 'Rybářská bouda',
  lahvicka: 'Lahvička ve sněhu', stopa_m: 'Otisky bot', stopy_sani: 'Stopy saní' };

/* ---------- fáze G3: případ „Prázdné hnízdo“ ---------- */
export const STRIPKY_S = {
  stuzka: { ik: '🎀', t: 'Ohrada pro soby není rozbitá – provaz někdo rozvázal lodním uzlem a nechal na něm fialovou stužku. Pastevci tak neváží.', kde: 'ohrada u koty' },
  lahvicka: { ik: '🧪', t: 'U Bělčina hnízda ležela prázdná lahvička: „USPÁVACÍ KAPKY – Dr. M. M.“ Stejné lektvary jako v údolí!', kde: 'hnízdo Bělky' },
  bota: { ik: '👢', t: 'Ve sněhu u hnízda jsou otisky bot s podpatkem a písmenem M.', kde: 'otisky bot u hnízda' },
  sane: { ik: '🛷', t: 'Úzké stopy saní – mnohem užší než pastevecké. Vedou od hnízda k zamrzlé zátoce, na severovýchod.', kde: 'stopy saní v tundře' },
};
export const SVEDCI = {
  niila: { jmeno: 'Strýc Niila', kratce: 'Niila', rod: '',
    vety: ['Buorre! Já jsem Niila, Áilin strýc.', 'Pasu soby a stavím, co je potřeba – kotu, ohradu i saně.', 'Tu noc jsem byl se saněmi pryč: s Oskarem jsme chytali ryby pod ledem až do rána.',
      'Moje saně jsou široké, pastevecké, a táhne je sob Ruoná.', 'Uzel na ohradě? Ten jsem nevázal – my pastevci vážeme jinak.'],
    otazky: [{ q: 'Najdi větu, kde Niila říká, <b>co dělal v noci</b>.', s: 2 }, { q: 'Najdi větu, <b>jaké má Niila saně</b>.', s: 3 }],
    fakty: { noc: 'Celou noc chytal s Oskarem ryby pod ledem.', sane: 'Jezdí na širokých pasteveckých saních.' },
    uvod: 'Buorre! Áila říkala, že jí pomáháš se soby. Díky! Já tu stavím a spravuju, co se rozbije.' },
  rybar: { jmeno: 'Rybář Oskar', kratce: 'Oskar', rod: '',
    vety: ['Ahoj, já jsem rybář Oskar.', 'Na zátoce mám boudu a díru v ledu, kde chytám ryby.', 'Tu noc jsem chytal ryby s Niilou – a na druhé straně zátoky jsem viděl fialové světlo.',
      'Nosím plstěné boty bez podpatků, abych na ledu neuklouzl.', 'Ráno přeletěl nad zátokou černý havran a hrozně krákal.'],
    otazky: [{ q: 'Najdi větu, kde Oskar říká, <b>co viděl v noci</b>.', s: 2 }, { q: 'Najdi větu, <b>jaké nosí Oskar boty</b>.', s: 3 }],
    fakty: { bota: 'Nosí plstěné boty bez podpatků.', noc: 'V noci chytal s Niilou ryby na ledu.' },
    uvod: 'Ahoj! Chytám ryby pod ledem. Na zátoku ale bez znalce nechoď – led je místy tenký jako papír.' },
  polarnice: { jmeno: 'Polárnice Nora', kratce: 'Nora', rod: 'a',
    vety: ['Hello! Já jsem Nora, polární badatelka.', 'Sleduju tu zvířata a kreslím si mapu, kde hnízdí sněžné sovy.', 'Tu noc jsem byla ve stanici a měřila mráz – bylo minus dvacet stupňů.',
      'Ráno byla moje mapa hnízd pryč – i s lesklým kompasem, který měla na deskách!', 'Okno jsem nechala pootevřené kvůli anténě vysílačky.'],
    otazky: [{ q: 'Najdi větu, kde Nora říká, <b>co se stalo s mapou hnízd</b>.', s: 3 }, { q: 'Najdi větu, <b>kde byla Nora v noci</b>.', s: 2 }],
    fakty: { mapa: 'Mapu hnízd jí někdo ukradl – i s lesklým kompasem.', noc: 'V noci byla ve stanici a měřila mráz.' } },
};
const KARTY_S = [
  { id: 'noc', text: 'Zloděj byl v noci u hnízda sov.' }, { id: 'bota', text: 'Zloděj nosí boty s podpatkem a písmenem M.' },
  { id: 'sane', text: 'Zloděj odjel na úzkých saních.' }, { id: 'mapa', text: 'Kdo hnízdo prozradil, dal Mrakovi mapu hnízd.' }, { id: 'nic', text: 'Zloděj má rád horký čaj.' },
];
const DENIK = ['PŘÍSNĚ TAJNÉ!', 'Den 1: Přistál jsem v tundře. Krákor mi přinesl mapu hnízd sněžných sov – i s lesklým kompasem! Chi-chi-chi.',
  'Den 2: U ohrady jsem rozvázal provaz – potřeboval jsem ho na klece. Sobi utekli – co na tom.', 'Den 3: Exponát č. 2 – tři mláďata sněžné sovy – ULOVENA ✔. Uspávací kapky fungují.',
  'Další cíl: orlí vejce na Západě. Potom slůně na Jihu.', 'P.S. Ten bílý tygřík mi utekl. Musím ho dostat zpátky!'];
/* stopy ve sněhu: zvířata Severu + bota s podpatkem */
const STOPY_SEVER = [
  { id: 'sob', sp: 'sob', nazev: 'sob', stopa: 'sob', potrava: 'lišejník' },
  { id: 'liska_polarni', sp: 'liska_polarni', nazev: 'polární liška', stopa: 'liska', potrava: 'lumíci' },
  { id: 'medved_ledni', sp: 'medvedice_ledni', nazev: 'lední medvěd', stopa: 'medved', potrava: 'tuleni a ryby' },
];
/* kam se vrácení sobi postaví (kolem ohrady) */
const U_OHRADY = [[11, 23], [13, 23], [13, 21]];
const DIAG_BELKA = [
  { q: 'Bělka má poraněné křídlo a nemůže lovit. Čím se sněžná sova živí?', o: ['Lumíky – malými hlodavci', 'Lišejníkem', 'Rybami z díry v ledu'], n: 'Sněžná sova je dravý pták a loví hlavně lumíky.' },
  { q: 'Bělka se bojí, že zmešká lov. Kdy loví sněžná sova?', o: ['I ve dne – v létě tam slunce nezapadá', 'Jen o půlnoci', 'Vůbec neloví'], n: 'Na Severu je v létě polární den, a tak sněžná sova loví i ve dne.' },
  { q: 'Bělce je zima na zraněné křídlo. Co ji před mrazem chrání nejvíc?', o: ['Husté peří až na prsty nohou', 'Tlustá srst', 'Šupiny'], n: 'Sněžná sova má opeřené i nohy – jako by měla teplé papuče.' },
];

export function vytvor(A) {
  const S = A.S, V = S.sev, najdi = A.najdi;
  const h = {
    ohrada: A.H.hadanka(ohrada, 20, 4), retezec: A.H.hadanka(retezec), sane: A.H.hadanka(sane, 15, 3), klec: A.H.hadanka(klec, 15, 2), vysilacka: A.H.hadanka(vysilacka),
    ...A.h,
  };
  const T = () => S.tyg?.jmeno || 'Tygřík';
  const tyg = t => S.tyg ? A.rekni({ typ: 'tygrik' }, t) : null;
  const sobu = () => V.sobi.length;
  const nalepky = (z, ...p) => p.forEach(x => A.nalepka(z, x));
  const KO = vytvorKotu({ ...A, aila: o => aila(o) }), K = V.kota;   // fáze G2: přátelství s Áilou a přestavba koty
  const R = V.pr;   // fáze G3: pátrání
  const ma = id => R.stripky.includes(id);
  const muzeVyradit = () => Object.keys(STRIPKY_S).every(ma) && Object.keys(SVEDCI).every(k => R.vypovedi[k]);
  const chybi = () => [...Object.keys(STRIPKY_S).filter(k => !ma(k)).map(k => STRIPKY_S[k].kde), ...Object.keys(SVEDCI).filter(k => !R.vypovedi[k]).map(k => 'výpověď: ' + SVEDCI[k].jmeno)];
  function stripek(id, tise) {
    if (ma(id)) return false;
    R.stripky.push(id); A.ulozit();
    if (!tise) { A.toast(`${STRIPKY_S[id].ik} Nový střípek v zápisníku!`, 2800); if (R.patrani && muzeVyradit() && !R.odhaleno) setTimeout(() => A.toast('Máš všechno! Otevři zápisník a vyřaď podezřelé.', 3600), 3000); }
    return true;
  }
  /* uložená hra z doby před fází G3: co už je hotové, počítá jako zjištěné */
  if (V.ohrada) stripek('stuzka', 1);
  if (V.bela >= 2) R.patrani = 1;
  if (V.sane >= 1 || V.tabor) { R.patrani = 1; for (const k of Object.keys(STRIPKY_S)) stripek(k, 1); for (const k of Object.keys(SVEDCI)) R.vypovedi[k] = 1; R.nevinni = Object.keys(SVEDCI); R.odhaleno = 1; V.smer = 1; }
  if (V.tabor) R.denik = 1;

  /* ---------- přílet ---------- */
  async function poPriletu(prvni) {
    if (!prvni) return;
    await A.komiks('tundra');
    const k = najdi('pastevkyne'); await A.ukazNa(k.x, k.y, 900);
    A.toast('Z koty se kouří – tam bydlí pastevkyně sobů. Klepni na ni.', 3600);
    await new Promise(r => setTimeout(r, 1200)); await A.ukazNa(A.hr.x, A.hr.y, 700);
  }

  /* ---------- Áila a kota ---------- */
  async function aila(o) {
    if (!V.aila) {
      await A.rekni(o, 'Buorre beaivi – dobrý den! Já jsem Áila a s rodinou pasu soby. Ty jsi přiletěla v tom pruhovaném balónu? Ještě včera v něm seděl jiný pán – vysoký, v cylindru…');
      await A.rekni(o, 'Ráno byla ohrada otevřená a tři sobi mi utekli! Divné – provaz není přetržený, jen rozvázaný. A na kopci za tábořištěm naříká sněžná sova Bělka. Prý jí někdo vzal mláďata.');
      await A.rekni(o, 'Sobi mají rádi lišejník – šedozelené trsy, které rostou pod sněhem. Když jim nabídneš hrst, půjdou s tebou domů.', [{ t: 'Najdu je!' }]);
      await A.rekni(o, 'A kde budeš bydlet? Tahle kota je volná – v létě v ní spí strýc Niila, ale teď je prázdná. My bydlíme o kus dál u stáda. Bydli v ní, dokud budeš na Severu!');
      await A.rekni(o, 'Je trochu holá, ale jestli chceš, můžeš si ji vylepšit. Niila ti postaví ohniště, sušák, tkalcovský stav… a pozorovatelnu na hvězdy. Stačí dřevo z tajgy, kameny a pár mincí.', [{ t: 'Děkuju, Áilo!' }]);
      V.aila = 1; nalepky('sob', 'jidlo'); A.ulozit();
      const k = najdi('kota'); await A.ukazNa(k.x, k.y, 700); A.prach(k.x, k.y, '#f6b830'); zvuk('stavba');
      A.toast('⛺ Máš vlastní kotu! Klepni na ni – můžeš v ní spát a vylepšovat ji.', 3800);
      await tyg(`Brr! ${A.H.jmeno()}, Mrak tu byl před námi. Musíme mláďatům pomoct!`);
      return;
    }
    if (V.aila === 1 && sobu() < 3) { await A.rekni(o, `Zatím se vrátil${sobu() === 1 ? ' jeden sob' : sobu() === 2 ? 'i dva sobi' : 'o nula sobů'} ze tří. Hledej je po tundře – a nezapomeň na lišejník!`); return; }
    if (V.aila === 1) {
      await A.rekni(o, 'Všichni sobi jsou zpátky! Teď je musím rozdělit do ohrad – v každé stejně, ať se nepoperou o lišejník. Pomůžeš mi počítat?', [{ t: 'Pomůžu' }]);
      A.pozadi('h_tundra'); await h.ohrada();
      V.aila = 2; V.ohrada = 1; A.pomohla('sob'); nalepky('sob', 'domov', 'mlade', 'zima'); A.ulozit();
      await A.rekni(o, 'Děkuju! Na oplátku ti půjčím saně – až budeš vědět, kam jet. Kdo jen mohl vědět, kde Bělka hnízdí? Hnízdo je v tundře dobře schované…');
      await A.rekni(o, 'Bezpečnou cestu po ledu zná polární liška Jinovatka. Bydlí u zátoky na východě.');
      return dejSane(o);
    }
    if (V.aila === 2 && !V.sane) return dejSane(o);
    // obyčejný rozhovor: polévka jednou za den, rady
    const rada = V.utrzek ? 'Ať se ti na Západě daří! Saně jsou tvoje – Jinovatka by beztak chtěla, abys je měla.'
      : V.sane >= 2 && V.klece.length < 3 ? 'Mrakův tábor je za zátokou na severovýchodě. Na saních tam dojedeš.'
      : R.odhaleno ? 'Takže za tím je ten havran a pán v cylindru! Jinovatka zná bezpečnou cestu po ledu.'
      : R.patrani ? 'Zeptej se strýce Niily, rybáře Oskara a Nory ze stanice. Někdo z nich možná něco viděl.'
      : 'Bělka naříká na kopci na severu. Zajdi za ní, prosím.';
    if (await KO.rozhovor(o)) return;
    const akce = [{ t: 'Dál' }]; if (V.polevkaDen !== S.den) akce.unshift({ t: '🥣 Dát si polévku', f: 'polevka' });
    akce.splice(akce.length - 1, 0, ...KO.akce());
    const i = await A.rekni(o, rada, akce);
    if (akce[i]?.f === 'polevka') { V.polevkaDen = S.den; A.pridej('polevka'); A.ulozit(); A.toast('Áila ti nalila horkou polévku do batohu. Klepni na ni a najez se.', 3200); }
    else if (typeof akce[i]?.f === 'function') akce[i].f();
  }
  async function dejSane(o) {
    if (!R.odhaleno) { await A.rekni(o, R.patrani ? 'Saně ti půjčím, až zjistíš, kam zloděj sovíčata odvezl. Střípky a výpovědi si zapisuj do zápisníku!' : 'Saně ti půjčím, až budeš vědět, kam jet. Nejdřív zajdi za Bělkou na kopec.'); return; }
    if (V.liska < 2) { await A.rekni(o, 'Saně jsou připravené. Nejdřív se ale zeptej Jinovatky na cestu přes led – bydlí u zátoky na východě.'); return; }
    V.sane = 1; DOP.ziskej(S, 'sane'); const s = najdi('sane'); A.zmenObj(s, { pryc: false }); A.prach(s.x, s.y, '#ffffff'); zvuk('stavba'); A.ulozit();
    await A.rekni(o, 'Tady jsou saně! Jinovatka ti poradila cestu? Tak sedni a jeď. Klepni na saně.', [{ t: 'Díky, Áilo!' }]);
    await A.ukazNa(s.x, s.y, 600);
  }
  async function kota(o) {
    if (!V.aila) { await A.rekni(o, 'Kota – stan pastevců sobů. Nejdřív pozdrav pastevkyni vedle – možná ví, jestli je volná.'); return; }
    KO.dovnitr();   // tvoje kota od prvního setkání s Áilou: interiér, spaní, plán přestavby
  }

  /* ---------- sobi ---------- */
  async function sob(o) {
    if (!V.aila) { await A.rekni(o, '(Sob se plaše dívá a odfrkne. Patří asi pastevcům – zeptej se jich.)'); return; }
    if (!S.inv.lisejnik) { await A.rekni(o, '(Sob hrabe kopytem ve sněhu, ale nic nenašel. Má hlad! Nabídni mu lišejník – šedozelené trsy v tundře.)'); return; }
    if (await A.rekni(o, '(Sob tě zvědavě očichává. Nabídneš mu hrst lišejníku?)', [{ t: 'Nabídnout lišejník' }, { t: 'Teď ne' }]) !== 0) return;
    A.S.inv.lisejnik--; A.hud();
    V.sobi.push(o.n); const [x, y] = U_OHRADY[sobu() - 1];
    A.prach(o.x, o.y, '#ffffff'); A.presun(o, x, y); A.zmenObj(o, { x, y, doma: true }); A.koukej(o); zvuk('sebrat'); A.ulozit();
    A.toast(sobu() < 3 ? `Sob chroupe lišejník a cupitá k ohradě. (${sobu()} ze 3)` : 'Poslední sob je doma! Řekni to Áile.', 3200);
    if (sobu() === 3) { nalepky('sob', 'stopa'); }
  }

  /* ---------- sněžná sova Bělka ---------- */
  async function bela(o) {
    if (V.bela < 2) {
      await A.rekni(o, 'Húú… Ty jsi zvěrolékařka? Pomoz mi! V noci mi někdo vzal všechna tři mláďata.');
      await A.rekni(o, 'Chtěla jsem je bránit, ale nějaký havran mě klovl do křídla. Teď nemůžu letět.');
      if (await A.rekni(o, 'Podíváš se mi na křídlo?', [{ t: 'Vyšetřit' }, { t: 'Za chvíli' }]) !== 0) return;
      A.pozadi('h_tundra');
      await h.diagnoza({ zvire: 'sova_snezna', jmeno: 'Sněžná sova Bělka', koho: 'Bělku', banka: DIAG_BELKA });
      await h.naplast({ zvire: 'sova_snezna', jmeno: 'Bělka', titul: 'Obvaz na křídlo' });
      V.bela = 2; A.pomohla('sova_snezna'); nalepky('sova_snezna', 'jidlo', 'aktivni'); A.ulozit();
      await A.rekni(o, 'Už to tolik nebolí! Víš, že my sněžné sovy lovíme i ve dne? V létě tu slunce vůbec nezapadá – je polární den.');
      await A.rekni(o, 'Povím ti, co jsem viděla. Ale je to strašidelné…', [{ t: 'Poslouchám' }]);
      await A.komiks('hnizdo');
      await zacniPatrani();
      return;
    }
    if (!R.odhaleno) { await A.rekni(o, 'Húú… Moje hnízdo bylo dobře schované. Kdo mu jen prozradil, kde je? Podívej se kolem hnízda – možná tam něco zůstalo.'); return; }
    if (V.klece.length < 3) { await A.rekni(o, `Húú… Ještě ${3 - V.klece.length === 1 ? 'jedno mládě je' : (3 - V.klece.length) + ' mláďata jsou'} v kleci za zátokou. Pospěš si, prosím!`); return; }
    await A.rekni(o, 'Všechna tři jsou zpátky a pípají hlady! Moc ti děkuju. Do rána nám upravím hnízdo – tady na kopečku, na zemi. Stromy tu skoro nerostou.');
  }

  /* ---------- polární liška Jinovatka ---------- */
  async function liska(o) {
    if (V.liska < 2) {
      await A.rekni(o, 'Ahoj! Já jsem Jinovatka. V zimě mám kožich bílý jako sníh, v létě hnědý jako kameny – aby mě nikdo neviděl.');
      await A.rekni(o, 'Mám hlad. Mrak tu rozsypal uspávací zrníčka a lumíci se schovali hluboko pod sníh. Mláďata se mě ptají, kdo v tundře koho jí – a já jsem z toho hladu úplně popletená.');
      if (await A.rekni(o, 'Pomůžeš mi poskládat, kdo je čí potrava?', [{ t: 'Pomůžu' }, { t: 'Teď ne' }]) !== 0) return;
      A.pozadi('h_tundra'); await h.retezec({ jmeno: 'Jinovatka' });
      V.liska = 2; A.pomohla('liska_polarni'); nalepky('liska_polarni', 'jidlo', 'zima'); A.ulozit();
      await A.rekni(o, 'Teď mi to dává smysl! Lišejník jedí sobi, trávu lumíci a lumíky my, lišky – a sovy.');
      await A.rekni(o, R.odhaleno ? 'Na oplátku ti prozradím tajemství: přes zátoku vede bezpečná cesta po tlustém ledu – na severovýchod, tam kde svítilo to fialové světlo. Až budeš mít saně, budu ti radit!'
        : 'Na oplátku ti prozradím tajemství: přes zátoku vede bezpečná cesta po tlustém ledu. Ale kam chceš jet? Nejdřív zjisti, kam zloděj mláďata odvezl.');
      if (R.odhaleno) V.smer = 1;
      return;
    }
    if (R.odhaleno && !V.smer) {
      V.smer = 1; A.ulozit();
      await A.rekni(o, 'Krákor a úzké saně? Ty stopy znám! Vedou přes zátoku na severovýchod – tam, kde Oskar viděl fialové světlo. Saně ti půjčí Áila a já tě povedu po tlustém ledu.');
      return;
    }
    await A.rekni(o, V.sane >= 2 ? 'Po ledu už jezdíš jako opravdová polárnice! Za zátokou hlídej Krákora.' : 'Až budeš mít saně, klepni na ně – povedu tě po tlustém ledu.');
  }

  /* ---------- saně ---------- */
  async function saneAkce(o) {
    if (V.sane >= 2) { await A.rekni(o, 'Saně. Na zamrzlé zátoce pojedou samy – stačí klepnout na led, kam chceš jet.'); return; }
    if (await A.rekni(o, `Saně od Áily. Jinovatka běží napřed a volá pokyny: „Pojedeme na druhý břeh k Mrakovu táboru!“`, [{ t: '🛷 Jet přes zátoku' }, { t: 'Teď ne' }]) !== 0) return;
    A.pozadi('h_led'); await h.sane({ jmeno: 'Jinovatka' });
    V.sane = 2; A.ulozit();
    await A.rekni(null, 'Hurá, saně tě dovezly přes zátoku a zase zpátky! Teď znáš bezpečný led: klepni na zamrzlou zátoku a pojedeš po ní na saních.', [{ t: 'Super!' }]);
    const t = najdi('tabor'); await A.ukazNa(t.x, t.y, 900); A.toast('Za zátokou na severovýchodě stojí Mrakův tábor.', 3200);
  }

  /* ---------- Mrakův tábor a klece ---------- */
  async function tabor(o) {
    if (!V.tabor) {
      if (!R.denik) {
        if (!(A.S.p.komiksy || []).includes('tabor_s')) await A.komiks('tabor_s');
        await A.rekni(o, 'Mrakův stan s fialovými a černými pruhy. Uvnitř je prázdno – zhaslá lucerna, bedna s lektvary… a na stolku tlustý sešit: Mrakův lodní deník! Vedle leží složená mapa s lesklým kompasem.', [{ t: 'Číst deník' }]);
        A.pozadi('h_tabor');
        await h.vypoved({ titul: 'Lodní deník', jmeno: 'Dr. Mortimer Mrak', nadpis: 'Mrakův lodní deník:', radky: true, sprite: null, vety: DENIK,
          otazky: [{ q: 'Najdi, <b>kdo Mrakovi přinesl mapu hnízd</b>.', s: 1 }, { q: 'Najdi, <b>kam chce Mrak letět dál</b>.', s: 4 }] });
        R.denik = 1; A.pridej('mapa_nora'); A.ulozit();
      }
      V.tabor = 1; A.ulozit();
      await A.rekni(null, 'Mapa s kompasem je Nořina mapa hnízd! Vezmeš ji Noře do stanice. A Mrak chce letět na Západ pro orlí vejce.', [{ t: 'Dál' }]);
      await tyg('Prý mě musí dostat zpátky? To teda ne! Pojď, otevřeme klece – slyšíš to pípání?');
      return;
    }
    const akce = K.faze >= 2 ? [{ t: '🦌 Sobí spřežení' }, { t: 'Dál' }] : [{ t: 'Dál' }];
    const i = await A.rekni(o, V.klece.length < 3 ? 'Prázdný Mrakův stan. Klece se sovíčaty stojí kolem.' : 'Prázdný Mrakův stan. Tady už nikdo není.', akce);
    if (akce.length > 1 && i === 0) await KO.jizda('tabor');
  }
  async function klecAkce(o) {
    if (V.klece.includes(o.n)) { await A.rekni(o, 'Prázdná klec. Sovíče už je u mámy.'); return; }
    if (V.bela < 2) { await A.rekni(o, '(V kleci se krčí chlupaté šedé sovíče. Zámek má číslice. Čí asi je? Zeptej se v tundře.)'); return; }
    if (!V.tabor) { await A.rekni(o, '(Pííp! V kleci sedí Bělčino mládě. Nejdřív se ale rozhlédni v Mrakově stanu – co když je tam ještě někdo?)'); return; }
    if (await A.rekni(o, `Pííp! V kleci sedí Bělčino mládě. Zámek má tři kolečka s číslicemi.`, [{ t: '🔓 Otevřít zámek' }, { t: 'Teď ne' }]) !== 0) return;
    A.pozadi('h_tabor'); await h.klec({ titul: `Klec ${V.klece.length + 1} ze 3`, n: V.klece.length + 1 });
    V.klece.push(o.n); A.prach(o.x, o.y, '#ffffff'); A.plovak(o.x, o.y, '🦉'); zvuk('sova'); A.ulozit();
    if (V.klece.length < 3) { A.toast(`Sovíče vylétlo a třepotá se přes zátoku k mámě! (${V.klece.length} ze 3)`, 3200); return; }
    A.pomohla('sova_snezna'); nalepky('sova_snezna', 'mlade', 'domov');
    await A.rekni(null, 'Všechna tři sovíčata jsou volná a letí k Bělce! …Krá! Krá! Ze stanu vylétl Krákor a v zobáku nese papír – útržek mapy!', [{ t: 'Ne!' }]);
    zvuk('krakor');
    await A.komiks('more');
    const m = najdi('medvide_kra'); A.zmenObj(m, { pryc: false }); await A.ukazNa(m.x, m.y, 900); A.prach(m.x, m.y, '#ffffff');
    A.toast('Medvídě s útržkem sedí na kře, která odplouvá. Rychle k medvědici Ledni!', 3600);
  }

  /* ---------- lední medvědice Ledňa ---------- */
  async function ledna(o) {
    if (V.medved >= 2) { await A.rekni(najdi('medvedice_ledni') || o, 'Brumm. Medvídě už zase dovádí. Pod bílou srstí máme černou kůži – chytá teplo ze slunce. A plavat umíme kilometry daleko!'); return; }
    if (V.klece.length < 3) {
      await A.rekni(najdi('medvedice_ledni'), 'Brumm… Jsem Ledňa. Ten pán v cylindru chtěl odnést i moje medvídě! Utekli jsme na kry. Pozor na jeho havrana.');
      if (!V.medved) { V.medved = 1; nalepky('medved_ledni', 'jidlo'); A.ulozit(); }
      return;
    }
    const L = najdi('medvedice_ledni');
    await A.rekni(L, 'Moje medvídě! Sedí na kře s tím papírem a bojí se skočit do vody. Kry se houpou – unese tě jen ta pevná.');
    if (await A.rekni(L, 'Doskáčeš k němu po krách?', [{ t: 'Skočit' }, { t: 'Teď ne' }]) !== 0) return;
    A.pozadi('h_more');
    await h.kameny({ kry: true, titul: 'Skákání po krách', zadani: 'Moře je plné ker, ale jen jedna v každé řadě je pevná. <b>Klepni na tu správnou.</b>', konec: 'Medvídě je v bezpečí!' });
    V.medved = 2; V.utrzek = 1; A.pomohla('medved_ledni'); nalepky('medved_ledni', 'mlade', 'zajimavost');
    const m = najdi('medvide_kra'); A.zmenObj(m, { pryc: true }); A.prach(m.x, m.y, '#ffffff');
    if (!S.svet.utrzky.includes('zapad')) S.svet.utrzky.push('zapad');
    DOP.ziskej(S, 'sane'); A.ulozit();
    await A.rekni(L, 'Brumm, děkuju! Medvídě ti dává ten papír – je to útržek Mrakovy mapy.', [{ t: 'Ukaž!' }]);
    await A.komiks('zapad');
    A.toast('🗺️ Útržek mapy: Západ! Na mapě světa se odkryla nová oblast.', 4200);
  }

  /* ---------- polární stanice ---------- */
  async function nora(o) {
    const P = najdi('polarnice') || o;
    if (!V.stanice) {
      await A.rekni(P, 'Hello! Já jsem Nora, polární badatelka. Měřím tu mráz, vítr a sleduju zvířata. Napiješ se čaje?');
      if (S.nast.predmety.aj) {
        if (await A.rekni(P, 'Ve vysílačce mi chrčí zprávy z jiných polárních stanic – všechny anglicky. Pomůžeš mi je rozluštit?', [{ t: 'Pomůžu' }, { t: 'Teď ne' }]) !== 0) return;
        A.pozadi('h_stanice'); await h.vysilacka({ jmeno: 'Nora' });
        await A.rekni(P, 'Excellent! Jedna zpráva byla divná: „Balloon with stripes flying WEST. Eagle eggs.“ Balón s pruhy letí na západ – pro orlí vejce!');
      } else await A.rekni(P, 'Víš, že nejnižší teplota na Zemi byla naměřena v Antarktidě? Skoro −90 °C! Tady je „jen“ pořádná zima.');
      V.stanice = 1; V.cajDen = S.den; A.pridej('caj'); A.pridej('mince', 3); A.ulozit();
      A.toast('Nora ti dala termosku horkého čaje. Klepni na ni v batohu, až budeš unavená.', 3400);
      return;
    }
    if (S.inv.mapa_nora) {
      await A.rekni(P, 'Moje mapa hnízd! A kompas je taky celý! Takže ji ukradl ten havran… Díky! Teď ji budu schovávat do zamčené bedny. Tady máš něco za odměnu.', [{ t: 'Rádo se stalo' }]);
      delete S.inv.mapa_nora; R.mapaNora = 1; A.pridej('mince', 5); A.hud(); A.ulozit(); return;
    }
    if (R.patrani && !R.vypovedi.polarnice) return vyslech('polarnice', P);
    const akce = [{ t: 'Dál' }]; if (V.cajDen !== S.den) akce.unshift({ t: '🍵 Čaj na cestu' });
    if (K.faze >= 2) akce.splice(akce.length - 1, 0, { t: '🦌 Sobí spřežení', sp: 1 });
    const FAKTA = ['Sníh je ve skutečnosti průhledný led – bílý se jen zdá, protože odráží světlo.', 'Polární záře svítí, když do vzduchu narazí částice ze Slunce.',
      'Za polárním kruhem je v létě polární den – slunce nezapadá. V zimě je polární noc.', 'Sobi vidí ultrafialové světlo – lišejník a vlci jim ve sněhu svítí.'];
    const i = await A.rekni(P, FAKTA[S.den % FAKTA.length], akce);
    if (akce[i]?.sp) { await KO.jizda('stanice'); return; }
    if (akce.length > 1 && i === 0 && !akce[0].sp && akce[0].t.startsWith('🍵')) { V.cajDen = S.den; A.pridej('caj'); A.ulozit(); }
  }

  /* ---------- fáze G3: pátrání ---------- */
  async function zacniPatrani() {
    if (R.patrani) return;
    R.patrani = 1; A.ulozit();
    await A.rekni(null, 'Nová stránka v Detektivním zápisníku: „Případ: Prázdné hnízdo“. Kdo prozradil Mrakovi, kde sovy hnízdí? A kam mláďata odvezl?', [{ t: 'Jdu pátrat!' }]);
    const l = najdi('lahvicka'); await A.ukazNa(l.x, l.y, 800);
    await tyg('Čuch, čuch! U hnízda něco voní jako Mrakovy lektvary. A ve sněhu jsou stopy! Pojď se podívat.');
    A.toast('Hledej střípky kolem hnízda a vyslechni strýce Niilu, rybáře Oskara a Noru.', 3800);
  }
  async function vyslech(k, o) {
    const p = SVEDCI[k];
    if (R.vypovedi[k]) { await A.rekni(o, 'Už jsem ti řekl' + p.rod + ' všechno, co vím. Ať najdeš sovíčata!'); return; }
    if (p.uvod) await A.rekni(o, p.uvod);
    if (await A.rekni(o, `Ptáš se na tu noc, kdy zmizela sovíčata? Dobrá, poslouchej pozorně.`, [{ t: 'Poslouchat' }, { t: 'Teď ne' }]) !== 0) return;
    A.pozadi(k === 'polarnice' ? 'h_stanice' : 'h_tundra');
    await h.vypoved({ jmeno: p.jmeno, sprite: A.sprite(k), vety: p.vety, otazky: p.otazky });
    R.vypovedi[k] = 1; A.ulozit();
    A.toast(`Výpověď: ${p.jmeno} je v zápisníku.`, 2600);
    if (muzeVyradit()) setTimeout(() => A.toast('Máš všechno! Otevři zápisník a vyřaď podezřelé.', 3600), 2800);
  }
  async function vyradit() {
    A.pozadi('h_tundra');
    await h.detektiv({ titul: 'Kdo prozradil hnízdo?', kdo: 'zloději',
      podezreli: Object.entries(SVEDCI).map(([id, p]) => ({ id, jmeno: p.kratce, sprite: A.sprite(id), fakty: p.fakty })), karty: KARTY_S,
      konec: 'Nikdo z místních to nebyl! Ale Nořina mapa měla lesklý kompas… a kdo krade lesklé věci?', hotovoText: 'Niila, Oskar i Nora jsou nevinní!',
      napoveda: '<b>Nápověda:</b> Porovnej: kde byl zloděj v noci ↔ kde byl podezřelý, jaké boty a saně měl zloděj ↔ jaké má podezřelý, mapa hnízd ↔ co se stalo s Nořinou mapou.' });
    R.nevinni = Object.keys(SVEDCI); R.odhaleno = 1; A.ulozit();
    await A.komiks('kradez');
    await tyg('Krákor! Ten krade všechno, co se blýská. A stopy saní vedou přes zátoku. Zeptáme se Jinovatky na cestu po ledu!');
    const l = najdi('liska_polarni'); await A.ukazNa(l.x, l.y, 900); await new Promise(r => setTimeout(r, 900)); await A.ukazNa(A.hr.x, A.hr.y, 700);
  }
  function pripad() {
    if (!R.patrani && !R.stripky.length) return null;
    const pod = R.patrani ? `<h4 class="zpodnad">Svědci a podezřelí</h4><div class="zpodez">${Object.entries(SVEDCI).map(([k, p]) => `<div class="zpod${R.nevinni.includes(k) ? ' nevinny' : ''}" data-k="${k}"><div class="zpobr"></div><b>${p.jmeno}</b>
        <small>${R.vypovedi[k] ? Object.values(p.fakty).map(f => '• ' + f).join('<br>') : 'Výpověď zatím chybí – zajdi za ' + (k === 'polarnice' ? 'ní.' : 'ním.')}</small>${R.nevinni.includes(k) ? '<i>NEVINNÝ</i>' : ''}</div>`).join('')}</div>
      ${R.odhaleno ? `<p class="zmrak"><b>Hnízdo prozradil havran Krákor!</b> Ukradl Noře mapu hnízd s lesklým kompasem a odnesl ji Mrakovi. Stopy saní vedou přes zátoku na severovýchod.${R.denik ? ' V Mrakově táboře ležel jeho lodní deník: další cíl jsou orlí vejce na Západě.' : ''}</p>`
        : muzeVyradit() ? '<button class="btn go" id="zDetektivS">Vyřadit podezřelé</button>' : `<p class="pozn">Ještě chybí: ${chybi().join(' · ')}</p>`}` : '';
    return { n: R.stripky.length,
      html: `<div class="blok zpripad"><h3>🦉 Sever – Případ: Prázdné hnízdo</h3>
        <p class="pozn">${R.patrani ? 'Kdo prozradil Mrakovi, kde hnízdí sněžné sovy? A kam odvezl mláďata?' : 'Na Severu se děje něco divného…'}</p>
        <div class="zstripky">${R.stripky.map(k => `<div class="zstr"><span>${STRIPKY_S[k].ik}</span><p>${STRIPKY_S[k].t}</p></div>`).join('')}</div>${pod}</div>`,
      bind: (ob, zavri) => ob.querySelector('#zDetektivS')?.addEventListener('click', () => { zavri(); vyradit(); }),
    };
  }
  async function ohradaAkce(o) {
    if (V.aila && !ma('stuzka')) {
      await A.rekni(o, 'Ohrada není rozbitá. Provaz je rozvázaný – zauzlovaný zvláštním lodním uzlem. A na něm visí… fialová stužka!', [{ t: 'Zapsat' }]);
      stripek('stuzka');
      await tyg('Fialová? Jako Mrakův balón!');
      return;
    }
    await A.rekni(o, V.ohrada ? 'Sobi chroupou lišejník. V každé ohradě stejně – nikdo se nepere.' : `Ohrada pro soby. Zpátky jsou ${sobu()} ze 3 utečených sobů.`);
  }
  async function lahvickaAkce(o) {
    await A.rekni(o, 'Ve sněhu u hnízda leží prázdná skleněná lahvička. Na roztrženém štítku stojí: „USPÁVACÍ KAPKY – Dr. M. M.“', [{ t: 'Vzít jako důkaz' }]);
    stripek('lahvicka'); A.zmenObj(o, { pryc: true }); A.prach(o.x, o.y, '#c9a0ff');
    await tyg('Stejné lektvary jako v údolí! Těmi uspal sovíčata.');
  }
  async function stopaAkce(o) {
    if (ma('bota')) { await A.rekni(o, 'Otisky bot s podpatkem a písmenem M. Vedou od hnízda k úzkým stopám saní.'); return; }
    if (await A.rekni(o, 'Sníh kolem hnízda je plný stop. Kdo tu v noci chodil? Přečteš je?', [{ t: 'Prozkoumat stopy' }, { t: 'Teď ne' }]) !== 0) return;
    A.pozadi('h_tundra');
    await h.stopy({ zvirata: STOPY_SEVER, divne: ['bota'], titul: 'Stopy ve sněhu',
      zadani: 'Kdo chodil kolem hnízda? <b>Přetáhni ke každému zvířeti jeho stopu a to, co jí.</b>',
      botaText: 'Tohle není zvíře! Bota s podpatkem a písmenem M. Pastevci i rybáři tady nosí boty bez podpatků…', konec: 'Stopy ve sněhu přečtené!',
      napoveda: '<b>Nápověda:</b> Sob má kopyto ze dvou širokých půlek, polární liška malou oválnou tlapku se čtyřmi prsty a lední medvěd obří tlapu s pěti prsty a drápy.' });
    stripek('bota');
    await A.rekni(null, 'Mezi stopami zvířat jsou otisky bot s podpatkem a písmenem M. Stejné jako v údolí!', [{ t: 'Zapsat' }]);
  }
  async function saneStopyAkce(o) {
    if (!ma('sane')) {
      await A.rekni(o, 'Dvě úzké rovné rýhy ve sněhu – stopy saní. Mnohem užší než Áiliny pastevecké saně. Vedou od hnízda na severovýchod, k zamrzlé zátoce.', [{ t: 'Zapsat' }]);
      stripek('sane');
      await tyg('Čuch… voní to jako fialový balón. Jedou k zátoce!');
      return;
    }
    await A.rekni(o, 'Úzké stopy saní. Vedou na severovýchod, přes zamrzlou zátoku.');
  }
  async function niila(o) {
    if (R.patrani && !R.vypovedi.niila) return vyslech('niila', o);
    await A.rekni(o, R.odhaleno ? 'Krákor! Ten mi jednou ukradl i lesklou přezku od postroje. Až budeš chtít vylepšit kotu, postavím, co bude potřeba.' : SVEDCI.niila.uvod);
  }
  async function rybar(o) {
    if (R.patrani && !R.vypovedi.rybar) return vyslech('rybar', o);
    if (!R.odhaleno) { await A.rekni(o, SVEDCI.rybar.uvod); return; }
    if (V.rybaDen === S.den) { await A.rekni(o, 'Dneska už ryby nekoušou. Přijď zítra!'); return; }
    if (await A.rekni(o, 'Tak to byl ten havran! Dobře, že jsi na to přišla. Chceš rybu pro tygříka? Zrovna jsem jednu chytil.', [{ t: '🐟 Vzít rybu' }, { t: 'Teď ne' }]) !== 0) return;
    V.rybaDen = S.den; A.pridej('ryba'); A.hud(); A.ulozit();
  }
  const viditelny = o => o.typ === 'lahvicka' ? !!R.patrani && !o.pryc && !ma('lahvicka') : (o.typ === 'stopa_m' || o.typ === 'stopy_sani') ? !!R.patrani : true;

  async function pouzij(o) {
    switch (o.typ) {
      case 'niila': await niila(o); A.ubehne(10); return true;
      case 'rybar': await rybar(o); A.ubehne(10); return true;
      case 'bouda': await A.rekni(o, 'Rybářská bouda na saních. Uvnitř voní ryby a praská kamínka. Oskar tu chytá ryby dírou v ledu.'); return true;
      case 'lahvicka': if (viditelny(o)) await lahvickaAkce(o); return true;
      case 'stopa_m': if (viditelny(o)) await stopaAkce(o); return true;
      case 'stopy_sani': if (viditelny(o)) await saneStopyAkce(o); return true;
      case 'balon': {
        const i = await A.rekni(o, V.utrzek ? 'Mrakův balón je připravený. Poletíme domů do údolí, nebo dál?' : 'Mrakův balón čeká na kraji tajgy. Domů do údolí se dá letět kdykoli.', [{ t: '🌍 Mapa světa' }, { t: 'Zavřít' }]);
        if (i === 0) A.svetMapa(); return true;
      }
      case 'pastevkyne': await aila(o); A.ubehne(10); return true;
      case 'kota': await kota(o); return true;
      case 'ohrada': await ohradaAkce(o); return true;
      case 'sob': if (o.doma) { await A.rekni(o, '(Sob spokojeně přežvykuje. Paroží mají sobi samci i samice!)'); return true; } await sob(o); return true;
      case 'sova_snezna': await bela(o); A.ubehne(10); return true;
      case 'liska_polarni': await liska(o); A.ubehne(10); return true;
      case 'sane': await saneAkce(o); return true;
      case 'tabor': await tabor(o); return true;
      case 'klec': await klecAkce(o); return true;
      case 'medvedice_ledni': case 'medvide_kra': await ledna(o); return true;
      case 'stanice': case 'polarnice': await nora(o); A.ubehne(10); return true;
    }
    return false;
  }
  /* vykřičník: true/false, null = není to objekt Severu */
  function otazka(o) {
    switch (o.typ) {
      case 'pastevkyne': return KOTA_OTAZKA() || !V.aila || (V.aila === 1 && sobu() === 3) || (V.aila === 2 && V.liska >= 2 && !!R.odhaleno && !V.sane);
      case 'ohrada': return !!V.aila && !ma('stuzka');
      case 'niila': case 'rybar': return !!R.patrani && !R.vypovedi[o.typ];
      case 'lahvicka': return viditelny(o);
      case 'stopa_m': return !!R.patrani && !ma('bota');
      case 'stopy_sani': return !!R.patrani && !ma('sane');
      case 'bouda': return false;
      case 'sob': return !!V.aila && !o.doma;
      case 'sova_snezna': return V.bela < 2;
      case 'liska_polarni': return V.liska < 2 || (!!R.odhaleno && !V.smer);
      case 'polarnice': return !V.stanice || (!!R.patrani && !R.vypovedi.polarnice) || !!S.inv.mapa_nora;
      case 'sane': return V.sane === 1;
      case 'tabor': return V.sane >= 2 && !V.tabor;
      case 'klec': return !!V.tabor && !V.klece.includes(o.n);
      case 'medvedice_ledni': return V.klece.length === 3 && V.medved < 2;
      case 'kota': return !!V.aila && !K.byla;
      case 'balon': case 'stanice': case 'medvide_kra': return false;
    }
    return null;
  }
  async function rano() { await KO.rano(); }
  function KOTA_OTAZKA() { const p = pratel(V); return (p >= 2 && !K.varila) || (p >= 3 && !K.kamaradka); }
  return { pouzij, otazka, rano, poPriletu, JMENA, KO, pripad, viditelny, vyradit };
}
