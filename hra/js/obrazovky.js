/* Ordinace (vylepšení za mince, hvězdy, šatník, spánek) a rodičovský panel (nastavení učiva, statistika). */
import { PREDMETY, MECHANIKY } from './stav.js';
import * as ZAL from './zaloha.js';
import * as ZV from './zvuk.js';
import { verze as verzeHry } from './pwa.js';

const $ = id => document.getElementById(id);
export const VYL = [
  { id: 'cedule', n: 'Nová cedule Ordinace', p: 'Aby zvířátka trefila k tobě.', c: 20, i: '<svg viewBox="0 0 64 64"><rect x="8" y="12" width="48" height="26" rx="6" fill="#b97a45"/><rect x="29" y="38" width="6" height="20" fill="#8a5530"/><path d="M18 25h28" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>' },
  { id: 'boty', n: 'Pohorky na túry', p: 'Chodíš o čtvrtinu rychleji – den ti vydrží na delší cestu.', c: 30, i: '<svg viewBox="0 0 64 64"><path d="M14 14h18v22l18 6q6 2 6 8v4H10V18q0-4 4-4z" fill="#8a5a35"/><path d="M10 50h46v6H10z" fill="#3a3550"/><path d="M18 24h10M18 31h10" stroke="#f6b830" stroke-width="3" stroke-linecap="round"/></svg>' },
  { id: 'zahradka', n: 'Větší záhon', p: 'Záhon až 6 řad po 9 a každé ráno heřmánek navíc.', c: 30, i: '<svg viewBox="0 0 64 64"><rect x="6" y="40" width="52" height="16" rx="4" fill="#8a5a35"/>' + [14, 26, 38, 50].map(x => `<path d="M${x} 40 q-6 -14 0 -22 q6 8 0 22" fill="#3fae5a"/>`).join('') + '</svg>' },
  { id: 'pelisek', n: 'Pelíšek pro pacienty', p: 'Měkké místo, kde se zvířátka uzdraví.', c: 40, i: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="42" rx="26" ry="14" fill="#e2553f"/><ellipse cx="32" cy="38" rx="18" ry="8" fill="#ffd6cc"/></svg>' },
];
const HOTOVO = { jezek: ['ježek', 1], bobr: ['bobr', 2], zajic: ['zajíc', 2], veverka: ['veverka', 2], sova: ['sova', 1], jezevec: ['jezevec', 1], netopyr: ['netopýr', 1] };
const BARVY = { matika: '#4d6fe0', cestina: '#e2553f', priroda: '#3fae5a', anglictina: '#8a5bd6', vlastiveda: '#d9862a' };

/* ---------- ordinace ---------- */
export function ordinace(H) {
  const S = H.S, el = $('ordinace');
  const kresli = () => {
    const m = S.inv.mince || 0, vecer = H.cas() >= 17 * 60;
    el.querySelector('.obal').innerHTML = `
      <div class="ohlava"><h2>${H.jmeno()} – ordinace</h2><span class="pill"><b class="ominc"></b>${m}</span></div>
      <div class="blok"><h3>Co už umíš</h3><div class="hvezdy">${Object.entries(PREDMETY).filter(([k]) => k !== 'anglictina' || S.hv[k])
        .map(([k, n]) => `<div class="hv" style="border-left:6px solid ${BARVY[k]}">${n}<big>${S.hv[k] || 0} ★</big></div>`).join('')}</div></div>
      <div class="blok"><h3>Vylepšení za mince</h3>${VYL.map(v => {
        const ma = S.vyl.includes(v.id);
        return `<div class="vyl">${v.i}<div><b>${v.n}</b><span>${v.p}</span></div>${ma ? '<span class="mas">Máš ✓</span>' : `<button class="btn go" data-v="${v.id}"${m < v.c ? ' disabled' : ''}>${v.c} mincí</button>`}</div>`;
      }).join('')}</div>
      <div class="blok radek"><b>Šatník – převleč se</b><button class="btn go" id="oSatnik">Do šatníku</button></div>
      <div class="blok radek"><b>Kuchyň – uvař si něco dobrého<small>Jídlo doplní energii. Suroviny z batohu, zbytek je ve spíži.</small></b><button class="btn go" id="oVarit">Vařit</button></div>
      <div class="blok radek"><b>Jít spát do postýlky<small>${vecer ? 'Ráno budeš mít plnou energii a svačinu.' : 'Spát se chodí večer – od 17:00.'}</small></b><button class="btn" id="oSpat"${vecer ? '' : ' disabled'}>Vyspat se</button></div>`;
    el.querySelector('#oSatnik').onclick = () => { zavri(); H.satnik(); };
    el.querySelector('#oVarit').onclick = () => { zavri(); H.varit(); };
    el.querySelector('#oSpat').onclick = () => { zavri(); H.spat(); };
  };
  const zavri = () => { el.hidden = true; };
  el.onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const v = VYL.find(x => x.id === b.dataset.v); if ((S.inv.mince || 0) < v.c) return;
    S.inv.mince -= v.c; S.vyl.push(v.id); H.ulozit(); H.hud(); kresli();
  };
  $('oZpet').onclick = zavri;
  kresli(); el.hidden = false; el.scrollTop = 0;
}

/* ---------- rodičovský panel ---------- */
const proc = a => a && a[0] + a[1] ? Math.round(a[0] / (a[0] + a[1]) * 100) + ' %' : '–';
const min = s => s < 60 ? 'méně než minuta' : Math.round(s / 60) + ' min';
export function rodice(H) {
  const S = H.S, n = S.nast, el = $('rodice');
  const ch = (o, k, t, dis) => `<label class="chk${dis ? ' dis' : ''}"><input type="checkbox" data-o="${o}" data-k="${k}"${n[o][k] ? ' checked' : ''}${dis ? ' disabled' : ''}>${t}</label>`;
  const dnes = new Date().toDateString() === S.cas.den ? S.cas.s : 0;
  el.querySelector('.obal').innerHTML = `
    <div class="ohlava"><h2>Pro rodiče</h2></div>
    <div class="blok"><h3>Co procvičovat</h3>
      <div class="row">${ch('predmety', 'mat', 'Matika')}${ch('predmety', 'cj', 'Čeština')}${ch('predmety', 'pr', 'Přírodověda')}${ch('predmety', 'aj', 'Angličtina (připravujeme)', true)}</div>
      <p class="pozn">Hádanky, které umí víc předmětů (kameny přes řeku), střídají zapnuté předměty. Ostatní hádanky patří k příběhu a používají své učivo, nastavení níže určuje jeho obtížnost.</p></div>
    <div class="blok"><h3>Matika</h3>
      <div class="row">${ch('mat', 'nasobeni', 'Násobení')}${ch('mat', 'deleni', 'Dělení')}${ch('mat', 'scitani', 'Písemné sčítání')}${ch('mat', 'odcitani', 'Písemné odčítání')}</div>
      <div class="row"><label class="chk">Násobilka do <select class="sel" data-o="mat" data-k="max">${[5, 6, 7, 8, 9, 10].map(v => `<option${+n.mat.max === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="chk">Sčítání, odčítání a peníze do <select class="sel" data-o="mat" data-k="do">${[100, 1000, 10000].map(v => `<option value="${v}"${+n.mat.do === v ? ' selected' : ''}>${v.toLocaleString('cs')}</option>`).join('')}</select></label></div></div>
    <div class="blok"><h3>Čeština – vyjmenovaná slova po</h3><div class="row">${'BLMPSVZ'.split('').map(k => ch('cj', k, k)).join('')}</div></div>
    <div class="blok"><h3>Přírodověda</h3><div class="row">${ch('pr', 'les', 'Les')}${ch('pr', 'louka', 'Louka')}${ch('pr', 'voda', 'Rybník a voda')}</div></div>
    <div class="blok"><h3>Herna – sady pexesa</h3><div class="row">${ch('pexeso', 'aj', 'Anglická slovíčka')}${ch('pexeso', 'cj', 'Vyjmenovaná slova')}${ch('pexeso', 'stopy', 'Zvíře a stopa')}${ch('pexeso', 'mat', 'Příklad a výsledek')}${ch('pexeso', 'svet', 'Zvíře a oblast světa')}</div>
      <p class="pozn">Pexeso hraje s tygříkem v herně ordinace (stavba „Herna v podkroví“). Vyjmenovaná slova berou písmena z nastavení češtiny, příklady z nastavení matiky.</p></div>
    <div class="blok"><h3>Zvuk</h3>
      <div class="row">${ch('zvuk', 'zap', 'Zvuky')}${ch('zvuk', 'ambient', 'Zvuky prostředí (les, voda, noc)')}
      <label class="chk">Hlasitost <input type="range" class="rozsah" min="5" max="100" step="5" data-o="zvuk" data-k="hlasitost" value="${n.zvuk.hlasitost}"></label>
      <button class="btn" id="rdZvuk">Vyzkoušet</button></div>
      <div class="row">${ch('zvuk', 'hudba', 'Hudba')}
      <label class="chk">Hlasitost hudby <input type="range" class="rozsah" min="5" max="100" step="5" data-o="zvuk" data-k="hudbaHl" value="${n.zvuk.hudbaHl}"></label></div>
      <p class="pozn">Hudba je klidná; v napínavých chvílích (stopy M., Doktor Mrak, Krákor, jeskyně, noc) se prolne do napínavé. Na iPadu ztlumí zvuk i přepínač ticha na boku nebo v Ovládacím centru.</p></div>
    <div class="blok"><h3>Jak jí to jde</h3>
      <p class="pozn">Dnes hrála ${min(dnes)}. Den ve hře: ${S.den}. Mince: ${S.inv.mince || 0}.</p>
      <div class="tabw"><table><thead><tr><th>Předmět</th><th class="n">Správně</th><th class="n">Chyby</th><th class="n">Úspěšnost</th></tr></thead><tbody>
      ${Object.entries(PREDMETY).map(([k, t]) => `<tr><td>${t}</td><td class="n">${S.stat[k]?.[0] || 0}</td><td class="n">${S.stat[k]?.[1] || 0}</td><td class="n">${proc(S.stat[k])}</td></tr>`).join('')}</tbody></table></div>
      <div class="tabw"><table><thead><tr><th>Hádanka</th><th class="n">Správně</th><th class="n">Chyby</th><th class="n">Úspěšnost</th></tr></thead><tbody>
      ${Object.entries(MECHANIKY).map(([k, t]) => `<tr><td>${t}</td><td class="n">${S.statM[k]?.[0] || 0}</td><td class="n">${S.statM[k]?.[1] || 0}</td><td class="n">${proc(S.statM[k])}</td></tr>`).join('')}</tbody></table></div>
      ${S.herna ? `<div class="tabw"><table><thead><tr><th>Herna s tygříkem</th><th class="n">Odehráno</th><th class="n">Výhry</th><th>Úroveň</th></tr></thead><tbody>
      ${[['pexeso', 'Pexeso'], ['dama', 'Dáma'], ['sachy', 'Šachy']].map(([k, t]) => `<tr><td>${t}</td><td class="n">${S.herna.hrano[k]}</td><td class="n">${S.herna.vyhry[k]}</td><td>${['Kotě', 'Tygřík', 'Velký tygr'][S.herna.uroven[k]]}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <h3>Posledních 10 chyb</h3><div id="rdChyby"></div></div>
    <div class="blok"><h3>Posledních 7 herních dní</h3>${(S.denik || []).length ? `<div class="tabw"><table><thead><tr><th>Den</th><th class="n">Správně</th><th class="n">Chyby</th><th>Předměty</th><th>Pomohla</th><th class="n">Venku</th></tr></thead><tbody>
      ${S.denik.map(d => `<tr><td>${d.den}.</td><td class="n">${d.hadanek}</td><td class="n">${d.chyby}</td><td>${Object.entries(d.predmety).map(([k, n]) => PREDMETY[k] + ' ' + n).join(', ') || '–'}</td><td>${d.zvirata.join(', ') || '–'}</td><td class="n">${Math.floor(d.venku / 60)} h ${d.venku % 60} min</td></tr>`).join('')}</tbody></table></div>` : '<p class="pozn">Zatím žádný den neskončil spánkem.</p>'}</div>
    <div class="blok"><h3>Postup</h3><p class="pozn">${Object.entries(HOTOVO).map(([k, [t, v]]) => t + (S.q[k] === v ? ' ✓' : ' –')).join(' · ')}${S.komiks ? ' · komiks ✓' : ''}<br>Ordinace: fáze ${S.stavba?.faze || 0} z 5 · vyléčeno v ošetřovně: ${S.vylecenych || 0} · Kniha zvířat: ${Object.keys(S.kniha || {}).length} zvířat</p>
      <div class="row"><button class="btn" id="rdReset">Nová hra (smaže postup, nastavení zůstane)</button></div></div>
    <div class="blok" id="rdZaloha"><h3>Záloha postupu</h3>
      <p class="pozn">Postup se ukládá jen v tomto zařízení (a aplikace na ploše iPadu má jiné úložiště než Safari). Zálohu ulož do Souborů nebo pošli AirDropem, obnovíš ji tady na jiném zařízení nebo po smazání.</p>
      <div class="row"><button class="btn go" id="zlUloz">Uložit zálohu</button><button class="btn" id="zlKopie">Kopírovat jako text</button></div>
      <div class="row"><label class="btn zlsoubor">Obnovit ze souboru<input type="file" id="zlSoubor" hidden></label><button class="btn" id="zlText">Vložit text zálohy</button>${ZAL.maPred() ? '<button class="btn" id="zlVrat">Vrátit stav před obnovením</button>' : ''}</div>
      <textarea id="zlVstup" class="zlvstup" rows="3" placeholder="Sem vlož text zálohy" hidden></textarea>
      <div id="zlNahled" class="zlnahled" hidden></div>
      <p class="pozn" id="zlVerze">Verze hry: …</p></div>`;
  const chy = el.querySelector('#rdChyby');
  if (!S.chyby.length) chy.innerHTML = '<span class="pozn">Zatím žádné.</span>';
  S.chyby.slice(0, 10).forEach(c => { const d = document.createElement('div'); d.className = 'chyba'; d.textContent = `${c.d} · ${PREDMETY[c.p]} · ${MECHANIKY[c.m] || ''}: ${c.q}`; chy.append(d); });
  el.onchange = e => { const t = e.target; if (!t.dataset.o) return; n[t.dataset.o][t.dataset.k] = t.type === 'checkbox' ? t.checked : +t.value; H.ulozit(); if (t.dataset.o === 'zvuk') { ZV.nastav(n.zvuk); if (t.dataset.k !== 'hudbaHl') ZV.zvuk('mince'); } };
  el.oninput = e => { const t = e.target; if (t.dataset.o === 'zvuk' && t.type === 'range') ZV.nastav({ [t.dataset.k]: +t.value }); };
  el.querySelector('#rdZvuk').onclick = () => ZV.zvuk('hotovo');
  el.querySelector('#rdReset').onclick = e => {
    const b = e.currentTarget;
    if (b.dataset.ok) { H.novaHra(); return; }
    b.dataset.ok = 1; b.textContent = 'Opravdu smazat postup? Klepni znovu'; b.classList.add('go');
  };
  zalohaUI(el);
  $('rZpet').onclick = () => { el.hidden = true; };
  el.hidden = false; el.scrollTop = 0;
}

/* blok Záloha postupu v rodičovském panelu */
function zalohaUI(el) {
  const q = s => el.querySelector(s), nah = q('#zlNahled'), vstup = q('#zlVstup');
  let ver = '';
  verzeHry().then(v => { ver = v; q('#zlVerze').textContent = 'Verze hry: ' + v; });
  const zprava = (t, chyba) => { nah.hidden = false; nah.className = 'zlnahled' + (chyba ? ' chyba' : ''); nah.textContent = t; };
  q('#zlUloz').onclick = async () => {
    const r = await ZAL.sdilej(ZAL.vytvor(ver));
    if (r !== 'zruseno') zprava(r === 'sdileno' ? 'Záloha je připravená. Ulož ji třeba do Souborů.' : 'Záloha se stáhla jako ' + ZAL.nazevSouboru() + '.');
  };
  q('#zlKopie').onclick = async () => {
    const t = JSON.stringify(ZAL.vytvor(ver));
    try { await navigator.clipboard.writeText(t); zprava('Text zálohy je ve schránce. Vlož ho třeba do Poznámek.'); }
    catch (e) { vstup.hidden = false; vstup.value = t; vstup.select(); zprava('Schránka nejde použít. Označ text v poli a zkopíruj ho.'); }
  };
  // obnovení: nejdřív náhled, pak potvrzení
  const nabidni = text => {
    let z; try { z = ZAL.precti(text); } catch (e) { zprava(e.message, true); return; }
    nah.hidden = false; nah.className = 'zlnahled';
    nah.innerHTML = `<b>Obnovit zálohu? <span></span></b><small>Současný postup se nahradí. Dá se vrátit tlačítkem „Vrátit stav před obnovením“.</small>
      <div class="row"><button class="btn go" id="zlAno">Obnovit</button><button class="btn" id="zlNe">Zrušit</button></div>`;
    nah.querySelector('span').textContent = ZAL.popis(z);
    nah.querySelector('#zlNe').onclick = () => { nah.hidden = true; };
    nah.querySelector('#zlAno').onclick = () => { ZAL.obnov(z); location.reload(); };
  };
  q('#zlSoubor').onchange = e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    f.text().then(nabidni, () => zprava('Soubor nejde přečíst.', true)); e.target.value = '';
  };
  q('#zlText').onclick = () => {
    if (vstup.hidden || !vstup.value.trim()) { vstup.hidden = false; vstup.value = ''; vstup.focus(); zprava('Vlož text zálohy do pole a klepni znovu na „Vložit text zálohy“.'); return; }
    nabidni(vstup.value);
  };
  const vrat = q('#zlVrat');
  if (vrat) vrat.onclick = e => {
    const b = e.currentTarget;
    if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Opravdu vrátit? Klepni znovu'; b.classList.add('go'); return; }
    try { ZAL.vratPred(); location.reload(); } catch (err) { zprava(err.message, true); }
  };
}
