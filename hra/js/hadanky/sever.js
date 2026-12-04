/* Hádanky Severu (fáze G):
   ohrada (matika)     – rozdělit soby do ohrad stejně: kolik v každé a kolik zbude (dělení se zbytkem)
   retezec (přírodověda) – potravní řetězec: přetáhnout karty do řady „kdo je potravou pro koho“
   sane (vlastivěda)   – jízda saněmi po zamrzlé zátoce podle pokynů lišky (světové strany), tenký led praská
   klec (matika)       – číselný zámek klece: každá číslice = výsledek příkladu
   vysilacka (angličtina) – polární vysílačka: poslechni anglické slovo a vyber obrázek */
import { zvuk } from '../zvuk.js';
import { ctx, okno, hotovo, zapis, el, srdce, zatres, cekej, tahatelny, spriteCanvas } from './zaklad.js';
import { rnd, pick, zamichej, maxNasob } from '../ucivo.js';
import { ciselnik } from './stavba.js';

const tvar = (n, a, b, c) => n === 1 ? a : n > 1 && n < 5 ? b : c;
const napoveda = (o) => { const p = el('p', 'hnapoveda'); p.hidden = true; o.plocha.after(p); return t => { p.innerHTML = t; p.hidden = !t; }; };

/* ---------- Ohrada: dělení se zbytkem ---------- */
export async function ohrada({ kola = 2 } = {}) {
  const S = ctx.S, m = maxNasob(S.nast);
  const o = okno({ titul: 'Sobi do ohrad', predmet: 'matika', trida: 'hsever hohrada' });
  const pole = el('div', 'svohrady'), stado = el('div', 'svstado'), prava = el('div', 'svprava');
  const levy = el('div', 'svlevy'); levy.append(stado, pole);
  o.plocha.append(levy, prava);
  const nap = napoveda(o);
  let chyby = 0;
  for (let k = 0; k < kola; k++) {
    const K = rnd(3, Math.min(5, m)), q = rnd(3, m), r = rnd(1, K - 1), N = K * q + r;
    pole.textContent = ''; stado.textContent = ''; prava.textContent = ''; nap('');
    const ohr = Array.from({ length: K }, (_, i) => { const d = el('div', 'svohr', `<small>${i + 1}. ohrada</small><div></div>`); pole.append(d); return d.lastChild; });
    const sobi = Array.from({ length: N }, () => { const s = el('span', 'svsob', '🦌'); stado.append(s); return s; });
    const kroky = [
      { t: `Áila má <b>${N} sobů</b> a <b>${K} ohrady</b>. Do každé ohrady má jít <b>stejně</b> sobů – co nejvíc. <b>Kolik sobů bude v každé ohradě?</b>`, v: q, jed: 'sobů v ohradě',
        nap: `Hledej největší číslo, které vynásobené ${K} je nejvýš ${N}. Třeba ${K} · ${q - 1} = ${K * (q - 1)}, ${K} · ${q} = ${K * q}, ${K} · ${q + 1} = ${K * (q + 1)}.`, popis: `${N} : ${K} = ? (zb.)` },
      { t: `Do ${K} ohrad šlo po ${q} sobech. <b>Kolik sobů zbylo venku?</b>`, v: r, jed: tvar(r, 'sob zbyl', 'sobi zbyli', 'sobů zbylo'),
        nap: `${K} · ${q} = ${K * q}. A ${N} − ${K * q} = ?`, popis: `${N} − ${K}·${q}` },
    ];
    for (let i = 0; i < kroky.length; i++) {
      const kr = kroky[i]; o.zadani(kr.t); prava.textContent = '';
      let pokus = 0;
      await new Promise(ok => {
        const cis = ciselnik(kr.jed, async x => {
          if (x === kr.v) {
            zapis('matika', 'ohrada', true, ''); cis.remove(); nap('');
            if (i === 0) {   // sobi naběhnou do ohrad
              for (let j = 0; j < K * q; j++) { ohr[j % K].append(sobi[j]); zvuk('pust', { vyska: 1 + (j % 5) * 0.06, odstup: 0 }); await cekej(70); }
              o.bublina(`${N} : ${K} = ${q}, zbytek ${r}`, 'ok', 2200);
            } else { stado.classList.add('zbyli'); o.bublina(`${N} : ${K} = ${q} (zbytek ${r}). Zbylé soby si Áila vezme ke kotě!`, 'ok', 2600); srdce(stado, 4, '🦌'); }
            await cekej(1600); ok(); return;
          }
          chyby++; pokus++; zapis('matika', 'ohrada', false, `${kr.popis} (odpověď ${x})`); zatres(cis); cis.smaz();
          if (pokus === 1) o.bublina(i === 0 ? (x * K > N ? 'To by sobů nestačilo!' : 'Do ohrad se jich vejde víc.') : 'Spočítej to ještě jednou.', 'chyba');
          if (pokus === 2) nap('<b>Nápověda:</b> ' + kr.nap);
          if (pokus >= 3) { nap(`Správně je <b>${kr.v}</b>. Zadej ho.`); }
        });
        cis._test = kr.v; prava.append(cis);
      });
    }
  }
  return hotovo(o, 'Všichni sobi jsou v ohradách!', chyby);
}

/* ---------- Potravní řetězec ---------- */
const RETEZCE = [
  [['🌿', 'lišejník'], ['🦌', 'sob'], ['🐺', 'vlk']],
  [['🌱', 'tráva'], ['🐹', 'lumík'], ['🦊', 'polární liška']],
  [['🌱', 'tráva'], ['🐹', 'lumík'], ['🦉', 'sněžná sova']],
  [['🌾', 'semínka'], ['🐭', 'myš'], ['🦉', 'sova']],
  [['🍃', 'list'], ['🐛', 'housenka'], ['🐦', 'sýkora'], ['🦅', 'jestřáb']],
  [['🦠', 'drobné řasy'], ['🐟', 'ryba'], ['🦭', 'tuleň'], ['🐻‍❄️', 'lední medvěd']],
  [['🦠', 'drobné řasy'], ['🦐', 'korýš'], ['🐟', 'ryba'], ['🐧', 'tučňák']],
];
export async function retezec({ jmeno = 'Jinovatka' } = {}) {
  const o = okno({ titul: 'Potravní řetězec', predmet: 'priroda', trida: 'hsever hretezec' });
  const rada = el('div', 'svrada'), karty = el('div', 'svkarty');
  o.plocha.append(rada, karty);
  const nap = napoveda(o);
  let chyby = 0;
  const kratke = zamichej(RETEZCE.filter(r => r.length === 3)), dlouhe = zamichej(RETEZCE.filter(r => r.length === 4));
  for (const R of [kratke[0], dlouhe[0]]) {
    o.zadani(`${jmeno}: „Kdo koho v přírodě jí?“ <b>Přetáhni karty do řady.</b> Šipka znamená <b>„je potravou pro“</b>. Na začátku je vždycky rostlina.`);
    rada.textContent = ''; karty.textContent = ''; nap('');
    const sloty = R.map((_, i) => {
      if (i) rada.append(el('span', 'svsipka', '→'));
      const s = el('div', 'svslot', `<small>${i + 1}.</small>`); s.dataset.cil = i; rada.append(s); return s;
    });
    const navic = pick(RETEZCE.flat().filter(([e]) => !R.some(([x]) => x === e)));   // jedna karta navíc
    let hotovych = 0, pokus = 0;
    await new Promise(ok => {
      for (const [e, n] of zamichej([...R, navic])) {
        const k = el('div', 'svkarta', `<span>${e}</span><b>${n}</b>`); const idx = R.findIndex(([x]) => x === e);
        k._test = idx === hotovych;
        tahatelny(k, { pusten: async cil => {
          const i = +cil.dataset.cil;
          if (i === idx && !cil.classList.contains('plny')) {
            cil.classList.add('plny'); cil.append(k); k.dataset.zamceno = 1; hotovych++; zapis('priroda', 'retezec', true, '');
            karty.querySelectorAll('.svkarta').forEach(x => x._test = R.findIndex(([y]) => x.textContent.startsWith(y)) === hotovych);
            if (hotovych === R.length) { o.bublina(R.map(x => x[1]).join(' → '), 'ok', 2600); srdce(rada, 5, '🌿'); setTimeout(ok, 2200); }
            return true;
          }
          chyby++; pokus++; zapis('priroda', 'retezec', false, `${n} na ${i + 1}. místo (${R.map(x => x[1]).join('→')})`); zatres(cil);
          o.bublina(idx < 0 ? `${n} do tohohle řetězce nepatří.` : i === 0 ? 'Na začátku řetězce je vždycky rostlina – ta si potravu vyrobí ze slunce.' : `Kdo by snědl ${R[i - 1]?.[1] || 'rostlinu'}?`, 'chyba', 3000);
          if (pokus >= 2) nap('<b>Nápověda:</b> Začni rostlinou. Pak býložravec, který ji jí. Na konci šelma nebo dravec, kterého už nikdo neloví.');
          return false;
        } });
        karty.append(k);
      }
    });
  }
  return hotovo(o, 'Řetězec drží pohromadě!', chyby);
}

/* ---------- Saně po zamrzlé zátoce ---------- */
const STR = { S: [0, -1, 'sever'], V: [1, 0, 'východ'], J: [0, 1, 'jih'], Z: [-1, 0, 'západ'] };
export async function sane({ jmeno = 'Jinovatka' } = {}) {
  const o = okno({ titul: 'Saně po ledu', predmet: 'vlastiveda', trida: 'hsever hsane' });
  const N = 6;
  /* trasa: z jihozápadu (0,5) k táboru na severovýchodě (5,0), kroky na sever a na východ, jednou i zpět na západ nebo jih */
  const kroky = zamichej([...'SSSSS', ...'VVVVV']);
  const cesta = [[0, N - 1]]; for (const k of kroky) { const [x, y] = cesta.at(-1); cesta.push([x + STR[k][0], y + STR[k][1]]); }
  const naCeste = (x, y) => cesta.some(([a, b]) => a === x && b === y);
  const diry = new Set();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!naCeste(x, y) && cesta.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1) && Math.random() < 0.8) diry.add(x + ',' + y);
  const pokyny = []; for (const k of kroky) { if (pokyny.length && pokyny.at(-1)[0] === k) pokyny.at(-1)[1]++; else pokyny.push([k, 1]); }
  o.zadani(`${jmeno} zná bezpečnou cestu přes zátoku. Tmavý led je tenký! <b>Řiď saně šipkami podle jejích pokynů.</b> Sever je nahoře.`);
  const led = el('div', 'svled'), bok = el('div', 'svbok');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const b = el('div', 'svpole' + (diry.has(x + ',' + y) ? ' tenky' : '') + (x === N - 1 && y === 0 ? ' cil' : ''));
    b.style.gridArea = `${y + 1}/${x + 1}`; led.append(b);
  }
  const sn = el('div', 'svsane', '🛷'); led.append(sn);
  const seznam = el('ol', 'svpokyny', pokyny.map(([k, n]) => `<li>${n} ${tvar(n, 'políčko', 'políčka', 'políček')} na <b>${STR[k][2]}</b></li>`).join(''));
  const ruz = el('div', 'svruz');
  for (const k of ['S', 'Z', 'V', 'J']) { const b = el('button', 'svs ' + k, k); b.dataset.k = k; ruz.append(b); }
  bok.append(el('b', '', `${jmeno} radí:`), seznam, ruz);
  o.plocha.append(led, bok);
  const nap = napoveda(o);
  let x = 0, y = N - 1, chyby = 0, krok = 0, zamek = false;
  const pozice = () => { sn.style.gridArea = `${y + 1}/${x + 1}`; };
  const oznac = () => { let s0 = 0; seznam.querySelectorAll('li').forEach((li, i) => { const s1 = s0 + pokyny[i][1]; li.className = krok >= s1 ? 'hotovo' : krok >= s0 ? 'ted' : ''; s0 = s1; });
    const dal = kroky[krok]; ruz.querySelectorAll('button').forEach(b => b._test = b.dataset.k === dal); };
  pozice(); oznac();
  return new Promise(hot => {
    ruz.onclick = async e => {
      const k = e.target.closest('button')?.dataset.k; if (!k || zamek) return;
      const nx = x + STR[k][0], ny = y + STR[k][1];
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) { o.bublina('Tam už je břeh – saně tam nevyjedou.', 'chyba'); return; }
      zamek = true; zvuk('krok_pisek', { vyska: 1.4 });
      x = nx; y = ny; pozice(); await cekej(280);
      if (diry.has(x + ',' + y)) {
        chyby++; zapis('vlastiveda', 'sane', false, `pokyn ${kroky[krok]}, jela ${k}`);
        sn.classList.add('prask'); zvuk('zbluk'); o.bublina('Prask! Tenký led! Rychle zpátky.', 'chyba', 2200);
        await cekej(800); sn.classList.remove('prask'); x -= STR[k][0]; y -= STR[k][1]; pozice();
        if (chyby >= 2) nap(`<b>Nápověda:</b> Teď jeď na <b>${STR[kroky[krok]][2]}</b> (tlačítko ${kroky[krok]}). Sever je nahoře, jih dole, východ vpravo, západ vlevo.`);
        zamek = false; return;
      }
      if (k === kroky[krok] && naCeste(x, y)) { krok++; zapis('vlastiveda', 'sane', true, ''); nap(''); }
      else { const i = cesta.findIndex(([a, b]) => a === x && b === y); if (i >= 0) krok = i; }
      oznac();
      if (x === N - 1 && y === 0) { srdce(sn, 5, '❄️'); hot(await hotovo(o, 'Saně dojely na druhý břeh!', chyby)); return; }
      zamek = false;
    };
  });
}

/* ---------- Číselný zámek klece ---------- */
function cifra(S) {
  const m = maxNasob(S.nast), c = rnd(1, 9), b = rnd(2, m);
  return pick([
    { t: `${b * c} : ${b}`, v: c },
    { t: `? · ${b} = ${b * c}`, v: c },
    { t: `${c + b} − ${b}`, v: c },
    { t: `${b * c} : ${c}`, v: b <= 9 ? b : null, alt: true },
  ].filter(x => x.v != null && x.v <= 9));
}
export async function klec({ titul = 'Zámek klece', n = 1 } = {}) {
  const S = ctx.S;
  const o = okno({ titul, predmet: 'matika', trida: 'hsever hklec' });
  o.zadani('Zámek má tři kolečka s číslicemi. <b>Každá číslice je výsledek příkladu nad kolečkem.</b> Otáčej kolečky (klepnutím) a zkus odemknout.');
  const deska = el('div', 'svzamek'), nap = (o.plocha.append(deska), napoveda(o));
  let chyby = 0, pokus = 0, cf, kol;
  const nove = () => {
    cf = [cifra(S), cifra(S), cifra(S)]; kol = [0, 0, 0]; pokus = 0; nap(''); deska.textContent = '';
    cf.forEach((c, i) => {
      const k = el('div', 'svkol', `<p>${c.t}</p><button class="up">▲</button><b>0</b><button class="dn">▼</button>`);
      const b = k.querySelector('b'), ukaz = () => { b.textContent = kol[i]; k.querySelector('.up')._test = kol[i] !== c.v; };
      k.querySelector('.up').onclick = () => { kol[i] = (kol[i] + 1) % 10; zvuk('tik'); ukaz(); };
      k.querySelector('.dn').onclick = () => { kol[i] = (kol[i] + 9) % 10; zvuk('tik'); ukaz(); };
      b.onclick = k.querySelector('.up').onclick; k.nastav = v => { kol[i] = v; ukaz(); }; k._v = c.v; ukaz();
      deska.append(k);
    });
    deska.append(el('div', 'svzamecek', '🔒'));
  };
  nove();
  return new Promise(hot => {
    o.tlacitko('Odemknout', 'go', async () => {
      const spatne = cf.filter((c, i) => kol[i] !== c.v).length;
      if (!spatne) {
        zapis('matika', 'klec', true, ''); deska.querySelector('.svzamecek').textContent = '🔓'; zvuk('brana');
        o.bublina('Cvak! Zámek povolil.', 'ok', 0); hot(await hotovo(o, n === 3 ? 'Všechny klece jsou otevřené!' : 'Klec je otevřená!', chyby)); return;
      }
      chyby++; pokus++; zapis('matika', 'klec', false, cf.map((c, i) => `${c.t}=${kol[i]}`).join(', '));
      zatres(deska); o.bublina(spatne === 1 ? 'Skříp! Jedna číslice je špatně.' : `Skříp! ${spatne} číslice jsou špatně.`, 'chyba');
      if (pokus === 2) nap('<b>Nápověda:</b> U příkladu s otazníkem hledáš číslo, které vynásobené druhým číslem dá výsledek.');
      if (pokus >= 3) { nap(`Správně bylo <b>${cf.map(c => c.v).join(' – ')}</b>. Mrak zámek přenastavil – zkus nový!`); await cekej(2600); nove(); nap(''); }
    });
  });
}

/* ---------- Polární vysílačka (angličtina) ---------- */
const SLOVA = [['snow', '❄️', 'sníh'], ['ice', '🧊', 'led'], ['owl', '🦉', 'sova'], ['fox', '🦊', 'liška'], ['bear', '🐻‍❄️', 'medvěd'], ['reindeer', '🦌', 'sob'],
  ['fish', '🐟', 'ryba'], ['cold', '🥶', 'zima (studeno)'], ['sun', '☀️', 'slunce'], ['moon', '🌙', 'měsíc'], ['star', '⭐', 'hvězda'], ['tent', '⛺', 'stan'],
  ['sledge', '🛷', 'saně'], ['wind', '💨', 'vítr'], ['seal', '🦭', 'tuleň'], ['egg', '🥚', 'vejce']];
const mluv = w => { try { const u = new SpeechSynthesisUtterance(w); u.lang = 'en-GB'; u.rate = 0.8;
  const v = speechSynthesis.getVoices(); u.voice = v.find(x => x.lang?.startsWith('en-GB')) || v.find(x => x.lang?.startsWith('en')) || null; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };
export async function vysilacka({ kola = 5, jmeno = 'Nora' } = {}) {
  const o = okno({ titul: 'Polární vysílačka', predmet: 'anglictina', trida: 'hsever hvysilacka' });
  const radio = el('div', 'svradio'), volby = el('div', 'svvolby');
  o.plocha.append(radio, volby);
  const nap = napoveda(o);
  let chyby = 0;
  const vyber = zamichej(SLOVA).slice(0, kola);
  for (let k = 0; k < kola; k++) {
    const [w, e, cz] = vyber[k]; let pokus = 0; nap('');
    o.zadani(`${jmeno} chytá vysílačkou zprávy z polární stanice. <b>Poslechni si slovo a vyber správný obrázek.</b> (${k + 1}/${kola})`);
    radio.innerHTML = `<div class="svdisp">${w.toUpperCase()}</div><button class="btn svhraj">🔊 Znovu</button>`;
    radio.querySelector('.svhraj').onclick = () => mluv(w); setTimeout(() => mluv(w), 300);
    volby.textContent = '';
    await new Promise(ok => {
      const moz = zamichej([vyber[k], ...zamichej(SLOVA.filter(x => x[0] !== w)).slice(0, 3)]);
      for (const [w2, e2, cz2] of moz) {
        const b = el('button', 'svvol', `<span>${e2}</span>`); b._test = w2 === w;
        b.onclick = async () => {
          if (w2 === w) { zapis('anglictina', 'vysilacka', true, ''); b.classList.add('ok'); o.bublina(`<b>${w}</b> = ${cz}`, 'ok', 1600); mluv(w); await cekej(1500); ok(); return; }
          chyby++; pokus++; zapis('anglictina', 'vysilacka', false, `${w} (vybrala ${cz2})`); zatres(b); b.disabled = true; mluv(w);
          o.bublina(`To je <b>${w2}</b> – ${cz2}.`, 'chyba', 2400);
          if (pokus >= 2) nap(`<b>Nápověda:</b> ${w} znamená česky <b>${cz}</b>.`);
        };
        volby.append(b);
      }
    });
  }
  return hotovo(o, 'Zpráva je celá přijatá!', chyby);
}
