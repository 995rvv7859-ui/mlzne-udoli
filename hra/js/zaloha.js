/* Záloha a obnovení postupu (rodičovský panel).
   Soubor: { hra: 'mlzne-udoli', format: 1, datum, verze, data: { '<klíč localStorage>': '<uložený řetězec>' } }.
   Ukládá všechny klíče 'zverolekarka.*' (hra v2, postava v3, případně stará hra v1) jako surové řetězce –
   při obnovení je načte běžné načítání hry (stav.js nacti) včetně převodu starších verzí.
   KOMPATIBILITA: format 1 musí jít obnovit i v budoucích verzích; nový formát = nové číslo a převod. */

const PREFIX = 'zverolekarka.';
const PRED = 'zverolekarka.zaloha.pred';   // stav před posledním obnovením (lze vrátit)
const HRA = 'zverolekarka.hra.v2';

const klice = () => { const k = []; try { for (let i = 0; i < localStorage.length; i++) { const x = localStorage.key(i); if (x.startsWith(PREFIX) && x !== PRED) k.push(x); } } catch (e) {} return k.sort(); };

export function vytvor(verze) {
  const data = {};
  for (const k of klice()) data[k] = localStorage.getItem(k);
  return { hra: 'mlzne-udoli', format: 1, datum: new Date().toISOString(), verze: verze || '', data };
}

export const nazevSouboru = () => `mlzne-udoli-zaloha-${new Date().toISOString().slice(0, 10)}.json`;

/* text → záloha, nebo vyhodí chybu se srozumitelnou zprávou */
export function precti(text) {
  let z;
  try { z = JSON.parse(String(text).trim()); } catch (e) { throw new Error('Tohle není soubor se zálohou (nejde přečíst).'); }
  if (!z || z.hra !== 'mlzne-udoli' || typeof z.data !== 'object' || !z.data) throw new Error('Tohle není záloha Mlžného údolí.');
  if (!(z.format >= 1)) throw new Error('Neznámá verze zálohy.');
  if (z.format > 1) throw new Error('Záloha je z novější verze hry. Nejdřív hru aktualizuj.');
  const data = {};
  for (const [k, v] of Object.entries(z.data)) if (k.startsWith(PREFIX) && k !== PRED && typeof v === 'string') data[k] = v;
  if (!Object.keys(data).length) throw new Error('Záloha je prázdná.');
  return { ...z, data };
}

/* krátký popis zálohy pro potvrzení */
export function popis(z) {
  const d = z.datum ? new Date(z.datum) : null;
  const kdy = d && !isNaN(d) ? `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` : '?';
  let hra = '';
  try {
    const s = JSON.parse(z.data[HRA] || 'null');
    if (s) hra = ` · den ${s.den || 1}, mincí ${s.inv?.mince || 0}`;
    else if (z.data['zverolekarka.hra.v1']) hra = ' · stará verze hry';
  } catch (e) {}
  let jm = '';
  try { const p = JSON.parse(z.data['zverolekarka.postava.v3'] || 'null'); if (p?.name) jm = ` · ${p.name}`; } catch (e) {}
  return `uloženo ${kdy}${jm}${hra}`;
}

/* přepíše uložený postup zálohou (současný stav schová pod PRED) */
export function obnov(z) {
  const ted = vytvor('');
  localStorage.setItem(PRED, JSON.stringify(ted));
  for (const k of klice()) localStorage.removeItem(k);   // jinak by např. stará v1 nepřevzala místo novější v2
  for (const [k, v] of Object.entries(z.data)) localStorage.setItem(k, v);
}

export function maPred() { try { return !!localStorage.getItem(PRED); } catch (e) { return false; } }
export function vratPred() {
  const z = precti(localStorage.getItem(PRED));
  for (const k of klice()) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(z.data)) localStorage.setItem(k, v);
  localStorage.removeItem(PRED);
}

/* uložení souboru: na iPadu sdílecí list (Uložit do Souborů, AirDrop…), jinde stažení */
export async function sdilej(z) {
  const text = JSON.stringify(z);
  const soubor = new File([text], nazevSouboru(), { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [soubor] })) {
    try { await navigator.share({ files: [soubor], title: 'Záloha Mlžného údolí' }); return 'sdileno'; }
    catch (e) { if (e && e.name === 'AbortError') return 'zruseno'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = nazevSouboru(); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return 'stazeno';
}
