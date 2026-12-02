/* PWA: registrace service workeru (jen v sestavené verzi – sw.js generuje nasadit.py, ve vývoji chybí a registrace tiše selže),
   automatická aktualizace a trvalé úložiště.
   Nová verze se stáhne na pozadí; stránka se znovu načte, až je hra v klidu (mapa, žádné okno, hrdinka stojí),
   nebo když aplikace odejde do pozadí. Rozehraná hádanka se tedy nikdy nepřeruší. */

const OKNA = ['had', 'dlg', 'komiks', 'ordinace', 'interier', 'zapisnik', 'jeskyne', 'kniha', 'svet', 'prilet', 'plan', 'rodice', 'satnik', 'souhrn'];

export function klidne() {
  if (OKNA.some(id => { const e = document.getElementById(id); return e && !e.hidden; })) return false;
  const H = window.HRA;
  return !(H && H.hr && H.hr.jde);
}

let ceka = false;
function obnov() {
  try { window.HRA?.ulozit?.(); } catch (e) {}
  location.reload();
}

export function start() {
  if (!('serviceWorker' in navigator)) return;
  const meloStary = !!navigator.serviceWorker.controller;   // první instalace stránku znovu nenačítá
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!meloStary || ceka) return;
    ceka = true;
    if (klidne()) obnov();
  });
  setInterval(() => { if (ceka && klidne()) obnov(); }, 2000);

  navigator.serviceWorker.register('sw.js').then(reg => {
    const zkontroluj = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { if (ceka) obnov(); }
      else zkontroluj();
    });
    setInterval(zkontroluj, 30 * 60 * 1000);
    navigator.storage?.persist?.().catch(() => {});
  }).catch(() => { /* vývoj: sw.js neexistuje */ });
}

/* verze sestavení (verze.txt píše nasadit.py), pro rodičovský panel */
export async function verze() {
  try { const r = await fetch('verze.txt', { cache: 'no-store' }); if (r.ok) return (await r.text()).trim(); } catch (e) {}
  return 'vývojová (bez nasazení)';
}
