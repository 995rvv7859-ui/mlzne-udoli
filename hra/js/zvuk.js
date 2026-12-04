/* Zvuky hry – syntéza ve Web Audio (bez souborů, funguje offline) + hudba ze dvou prolínaných smyček (dole, napeti()).
   zvuk('mince') = jednorázový zvuk, smycka('prede') = smyčka (vrací { stop }), ambient('les' | null) = zvuky prostředí.
   AI zvuky: co je v zvuky/manifest.json, přehraje se ze souboru (zvuk(n, { synt: true }) vynutí syntézu); jinak syntéza. */

let A = null, master, bEf, bAmb, bHud, komp, SUM = null;
const N = { zap: true, hlasitost: 70, ambient: true, hudba: true, hudbaHl: 45 };
const posl = {};          // název → čas posledního přehrání (proti „kulometu“)
let hlasu = 0;            // současně hrajících uzlů
const MAX_HLASU = 40;
export const log = [];    // posledních 50 zvuků (testy)
let ztlumeno = false;

/* ---------- AI soubory ---------- */
const URL_Z = new URL('../zvuky/', import.meta.url);
let MANIF = {};
const BUF = {};
const manifP = fetch(new URL('manifest.json', URL_Z)).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(m => (MANIF = m || {}));
export const jeAI = n => !!MANIF[n];
async function nactiBuf(n) {
  if (!MANIF[n] || BUF[n] !== undefined || !A) return;
  BUF[n] = null;
  try { const r = await fetch(new URL(MANIF[n].soubor || MANIF[n], URL_Z)); BUF[n] = await A.decodeAudioData(await r.arrayBuffer()); }
  catch (e) { BUF[n] = false; }
}

/* ---------- kontext ---------- */
function init() {
  if (A) return A;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  A = new AC();
  komp = A.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 4; komp.attack.value = 0.003; komp.release.value = 0.2;
  master = A.createGain(); bEf = A.createGain(); bAmb = A.createGain();
  bEf.connect(master); bAmb.connect(master); master.connect(komp); komp.connect(A.destination);
  bHud = A.createGain(); bHud.gain.value = 0; bHud.connect(komp);   // hudba má vlastní hlasitost (nezávislou na zvucích)
  SUM = A.createBuffer(1, A.sampleRate * 2, A.sampleRate);
  const d = SUM.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  hlasitosti();
  manifP.then(() => Object.keys(MANIF).forEach(nactiBuf));
  return A;
}
function hlasitosti() {
  if (!A) return;
  const t = A.currentTime, h = N.zap ? Math.pow(N.hlasitost / 100, 1.6) : 0;
  master.gain.setTargetAtTime(h, t, 0.05);
  bAmb.gain.setTargetAtTime(N.ambient ? (ztlumeno ? 0.35 : 1) : 0, t, 0.4);
  bHud.gain.setTargetAtTime(N.hudba ? 0.55 * Math.pow(N.hudbaHl / 100, 1.6) : 0, t, 0.3);
  if (N.hudba) hudbaStart();
}
/* iPad: zvuk smí začít až po dotyku – při prvních dotycích kontext obnovit a zahrát tichý buffer */
function odemkni() {
  if (!init()) return;
  if (A.state !== 'running') A.resume?.();
  const b = A.createBufferSource(); b.buffer = A.createBuffer(1, 1, 22050); b.connect(A.destination); b.start(0);
  if (A.state === 'running') { odemceno = true; hudbaStart(); }
  if (A.state === 'running') ['pointerdown', 'touchend', 'keydown'].forEach(e => document.removeEventListener(e, odemkni, true));
}
['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, odemkni, true));
document.addEventListener('visibilitychange', () => { if (!A) return; document.hidden ? A.suspend?.() : A.resume?.(); });

export function nastav(n) { Object.assign(N, n || {}); hlasitosti(); if (!N.ambient || !N.zap) ambient(null); }
export function ztlum(ano) { if (ztlumeno === !!ano) return; ztlumeno = !!ano; hlasitosti(); }   // otevřené okno: zvuky prostředí potichu
export const stav = () => A ? A.state : 'zadny';

/* ---------- stavební kameny ---------- */
const kon = uz => { hlasu++; uz.onended = () => { hlasu--; }; };
/* výstup s volitelným panem */
function vystup(dest, pan) {
  if (!pan || !A.createStereoPanner) return dest;
  const p = A.createStereoPanner(); p.pan.value = pan; p.connect(dest); return p;
}
/* obálka: náběh a, doznění d (exponenciálně), hlasitost hl */
function obalka(t, a, d, hl, dest) {
  const g = A.createGain(); g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(hl, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  g.connect(dest); return g;
}
/* tón: f → f2 (nebo křivka [[dt, f], …]), typ vlny, volitelný filtr, vibrato */
function ton(t, { f = 440, f2, krivka, typ = 'sine', a = 0.005, d = 0.15, hl = 0.2, filtr, q = 1, vib, vibF = 6, dest, pan } = {}) {
  const o = A.createOscillator(); o.type = typ;
  o.frequency.setValueAtTime(f, t);
  if (krivka) for (const [dt, fk] of krivka) o.frequency.exponentialRampToValueAtTime(fk, t + dt);
  else if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  let cil = obalka(t, a, d, hl, vystup(dest || bEf, pan));
  if (filtr) { const fl = A.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filtr; fl.Q.value = q; fl.connect(cil); cil = fl; }
  if (vib) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = vibF; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + a + d + 0.05); }
  o.connect(cil); o.start(t); o.stop(t + a + d + 0.05); kon(o);
}
/* šum přes filtr: f → f2 */
function sum(t, { f = 1000, f2, q = 1, typ = 'bandpass', a = 0.005, d = 0.15, hl = 0.2, dest, pan } = {}) {
  const s = A.createBufferSource(); s.buffer = SUM; s.loop = true;
  const fl = A.createBiquadFilter(); fl.type = typ; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  s.connect(fl); fl.connect(obalka(t, a, d, hl, vystup(dest || bEf, pan)));
  s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.05); kon(s);
}
const sled = (t, tony, krok, o) => tony.forEach((f, i) => ton(t + i * krok, { ...o, f }));
const r = (a, b) => a + Math.random() * (b - a);

/* ---------- jednorázové zvuky ----------
   recept(t, v) – v = výška (násobek), každý má skupinu a popisek pro zvukovnu */
const NOTY = { C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, H5: 988, C6: 1047, E6: 1319, G6: 1568, C7: 2093 };
export const ZVUKY = {
  /* ovládání */
  klik: ['Ovládání', 'Tlačítko', (t, v) => ton(t, { f: 1700 * v, f2: 1100 * v, typ: 'triangle', d: 0.04, hl: 0.07 })],
  okno: ['Ovládání', 'Otevření okna', t => sum(t, { f: 500, f2: 2600, q: 1.2, a: 0.06, d: 0.18, hl: 0.12 })],
  zavri: ['Ovládání', 'Zavření okna', t => sum(t, { f: 2400, f2: 500, q: 1.2, a: 0.02, d: 0.16, hl: 0.09 })],
  preskoc: ['Ovládání', 'Přeskočit hádanku', t => { sum(t, { typ: 'lowpass', f: 1400, f2: 250, d: 0.3, hl: 0.12 }); ton(t + 0.05, { f: 420, f2: 260, d: 0.22, hl: 0.08 }); }],
  toast: ['Ovládání', 'Zpráva', t => { ton(t, { f: NOTY.E6, d: 0.12, hl: 0.05 }); ton(t + 0.07, { f: NOTY.G6, d: 0.16, hl: 0.05 }); }],
  /* hádanky */
  zvedni: ['Hádanky', 'Zvednutí předmětu', (t, v) => ton(t, { f: 480 * v, f2: 820 * v, d: 0.08, hl: 0.11 })],
  pust: ['Hádanky', 'Položení na místo', (t, v) => { ton(t, { f: 700 * v, f2: 420 * v, typ: 'triangle', d: 0.09, hl: 0.14 }); sum(t, { typ: 'lowpass', f: 900, d: 0.05, hl: 0.12 }); }],
  zpet: ['Hádanky', 'Předmět se vrátil', (t, v) => ton(t, { f: 620 * v, f2: 360 * v, d: 0.16, hl: 0.09 })],
  spravne: ['Hádanky', 'Správně', t => { ton(t, { f: NOTY.G5, typ: 'triangle', d: 0.22, hl: 0.16 }); ton(t + 0.1, { f: NOTY.C6 * 1.122, typ: 'triangle', d: 0.35, hl: 0.16 }); ton(t + 0.1, { f: NOTY.C7 * 1.122, d: 0.3, hl: 0.03 }); }],
  vedle: ['Hádanky', 'Vedle (laskavě)', t => { ton(t, { f: 330, f2: 310, typ: 'triangle', d: 0.16, hl: 0.14, filtr: 1400 }); ton(t + 0.16, { f: 262, f2: 247, typ: 'triangle', d: 0.24, hl: 0.13, filtr: 1200 }); }],
  hotovo: ['Hádanky', 'Hádanka vyřešená (fanfára)', t => {
    sled(t, [NOTY.C5, NOTY.E5, NOTY.G5, NOTY.C6], 0.1, { typ: 'triangle', d: 0.25, hl: 0.15 });
    [NOTY.C6, NOTY.E6, NOTY.G6].forEach(f => ton(t + 0.42, { f, typ: 'triangle', a: 0.01, d: 0.9, hl: 0.08, vib: 4, vibF: 5 }));
    sled(t + 0.5, [NOTY.C7, 2637, 3136, 4186], 0.06, { d: 0.25, hl: 0.03 });
  }],
  mince: ['Hádanky', 'Mince', (t, v) => { ton(t, { f: 1568 * v, typ: 'square', d: 0.07, hl: 0.045 }); ton(t + 0.07, { f: 2093 * v, typ: 'square', d: 0.35, hl: 0.045 }); }],
  srdce: ['Hádanky', 'Srdíčka / hvězdičky', t => sled(t, [NOTY.E6, NOTY.G6, NOTY.C7], 0.07, { d: 0.3, hl: 0.06 })],
  napoveda: ['Hádanky', 'Nápověda', t => sled(t, [1760, 2349, 2637, 3520], 0.05, { d: 0.25, hl: 0.05 })],
  kapka: ['Hádanky', 'Kapka (kapátko)', (t, v) => ton(t, { f: 900 * v, f2: 2200 * v, a: 0.002, d: 0.07, hl: 0.18 })],
  vahy: ['Hádanky', 'Miska vah', t => { ton(t, { f: 2100, typ: 'triangle', d: 0.03, hl: 0.08 }); ton(t + 0.02, { f: 950, d: 0.25, hl: 0.06 }); }],
  zamek: ['Hádanky', 'Zámek cvakne', t => { sum(t, { typ: 'highpass', f: 3000, d: 0.02, hl: 0.15 }); ton(t + 0.05, { f: 1500, typ: 'square', d: 0.03, hl: 0.05, filtr: 3000 }); sum(t + 0.09, { f: 2200, q: 3, d: 0.03, hl: 0.15 }); }],
  lano: ['Hádanky', 'Napnuté lano', t => ton(t, { f: 180, f2: 240, typ: 'sawtooth', d: 0.35, hl: 0.1, filtr: 900, vib: 6, vibF: 9 })],
  zbluk: ['Hádanky', 'Žbluňk', (t, v) => { ton(t, { f: 260 * v, f2: 900 * v, a: 0.003, d: 0.12, hl: 0.16 }); sum(t + 0.03, { f: 1800, q: 0.8, d: 0.2, hl: 0.06 }); }],
  kamen: ['Hádanky', 'Kámen / těžká věc', t => { sum(t, { typ: 'lowpass', f: 350, d: 0.35, hl: 0.35 }); ton(t, { f: 90, f2: 50, d: 0.3, hl: 0.2 }); }],
  para: ['Hádanky', 'Pára', t => sum(t, { typ: 'highpass', f: 3500, a: 0.15, d: 0.9, hl: 0.05 })],
  nalit: ['Hádanky', 'Vylití do hrnce', t => { for (let i = 0; i < 8; i++) sum(t + i * 0.06, { f: r(700, 1600), q: 3, d: 0.08, hl: 0.08 }); sum(t, { f: 1200, q: 0.5, a: 0.1, d: 0.5, hl: 0.06 }); }],
  jidlo: ['Hádanky', 'Jídlo je hotové', t => { ton(t, { f: 880, f2: 1320, d: 0.15, hl: 0.1 }); ton(t + 0.12, { f: 1320, f2: 1760, d: 0.3, hl: 0.1 }); }],
  /* mapa */
  tik: ['Mapa', 'Ukázat cestu', t => ton(t, { f: 1250, d: 0.05, hl: 0.07 })],
  vyraz: ['Mapa', 'Vyrazit', t => { ton(t, { f: 520, f2: 700, d: 0.08, hl: 0.07 }); ton(t + 0.07, { f: 780, d: 0.1, hl: 0.06 }); }],
  krok_trava: ['Mapa', 'Krok – tráva', (t, v) => sum(t, { f: 2600 * v, q: 0.7, a: 0.02, d: 0.09, hl: 0.07 })],
  krok_cesta: ['Mapa', 'Krok – cesta', (t, v) => { sum(t, { f: 1300 * v, q: 1.5, d: 0.04, hl: 0.11 }); sum(t + 0.03, { f: 900 * v, q: 1.5, d: 0.05, hl: 0.08 }); }],
  krok_most: ['Mapa', 'Krok – most', (t, v) => { ton(t, { f: 170 * v, f2: 130 * v, typ: 'triangle', d: 0.12, hl: 0.16 }); sum(t, { typ: 'lowpass', f: 700, d: 0.04, hl: 0.1 }); }],
  /* Sever: křupavý sníh (několik krátkých zrnek šumu), saně klouzající po ledu (sykot ližin + jemné drhnutí) */
  krok_snih: ['Mapa', 'Krok – sníh (Sever)', (t, v) => { for (let i = 0; i < 4; i++) sum(t + i * 0.018 + r(0, 0.01), { f: r(1500, 2600) * v, q: 2.2, a: 0.002, d: 0.035, hl: 0.07 }); sum(t, { typ: 'lowpass', f: 700 * v, a: 0.01, d: 0.07, hl: 0.06 }); }],
  sane_led: ['Mapa', 'Saně po ledu (Sever)', (t, v) => { sum(t, { typ: 'highpass', f: 3800 * v, a: 0.08, d: 0.45, hl: 0.05 }); sum(t, { f: 900 * v, f2: 1300 * v, q: 4, a: 0.06, d: 0.4, hl: 0.035 }); ton(t + 0.05, { f: 1900 * v, f2: 1700 * v, a: 0.05, d: 0.3, hl: 0.006 }); }],
  krok_pisek: ['Mapa', 'Krok – písek', (t, v) => sum(t, { typ: 'lowpass', f: 2200 * v, a: 0.02, d: 0.12, hl: 0.08 })],
  sebrat: ['Mapa', 'Sebrání', t => { ton(t, { f: 660, f2: 990, d: 0.1, hl: 0.1 }); ton(t + 0.08, { f: 1320, d: 0.15, hl: 0.07 }); }],
  poklad: ['Mapa', 'Poklad', t => { [0, 0.12, 0.24].forEach((d, i) => ZVUKY.mince[2](t + d, 1 + i * 0.12)); sled(t + 0.4, [2093, 2637, 3136, 4186], 0.06, { d: 0.3, hl: 0.03 }); }],
  truhla: ['Mapa', 'Truhla', t => { ton(t, { f: 110, f2: 170, typ: 'sawtooth', a: 0.05, d: 0.35, hl: 0.07, filtr: 700, vib: 8, vibF: 13 }); ZVUKY.poklad[2](t + 0.45); }],
  brana: ['Mapa', 'Brána', t => { ton(t, { f: 140, f2: 230, typ: 'sawtooth', a: 0.1, d: 0.5, hl: 0.07, filtr: 800, vib: 10, vibF: 11 }); ZVUKY.kamen[2](t + 0.6); }],
  kladivo: ['Mapa', 'Kladivo', (t, v) => { ton(t, { f: 950 * v, f2: 700 * v, typ: 'square', d: 0.05, hl: 0.05, filtr: 3000 }); sum(t, { f: 2500, q: 2, d: 0.05, hl: 0.12 }); ton(t, { f: 160, d: 0.08, hl: 0.15 }); }],
  stavba: ['Mapa', 'Stavba hotová', t => { [0, 0.28, 0.56].forEach((d, i) => ZVUKY.kladivo[2](t + d, 1 + i * 0.05)); ZVUKY.hotovo[2](t + 0.9); }],
  spanek: ['Mapa', 'Jde se spát', t => [NOTY.G5, NOTY.E5, NOTY.C5, 392, NOTY.C5].forEach((f, i) => ton(t + i * 0.45, { f, a: 0.02, d: 1.2, hl: 0.08, vib: 3, vibF: 4 }))],
  rano: ['Mapa', 'Ráno (ptáci)', t => { for (let i = 0; i < 3; i++) ptak(t + i * r(0.4, 0.8)); }],
  jist: ['Mapa', 'Jídlo (mňam)', t => { for (let i = 0; i < 3; i++) sum(t + i * 0.14 + r(0, 0.04), { f: r(1800, 2800), q: 3, d: 0.04, hl: 0.12 }); }],
  balon_horak: ['Mapa', 'Hořák balónu', t => { sum(t, { f: 700, q: 0.4, a: 0.06, d: 0.8, hl: 0.22 }); sum(t, { typ: 'lowpass', f: 220, a: 0.05, d: 0.8, hl: 0.25 }); }],
  vrtulka: ['Mapa', 'Vrtulka balónu (klepnutí)', t => { ton(t, { f: 150, f2: 260, typ: 'sawtooth', a: 0.005, d: 0.14, hl: 0.035, filtr: 900, vib: 40, vibF: 38 }); sum(t, { f: 1400, q: 0.8, a: 0.01, d: 0.12, hl: 0.06 }); }],
  vitr: ['Mapa', 'Poryv větru', t => { sum(t, { f: 350, f2: 900, q: 1.5, a: 0.5, d: 1.0, hl: 0.14 }); sum(t + 0.3, { f: 700, f2: 300, q: 2, a: 0.4, d: 0.9, hl: 0.08 }); }],
  /* zvířata */
  sob: ['Zvířata', 'Sob (frkne a zabručí)', t => { for (let i = 0; i < 6; i++) sum(t + i * 0.03, { typ: 'lowpass', f: r(500, 900), q: 3, a: 0.005, d: 0.05, hl: 0.12 }); sum(t, { f: 1600, q: 0.8, a: 0.02, d: 0.25, hl: 0.06 });
    ton(t + 0.32, { krivka: [[0.12, 115], [0.35, 90]], f: 100, typ: 'sawtooth', a: 0.04, d: 0.35, hl: 0.06, filtr: 500 }); }],
  jezek: ['Zvířata', 'Ježek (funí)', t => { for (let i = 0; i < 4; i++) sum(t + i * 0.11, { f: r(1800, 2600), q: 2, a: 0.01, d: 0.06, hl: 0.12 }); }],
  bobr: ['Zvířata', 'Bobr (ťuk ťuk + hryzání)', t => { ton(t, { f: 420, f2: 360, typ: 'triangle', d: 0.05, hl: 0.18 }); ton(t + 0.14, { f: 400, f2: 340, typ: 'triangle', d: 0.05, hl: 0.18 }); for (let i = 0; i < 5; i++) sum(t + 0.35 + i * 0.05, { f: 3200, q: 4, d: 0.025, hl: 0.08 }); }],
  zajic: ['Zvířata', 'Zajíc (dupnutí)', t => { ton(t, { f: 110, f2: 55, d: 0.15, hl: 0.3 }); sum(t, { typ: 'lowpass', f: 400, d: 0.06, hl: 0.15 }); ZVUKY.jezek[2](t + 0.3); }],
  sova: ['Zvířata', 'Sova (húú)', t => { ton(t, { f: 400, f2: 370, a: 0.06, d: 0.32, hl: 0.16, vib: 4, vibF: 7 }); ton(t + 0.55, { f: 410, f2: 355, a: 0.08, d: 0.55, hl: 0.16, vib: 5, vibF: 6 }); }],
  veverka: ['Zvířata', 'Veverka (čik-čik)', t => { for (let i = 0; i < 5; i++) ton(t + i * 0.07, { f: r(3000, 3400), f2: 2100, d: 0.035, hl: 0.07 }); }],
  jezevec: ['Zvířata', 'Jezevec (bručí)', t => { ton(t, { f: 140, f2: 105, typ: 'sawtooth', a: 0.03, d: 0.22, hl: 0.14, filtr: 600 }); ton(t + 0.28, { f: 130, f2: 100, typ: 'sawtooth', a: 0.03, d: 0.18, hl: 0.12, filtr: 500 }); }],
  medvedice: ['Zvířata', 'Medvědice (brum)', t => ton(t, { krivka: [[0.15, 130], [0.6, 85]], f: 100, typ: 'sawtooth', a: 0.1, d: 0.6, hl: 0.22, filtr: 450, q: 3, vib: 4, vibF: 5 })],
  krakor: ['Zvířata', 'Krákor (krá!)', t => [0, 0.32].forEach(d => { ton(t + d, { f: 900, f2: 560, typ: 'sawtooth', a: 0.01, d: 0.2, hl: 0.12, filtr: 1600, q: 4 }); sum(t + d, { f: 1300, q: 3, d: 0.18, hl: 0.08 }); })],
  netopyr: ['Zvířata', 'Netopýr (píp)', t => { for (let i = 0; i < 4; i++) ton(t + i * 0.09, { f: 5200, f2: 3800, d: 0.025, hl: 0.04 }); }],
  liska: ['Zvířata', 'Liška', t => { ton(t, { krivka: [[0.06, 1300], [0.18, 700]], f: 800, typ: 'triangle', d: 0.18, hl: 0.1 }); ton(t + 0.25, { krivka: [[0.06, 1250], [0.16, 650]], f: 760, typ: 'triangle', d: 0.16, hl: 0.08 }); }],
  /* tygřík */
  mnau: ['Tygřík', 'Mňau', t => ton(t, { krivka: [[0.12, 980], [0.45, 520]], f: 620, typ: 'sawtooth', a: 0.04, d: 0.45, hl: 0.1, filtr: 2200, q: 2, vib: 10, vibF: 7 })],
  mlask: ['Tygřík', 'Mlaskání u misky', t => { for (let i = 0; i < 4; i++) sum(t + i * 0.16 + r(0, 0.05), { f: r(2000, 3000), q: 3, d: 0.035, hl: 0.13 }); }],
  skok: ['Tygřík', 'Skok', t => { sum(t, { f: 500, f2: 2200, q: 1.5, a: 0.05, d: 0.18, hl: 0.12 }); ton(t + 0.35, { f: 120, f2: 70, d: 0.1, hl: 0.2 }); }],
  /* herna */
  karta: ['Herna', 'Otočení kartičky', t => { sum(t, { typ: 'highpass', f: 2800, d: 0.05, hl: 0.12 }); ton(t + 0.02, { f: 1250, d: 0.05, hl: 0.04 }); }],
  figurka: ['Herna', 'Tah figurkou', (t, v) => { ton(t, { f: 320 * v, f2: 260 * v, typ: 'triangle', d: 0.05, hl: 0.18 }); sum(t, { f: 1800, q: 2, d: 0.03, hl: 0.12 }); }],
  brani: ['Herna', 'Braní figurky', t => { ZVUKY.figurka[2](t, 1); ZVUKY.figurka[2](t + 0.12, 1.25); }],
  vyhra: ['Herna', 'Výhra', t => ZVUKY.hotovo[2](t)],
  prohra: ['Herna', 'Prohra (nevadí)', t => [NOTY.E5, NOTY.D5, NOTY.E5, NOTY.C5].forEach((f, i) => ton(t + i * 0.16, { f, typ: 'triangle', d: 0.3, hl: 0.09 }))],
  /* komiks */
  stranka: ['Komiks', 'Otočení stránky', t => { sum(t, { f: 1500, f2: 3500, q: 0.8, a: 0.05, d: 0.25, hl: 0.08 }); sum(t + 0.2, { typ: 'lowpass', f: 900, d: 0.05, hl: 0.05 }); }],
  bum: ['Komiks', 'BUM!', t => { ton(t, { f: 90, f2: 38, d: 0.7, hl: 0.4 }); sum(t, { typ: 'lowpass', f: 500, f2: 120, d: 0.6, hl: 0.35 }); }],
  sust: ['Komiks', 'ŠUST!', t => sum(t, { typ: 'highpass', f: 2200, a: 0.05, d: 0.35, hl: 0.12 })],
};
function ptak(t, hl = 0.05, dest) {
  const f = r(2600, 3800), n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) ton(t + i * 0.09, { f, f2: f * r(1.15, 1.4), d: 0.06, hl, dest, pan: r(-0.6, 0.6) });
}
/* zvuk podle typu objektu / zvířete v rozhovoru */
export const ZVIRE = { jezek: 'jezek', bobr: 'bobr', zajic: 'zajic', sova: 'sova', veverka: 'veverka', jezevec: 'jezevec', medvedice: 'medvedice',
  krakor: 'krakor', netopyr: 'netopyr', liska: 'liska', tygrik: 'mnau', liska_polarni: 'liska', sova_snezna: 'sova', medvedice_ledni: 'medvedice', sob: 'sob' };

export function zvuk(n, o = {}) {
  if (!N.zap) return;
  const z = ZVUKY[n]; if (!z) return;
  const ted = performance.now(); if (posl[n] && ted - posl[n] < (o.odstup ?? 50)) return; posl[n] = ted;
  log.push(n); if (log.length > 50) log.shift();
  if (!init() || hlasu > MAX_HLASU) return;
  const t = A.currentTime + 0.01, v = o.vyska || 1;
  if (!o.synt && BUF[n]) { const s = A.createBufferSource(); s.buffer = BUF[n]; s.playbackRate.value = v; const g = A.createGain(); g.gain.value = MANIF[n].hl ?? 1; s.connect(g); g.connect(bEf); s.start(t); kon(s); return; }
  try { z[2](t, v); } catch (e) { console.warn('zvuk', n, e); }
}

/* ---------- smyčky (předení, kohoutek, bublání, hořák, zvuky prostředí) ----------
   každá smyčka: start(dest) → { stop() } */
const SMYCKY = {
  prede: ['Tygřík', 'Předení', dest => {   // pulzy ~24 Hz přes dolní propust, dýchání nádech/výdech
    const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 24;
    const fl = A.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 520; fl.Q.value = 1.5;
    const s = A.createBufferSource(); s.buffer = SUM; s.loop = true; const sf = A.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 350; const sg = A.createGain(); sg.gain.value = 0.25;
    const g = A.createGain(); g.gain.value = 0; const dech = A.createOscillator(); dech.frequency.value = 0.55; const dg = A.createGain(); dg.gain.value = 0.1;
    const zakl = A.createConstantSource ? A.createConstantSource() : null;
    o.connect(fl); s.connect(sf); sf.connect(sg); sg.connect(fl); fl.connect(g); dech.connect(dg); dg.connect(g.gain);
    if (zakl) { zakl.offset.value = 0.18; zakl.connect(g.gain); zakl.start(); }
    o.start(); s.start(); dech.start(); return [g, [o, s, dech, zakl].filter(Boolean)];
  }],
  kohoutek: ['Hádanky', 'Tekoucí voda', dest => {
    const s = A.createBufferSource(); s.buffer = SUM; s.loop = true;
    const f1 = A.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 1500; f1.Q.value = 0.8;
    const l = A.createOscillator(); l.frequency.value = 7; const lg = A.createGain(); lg.gain.value = 500; l.connect(lg); lg.connect(f1.frequency);
    const g = A.createGain(); g.gain.value = 0.18; s.connect(f1); f1.connect(g); s.start(); l.start(); return [g, [s, l]];
  }],
  bublani: ['Hádanky', 'Bublání hrnce', dest => {
    const g = A.createGain(); g.gain.value = 1; let zive = true;
    const tik = () => { if (!zive) return; const t = A.currentTime; ton(t, { f: r(180, 320), f2: r(500, 900), a: 0.003, d: r(0.04, 0.08), hl: 0.12, dest: g }); setTimeout(tik, r(60, 220)); };
    tik(); return [g, [], () => { zive = false; }];
  }],
  horak: ['Mapa', 'Hořák balónu (stálý)', dest => {
    const s = A.createBufferSource(); s.buffer = SUM; s.loop = true;
    const f1 = A.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 650; f1.Q.value = 0.4;
    const f2 = A.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 200;
    const g = A.createGain(); g.gain.value = 0.16; s.connect(f1); s.connect(f2); f1.connect(g); f2.connect(g); s.start(); return [g, [s]];
  }],
  /* zvuky prostředí */
  les: ['Prostředí', 'Les ve dne (vítr v listí, ptáci)', dest => {
    const s = A.createBufferSource(); s.buffer = SUM; s.loop = true;
    const f1 = A.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 900;
    const g0 = A.createGain(); g0.gain.value = 0.05; const l = A.createOscillator(); l.frequency.value = 0.08; const lg = A.createGain(); lg.gain.value = 0.03; l.connect(lg); lg.connect(g0.gain);
    const g = A.createGain(); s.connect(f1); f1.connect(g0); g0.connect(g); s.start(); l.start();
    let zive = true; const tik = () => { if (!zive) return; ptak(A.currentTime, 0.022, g); setTimeout(tik, r(2500, 7000)); }; setTimeout(tik, 1500);
    return [g, [s, l], () => { zive = false; }];
  }],
  rybnik: ['Prostředí', 'U vody', dest => {
    const s = A.createBufferSource(); s.buffer = SUM; s.loop = true;
    const f1 = A.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 450; f1.Q.value = 0.6;
    const g0 = A.createGain(); g0.gain.value = 0.07; const l = A.createOscillator(); l.frequency.value = 0.15; const lg = A.createGain(); lg.gain.value = 0.04; l.connect(lg); lg.connect(g0.gain);
    const g = A.createGain(); s.connect(f1); f1.connect(g0); g0.connect(g); s.start(); l.start();
    let zive = true; const tik = () => { if (!zive) return; ton(A.currentTime, { f: r(300, 500), f2: r(900, 1400), a: 0.003, d: 0.08, hl: 0.03, dest: g, pan: r(-0.7, 0.7) }); setTimeout(tik, r(1500, 5000)); }; setTimeout(tik, 800);
    return [g, [s, l], () => { zive = false; }];
  }],
  tundra: ['Prostředí', 'Sever – vítr nad sněhem', dest => {
    const s = A.createBufferSource(); s.buffer = SUM; s.loop = true;
    const f1 = A.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 1.4;
    const l2 = A.createOscillator(); l2.frequency.value = 0.05; const l2g = A.createGain(); l2g.gain.value = 260; l2.connect(l2g); l2g.connect(f1.frequency);   // vítr hvízdá výš a níž
    const g0 = A.createGain(); g0.gain.value = 0.06; const l = A.createOscillator(); l.frequency.value = 0.11; const lg = A.createGain(); lg.gain.value = 0.045; l.connect(lg); lg.connect(g0.gain);
    const g = A.createGain(); s.connect(f1); f1.connect(g0); g0.connect(g); s.start(); l.start(); l2.start();
    return [g, [s, l, l2]];
  }],
  /* Sever v noci: vítr jako ve dne + jemné třpytivé tóny polární záře (pentatonika, dlouhý náběh, náhodně vlevo/vpravo) */
  tundra_noc: ['Prostředí', 'Sever v noci – vítr a polární záře', dest => {
    const [g, uzly] = SMYCKY.tundra[2](dest); let zive = true;
    const TONY = [1047, 1175, 1319, 1568, 1760, 2093];
    const zare = () => { if (!zive) return; const t = A.currentTime, f = TONY[Math.random() * TONY.length | 0];
      ton(t, { f, a: 0.9, d: 2.4, hl: 0.012, vib: 3, vibF: 5, dest: g, pan: r(-0.8, 0.8) }); ton(t + 0.15, { f: f * 1.5, a: 1.0, d: 2.0, hl: 0.006, dest: g, pan: r(-0.8, 0.8) });
      setTimeout(zare, r(1800, 4200)); };
    setTimeout(zare, 600);
    return [g, uzly, () => { zive = false; }];
  }],
  noc: ['Prostředí', 'Noc (cvrčci, sova)', dest => {
    const g = A.createGain(); let zive = true;
    const cvrcek = (pan, f) => { if (!zive) return; const t = A.currentTime; for (let i = 0; i < 3; i++) ton(t + i * 0.045, { f, a: 0.004, d: 0.025, hl: 0.012, dest: g, pan }); setTimeout(() => cvrcek(pan, f), r(450, 900)); };
    cvrcek(-0.5, 4300); setTimeout(() => cvrcek(0.4, 4650), 300);
    const sova = () => { if (!zive) return; const t = A.currentTime; ton(t, { f: 390, f2: 360, a: 0.06, d: 0.3, hl: 0.025, dest: g, pan: -0.3 }); ton(t + 0.5, { f: 400, f2: 350, a: 0.08, d: 0.5, hl: 0.025, dest: g, pan: -0.3 }); setTimeout(sova, r(12000, 25000)); };
    setTimeout(sova, 5000);
    return [g, [], () => { zive = false; }];
  }],
};
export const SMYCKY_SEZNAM = Object.fromEntries(Object.entries(SMYCKY).map(([k, [sk, p]]) => [k, [sk, p]]));

function spust(n, dest, nabeh = 0.15) {
  const sm = SMYCKY[n]; if (!sm || !init()) return null;
  const vystupG = A.createGain(); vystupG.gain.value = 0; vystupG.connect(dest);
  let uzly = [], konec;
  if (BUF[n]) { const s = A.createBufferSource(); s.buffer = BUF[n]; s.loop = true; const g = A.createGain(); g.gain.value = MANIF[n].hl ?? 1; s.connect(g); g.connect(vystupG); s.start(); uzly = [s]; }
  else { const [g, u, k] = sm[2](vystupG); g.connect(vystupG); uzly = u; konec = k; }
  vystupG.gain.setTargetAtTime(1, A.currentTime, nabeh);
  let pryc = false;
  return { stop(dozneni = 0.15) {
    if (pryc) return; pryc = true; konec?.();
    const t = A.currentTime; vystupG.gain.cancelScheduledValues(t); vystupG.gain.setTargetAtTime(0, t, dozneni);
    setTimeout(() => { uzly.forEach(u => { try { u.stop(); } catch (e) {} }); vystupG.disconnect(); }, dozneni * 6000 + 100);
  } };
}
const TICHO = { stop() {} };
export function smycka(n, max = 20) {   // max = pojistka v sekundách (okno zavřené uprostřed)
  if (!N.zap) return TICHO;
  log.push('~' + n); if (log.length > 50) log.shift();
  if (!init()) return TICHO;
  const s = spust(n, bEf); if (!s) return TICHO;
  if (max) setTimeout(() => s.stop(0.3), max * 1000);
  return s;
}
let amb = null, ambN = null;
export function ambient(n) {
  if (n && (!N.zap || !N.ambient)) n = null;
  if (n === ambN) return;
  if (amb) { amb.stop(1.2); amb = null; }
  ambN = n;
  if (n && !init()) { ambN = null; return; }
  if (n) { log.push('≈' + n); if (log.length > 50) log.shift(); amb = spust(n, bAmb, 1); if (!amb) ambN = null; }
}
export const ambientNyni = () => ambN;

/* ---------- hudba ----------
   Dvě stopy (hudba/klid.mp3, hudba/napeti.mp3) se stejným tempem hrají ve smyčce současně, přepíná se jen hlasitostí (prolnutí PROLNUTI s).
   napeti(klic, ano) = důvod k napětí (noc, jeskyně, komiks, Krákor…); dokud je aspoň jeden, hraje napětí.
   Mp3 nemají gapless hlavičku, takže dekodér vrátí i zpoždění kodéru (576 + 529 vzorků při 44,1 kHz) a výplň do celého rámce.
   Chromium (FFmpeg) nic neořízne → hudba začíná na 1105. vzorku; WebKit (Safari, iPad – na iOS všechny prohlížeče) ořízne
   zpoždění dekodéru 529 vzorků → začíná na 576. (změřeno test/hudba.py proti ffmpeg, shoda na 3e-5). Smyčka = celé sekundy (celé takty). */
const URL_H = new URL('../../hudba/', import.meta.url);
const STOPY = ['klid', 'napeti'], PROLNUTI = 2, SR0 = 44100;
const WEBKIT = typeof navigator !== 'undefined' && /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent);
const HUD = { buf: {}, zdroj: {}, g: {}, rezim: 'klid', start: null, duvody: new Set(), body: {} };
let hudbaP = null, odemceno = false;
/* začátek a délka smyčky v sekundách dekódovaného bufferu (platí i po převzorkování na 48 kHz) */
export function smyckaBody(b, webkit = WEBKIT) {
  const delka = Math.floor(b.duration - 0.02);                          // 300.042 s → 300 s
  const zac = b.duration - delka < 0.005 ? 0 : (webkit ? 576 : 1105) / SR0;  // < 5 ms navíc = prohlížeč ořízl sám (gapless)
  return { zac, delka };
}
/* mikroprolnutí na švu (4 ms ven / 4 ms dovnitř) – švem je vždy doba taktu, krátký pokles není slyšet, cvaknutí ano */
function upravSev(b, { zac, delka }) {
  const sr = b.sampleRate, n = Math.round(0.004 * sr), s0 = Math.round(zac * sr), e0 = Math.round((zac + delka) * sr);
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) { const w = Math.sin((i / n) * Math.PI / 2); d[s0 + i] *= w; if (e0 - 1 - i >= 0 && e0 - 1 - i < d.length) d[e0 - 1 - i] *= w; }
  }
}
function hudbaStart() {
  if (!A || !N.hudba || hudbaP || !odemceno) return;
  hudbaP = Promise.all(STOPY.map(async k => {
    const r = await fetch(new URL(k + '.mp3', URL_H)); if (!r.ok) throw new Error(k + ' ' + r.status);
    const b = await A.decodeAudioData(await r.arrayBuffer());
    const body = smyckaBody(b); upravSev(b, body); HUD.buf[k] = b; HUD.body[k] = body;
  })).then(() => {
    const t0 = A.currentTime + 0.15; HUD.start = t0;
    for (const k of STOPY) {
      const g = A.createGain(); g.gain.value = 0; g.connect(bHud); HUD.g[k] = g;
      const s = A.createBufferSource(); s.buffer = HUD.buf[k]; s.loop = true;
      const { zac, delka } = HUD.body[k]; s.loopStart = zac; s.loopEnd = zac + delka;
      s.connect(g); s.start(t0, zac); HUD.zdroj[k] = s;
    }
    HUD.rezim = HUD.duvody.size ? 'napeti' : 'klid';
    HUD.g[HUD.rezim].gain.setValueAtTime(0, t0); HUD.g[HUD.rezim].gain.linearRampToValueAtTime(1, t0 + 3);   // první náběh pomaleji
    log.push('♪' + HUD.rezim);
  }).catch(e => { console.warn('hudba', e); hudbaP = null; });
}
/* prolnutí: rovnovýkonové (sin/cos), aby uprostřed hudba nezeslábla */
function prolni(cil) {
  if (cil === HUD.rezim) return;
  HUD.rezim = cil; log.push('♪' + cil); if (log.length > 50) log.shift();
  if (!HUD.g.klid) return;
  const t = A.currentTime, K = 24;
  for (const k of STOPY) {
    const g = HUD.g[k].gain, z = g.value, na = k === cil ? 1 : 0;
    g.cancelScheduledValues(t);
    const krivka = new Float32Array(K + 1);
    for (let i = 0; i <= K; i++) { const u = i / K; krivka[i] = na ? Math.sqrt(z * z + (1 - z * z) * Math.sin(u * Math.PI / 2) ** 2) : z * Math.cos(u * Math.PI / 2); }
    g.setValueCurveAtTime(krivka, t + 0.01, PROLNUTI);
  }
}
let navratT = null;
export function napeti(klic, ano = true) {
  if (ano) HUD.duvody.add(klic); else HUD.duvody.delete(klic);
  clearTimeout(navratT);
  if (HUD.duvody.size) prolni('napeti');
  else navratT = setTimeout(() => { if (!HUD.duvody.size) prolni('klid'); }, 500);   // krátké mezery (okno za oknem) nepřepínají
}
export const hudba = () => ({ rezim: HUD.rezim, duvody: [...HUD.duvody], hraje: !!HUD.g.klid, start: HUD.start, body: HUD.body,
  _buf: HUD.buf, hl: HUD.g.klid ? { klid: HUD.g.klid.gain.value, napeti: HUD.g.napeti.gain.value, bus: bHud.gain.value } : null, cas: A ? A.currentTime : 0 });

if (typeof window !== 'undefined') window.ZVUK = { zvuk, smycka, ambient, nastav, ztlum, log, ZVUKY, SMYCKY: SMYCKY_SEZNAM, jeAI, stav, N, napeti, hudba, smyckaBody };
