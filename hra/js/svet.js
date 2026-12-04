/* Mapa světa (fáze E): oblasti Sever, Západ, Jih, Rovník, Východ. Zamčené oblasti jsou v mlze, dokud hráčka nemá
   jejich útržek mapy (S.svet.utrzky). Let balónem jde jen od balónu (režim let); z HUD jen prohlížení.
   Přílet do oblasti (fáze G): uloží se, stránka se načte znovu s mapou oblasti (hra.js podle S.svet.kde) a ukáže se scéna příletu.
   Stav: S.svet = { utrzky: ['sever'], byla: [], kde: 'udoli' } */
import { letet } from './hadanky/let.js';
import { spriteCanvas, el, ctx as HCTX } from './hadanky/zaklad.js';

const $ = id => document.getElementById(id);
/* x, y = bod v obrázku mapy (1376×768); kurz a km = z údolí (zpátky opačně); dilek = měřítko pro tuto cestu */
export const OBLASTI = {
  udoli: { n: 'Mlžné údolí', kr: 'Údolí', ik: '🏡', x: 705, y: 200, svetadil: 'Evropa (střední Evropa)', pas: 'mírný pás', krajina: 'listnaté a jehličnaté lesy, louky, řeky',
    zvirata: '🦔 🦫 🦉 🐇', p: 'Tvůj domov s ordinací. Čtvero ročních období: teplé léto, studená zima.' },
  sever: { n: 'Sever', n2: 'Severu', ik: '❄️', x: 745, y: 116, kurz: 'S', km: 2500, dilek: 500, svetadil: 'Evropa – Laponsko a Arktida', pas: 'studený (polární) pás',
    krajina: 'tundra (mechy, lišejníky, zakrslé břízy) a tajga (jehličnaté lesy)', zvirata: '🦌 🦊 🦉 🐻‍❄️', p: 'Dlouhá mrazivá zima, v létě slunce skoro nezapadá. Mrak tu chce ukrást mláďata sněžné sovy!',
    pozadi: 'p_sever' },
  zapad: { n: 'Západ', ik: '🦅', x: 255, y: 240, kurz: 'Z', km: 8000, dilek: 1000, svetadil: 'Severní Amerika', pas: 'mírný pás', krajina: 'prérie (travnaté pláně) a kaňony',
    zvirata: '🦬 🦝 🦅 🐺', p: 'Přes Atlantský oceán. Mrak tu krade orlí vejce.' },
  jih: { n: 'Jih', ik: '🦒', x: 770, y: 470, kurz: 'J', km: 6000, dilek: 1000, svetadil: 'Afrika', pas: 'tropický pás – savana', krajina: 'travnatá savana s akáty, období sucha a dešťů',
    zvirata: '🐘 🦒 🦓 🦁', p: 'Přes Středozemní moře a poušť Saharu. Mrak tu odvlekl slůně.' },
  rovnik: { n: 'Rovník', ik: '🦜', x: 410, y: 420, kurz: 'JZ', km: 10000, dilek: 2000, svetadil: 'Jižní Amerika', pas: 'tropický pás – deštný prales', krajina: 'deštný prales u veletoku Amazonky, celý rok teplo a vlhko',
    zvirata: '🦥 🐸 🐒 🦜', p: 'Daleko přes oceán. Mrak tu sbírá vzácné pralesničky.' },
  vychod: { n: 'Východ', ik: '🐅', x: 965, y: 300, kurz: 'JV', km: 6000, dilek: 1000, svetadil: 'Asie – Indie a Himálaj', pas: 'tropický pás a velehory', krajina: 'džungle, a nad ní nejvyšší hory světa',
    zvirata: '🐅 🐼 🐘 🐆', p: 'Domov tygříka. Někde vysoko v mlze je Mrakův Zvěřinec divů.' },
};
export const MAPY = ['udoli', 'sever'];   // oblasti s vlastní mapou (fáze G); ostatní mají zatím jen scénu příletu
export const PORADI = ['sever', 'zapad', 'jih', 'rovnik', 'vychod'];
const OPACNE = { S: 'J', SV: 'JZ', V: 'Z', JV: 'SZ', J: 'S', JZ: 'SV', Z: 'V', SZ: 'JV' };

/* A: { S, ulozit, hud, toast, rekni, ubehne, pridejMince, obr(id), hrdinka(v,p), tyg(v,h), jmeno, tygJmeno, pristal(cil) } */
export function vytvor(A) {
  const S = A.S, box = $('svet');
  const odemceno = id => id === 'udoli' || S.svet.utrzky.includes(id);
  let rezim = null;   // null = jen prohlížení, 'let' = u balónu
  let vybrana = null, img = null;

  function otevri(let_ = false) {
    rezim = let_ ? 'let' : null; vybrana = null;
    box.hidden = false; kresli();
  }
  const zavri = () => { box.hidden = true; };

  function kresli() {
    const kde = S.svet.kde;
    box.innerHTML = `<div class="svhorni"><button class="ibtn" id="svZpet">← ${kde === 'udoli' ? 'Mapa údolí' : 'Mapa ' + (OBLASTI[kde].n2 || OBLASTI[kde].n)}</button><h2>Mapa světa</h2>
      <span class="svutrzky" title="útržky Mrakovy mapy">🗺️ Útržky mapy <b>${S.svet.utrzky.length}/5</b></span></div>
      <div class="svobal"><div class="svmapa"><div class="svzoom"><img class="svimg" alt=""><svg viewBox="0 0 1376 768" class="svsvg"></svg></div></div></div>
      <div class="svlegenda"><div class="svkompas"><svg viewBox="-50 -50 100 100"><circle r="44" fill="#fffaf0" stroke="#8a5530" stroke-width="4"/>
        <path d="M0-36L8 0 0 6-8 0z" fill="#e2553f"/><path d="M0 36L8 0 0-6-8 0z" fill="#6b6585"/><text y="-21" text-anchor="middle" font-size="15" font-weight="800">S</text>
        <text y="33" text-anchor="middle" font-size="15" font-weight="800">J</text><text x="29" y="5" text-anchor="middle" font-size="15" font-weight="800">V</text><text x="-29" y="5" text-anchor="middle" font-size="15" font-weight="800">Z</text></svg></div>
        <div class="svpasy"><b>Podnebné pásy</b><span><i style="background:#fff;border:1px solid #bbb"></i>studený</span><span><i style="background:#9fcf5a"></i>mírný</span><span><i style="background:#f3c65a"></i>pouště</span><span><i style="background:#3f8f3a"></i>tropický les</span></div></div>
      <div class="svpanel" hidden></div>`;
    box.querySelector('#svZpet').onclick = () => zavri();
    const mapa = box.querySelector('.svzoom'), im = box.querySelector('.svimg');
    const src = A.obr('svet_mapa'); if (src) im.src = src; else mapa.classList.add('bezobr');
    img = im;
    for (const [id, o] of Object.entries(OBLASTI)) {
      const ok = odemceno(id);
      if (!ok) {   // mlha přes zamčenou oblast
        const m = el('div', 'svmlha'); m.style.left = o.x / 13.76 + '%'; m.style.top = o.y / 7.68 + '%'; m.innerHTML = '<i></i><i></i><i></i><i></i><b>?</b>'; mapa.append(m);
        m.onclick = () => detail(id);
        continue;
      }
      const b = el('button', 'svbod' + (id === kde ? ' tady' : '') + (id === 'udoli' ? ' vlevo' : ''), `<span>${o.ik}</span><b>${o.kr || o.n}</b>`);
      b.style.left = o.x / 13.76 + '%'; b.style.top = o.y / 7.68 + '%'; b.dataset.id = id;
      b.onclick = () => detail(id); mapa.append(b);
    }
    if (rezim === 'let' && !vybrana) {
      const cil = kde === 'udoli' ? PORADI.find(id => odemceno(id)) : 'udoli';
      napis(kde === 'udoli' ? `Jsi u balónu. Klepni na oblast, kam chceš letět.${cil ? '' : ''}` : 'Klepni na Mlžné údolí – poletíme domů.');
    } else if (!rezim) napis(`Tady je celý svět. Oblasti v mlze odhalí útržky Mrakovy mapy (${S.svet.utrzky.length} z 5). Letět můžeš jen od balónu.`);
  }
  function napis(t) { const p = box.querySelector('.svpanel'); p.hidden = false; p.innerHTML = `<p class="svzad">${t}</p>`; }

  function detail(id) {
    const o = OBLASTI[id], ok = odemceno(id), p = box.querySelector('.svpanel'), kde = S.svet.kde;
    vybrana = id; p.hidden = false;
    box.querySelectorAll('.svbod').forEach(b => b.classList.toggle('vyb', b.dataset.id === id));
    if (!ok) { p.innerHTML = `<h3>❓ Neznámá oblast</h3><p>Zahalená mlhou. Až najdeš další útržek Mrakovy mapy, ukáže se, co tu je.</p><p class="svpozn">Útržky mapy: ${S.svet.utrzky.length} z 5</p>`; return; }
    const muze = rezim === 'let' && id !== kde && (kde === 'udoli' || id === 'udoli');
    p.innerHTML = `<h3>${o.ik} ${o.n}</h3><dl><dt>Světadíl</dt><dd>${o.svetadil}</dd><dt>Podnebný pás</dt><dd>${o.pas}</dd><dt>Krajina</dt><dd>${o.krajina}</dd><dt>Zvířata</dt><dd class="svzv">${o.zvirata}</dd></dl>
      <p class="svpozn">${o.p}</p>
      ${id === kde ? '<p class="svpozn"><b>Tady teď jsi.</b></p>' : muze ? '<button class="btn go" id="svLet">🎈 Letět sem</button>' : rezim === 'let' ? '<p class="svpozn">Z jedné oblasti do druhé se zatím létá přes údolí.</p>' : '<p class="svpozn">Letět můžeš od balónu.</p>'}`;
    const b = p.querySelector('#svLet'); if (b) b.onclick = () => let_(id);
  }

  async function let_(cil) {
    const z = S.svet.kde, oz = OBLASTI[z], ok = OBLASTI[cil];
    const k = cil === 'udoli' ? { ...ok, n: ok.n, kurz: OPACNE[oz.kurz], km: oz.km, dilek: oz.dilek } : ok;
    const p = box.querySelector('.svpanel'); p.classList.add('let'); box.classList.add('leti');
    box.querySelectorAll('.svbod').forEach(b => b.classList.toggle('vyb', b.dataset.id === cil || b.dataset.id === z));
    // přiblížit mapu na trasu (krátké lety by jinak byly maličké)
    const zoom = box.querySelector('.svzoom'), W = 1376, H = 768, pad = 120;
    const bx0 = Math.min(oz.x, ok.x) - pad, bx1 = Math.max(oz.x, ok.x) + pad, by0 = Math.min(oz.y, ok.y) - pad, by1 = Math.max(oz.y, ok.y) + pad;
    const kz = Math.max(1, Math.min(2.6, W / (bx1 - bx0), H / (by1 - by0)));
    const tx = Math.min(0, Math.max(W - W * kz, W / 2 - (bx0 + bx1) / 2 * kz)), ty = Math.min(0, Math.max(H - H * kz, H / 2 - (by0 + by1) / 2 * kz));
    zoom.style.transform = `translate(${tx / W * 100}%,${ty / H * 100}%) scale(${kz})`;
    zoom.style.setProperty('--kz', kz);
    const r = await letet({ stage: zoom, zoom: kz, nebe: box.querySelector('.svmapa'), svg: box.querySelector('.svsvg'), panel: p, img,
      z: { x: oz.x, y: oz.y, n: oz.n }, k: { x: ok.x, y: ok.y, n: ok.n, kurz: k.kurz, km: k.km, dilek: k.dilek },
      balon: A.obr('balon_let'), krakor: 'obr/zvirata/krakor_leti.png', stin: 'obr/komiks/mrak_balon.png' });
    p.classList.remove('let'); box.classList.remove('leti');
    if (!r.ok) { kresli(); detail(cil); return; }   // mimo cíl: nic se neděje, zkusí se znovu
    A.ubehne(60, 5);
    if (cil !== 'udoli' && !S.svet.byla.includes(cil)) { S.svet.byla.push(cil); A.pridejMince(5); }
    if (!MAPY.includes(cil)) { S.svet.kde = cil; A.ulozit(); zavri(); prilet(cil, true); return; }   // oblast bez vlastní mapy (zatím) = jen scéna
    S.svet.kde = cil; A.prepni(cil);   // uloží a načte mapu oblasti
  }

  /* přílet do oblasti: scéna s pozadím, hrdinka a tygřík */
  async function prilet(id, prvni = false) {
    const o = OBLASTI[id], e = $('prilet');
    const url = A.obr(o.pozadi);
    e.innerHTML = `<div class="iscena${url ? '' : ' bezobr'}"><div class="prpostavy"></div></div>
      <div class="ihorni"><span></span><h2 class="ititul">${o.ik} ${o.n}</h2><span></span></div>
      <div class="prkarta"><p></p><div class="akce"></div></div>`;
    if (url) e.querySelector('.iscena').style.backgroundImage = `linear-gradient(var(--ton,#fff),var(--ton,#fff)),url(${url})`;
    const post = e.querySelector('.prpostavy'), h = Math.round(innerHeight * 0.36);
    const hs = A.hrdinka(h, 'radost') || A.hrdinka(h, ''); if (hs) post.append(spriteCanvas(hs, h, 'prhrd'));
    if (S.tyg) post.append(spriteCanvas(A.tyg('telo', Math.round(h * 0.5)), Math.round(h * 0.5), 'prtyg'));
    e.hidden = false;
    const T = A.tygJmeno() || 'Tygřík', txt = e.querySelector('.prkarta p'), akce = e.querySelector('.akce');
    const rekni = (t, tl) => new Promise(ok => { txt.innerHTML = t; akce.textContent = ''; tl.forEach((x, i) => { const b = el('button', 'btn' + (i ? '' : ' go'), x); b.onclick = () => ok(i); akce.append(b); }); });
    if (!MAPY.includes(id)) {   // oblast bez mapy: jen scéna a let zpět
      await rekni(`<b>${T}:</b> Tahle oblast na nás teprve čeká. Poletíme zpátky?`, ['🌍 Mapa světa']); e.hidden = true; otevri(true); return;
    }
    if (prvni) await rekni(`<b>${T}:</b> Brrr, to je zima! Všude sníh a nad námi polární záře. Za první přistání na Severu: +5 mincí!`, ['Dál']);
    for (;;) {
      const i = await rekni(`<b>${T}:</b> ${prvni ? 'Někde tady jsou mláďata sněžné sovy, která chce Mrak ukrást. Vidíš ten kouř? Tam bydlí pastevci sobů – zeptáme se jich!' : 'Jsme zpátky na Severu. Mláďata sněžné sovy na nás čekají!'}`, ['❄️ Vyrazit do tundry', 'Rozhlédnout se']);
      if (i === 0) { e.hidden = true; A.prilet?.(id, prvni); return; }
      await rekni(`<b>${A.jmeno()}:</b> Polární záře svítí vysoko na obloze, když do vzduchu narazí částice ze Slunce. V tundře rostou jen mechy, lišejníky a zakrslé břízy – stromy by v takové zimě nevyrostly. Na Severu je v zimě skoro pořád tma a v létě skoro pořád světlo.`, ['Dál']);
    }
  }
  if (!box._resize) box._resize = true;
  return { otevri, prilet, OBLASTI, get otevreno() { return !box.hidden || !$('prilet').hidden; } };
}
