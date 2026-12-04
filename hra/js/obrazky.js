/* Obrázky z AI (grafika/*.json → hra/obr/…) nahrazují kresby kódem z kresby.js.
   Co chybí, zůstane kreslené kódem. Velikost na mapě: `policka` (šířka v políčkách) nebo `vyska` (px při zoomu 1). */
import { sprite, IKONY_OBR } from './kresby.js';

const nacti = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const json = async f => { try { const r = await fetch(f); return r.ok ? r.json() : null; } catch { return null; } };

/* id obrázku → klíč ve SP (pole = varianty) */
const SP_KLIC = {
  ordinace: 'domek', truhla_otevrena: 'truhlaOtevrena', brana_otevrena: 'branaOtevrena', most_cely: 'mostCely',
  stopa_m: 'stopa', jezek_zdravy: 'jezek_zdravy', sova_zdrava: 'sova_zdravy',
};
const VARIANTY = /^(strom|jehlicnan|ker|kamen|smrk_snih|briza|balvan)_\d+$/;

/* podélný objekt (plot, brána, most): střed mezi nejspodnějšími body levého a pravého konce (v podílech obrázku) */
function stredCary(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const a = g.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height;
  const spodek = x => { for (let y = H - 1; y >= 0; y--) if (a[(y * W + x) * 4 + 3] > 128) return y; return -1; };
  const sloupce = []; for (let x = 0; x < W; x++) if (spodek(x) >= 0) sloupce.push(x);
  if (!sloupce.length) return [0.5, 0.97];
  const kraj = sloupce.length * 0.08 | 0;   // nejspodnější bod v krajních 8 % šířky
  const max = xs => xs.reduce((m, x) => Math.max(m, spodek(x)), 0);
  const L = sloupce.slice(0, kraj + 1), P = sloupce.slice(-kraj - 1);
  return [(L[0] + P[P.length - 1]) / 2 / W, (max(L) + max(P)) / 2 / H];
}

function naMapu(img, w, h, zakladna, zrcadlo, posun = [0, 0], kotva = null) {
  // kotva = bod na zemi uprostřed políčka
  const kosoctverec = zakladna === 'kosoctverec';
  let ax = w / 2, ay = kosoctverec ? h - w / 4 : h * 0.97;
  if (zakladna === 'cara') { const [fx, fy] = kotva || stredCary(img); ax = fx * w; ay = fy * h; }
  else if (kotva) { ax = kotva[0] * w; ay = kotva[1] * h; }   // širší obrázek (přístavby): kotva = střed hlavní stavby
  ax -= (posun[0] - posun[1]) * 64; ay -= (posun[0] + posun[1]) * 32;   // posun v políčkách (izometrie 128×64)
  const rx = Math.min(w * 0.42, 52);
  return sprite(w, h + rx * 0.3, ax, ay, g => {
    g.fillStyle = 'rgba(38,66,30,0.2)'; g.beginPath();
    const ox = kotva && kosoctverec ? 0 : w / 2 - ax, oy = kotva && kosoctverec ? 0 : (kosoctverec ? h - w / 4 : h * 0.97) - ay;   // stín pod obrázkem, ne pod kotvou
    if (zakladna === 'cara') { /* podélné objekty bez stínu – mají vlastní tvar na zemi */ }
    else if (kosoctverec) g.ellipse(ox, oy, w * 0.42, w * 0.21, 0, 0, 7); else g.ellipse(ox, oy - rx * 0.28, rx, rx * 0.4, 0, 0, 7);   // stín zasunutý pod spodek obrázku, ať věci nelevitují
    g.fill();
    g.imageSmoothingQuality = 'high';
    if (zrcadlo) { g.save(); g.scale(-1, 1); g.drawImage(img, -ax, -ay, w, h); g.restore(); }
    else g.drawImage(img, -ax, -ay, w, h);
  });
}

export let MAN = {};
export async function nactiMapu(SP, TW, sekce = ['mapa', 'zvirata']) {
  MAN = (await json('obr/manifest.json')) || {};
  const pouzito = [];
  const nove = {};
  for (const sk of sekce) {
    const cfg = await json(`../grafika/${sk}.json`); if (!cfg) continue;
    const dir = cfg.vystup.replace(/^hra\//, '');
    const ma = new Set(MAN[sk] || []);
    await Promise.all(Object.entries(cfg.obrazky).filter(([id]) => ma.has(id)).map(async ([id, o]) => {
      const img = await nacti(`${dir}/${id}.png`); if (!img) return;
      const zdroj = o.z ? { ...cfg.obrazky[o.z], ...o } : o;   // varianta dědí z předlohy, vlastní klíče (policka, kotva) mají přednost
      let w, h;
      if (zdroj.vyska) { h = zdroj.vyska; w = h * img.width / img.height; }
      else { w = (zdroj.policka || 1) * TW; h = w * img.height / img.width; }
      const kos = zdroj.zakladna, s = naMapu(img, w, h, kos, false, zdroj.posun, zdroj.kotva);
      s.smer = zdroj.smer; s.obr = true;
      const m = id.match(VARIANTY);
      if (m) (nove[m[1]] ||= []).push([id, s]); else SP[SP_KLIC[id] || id] = s;
      if (zdroj.smer) { const z = naMapu(img, w, h, kos, true, zdroj.posun, zdroj.kotva); z.smer = zdroj.smer === 'vlevo' ? 'vpravo' : 'vlevo'; SP[(SP_KLIC[id] || id) + '@z'] = z; }
      pouzito.push(id);
    }));
  }
  for (const [k, a] of Object.entries(nove)) SP[k] = a.sort((x, y) => x[0] < y[0] ? -1 : 1).map(x => x[1]);
  await nactiIkony();
  return pouzito;
}

/* ikonky v inventáři: AI obrázek místo kresby (mince, bylinka, mrkev a stopa sdílí obrázek z mapy) */
const IK_ZDROJ = { sirup: 'predmety/ik_sirup', jablko: 'predmety/ik_jablko', klic: 'predmety/ik_klic', prkna: 'predmety/ik_prkna',
  boruvky: 'predmety/ik_boruvky', svacina: 'predmety/ik_svacina', polevka: 'predmety/ik_polevka', livance: 'predmety/ik_livance', kase: 'predmety/ik_kase',
  drevo: 'predmety/ik_drevo', kamen: 'predmety/ik_kamen', slama: 'predmety/ik_slama', kniha: 'predmety/ik_kniha',
  utrzek: 'predmety/ik_utrzek', zapisnik: 'predmety/ik_zapisnik', maso: 'predmety/ik_maso', ryba: 'predmety/ik_ryba', platno: 'predmety/ik_platno', lano: 'predmety/ik_lano', kos: 'predmety/ik_kos',
  jitrocel: 'mapa/jitrocel', mince: 'mapa/mince', bylinka: 'mapa/bylinka', mrkev: 'mapa/mrkev', stopa: 'mapa/stopa_m' };
async function nactiIkony() {
  await Promise.all(Object.entries(IK_ZDROJ).map(async ([k, f]) => {
    const [sk, id] = f.split('/'); if (!(MAN[sk] || []).includes(id)) return;
    const img = await nacti(`obr/${f}.png`); if (img) IKONY_OBR[k] = img;
  }));
}
/* obrázek vylepšení ordinace (nebo null) */
export const obrVylepseni = id => (MAN.predmety || []).includes('vyl_' + id) ? `<img class="vylobr" src="obr/predmety/vyl_${id}.png" alt="">` : null;

/* pozadí hádanky podle místa (zvíře / překážka) */
const POZADI = { jezek: 'h_les', bobr: 'h_hraz', zajic: 'h_louka', brana: 'h_brana', veverka: 'h_trziste', most: 'h_reka', sova: 'h_noc_strom', jezevec: 'h_noc_strom', netopyr: 'h_noc_strom', kuchyn: 'h_kuchyn', zahon: 'h_zahrada',
  myslivec: 'h_vypoved', mlynar: 'h_vypoved', medvedice: 'h_vypoved', myslivna: 'h_vypoved', mlyn: 'h_vypoved', doupe: 'h_vypoved', krakor: 'h_louka', jeskyne: 'i_jeskyne', vrak: 'h_les', tygrik: 'h_louka' };
export const pozadiHadanky = typ => POZADI[typ] && (MAN.pozadi || []).includes(POZADI[typ]) ? `obr/pozadi/${POZADI[typ]}.jpg` : null;

/* obrázek pozadí podle id (interiéry ordinace) */
export const obrPozadi = id => (MAN.pozadi || []).includes(id) ? `obr/pozadi/${id}.jpg` : null;

/* obrázek pro komiks: id z komiksu nebo pozadí (jpg), nebo cesta 'slozka/id' (png s průhledností) */
export function obrKomiks(id) {
  if (id.includes('/')) { const [sk, i] = id.split('/'); return (MAN[sk] || []).includes(i) ? `obr/${id}.png` : null; }
  for (const sk of ['komiks', 'pozadi', 'svet']) if ((MAN[sk] || []).includes(id) && id !== 'balon_let') return `obr/${sk}/${id}.jpg`;
  return null;
}
/* mapa světa, balón v letu a pozadí příletu (grafika/svet.json) */
export const obrSvet = id => (MAN.svet || []).includes(id) ? `obr/svet/${id}.${id === 'balon_let' ? 'png' : 'jpg'}` : null;
