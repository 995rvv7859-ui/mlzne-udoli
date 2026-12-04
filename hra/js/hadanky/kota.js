/* Hádanky Áiliny koty (fáze G2):
   tkani (matika)      – tkalcovský stav: Áila utkala půlku pásku, hrdinka domaluje druhou podle osy souměrnosti (svislá, pak vodorovná osa)
   polarka (vlastivěda) – pozorovatelna: na noční obloze najdi Velký vůz, prodluž zadní hvězdy 5× → Polárka = sever; pak světové strany
   sprezeni (matika)   – sobí spřežení: odjezd v hh:mm, cesta trvá X min → kdy přijedeš, kolik trvá cesta tam a zpátky (minuty ↔ hodiny) */
import { zvuk } from '../zvuk.js';
import { okno, hotovo, zapis, el, srdce, zatres, cekej } from './zaklad.js';
import { rnd, pick, zamichej } from '../ucivo.js';

const napoveda = o => { const p = el('p', 'hnapoveda'); p.hidden = true; o.plocha.after(p); return t => { p.innerHTML = t; p.hidden = !t; }; };

/* ---------- Tkaní: osová souměrnost ---------- */
const BARVY_TK = { r: '#c8463c', m: '#2f6fb5', z: '#f2c14e' };   // červená, modrá, žlutá (barvy sámských pásků)
/* půlka vzoru: řádky × sloupce, souvislé tvary (schody, kosočtverce, pruhy), ne náhodný šum */
function pulkaVzoru(R, C) {
  const v = Array.from({ length: R }, () => Array(C).fill(''));
  const b = zamichej(Object.keys(BARVY_TK));
  for (let x = 0; x < C; x++) v[0][x] = b[0];                     // lem
  const tvar = pick(['schody', 'kosoctverec', 'zuby']);
  for (let y = 1; y < R; y++) for (let x = 0; x < C; x++) {
    const d = tvar === 'schody' ? (x + y) % 4 === 0 || (x + y) % 4 === 1 && y % 2 : tvar === 'kosoctverec' ? Math.abs(x - (C >> 1)) + Math.abs(y - (R >> 1)) === (R >> 1) - 1 : x % 3 === y % 3;
    if (d) v[y][x] = y % 2 ? b[1] : b[2];
  }
  if (Math.random() < 0.6) v[R - 1][rnd(0, C - 1)] = b[1];         // drobná nepravidelnost, ať se nedá hádat
  return v;
}
export async function tkani({ jmeno = 'Áila' } = {}) {
  const o = okno({ titul: 'Tkalcovský stav', predmet: 'matika', trida: 'hkota htkani' });
  const nap = napoveda(o);
  const stav = el('div', 'ktstav'), prava = el('div', 'ktprava');
  o.plocha.append(stav, prava);
  const paleta = el('div', 'ktpaleta');
  let barva = 'r';
  for (const [k, c] of [...Object.entries(BARVY_TK), ['', '#fffaf0']]) {
    const b = el('button', 'ktbarva' + (k === barva ? ' vyb' : '') + (k ? '' : ' guma'), k ? '' : '⌫'); b.style.background = c; b.dataset.b = k;
    b.onclick = () => { barva = k; paleta.querySelectorAll('.ktbarva').forEach(x => x.classList.toggle('vyb', x === b)); zvuk('klik'); };
    paleta.append(b);
  }
  const hotB = el('button', 'btn go', 'Utkat ✓');
  prava.append(el('p', 'ktpozn', 'Vyber barvu a klepej (nebo táhni prstem) po prázdné půlce.'), paleta, hotB);
  let chyby = 0;
  /* kolo 1: svislá osa (zrcadlí se zleva doprava), kolo 2: vodorovná osa (shora dolů) */
  for (const osa of ['svisla', 'vodorovna']) {
    const R = osa === 'svisla' ? 6 : 4, C = osa === 'svisla' ? 6 : 12;       // rozměr dané půlky
    const pul = pulkaVzoru(R, C);
    const RR = osa === 'svisla' ? R : 2 * R, CC = osa === 'svisla' ? 2 * C : C;
    const cil = Array.from({ length: RR }, (_, y) => Array.from({ length: CC }, (_, x) =>
      osa === 'svisla' ? pul[y][x < C ? x : 2 * C - 1 - x] : pul[y < R ? y : 2 * R - 1 - y][x]));
    const dana = (x, y) => osa === 'svisla' ? x < C : y < R;
    const ted = cil.map((r, y) => r.map((c, x) => dana(x, y) ? c : ''));
    o.zadani(osa === 'svisla'
      ? `${jmeno} utkala <b>levou půlku</b> pásku. Domaluj <b>pravou půlku</b> tak, aby byl vzor <b>souměrný podle osy</b> – jako by se díval do zrcadla.`
      : `Teď je osa <b>vodorovná</b>. Horní půlka je hotová – domaluj <b>dolní</b>, aby se horní půlka v ose zrcadlila.`);
    nap(''); stav.textContent = ''; stav.className = 'ktstav ' + osa;
    stav.style.setProperty('--c', CC); stav.style.setProperty('--r', RR);
    const sit = el('div', 'ktsit'), cara = el('div', 'ktosa');
    stav.append(sit); sit.append(cara);
    const bunky = [];
    for (let y = 0; y < RR; y++) for (let x = 0; x < CC; x++) {
      const b = el('div', 'ktb' + (dana(x, y) ? ' dana' : ''));
      b.dataset.x = x; b.dataset.y = y; sit.append(b); bunky.push(b);
    }
    const kresli = () => bunky.forEach(b => {
      const x = +b.dataset.x, y = +b.dataset.y, c = ted[y][x];
      b.style.background = c ? BARVY_TK[c] : ''; b.classList.toggle('plna', !!c);
      if (!dana(x, y)) b._test = !!cil[y][x] && ted[y][x] !== cil[y][x];   // tygřík ukáže buňku, která má mít barvu
    });
    kresli();
    const maluj = b => {
      if (!b || b.classList.contains('dana')) return;
      const x = +b.dataset.x, y = +b.dataset.y; if (ted[y][x] === barva) return;
      ted[y][x] = barva; zvuk('tik', { vyska: 0.9 + y * 0.05 }); kresli();
    };
    let tahne = false;
    sit.onpointerdown = e => { e.preventDefault(); tahne = true; try { sit.setPointerCapture(e.pointerId); } catch (x) {} maluj(e.target.closest('.ktb')); };
    sit.onpointermove = e => { if (!tahne) return; maluj(document.elementFromPoint(e.clientX, e.clientY)?.closest('.ktb')); };
    sit.onpointerup = sit.onpointercancel = () => { tahne = false; };
    stav._vyres = () => { cil.forEach((r, y) => r.forEach((c, x) => { ted[y][x] = c; })); kresli(); };
    let pokus = 0;
    await new Promise(ok => {
      hotB.onclick = async () => {
        const spatne = bunky.filter(b => { const x = +b.dataset.x, y = +b.dataset.y; return ted[y][x] !== cil[y][x]; });
        if (!spatne.length) {
          zapis('matika', 'tkani', true, ''); hotB.disabled = true; nap('');
          stav.classList.add('hotovo'); srdce(stav, 5, '🧶');
          o.bublina(osa === 'svisla' ? 'Krásně souměrné!' : 'Pásek je utkaný!', 'ok', 1800);
          await cekej(1800); hotB.disabled = false; ok(); return;
        }
        chyby++; pokus++; zapis('matika', 'tkani', false, `osa ${osa}: ${spatne.length} špatných políček`); zatres(stav);
        spatne.forEach(b => { b.classList.remove('spatne'); void b.offsetWidth; b.classList.add('spatne'); });
        setTimeout(() => spatne.forEach(b => b.classList.remove('spatne')), 1600);
        if (pokus === 1) o.bublina(`Ještě ${spatne.length === 1 ? 'jedno políčko nesedí' : spatne.length < 5 ? spatne.length + ' políčka nesedí' : spatne.length + ' políček nesedí'} – blikají.`, 'chyba');
        if (pokus === 2) nap(`<b>Nápověda:</b> políčko hned u osy má stejnou barvu jako jeho soused přes osu. Čím dál od osy na jedné straně, tím dál na druhé.`);
        if (pokus >= 3) { nap('Áila ti ukázala, jak to má být. Prohlédni si to a klepni na <b>Utkat</b>.'); stav._vyres(); }
      };
    });
  }
  return hotovo(o, 'Pásek je utkaný!', chyby);
}

/* ---------- Polárka ---------- */
/* Velký vůz (Dubhe, Merak, Phecda, Megrez, Alioth, Mizar, Alkaid) v jednotkách; Polárka = Dubhe + 5 × (Dubhe − Merak) */
const VUZ = [[0, 0], [0, 1], [-1.1, 1.2], [-1.2, 0.35], [-2.1, 0.2], [-2.9, 0.3], [-3.8, 0.8]];
const STRANY = { S: 'sever', J: 'jih', V: 'východ', Z: 'západ' };
export async function polarka() {
  const o = okno({ titul: 'Pozorovatelna – Polárka', predmet: 'vlastiveda', trida: 'hkota hpolarka' });
  const nap = napoveda(o);
  const W = 800, Hh = 440, u = 44;
  const uhel = (rnd(-35, 35)) * Math.PI / 180, cs = Math.cos(uhel), sn = Math.sin(uhel);
  const rot = ([x, y]) => [x * cs - y * sn, x * sn + y * cs];
  const body = [...VUZ, [0, -5]].map(p => rot(p).map(v => v * u));
  const xs = body.map(p => p[0]), ys = body.map(p => p[1]);
  const ox = (W - (Math.max(...xs) - Math.min(...xs))) / 2 - Math.min(...xs) + rnd(-60, 60), oy = (Hh - 70 - (Math.max(...ys) - Math.min(...ys))) / 2 - Math.min(...ys) + 10;
  const B = body.map(([x, y]) => [x + ox, y + oy]), pol = B[7];
  const daleko = (x, y, d) => B.every(([a, b]) => Math.hypot(a - x, b - y) > d);
  let svg = `<svg viewBox="0 0 ${W} ${Hh}" class="kpnebe"><defs><radialGradient id="kpz"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fff8"/><stop offset="1" stop-color="#fff0"/></radialGradient></defs>
    <rect x="-1200" y="-400" width="${W + 2400}" height="${Hh + 800}" fill="#0d1b3a"/>
    <path d="M-1200 120 L0 120 Q200 60 400 110 T800 90 L2000 90 L2000 -400 L-1200 -400Z" fill="#2fbf8a22"/><path d="M-1200 170 L0 170 Q260 90 520 150 T800 130 L2000 130 L2000 60 L800 60 Q500 120 300 70 T0 110 L-1200 110Z" fill="#7d5bd622"/>`;   // pozadí přesahuje viewBox (bez švů při jiném poměru stran)
  for (let i = 0; i < 70; i++) { const x = rnd(0, W), y = rnd(0, Hh - 70); svg += `<circle cx="${x}" cy="${y}" r="${(Math.random() * 1.3 + 0.4).toFixed(1)}" fill="#fff" opacity="${(Math.random() * 0.5 + 0.3).toFixed(2)}"/>`; }
  const navnad = [];
  for (let i = 0; navnad.length < 5 && i < 200; i++) { const x = rnd(30, W - 30), y = rnd(20, Hh - 90); if (daleko(x, y, 70) && navnad.every(([a, b]) => Math.hypot(a - x, b - y) > 60)) navnad.push([x, y]); }
  const hvezda = ([x, y], r, cls) => `<g class="kphv ${cls}" data-x="${x}" data-y="${y}"><circle cx="${x}" cy="${y}" r="${r * 4}" fill="url(#kpz)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="26" fill="transparent"/></g>`;
  svg += `<polyline class="kpvuz" points="${[0, 1, 2, 3, 0, 3, 4, 5, 6].map(i => B[i].join(',')).join(' ')}"/>`;
  svg += `<line class="kpcara" x1="${B[1][0]}" y1="${B[1][1]}" x2="${pol[0]}" y2="${pol[1]}"/>`;
  svg += B.slice(0, 7).map((p, i) => hvezda(p, i < 2 ? 4 : 3.4, i < 2 ? 'vuz ukaz' : 'vuz')).join('') + navnad.map(p => hvezda(p, 3.6, 'jina')).join('') + hvezda(pol, 3.8, 'polarka');
  svg += `<path d="M-1200 ${Hh - 60} L0 ${Hh - 60} Q120 ${Hh - 95} 230 ${Hh - 70} T470 ${Hh - 80} T800 ${Hh - 65} L2000 ${Hh - 65} L2000 ${Hh + 400} L-1200 ${Hh + 400}Z" fill="#14233f"/>
    <text x="16" y="${Hh - 18}" class="kptxt">kota</text>`;
  svg += `</svg>`;
  const nebe = el('div', 'kpobal', svg);
  const volby = el('div', 'kpvolby');
  o.plocha.append(nebe, volby);
  const s = nebe.querySelector('svg');
  let chyby = 0;
  // krok 1: najdi Polárku
  o.zadani('Na nebi svítí <b>Velký vůz</b> – sedm hvězd jako vozík s ojí. Prodluž spojnici <b>dvou zadních hvězd vozíku</b> asi <b>5×</b> nahoru. Tam svítí <b>Polárka</b>. <b>Klepni na ni.</b>');
  const pk = s.querySelector('.polarka'); pk._test = true;
  await new Promise(ok => {
    let pokus = 0;
    s.onclick = e => {
      const g = e.target.closest('.kphv'); if (!g) return;
      if (g === pk) {
        zapis('vlastiveda', 'polarka', true, ''); s.onclick = null; pk._test = false;
        s.classList.add('nasla'); zvuk('spravne'); srdce(nebe, 5, '⭐'); nap('');
        o.bublina('To je Polárka! Svítí pořád nad severem – celá obloha se otáčí kolem ní.', 'ok', 2800);
        setTimeout(ok, 2400); return;
      }
      chyby++; pokus++; zapis('vlastiveda', 'polarka', false, g.classList.contains('vuz') ? 'klepla na hvězdu Velkého vozu' : 'klepla na jinou hvězdu');
      zatres(g); g.classList.add('vedle'); setTimeout(() => g.classList.remove('vedle'), 900);
      if (pokus === 1) o.bublina(g.classList.contains('vuz') ? 'Tahle hvězda patří k Velkému vozu. Polárka je dál, na prodloužené čáře.' : 'Tahle ne. Vyjdi od dvou zadních hvězd vozíku.', 'chyba');
      if (pokus === 2) { s.classList.add('ukaz'); nap('<b>Nápověda:</b> dvě zadní hvězdy vozíku blikají. Pokračuj od nich stejným směrem – pětkrát tak daleko, jak jsou od sebe.'); }
      if (pokus >= 3) { s.classList.add('cara'); nap('Čára tě dovede přímo k Polárce. Klepni na hvězdu na jejím konci.'); }
    };
  });
  // krok 2–3: světové strany
  const otazky = zamichej([
    { t: 'Polárka svítí nad <b>severem</b>. Když se na ni díváš, co máš <b>za zády</b>?', v: 'J', ch: 'Za zády je opačná strana než před tebou. Opak severu je…' },
    { t: 'Díváš se na Polárku, na sever. Co máš po <b>pravé ruce</b>?', v: 'V', ch: 'Na mapě je sever nahoře a vpravo je… Tam ráno vychází slunce.' },
    { t: 'Díváš se na sever. Co máš po <b>levé ruce</b>?', v: 'Z', ch: 'Vlevo od severu je strana, kde slunce zapadá.' },
  ]).slice(0, 2);
  for (const q of otazky) {
    o.zadani(q.t + ' <b>Vyber světovou stranu.</b>'); volby.textContent = ''; nap('');
    let pokus = 0;
    await new Promise(ok => {
      for (const [k, n] of Object.entries(STRANY)) {
        const b = el('button', 'btn kpstr', `<b>${k}</b> ${n}`); if (k === q.v) b._test = true;
        b.onclick = async () => {
          if (k === q.v) { zapis('vlastiveda', 'polarka', true, ''); b.classList.add('ok'); o.bublina(`Ano – ${STRANY[k]}!`, 'ok', 1500); await cekej(1300); ok(); return; }
          chyby++; pokus++; zapis('vlastiveda', 'polarka', false, `${q.t.replace(/<[^>]+>/g, '')} → ${n}`); zatres(b);
          if (pokus === 1) o.bublina(q.ch, 'chyba');
          if (pokus >= 2) nap(`<b>Nápověda:</b> S nahoře, J dole, V vpravo, Z vlevo. „<b>S</b>ever – <b>V</b>ýchod – <b>J</b>ih – <b>Z</b>ápad“ jdou po směru hodinových ručiček.`);
        };
        volby.append(b);
      }
    });
  }
  return hotovo(o, 'Polárka ti ukázala sever!', chyby);
}

/* ---------- Spřežení: čas příjezdu ---------- */
const hm = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
const delka = m => m < 60 ? `${m} minut` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} ${m === 60 ? 'hodina' : 'hodiny'}`;
export async function sprezeni({ odjezd, trvani, cil }) {
  const o = okno({ titul: 'Sobí spřežení', predmet: 'matika', trida: 'hkota hsprezeni' });
  const nap = napoveda(o);
  const jizd = el('div', 'kjrad'), volby = el('div', 'kjvolby');
  o.plocha.append(jizd, volby);
  const od = Math.round(odjezd / 5) * 5, pr = od + trvani;
  jizd.innerHTML = `<div class="kjsob">🦌🛷</div><table><tr><th>Odjezd</th><td>${hm(od)}</td></tr><tr><th>Cesta do cíle</th><td>${delka(trvani)}</td></tr><tr><th>Cíl</th><td>${cil}</td></tr></table>`;
  /* chybné odpovědi: minuty přes 60 bez převodu, o hodinu vedle, sečtené jen minuty */
  const spatneMin = Math.floor(od / 60) + ':' + String(od % 60 + trvani).padStart(2, '0');
  const otazky = [
    { t: `Vyjíždíš v <b>${hm(od)}</b> a cesta trvá <b>${delka(trvani)}</b>. <b>V kolik hodin přijedeš</b> do cíle?`, v: hm(pr),
      o: [hm(pr), hm(pr + 60), hm(pr - 10 < od ? pr + 10 : pr - 10), (od % 60) + trvani >= 60 ? spatneMin : hm(pr + 20)], ch: 'Přičti nejdřív celé hodiny, potom minuty. 60 minut = 1 hodina.' },
    { t: `Zpátky to trvá stejně dlouho. <b>Jak dlouho pojedeš tam i zpátky dohromady?</b>`, v: delka(2 * trvani),
      o: [delka(2 * trvani), delka(trvani + 30), delka(2 * trvani + 20), delka(Math.max(15, 2 * trvani - 30))], ch: `Tam ${delka(trvani)} a zpátky ${delka(trvani)} – sečti to.` },
  ];
  let chyby = 0;
  for (const q of otazky) {
    o.zadani(q.t); volby.textContent = ''; nap('');
    let pokus = 0;
    await new Promise(ok => {
      for (const v of zamichej([...new Set(q.o)])) {
        const b = el('button', 'btn kjvol', v); if (v === q.v) b._test = true;
        b.onclick = async () => {
          if (v === q.v) { zapis('matika', 'sprezeni', true, ''); b.classList.add('ok'); o.bublina('Přesně tak!', 'ok', 1400); await cekej(1200); ok(); return; }
          chyby++; pokus++; zapis('matika', 'sprezeni', false, `${q.t.replace(/<[^>]+>/g, '')} → ${v}`); zatres(b);
          if (pokus === 1) o.bublina(q.ch, 'chyba');
          if (pokus >= 2) nap(`<b>Nápověda:</b> ${q === otazky[0] ? `${hm(od)} + ${delka(trvani)}: ${trvani >= 60 ? `nejdřív + ${Math.floor(trvani / 60)} h, ` : ''}pak + ${trvani % 60} min. Když minut přeteče přes 60, přidej hodinu.` : `${trvani} + ${trvani} = ${2 * trvani} minut. ${2 * trvani >= 60 ? `60 minut je 1 hodina.` : ''}`}`);
        };
        volby.append(b);
      }
    });
  }
  return hotovo(o, `Spřežení dojelo: ${cil}!`, chyby);
}
