/* Herní stůl v herně: okno se stolem, vlevo hrací plocha (deska / karty), vpravo tygřík s bublinou, skóre a tlačítky.
   Tygřík mluví (střídá výraz mluvi/telo), mrká, raduje se a smutní. Hry (pexeso, dama, sachy) dostanou objekt stolu:
   { deska, rekni(t, vyraz, ms), hlaska(druh, data), nalada(v), skore(html), tlacitko(t, fn), volba(...), konec(...), pravidla(t), zavreno } */
import { okno, el, cekej } from '../hadanky/zaklad.js';
import { zvuk } from '../zvuk.js';
import * as TY from '../tygrik.js';

export const UROVNE = [
  { n: 'Kotě', p: 'Teprve se učí a plete se.', v: 48 },
  { n: 'Tygřík', p: 'Hraje opatrně, občas něco přehlédne.', v: 62 },
  { n: 'Velký tygr', p: 'Přemýšlí několik tahů dopředu.', v: 78 },
];

/* repliky tygříka podle události (hrdinku oslovuje v ženském rodě) */
const REPL = {
  start: ['Jupí, hrajeme! Začni ty.', 'Hraju rád, i když prohraju. Ty začínáš!', 'Tak schválně, kdo vyhraje? Začni!'],
  premysli: ['Hmmm… nech mě přemýšlet.', 'Moment, počítám tlapkama…', 'Hmm, kam jen…', 'Teď já!'],
  jejDobry: ['Chytrý tah!', 'Wow, to se mi líbí!', 'Ty jsi ale šikovná!', 'Tohle jsem nečekal!'],
  jejBere: ['Au! Můj kámen!', 'To bolelo… ale byl to dobrý tah!', 'Ty mi to dáváš!', 'Mňau, přišel jsem o figurku.'],
  jejViceBere: ['Dvojitý skok! Ty jsi kouzelnice!', 'Hop a hop! To bylo krásné!'],
  mujBere: ['Hehe, mňam!', 'Promiň, tohle si beru!', 'Chňap!'],
  zmena: ['Ještě není konec, ty to dokážeš!', 'Nevzdávej to, i já se pletu!'],
  jejTrefa: ['Trefa! To máš ale paměť!', 'Dvojice! Hraj znovu.', 'Super, ty si pamatuješ všechno!'],
  jejMinula: ['Skoro! Teď jdu já.', 'Ach jo, nebyly to ony. Jdu na to!', 'Tohle si zapamatuju… snad.'],
  mojeTrefa: ['Mám dvojici! Hraju ještě jednou.', 'Hurá, pamatoval jsem si to!'],
  mojeMinul: ['Jejda, spletl jsem se.', 'To nebylo ono… jsi na řadě.', 'Mňau, zapomněl jsem, kde to bylo.'],
  sach: ['Pozor, šach! Tvůj král je v ohrožení.', 'Šach! Musíš krále zachránit.'],
  davamSach: ['Šach! Teď ty musíš chránit krále.'],
  promena: ['Tvůj pěšec došel až na konec – teď je z něj dáma!'],
  dama: ['Máš dámu! Ta smí létat po celé úhlopříčce.'],
  musiSkakat: ['V dámě se musí skákat! Svítí ti kameny, které můžou skočit.'],
  vyhraJeji: ['Gratuluju, vyhrála jsi! Příště tě porazím!', 'Vyhrála jsi! Jsi fakt dobrá.'],
  vyhraMoje: ['Hurá, vyhrál jsem! Ale hrála jsi moc dobře.', 'Vyhrál jsem! Zahrajeme si odvetu?'],
  remiza: ['Remíza! Jsme stejně dobří.', 'Nikdo nevyhrál – to je spravedlivé!'],
};

export function stul({ titul, predmet, T, H }) {
  const o = okno({ titul, predmet: predmet || '', trida: 'hherna', bezTygra: true });
  o.zadani('');
  const deska = el('div', 'stdeska'), panel = el('aside', 'stpanel');
  const bub = el('div', 'stbub'), cv = el('canvas', 'sttyg'), skore = el('div', 'stskore'), tl = el('div', 'sttlac');
  panel.append(bub, cv, skore, tl); o.plocha.append(deska, panel);
  const jm = T?.jmeno || 'Tygřík';
  let zavreno = false, zavriFn = null, zaklad = 'telo', mluviDo = 0, mrkDo = 0, dalsiMrk = performance.now() + 3000, kresleno = '', hrPoza = '';
  const posledni = {};
  bub.hidden = true;

  /* hrdinka (vzadu vlevo) a tygřík (vpředu vpravo) v panelu */
  function kresli(now) {
    if (zavreno) return;
    let v = zaklad;
    if (now < mluviDo) v = Math.floor(now / 170) % 2 ? 'mluvi' : zaklad === 'telo' ? 'telo' : zaklad;
    else if (now > dalsiMrk) { mrkDo = now + 160; dalsiMrk = now + 2500 + Math.random() * 3000; }
    if (now < mrkDo && v === 'telo') v = 'mrk';
    const r = cv.getBoundingClientRect(), R = Math.min(2, devicePixelRatio || 1), k = `${v}|${hrPoza}|${r.width | 0}|${r.height | 0}`;
    if (k !== kresleno && r.width > 0) {
      kresleno = k;
      cv.width = r.width * R; cv.height = r.height * R;
      const g = cv.getContext('2d'), s = TY.tygSprite(v, 360);
      g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingQuality = 'high';
      const hs = H?.hrdinka && (H.hrdinka(480, hrPoza) || H.hrdinka(480, ''));
      if (hs) {   // hrdinka vysoká jako panel, ořízne se jen co přečnívá vlevo
        const mh = r.height * 0.98 / hs.h, w = hs.w * mh, h = hs.h * mh;
        g.drawImage(hs.c, r.width * 0.3 - w / 2, r.height - h, w, h);
      }
      const m = hs ? Math.min(r.width * 0.72 / s.w, r.height * 0.74 / s.h) : Math.min(r.width / s.w, r.height / s.h) * 0.96, w = s.w * m, h = s.h * m;
      g.drawImage(s.c, hs ? r.width - w : (r.width - w) / 2, r.height - h, w, h);
    }
    requestAnimationFrame(kresli);
  }
  requestAnimationFrame(kresli);

  let bubT = 0;
  const st = {
    o, deska, panel, jm,
    get zavreno() { return zavreno; },
    rekni(t, vyraz = null, ms = 2600) {
      bub.innerHTML = `<b>${jm}:</b> ${t}`; bub.hidden = false; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop');
      mluviDo = performance.now() + Math.min(2400, 300 + t.length * 45);
      if (vyraz) zaklad = vyraz;
      clearTimeout(bubT); if (ms) bubT = setTimeout(() => { bub.hidden = true; }, ms + t.length * 25);
    },
    hlaska(druh, ms) {   // náhodná replika (ne dvakrát stejná po sobě)
      const a = REPL[druh]; if (!a) return;
      let t; do t = a[Math.random() * a.length | 0]; while (a.length > 1 && t === posledni[druh]);
      posledni[druh] = t; st.rekni(t, null, ms);
    },
    nalada(v) { zaklad = v; },
    hrdinka(poza) { hrPoza = poza || ''; },
    skore(html) { skore.innerHTML = html; },
    tlacitko(t, fn, cls = '') { const b = el('button', 'btn ' + cls, t); b.onclick = fn; tl.append(b); return b; },
    vycisti() { deska.textContent = ''; tl.textContent = ''; skore.textContent = ''; },
    zavri() { zavreno = true; o.zavri(); },
    onZavri(fn) { zavriFn = fn; },
    pravidla(html) {
      const p = el('div', 'stpravidla', `<div><h3>Jak se hraje</h3>${html}<button class="btn go">Rozumím</button></div>`);
      p.querySelector('button').onclick = () => p.remove(); deska.append(p);
    },
  };
  o.tlacitko('Zavřít', 'go', () => { zavreno = true; const f = zavriFn; zavriFn = null; if (f) f(); else st.zavri(); });

  /* volba úrovně (a u pexesa sady a velikosti) – vrátí { uroven, sada, dvojic } nebo null (zavřeno) */
  st.volba = ({ uroven = 0, sady = null, sada, dvojic = 8, text = '' }) => new Promise(ok => {
    st.vycisti(); zaklad = 'telo';
    const v = { uroven, sada, dvojic };
    const box = el('div', 'stvolba');
    const kresliVolbu = () => {
      box.innerHTML = `${text ? `<p class="stvtext">${text}</p>` : ''}
        ${sady ? `<h3>Jaké karty?</h3><div class="stvsady">${sady.map(s => `<button class="stvsada${s.id === v.sada ? ' vyb' : ''}" data-sada="${s.id}"><b>${s.n}</b><small>${s.p}</small></button>`).join('')}</div>
        <h3>Kolik dvojic?</h3><div class="stvpocet">${[6, 8, 10].map(n => `<button class="stvn${n === v.dvojic ? ' vyb' : ''}" data-n="${n}">${n}</button>`).join('')}</div>` : ''}
        <h3>Jak silně má ${jm} hrát?</h3><div class="stvurovne">${UROVNE.map((u, i) => `<button class="stvur${i === v.uroven ? ' vyb' : ''}" data-u="${i}"><i data-v="${u.v}"></i><b>${u.n}</b><small>${u.p}</small></button>`).join('')}</div>
        <div class="stvhraj"><button class="btn go" id="stHraj">Hrajeme!</button></div>`;
      box.querySelectorAll('i[data-v]').forEach(i => { const s = TY.tygSprite('telo', 240), c = el('canvas'), h = +i.dataset.v, w = s.w * h / s.h, R = 2;
        c.width = w * R; c.height = h * R; c.style.width = w + 'px'; c.style.height = h + 'px'; c.getContext('2d').drawImage(s.c, 0, 0, c.width, c.height); i.append(c); });
    };
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'stHraj') { st.onZavri(null); box.remove(); ok(v); return; }
      if (b.dataset.sada) v.sada = b.dataset.sada;
      if (b.dataset.n) v.dvojic = +b.dataset.n;
      if (b.dataset.u) v.uroven = +b.dataset.u;
      kresliVolbu();
    };
    kresliVolbu(); deska.append(box);
    st.rekni(sady ? 'Vyber karty a jak silně mám hrát.' : 'Jak silně mám hrát?', 'telo', 0);
    st.onZavri(() => { st.zavri(); ok(null); });
  });

  /* konec hry: výsledek a odměna; vrátí true = hrát znovu */
  st.konec = (vysl, odm) => new Promise(ok => {
    const nadpis = { vyhra: 'Vyhrála jsi!', prohra: `Vyhrál ${jm}`, remiza: 'Remíza' }[vysl.vysledek];
    st.hlaska({ vyhra: 'vyhraJeji', prohra: 'vyhraMoje', remiza: 'remiza' }[vysl.vysledek], 0);
    if (vysl.vysledek === 'vyhra') st.hrdinka('radost');
    zvuk(vysl.vysledek === 'vyhra' ? 'vyhra' : vysl.vysledek === 'prohra' ? 'prohra' : 'srdce');
    zaklad = vysl.vysledek === 'prohra' ? 'radost' : vysl.vysledek === 'vyhra' ? 'radost' : 'telo';
    const p = el('div', 'stkonec ' + vysl.vysledek, `<div><h2>${nadpis}</h2>${vysl.skore ? `<p class="stkskore">${vysl.skore}</p>` : ''}
      <p class="stkodm">${odm.srdce ? `<span class="srd">+${odm.srdce} ♥</span>` : ''}${odm.mince ? `<span class="mn">+${odm.mince} mincí</span>` : ''}</p>
      ${odm.text ? `<p class="stkpozn">${odm.text}</p>` : ''}
      <div class="radek"><button class="btn" id="stKonec">Zpět do herny</button><button class="btn go" id="stZnovu">Hrát znovu</button></div></div>`);
    p.querySelector('#stZnovu').onclick = () => { st.onZavri(null); st.hrdinka(''); p.remove(); ok(true); };
    p.querySelector('#stKonec').onclick = () => { st.onZavri(null); ok(false); };
    st.onZavri(() => ok(false));
    deska.append(p);
  });
  return st;
}

/* pomocné: čekání, které skončí i zavřením okna */
export const pauza = (st, ms) => cekej(ms).then(() => !st.zavreno);
