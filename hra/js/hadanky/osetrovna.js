/* Ošetřovna – hádanky:
   prijem (přírodověda): podle příznaků urči nemoc, pak vyber pacientovi správný pelíšek (kde a jak dané zvíře žije, nemocné potřebuje teplo),
   sirup (matika): dávka v ml podle váhy (násobení), lžičky po 5 ml (dělení),
   naplast (matika): změř ránu na pravítku (cm, mm) a ustřihni náplast s přesahem (sčítání, převod cm ↔ mm). */
import { ctx, okno, hotovo, zapis, el, spriteCanvas, srdce, zatres, cekej } from './zaklad.js';
import { rnd, pick, zamichej, maxNasob } from '../ucivo.js';
import { ciselnik } from './stavba.js';

export const NEMOCI = {
  kasel: { n: 'kašel', lek: 'sirup', priznaky: ['pořád kašle', 'bolí ho v krku', 'skoro nemluví, jen chraptí'] },
  nachlazeni: { n: 'nastydnutí', lek: 'sirup', priznaky: ['třese se zimou', 'teče mu z nosu', 'kýchá'] },
  bricho: { n: 'bolí bříško', lek: 'kapky', priznaky: ['nechce jíst', 'drží se za bříško', 'snědl něco zkaženého'] },
  rana: { n: 'odřená tlapka', lek: 'mast', priznaky: ['kulhá', 'má odřenou tlapku', 'zasekl se do trnů'] },
};
export const PELISKY = {
  kamna: { n: 'U kamen', p: 'teplo a sucho' },
  listi: { n: 'V listí v tmavém koutě', p: 'tma, klid, ve dne se spí' },
  seno: { n: 'V seně na zemi', p: 'měkká tráva, schovaný v pelechu' },
  police: { n: 'Na vysoké polici', p: 'vysoko jako v dutině stromu' },
  voda: { n: 'U necky s vodou', p: 'voda na plavání a vlhko' },
};
/* správný pelíšek: nastydlý patří k teplu, jinak podle toho, jak zvíře žije */
export const DOMOV = {
  jezek: ['listi', 'Ježek je noční zvíře – ve dne spí schovaný v listí, kde je tma a klid.'],
  zajic: ['seno', 'Zajíc nemá noru – odpočívá v pelechu v trávě na zemi.'],
  veverka: ['police', 'Veverka spí vysoko na stromě v hnízdě nebo v dutině.'],
  sova: ['police', 'Sova odpočívá vysoko v dutině stromu – na vysoké polici se bude cítit jako doma.'],
  bobr: ['voda', 'Bobr bez vody nevydrží – potřebuje se namáčet a plavat.'],
};
export const MLADATA = { jezek: 'Ježeček Píchálek', zajic: 'Zajíček Hopsálek', sova: 'Sovička Hůhůlka', bobr: 'Bobřík Kousálek' };

const kg = n => n === 1 ? 'kilogram' : n < 5 ? 'kilogramy' : 'kilogramů';

/* ---------- příjem ---------- */
export async function prijem({ zvire, nemoc, jmeno }) {
  const N = NEMOCI[nemoc];
  const o = okno({ titul: 'Příjem pacienta', predmet: 'priroda', trida: 'hprijem' });
  const pac = el('div', 'hpacient'); pac.append(spriteCanvas(ctx.sprite(zvire), 180)); pac.append(el('div', 'hjmeno', jmeno));
  const volby = el('div', 'opvolby');
  o.plocha.append(pac, volby);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  let chyby = 0, pokus = 0;
  const priz = zamichej(N.priznaky).slice(0, 2);
  const krok = (zadani, moznosti, spravne, popis, vysvetli) => new Promise(ok => {
    o.zadani(zadani); volby.textContent = ''; pokus = 0; napov.hidden = true;
    for (const [k, t, s] of moznosti) {
      const b = el('button', 'opkarta', `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`);
      if (k === spravne) b._test = true;
      b.onclick = async () => {
        if (k === spravne) { zapis('priroda', 'prijem', true, ''); b.classList.add('ok'); o.bublina(vysvetli, 'ok', 3200); await cekej(1800); ok(); return; }
        chyby++; pokus++; zapis('priroda', 'prijem', false, `${popis} (vybrala ${t})`); b.classList.add('spatne'); b.disabled = true; zatres(b);
        o.bublina('To nebude ono. Zkus to znovu.', 'chyba');
        if (pokus >= 2) { napov.innerHTML = '<b>Nápověda:</b> ' + vysvetli; napov.hidden = false; }
      };
      volby.append(b);
    }
  });
  // 1) nemoc podle příznaků
  const nem = zamichej(Object.entries(NEMOCI)).map(([k, x]) => [k, x.n[0].toUpperCase() + x.n.slice(1)]);
  await krok(`${jmeno} <b>${priz[0]}</b> a <b>${priz[1]}</b>. Co mu asi je?`, nem, nemoc, `příznaky ${priz.join(', ')}`,
    `Příznaky „${priz[0]}“ a „${priz[1]}“ ukazují na: ${N.n}.`);
  // 2) pelíšek
  const [pel, proc] = nemoc === 'nachlazeni' ? ['kamna', 'Nastydlé zvířátko potřebuje hlavně teplo, aby se zahřálo.'] : DOMOV[zvire];
  await krok(`Kam ${jmeno.split(' ')[1] || jmeno} uložíš na noc? Vyber pelíšek, ve kterém se bude cítit jako doma.`,
    zamichej(Object.entries(PELISKY)).map(([k, x]) => [k, x.n, x.p]), pel, `pelíšek pro ${zvire} (${nemoc})`, proc);
  srdce(pac, 5);
  return { ...(await hotovo(o, `${jmeno} je uložený v pelíšku.`, chyby)), pelisek: pel };
}

/* ---------- sirup: ml podle váhy ---------- */
export async function sirup({ zvire, jmeno }) {
  const S = ctx.S, mx = Math.min(6, maxNasob(S.nast));
  const o = okno({ titul: 'Ranní vizita – sirup', predmet: 'matika', trida: 'hsirup' });
  const pac = el('div', 'hpacient'); pac.append(spriteCanvas(ctx.sprite(zvire), 170)); pac.append(el('div', 'hjmeno', jmeno));
  const stred = el('div', 'osstred'), prava = el('div', 'stprava');
  o.plocha.append(pac, stred, prava);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  let p, krok, pokus, chyby = 0, konec;
  const nove = () => {
    const vaha = rnd(2, mx), na1 = pick([2, 3, 4, 5]);   // ml na 1 kg
    p = { vaha, na1, ml: vaha * na1 };
    p.lzicky = p.ml % 5 === 0 ? p.ml / 5 : null;
    krok = 0; pokus = 0; napov.hidden = true;
    stred.innerHTML = `<div class="osvaha"><span>${vaha} kg</span></div><div class="osetiketa"><b>Sirup z jitrocele</b><span>Dávka: <b>${na1} ml</b> na každý <b>1 kg</b> váhy</span></div>`;
    o.zadani(`${jmeno} stoupl na váhu. Kolik <b>ml sirupu</b> mu dáš?`);
    cis.smaz(); cis._test = p.ml; cis.jednotka('ml');
  };
  const cis = ciselnik('ml', async x => {
    const v = krok === 0 ? p.ml : p.lzicky;
    if (x === v) {
      zapis('matika', 'vizita', true, '');
      if (krok === 0 && p.lzicky) { krok = 1; pokus = 0; napov.hidden = true; o.bublina(`Ano: ${p.vaha} · ${p.na1} = ${p.ml} ml.`, 'ok');
        o.zadani(`Odměřuješ lžičkou, do které se vejde <b>5 ml</b>. Kolik <b>lžiček</b> to bude?`); cis.smaz(); cis._test = p.lzicky; cis.jednotka('lžiček'); return; }
      srdce(pac, 5); o.bublina(`${jmeno}: Mňam, ani to nebylo hořké!`, 'ok', 0);
      konec(await hotovo(o, 'Sirup podán!', chyby)); return;
    }
    chyby++; pokus++; zapis('matika', 'vizita', false, krok === 0 ? `${p.vaha} kg · ${p.na1} ml = ? (${x})` : `${p.ml} ml : 5 = ? (${x})`); zatres(stred);
    o.bublina(krok === 0 ? (x === p.vaha + p.na1 ? 'Sečetla jsi to. Dávka je na KAŽDÝ kilogram – kolikrát?' : 'Přepočítej dávku.') : 'Kolikrát se 5 ml vejde do dávky?', 'chyba');
    if (pokus === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + (krok === 0 ? `${p.vaha} kg, na každý ${p.na1} ml: ${Array(p.vaha).fill(p.na1).join(' + ')}.` : `${p.ml} : 5 – kolikrát je 5 v ${p.ml}?`); napov.hidden = false; }
    if (pokus >= 3) { napov.innerHTML = `Správně bylo <b>${krok === 0 ? `${p.vaha} · ${p.na1} = ${p.ml} ml` : `${p.ml} : 5 = ${p.lzicky}`}</b>. Nová dávka:`; napov.hidden = false; await cekej(2600); nove(); }
  });
  prava.append(cis); nove();
  return new Promise(ok => { konec = ok; });
}

/* ---------- náplast: pravítko ---------- */
export async function naplast({ zvire, jmeno, titul = 'Ranní vizita – náplast' }) {
  const o = okno({ titul, predmet: 'matika', trida: 'hnaplast' });
  const pac = el('div', 'hpacient'); pac.append(spriteCanvas(ctx.sprite(zvire), 120)); pac.append(el('div', 'hjmeno', jmeno));
  const stred = el('div', 'osstred'), prava = el('div', 'stprava');
  o.plocha.append(pac, stred, prava);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  let p, krok, pokus, chyby = 0, konec;
  const pravitko = (zac, mm) => {   // 1 mm = 6 px, pravítko 0–12 cm
    const M = 7, X = mm2 => 20 + mm2 * M, s = [`<svg viewBox="0 -60 ${X(80) + 20} 135" class="ospravitko">`, `<rect x="0" y="0" width="${X(80) + 20}" height="70" rx="8" class="ospr"/>`];
    for (let i = 0; i <= 80; i++) {
      s.push(`<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${i % 10 === 0 ? 26 : i % 5 === 0 ? 18 : 10}" class="osryska"/>`);
      if (i % 10 === 0) s.push(`<text x="${X(i)}" y="56" class="oscis">${i / 10}</text>`);
    }
    s.push(`<rect x="${X(zac)}" y="-44" width="${mm * M}" height="22" rx="11" class="osrana"/>`,
      `<line x1="${X(zac)}" y1="-22" x2="${X(zac)}" y2="0" class="osvodit"/><line x1="${X(zac + mm)}" y1="-22" x2="${X(zac + mm)}" y2="0" class="osvodit"/>`);
    return s.join('') + '</svg>';
  };
  const nove = () => {
    const cm = rnd(2, 5), pul = Math.random() < 0.5, mm = cm * 10 + (pul ? 5 : 0), zac = rnd(0, Math.min(2, Math.floor((78 - mm) / 10))) * 10;
    p = { mm, zac, naplast: mm + 20 };
    krok = 0; pokus = 0; napov.hidden = true;
    stred.innerHTML = `<p class="ospopis">Odřenina na tlapce (červená) u pravítka. Čísla jsou centimetry, malé dílky milimetry.</p>${pravitko(zac, mm)}`;
    o.zadani(`Změř odřeninu. Kolik má <b>milimetrů</b>?`);
    cis.smaz(); cis._test = mm; cis.jednotka('mm');
  };
  const cis = ciselnik('mm', async x => {
    const v = krok === 0 ? p.mm : p.naplast;
    if (x === v) {
      zapis('matika', 'vizita', true, '');
      if (krok === 0) { krok = 1; pokus = 0; napov.hidden = true; o.bublina(`Ano, ${p.mm} mm = ${Math.floor(p.mm / 10)} cm${p.mm % 10 ? ' ' + p.mm % 10 + ' mm' : ''}.`, 'ok');
        o.zadani(`Náplast musí přesahovat odřeninu o <b>1 cm na každé straně</b>. Jak dlouhou náplast ustřihneš (v mm)?`); cis.smaz(); cis._test = p.naplast; return; }
      srdce(pac, 5); o.bublina(`${jmeno}: Už to skoro nebolí!`, 'ok', 0);
      konec(await hotovo(o, 'Tlapka je ošetřená!', chyby)); return;
    }
    chyby++; pokus++; zapis('matika', 'vizita', false, krok === 0 ? `měření ${p.mm} mm (${x})` : `náplast ${p.mm} + 20 mm (${x})`); zatres(stred);
    o.bublina(krok === 0 ? (x * 10 === p.mm || x === Math.floor(p.mm / 10) ? 'To jsou centimetry – převeď na milimetry (1 cm = 10 mm).' : 'Odečti, kde odřenina začíná a kde končí.')
      : (x === p.mm + 10 ? 'Přesah je na OBOU stranách.' : x === p.mm + 2 ? 'Přesah je 1 cm = 10 mm, ne 1 mm.' : 'Přičti přesah na obou stranách.'), 'chyba');
    if (pokus === 2) { napov.innerHTML = '<b>Nápověda:</b> ' + (krok === 0 ? `Začátek je na ${p.zac / 10} cm. Spočítej dílky až ke konci – každý dílek je 1 mm.` : `${p.mm} mm + 10 mm + 10 mm.`); napov.hidden = false; }
    if (pokus >= 3) { napov.innerHTML = `Správně bylo <b>${krok === 0 ? p.mm + ' mm' : `${p.mm} + 20 = ${p.naplast} mm`}</b>. Další měření:`; napov.hidden = false; await cekej(2600); nove(); }
  });
  prava.append(cis); nove();
  return new Promise(ok => { konec = ok; });
}
