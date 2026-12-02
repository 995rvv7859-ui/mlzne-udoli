/* Okno „U tygříka“: hrdinka a velký tygřík na louce. Hlazení prstem, krmení (maso/ryba do misky), hra s peříčkem.
   Tygřík = pózy a výrazy z obr/tygrik (tygrik.py), pohyb kódem: dýchání, mrkání, mluvení, naklánění k prstu, chůze, skok.
   hra.js volá otevri(A); A = { S, hrdinka(v, poza), pozy(), pozadi(), ulozit, hud, pratelstvi(n), miska(), schovavana(), zapisnik(), ubehne(min), nazvy } */
import { okno, el, tahatelny, cekej, ctx as HCTX } from './hadanky/zaklad.js';
import * as TY from './tygrik.js';
import * as ZV from './zvuk.js';

const MISA = { dx: -107, sirka: 153, vyska: 66 };   // miska v póze „ji“ vůči kotvě (px v měřítku tygříka 520)
const REF = 520;                                    // výška klidového tygříka v manifestu

export function otevri(A, rovnouJist = false) {
  return new Promise(hotovo => {
    const S = A.S, T = S.tyg, D = S.den;
    A.pozadi();
    const o = okno({ titul: `🐯 Tygřík ${T.jmeno}`, predmet: '', trida: 'htyg' });
    let predeZ = null, predeT = 0;   // smyčka předení
    const predeStop = () => { clearTimeout(predeT); predeZ?.stop(0.4); predeZ = null; };
    setTimeout(() => ZV.zvuk('mnau'), 300);
    o.zadani('Pohlaď ho prstem, nakrm ho nebo si s ním pohraj s peříčkem.');
    const cv = el('canvas', 'tygscena'), g = cv.getContext('2d');
    const stav = el('div', 'tygstav'), misa = el('div', 'tygmisa'); misa.dataset.cil = 'misa';
    o.plocha.append(cv, stav, misa);
    const tacek = el('div', 'tygtacek');
    o.pata.append(tacek);
    const bPero = o.tlacitko('🪶 Peříčko', '', () => hraPero());
    o.tlacitko('🙈 Schovávaná', '', () => konec('schovavana'));
    o.tlacitko('📒 Zápisník', '', () => konec('zapisnik'));
    o.tlacitko('Zavřít', 'go', () => konec());

    /* ---------- scéna ---------- */
    let W = 0, H = 0, R = 1, zem = 0, vT = 0, vH = 0;
    const hr = { x: 0, poza: '' };
    const tg = { x: 0, cil: 0, y: 0, v: 0, krokD: 0, jde: false, prechodT: -9, dopadT: -9, prip: 0, trpel: 0.5, honi: false, honT: 0, poza: '', zrc: false, lean: 0, vyraz: TY.vyraz(T), mluvT: 0, mrkT: 0, dalsiMrk: 2, rezim: 'klid', rezimT: 0, skok: null };
    let jidlo = rovnouJist || null;   // co leží v misce
    let pero = null;                         // { x, y, vx, vy, tx, ty, chyceno }
    const casti = [];                        // srdíčka, nápisy
    let t0 = performance.now(), t = 0, bezi = true;

    function rozmer() {
      const r = o.plocha.getBoundingClientRect(); R = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * R; cv.height = H * R; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      zem = H * 0.9; vT = Math.min(H * 0.62, 330); vH = Math.min(H * 0.82, 430);
      hr.x = W * 0.24;
      if (!tg.x) tg.x = tg.cil = misaX() + W * 0.22; else { tg.x = Math.min(tg.x, W - vT * 0.4); tg.cil = Math.min(tg.cil, W - vT * 0.4); }
      if (pero) { pero.x = pero.tx = Math.min(pero.x, W - 30); }
      umistiMisu();
    }
    const misaX = () => W * 0.5;
    const minX = () => hr.x + vH * 0.3 + vT * 0.45;   // tygřík nedoskočí do hrdinky
    function umistiMisu() {
      const k = vT / REF, w = MISA.sirka * k * 1.15;
      Object.assign(misa.style, { left: misaX() - w / 2 + 'px', top: zem - MISA.vyska * k * 1.4 + 'px', width: w + 'px', height: MISA.vyska * k * 1.5 + 'px' });
    }
    const ro = new ResizeObserver(rozmer); ro.observe(o.plocha);
    rozmer();

    /* ---------- stav: bříško a přátelství ---------- */
    function ukazStav() {
      const u = TY.uroven(T), dd = TY.doDalsi(T), plne = Math.round(100 - T.hlad);
      stav.innerHTML = `<div><b>Bříško</b><span class="tygbar"><i style="width:${plne}%;background:${plne < 30 ? '#e8624a' : plne < 55 ? '#f0b13a' : '#47b96b'}"></i></span></div>
        <div><b>Přátelství</b><span class="tygsrd">${'♥'.repeat(u)}<s>${'♥'.repeat(4 - u)}</s></span></div>
        <div class="tygpozn">${dd == null ? 'Nejlepší kamarádi!' : `Další schopnost za ${dd} ♥ bodů`}</div>`;
      tacek.textContent = '';
      for (const k of ['maso', 'ryba']) {
        const n = S.inv[k] || 0, b = el('div', 'tygjidlo' + (n ? '' : ' prazdne'), `<span>${k === 'maso' ? '🥩' : '🐟'}</span><b>${n}×</b><small>${A.nazvy[k]}</small>`);
        b.dataset.k = k;
        if (n) tahatelny(b, { pusten: async c => c === misa ? dejDoMisky(k) : false });
        else b.onclick = () => rekni(k === 'maso' ? 'Maso prodává Myslivec Matouš – dva kusy za 4 mince.' : 'Rybu chytá Medvědice Marta – vymění ji za hrst borůvek.', 3600);
        tacek.append(b);
      }
    }
    ukazStav();

    function rekni(text, ms = 2600) { o.bublina(`<b>${T.jmeno}:</b> ${text}`, '', ms); tg.mluvT = t + Math.min(2.2, ms / 1600); }
    function cast(x, y, text, barva = '#ff5a7a', vel = 26) { casti.push({ x, y, text, barva, vel, t, vx: (Math.random() - 0.5) * 30 }); }

    /* ---------- krmení ---------- */
    async function dejDoMisky(k) {
      if (tg.rezim !== 'klid' && tg.rezim !== 'hlazeni') return false;
      if (T.hlad < 15) { rekni('Díky, ale teď jsem úplně plný! Schovej to na potom.'); return false; }
      if (T.miskaDen !== D) {   // 1. krmení dne: co smí tygr jíst (přírodověda)
        rekni('Mňam! Ale nejdřív… víš, co tygr smí jíst?', 1800); await cekej(1500);
        konec('miska', k); return true;
      }
      jidlo = k; S.inv[k]--; ukazStav(); A.hud(); jist(); return true;
    }
    function jist() {
      tg.rezim = 'kMisce'; tg.cil = misaX() - MISA.dx * vT / REF; hr.poza = '';
    }
    function dojedl() {
      T.hlad = Math.max(0, T.hlad - 60); T.krmeno = D; jidlo = null; A.pratelstvi(8); A.ulozit(); A.hud(); ukazStav();
      tg.rezim = 'radost'; tg.rezimT = t; tg.poza = ''; hr.poza = ''; tg.cil = misaX() + W * 0.22;
      for (let i = 0; i < 5; i++) setTimeout(() => cast(tg.x + (Math.random() - 0.5) * vT * 0.5, zem - vT * 0.9, '♥'), i * 140);
      rekni('Mňam! Tygr je masožravec – maso a ryba jsou pro mě to pravé. Děkuju!', 3200);
    }

    /* ---------- hlazení ---------- */
    let hl = null, pohlazeni = 0;   // ušlá dráha prstu po kožíšku (px)
    const naTygrovi = (x, y) => Math.abs(x - tg.x) < vT * 0.42 && y > zem - vT * 0.98 && y < zem + 6;
    cv.addEventListener('pointerdown', e => {
      const [x, y] = bod(e);
      if (pero) { pero.tx = x; pero.ty = Math.max(H * 0.15, y); pero.drzi = true; cv.setPointerCapture(e.pointerId); return; }
      if (tg.rezim !== 'klid' && tg.rezim !== 'hlazeni' && tg.rezim !== 'radost') return;
      if (!naTygrovi(x, y)) return;
      cv.setPointerCapture(e.pointerId); hl = { x, y }; tg.rezim = 'hlazeni'; tg.rezimT = t; hr.poza = '';
    });
    cv.addEventListener('pointermove', e => {
      const [x, y] = bod(e);
      if (pero) { if (pero.drzi || e.pointerType === 'mouse') { pero.tx = x; pero.ty = Math.max(H * 0.15, y); } return; }
      if (!hl) { cv.style.cursor = naTygrovi(x, y) ? 'grab' : ''; return; }
      const d = Math.hypot(x - hl.x, y - hl.y); hl.x = x; hl.y = y;
      if (!naTygrovi(x, y)) return;
      const pred = pohlazeni; pohlazeni += d; tg.rezimT = t;
      tg.lean = Math.max(-1, Math.min(1, (x - tg.x) / (vT * 0.4)));
      if (Math.floor(pohlazeni / 140) > Math.floor(pred / 140)) cast(x, y - 10, Math.random() < 0.7 ? '♥' : 'vrrr', Math.random() < 0.7 ? '#ff5a7a' : '#8a7a9a', 22);
      if (pohlazeni >= 1400) { if (!predeZ) predeZ = ZV.smycka('prede'); clearTimeout(predeT); }
      if (pred < 1400 && pohlazeni >= 1400) { tg.poza = 'prede'; rekni('Vrrrrr… (přede jako velká kočka)', 2400); }
      if (pred < 3200 && pohlazeni >= 3200) { tg.poza = 'zada'; rekni('Hihi! Podrbeš mě i na bříšku?', 2400); }
      if (pred < 5000 && pohlazeni >= 5000 && T.hladDen !== D) {
        T.hladDen = D; T.pohlazeno = 1; A.pratelstvi(2); ukazStav(); rekni('To bylo krásné. Mám tě rád!', 2600);
      }
    });
    const pust = () => { if (pero) { pero.drzi = false; return; } if (hl) { hl = null; tg.rezimT = t; clearTimeout(predeT); predeT = setTimeout(predeStop, 1500); } };
    cv.addEventListener('pointerup', pust); cv.addEventListener('pointercancel', pust);
    function bod(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

    /* ---------- hra s peříčkem ---------- */
    let chyceno = 0;
    function hraPero() {
      if (pero) { pero = null; bPero.textContent = '🪶 Peříčko'; tg.rezim = 'klid'; return; }
      if (tg.rezim === 'kMisce' || tg.rezim === 'ji') return;
      tg.poza = ''; hr.poza = ''; chyceno = 0;
      pero = { x: W * 0.78, y: H * 0.35, tx: W * 0.78, ty: H * 0.35, vx: 0, vy: 0, klidT: t };
      bPero.textContent = '🪶 Uklidit peříčko'; tg.rezim = 'sleduj';
      rekni('Peříčko! Dej ho dolů k zemi a nech ho chvilku viset – já ho chytím!', 3000);
    }
    function chytil() {
      chyceno++; ZV.zvuk('srdce'); cast(pero.x, pero.y - 20, '♥'); cast(tg.x, zem - vT * 0.9, chyceno + '×', '#2fa35a', 30);
      hr.poza = 'radost'; setTimeout(() => { if (hr.poza === 'radost') hr.poza = ''; }, 1200);
      pero.tx = Math.max(W * 0.45, Math.min(W * 0.88, pero.x + (Math.random() < 0.5 ? -1 : 1) * W * 0.25)); pero.ty = H * 0.25; pero.vy = -700; pero.drzi = false;   // vyklouzne a vyletí nahoru
      if (chyceno === 3) {
        const n = T.peroDen === D ? T.pero || 0 : 0; T.peroDen = D; T.pero = n + 1;
        if (n < 2) A.pratelstvi(3); A.ubehne(10); ukazStav();
        rekni('Chytil jsem ho třikrát! Jsem nejlepší lovec v údolí!', 3000);
      } else rekni(['Mám ho!', 'Chycený!', 'Ještě jednou!'][chyceno % 3], 1200);
    }

    /* ---------- smyčka ---------- */
    function krok(now) {
      if (!bezi) return;
      requestAnimationFrame(krok);
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; t += dt;
      logika(dt); kresli();
    }
    requestAnimationFrame(krok);
    if (rovnouJist) { tg.x = tg.cil + 0.01; jist(); }

    function logika(dt) {
      const k = vT / REF;
      /* výraz v klidu, mrkání */
      tg.vyraz = TY.vyraz(T);
      if (t > tg.dalsiMrk) { tg.mrkT = t; tg.dalsiMrk = t + 2.5 + Math.random() * 3; }
      tg.lean *= hl ? 0.9 : 0.94;
      if (tg.rezim === 'hlazeni' && !hl && t - tg.rezimT > (tg.poza ? 3.5 : 1.6)) { tg.rezim = 'klid'; tg.poza = ''; hr.poza = ''; pohlazeni = Math.min(pohlazeni, 1300); }
      if (tg.rezim === 'radost' && t - tg.rezimT > 2.2) tg.rezim = 'klid';
      /* chůze k cíli (k misce / za peříčkem): rychlost se plynule rozjíždí a brzdí, póza „bok“ s hysterezí (žádné blikání póz) */
      const dx = tg.cil - tg.x, maxV = 210 * (W / 900 + 0.4);
      const cilV = tg.skok || tg.prip ? 0 : Math.abs(dx) < 3 ? 0 : Math.sign(dx) * Math.min(maxV, Math.abs(dx) * 4 + 40);
      tg.v += (cilV - tg.v) * Math.min(1, dt * 6);
      if (!tg.skok) { tg.x += tg.v * dt; tg.krokD += Math.abs(tg.v) * dt; }
      const jde = tg.jde ? Math.abs(tg.v) > 14 : Math.abs(tg.v) > 40;
      if (jde !== tg.jde) { tg.jde = jde; tg.prechodT = t; }
      if (Math.abs(tg.v) > 30) tg.zrc = tg.v < 0;
      if (tg.rezim === 'kMisce' && !tg.jde && Math.abs(dx) < 8) { tg.rezim = 'ji'; tg.rezimT = t; tg.zrc = false; tg.v = 0; }
      if (tg.rezim === 'ji') {
        if (Math.floor((t - tg.rezimT) / 0.55) !== Math.floor((t - tg.rezimT - dt) / 0.55)) ZV.zvuk('mlask'), cast(tg.x + (Math.random() - 0.5) * 60 * k, zem - vT * 0.95, Math.random() < 0.5 ? 'mňam' : 'chrup', '#b5652f', 24);
        if (t - tg.rezimT > 3.2) dojedl();
      }
      /* peříčko: pružina k prstu */
      if (pero) {
        pero.vx += ((pero.tx - pero.x) * 40 - pero.vx * 9) * dt; pero.vy += ((pero.ty - pero.y) * 40 - pero.vy * 9) * dt;
        pero.x += pero.vx * dt; pero.y += pero.vy * dt;
        if (Math.hypot(pero.vx, pero.vy) > 140) pero.klidT = t;
        if (tg.rezim === 'sleduj' && !tg.skok && !tg.prip) {
          const vzd = pero.x - tg.x, a = Math.abs(vzd), nizko = pero.y > zem - vT * 0.9;
          // jít, když je peříčko daleko; zastavit až blízko (mezi tím se stav nemění)
          if (!tg.honi && a > vT * 1.0 && t - tg.honT > 0.4) { tg.honi = true; tg.honT = t; }
          if (tg.honi && a < vT * 0.6 && t - tg.honT > 0.4) { tg.honi = false; tg.honT = t; }
          if (tg.honi) tg.cil = Math.max(minX(), Math.min(W - vT * 0.4, pero.x - Math.sign(vzd) * vT * 0.5));
          else { tg.cil = tg.x; if (a > vT * 0.12 && !tg.jde) tg.zrc = vzd > 0; }
          // přikrčit se a skočit, když peříčko visí nízko a chvíli se nehýbe
          if (!tg.honi && !tg.jde && nizko && a < vT * 0.95 && t - pero.klidT > tg.trpel && t - tg.honT > 0.3) { tg.prip = t; tg.trpel = 0.35 + Math.random() * 0.5; tg.zrc = vzd > 0; }
        }
      }
      if (tg.prip && t - tg.prip > 0.28) {   // po přikrčení skok k peříčku
        tg.prip = 0;
        if (pero) ZV.zvuk('skok'), tg.skok = { x0: tg.x, x1: Math.max(minX(), Math.min(W - vT * 0.4, pero.x)), t0: t, d: 0.7 };
      }
      if (tg.skok) {
        const s = tg.skok, f = Math.min(1, (t - s.t0) / s.d), e = f < 0.5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2;
        tg.x = s.x0 + (s.x1 - s.x0) * e; tg.y = -Math.sin(f * Math.PI) * vT * 0.42;
        if (f >= 1) {
          tg.skok = null; tg.y = 0; tg.cil = tg.x; tg.v = 0; tg.dopadT = t; tg.honT = t;
          if (pero && Math.abs(pero.x - tg.x) < vT * 0.45 && pero.y > zem - vT * 0.95) chytil();
          else if (pero) cast(tg.x, zem - vT * 0.8, 'vedle!', '#8a7a9a', 26);
          tg.x = Math.max(minX(), Math.min(W - vT * 0.4, tg.x)); tg.cil = tg.x;
          if (pero) pero.klidT = t + 0.5;
        }
      }
    }

    function kresliSprite(s, x, y, { sx = 1, sy = 1, skew = 0, rot = 0, alpha = 1 } = {}) {
      if (!s) return;
      g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot); g.transform(1, 0, skew, 1, 0, 0); g.scale(sx, sy);
      g.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); g.restore();
    }
    function kresli() {
      g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H);
      const k = vT / REF;
      /* stíny */
      g.fillStyle = '#2a234022';
      g.beginPath(); g.ellipse(hr.x, zem, vH * 0.17, vH * 0.025, 0, 0, 7); g.fill();
      const vys = Math.max(0, -tg.y) / (vT * 0.45);
      g.beginPath(); g.ellipse(tg.x, zem, vT * 0.32 * (1 - vys * 0.4), vT * 0.04 * (1 - vys * 0.4), 0, 0, 7); g.fill();
      /* hrdinka: dýchání, kleknutí / radost jako výměna pózy */
      const pz = hr.poza && A.pozy().includes(hr.poza) ? hr.poza : '';
      const hs = A.hrdinka(vH, pz);
      const dech = 1 + Math.sin(t * 2 * Math.PI / 3.4) * 0.008;
      kresliSprite(hs, hr.x, zem, { sx: 1 / Math.sqrt(dech), sy: dech, skew: Math.sin(t * 2 * Math.PI / 6.1) * 0.006 });
      /* miska (prázdná kódem; při jídle je miska součástí pózy „ji“) */
      if (tg.rezim !== 'ji' && !pero) kresliMisku(misaX(), zem, k, jidlo);
      /* tygřík */
      let poza = tg.poza, vyraz = tg.vyraz, sy = 1 + Math.sin(t * 2 * Math.PI / 2.6) * 0.012, sx = 1 / Math.sqrt(sy), skew = -tg.lean * 0.07, y = zem + tg.y, rot = 0;
      if (tg.skok) { const f = Math.min(1, (t - tg.skok.t0) / tg.skok.d); poza = 'skok'; sy = 1 + Math.sin(f * Math.PI) * 0.05; sx = 1 / sy; skew = 0; rot = (tg.zrc ? 1 : -1) * Math.cos(f * Math.PI) * 0.15; }
      else if (tg.prip) { const f = Math.min(1, (t - tg.prip) / 0.28); poza = 'skok'; sy = 1 - Math.sin(f * Math.PI / 2) * 0.12; sx = 1 + (1 - sy) * 0.6; skew = 0; rot = (tg.zrc ? -1 : 1) * 0.06 * f; }   // přikrčení
      else if (tg.rezim === 'ji') { poza = 'ji'; sy = 1 + Math.abs(Math.sin((t - tg.rezimT) * 7)) * 0.025; sx = 1; }
      else if (tg.jde) { poza = 'bok'; const ph = tg.krokD / (vT * 0.55) * Math.PI; y -= Math.abs(Math.sin(ph)) * vT * 0.03; sy = 1 + Math.sin(ph * 2) * 0.012; sx = 1; skew = -Math.sign(tg.v) * Math.min(1, Math.abs(tg.v) / 300) * 0.05; }
      const dop = Math.max(0, 1 - (t - tg.dopadT) / 0.22), pre = Math.max(0, 1 - (t - tg.prechodT) / 0.16);   // dopad a výměna pózy: krátké zmáčknutí
      if (dop || pre) { const m = dop * 0.1 + pre * 0.05; sy *= 1 - m; sx *= 1 + m * 0.6; }
      if (!poza) {
        if (tg.rezim === 'hlazeni') vyraz = hl ? 'mrk' : 'radost';
        else if (tg.rezim === 'radost') vyraz = 'radost';
        else if (t < tg.mluvT) vyraz = Math.floor(t * 7) % 2 ? 'mluvi' : 'telo';
        else if (t - tg.mrkT < 0.14 && vyraz === 'telo') vyraz = 'mrk';
      } else if (poza === 'zada' || poza === 'prede') { sy = 1 + Math.sin(t * 2 * Math.PI / 1.6) * 0.015; sx = 1; skew *= 0.4; }
      const zrc = poza === 'bok' ? tg.zrc : poza === 'skok' ? tg.zrc : poza ? false : tg.zrc;
      const ts = TY.tygSprite(poza || vyraz, vT, zrc);
      const pad = poza === 'zada' ? ts.h * 0.12 : 0;   // ocas visí pod zády – položit záda na zem
      kresliSprite(ts, tg.x, y + pad, { sx, sy, skew, rot });
      /* peříčko na provázku */
      if (pero) kresliPero();
      /* srdíčka a nápisy */
      for (let i = casti.length - 1; i >= 0; i--) {
        const c = casti[i], a = (t - c.t) / 1.4;
        if (a > 1) { casti.splice(i, 1); continue; }
        g.globalAlpha = 1 - a * a; g.fillStyle = c.barva; g.font = `800 ${c.vel * (0.8 + a * 0.4)}px Fredoka, system-ui, sans-serif`; g.textAlign = 'center';
        g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.strokeText(c.text, c.x + c.vx * a, c.y - a * 70); g.fillText(c.text, c.x + c.vx * a, c.y - a * 70); g.globalAlpha = 1;
      }
    }
    function kresliMisku(x, y, k, s) {
      const w = MISA.sirka * k, h = MISA.vyska * k;
      g.save(); g.translate(x, y);
      g.fillStyle = '#9a5c38'; g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(w / 2, -h); g.lineTo(w * 0.42, -h * 0.08); g.quadraticCurveTo(0, h * 0.12, -w * 0.42, -h * 0.08); g.closePath(); g.fill();
      g.fillStyle = '#b8754a'; g.beginPath(); g.ellipse(0, -h, w / 2, h * 0.28, 0, 0, 7); g.fill();
      g.fillStyle = '#6e3f24'; g.beginPath(); g.ellipse(0, -h, w * 0.43, h * 0.2, 0, 0, 7); g.fill();
      g.strokeStyle = '#7d4629'; g.lineWidth = Math.max(1.5, 3 * k); g.beginPath(); g.moveTo(-w * 0.3, -h * 0.55); g.quadraticCurveTo(0, -h * 0.45, w * 0.32, -h * 0.6); g.moveTo(-w * 0.15, -h * 0.28); g.quadraticCurveTo(w * 0.1, -h * 0.22, w * 0.25, -h * 0.3); g.stroke();
      if (s) { g.font = `${h * 0.9}px system-ui`; g.textAlign = 'center'; g.fillText(s === 'ryba' ? '🐟' : '🥩', 0, -h * 0.9); }
      g.restore();
    }
    function kresliPero() {
      const p = pero, uhel = Math.max(-0.9, Math.min(0.9, -p.vx / 500)) + Math.sin(t * 3) * 0.08;
      g.strokeStyle = '#6b5a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x - p.vx * 0.15, 0); g.quadraticCurveTo(p.x - p.vx * 0.08, p.y * 0.5, p.x, p.y); g.stroke();
      g.save(); g.translate(p.x, p.y); g.rotate(uhel);
      const L = 70;
      g.fillStyle = '#f07aa0'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-22, L * 0.3, -16, L * 0.8, 0, L); g.bezierCurveTo(16, L * 0.8, 22, L * 0.3, 0, 0); g.fill();
      g.fillStyle = '#ffb25a'; g.beginPath(); g.moveTo(0, L * 0.45); g.bezierCurveTo(-13, L * 0.6, -9, L * 0.9, 0, L); g.bezierCurveTo(9, L * 0.9, 13, L * 0.6, 0, L * 0.45); g.fill();
      g.strokeStyle = '#ffffffaa'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, L - 4); g.stroke();
      g.restore();
    }

    function konec(dalsi, k) {
      bezi = false; predeStop(); ro.disconnect(); o.zavri(); A.ulozit(); A.hud();
      hotovo({ dalsi, k });
    }
  });
}
