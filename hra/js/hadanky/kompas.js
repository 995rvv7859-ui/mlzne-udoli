/* Kompas a útržek mapy (vlastivěda – světové strany): útržek mapy je otočený. Nejdřív ho natoč tak, aby
   šipka S na růžici mířila nahoru (k severu na kompasu), pak urči, kterým směrem vede Mrakova trasa. */
import { okno, hotovo, zapis, el, srdce, zatres, cekej } from './zaklad.js';
import { zamichej } from '../ucivo.js';

const SVET = { S: 'sever', V: 'východ', J: 'jih', Z: 'západ' };
export async function kompas() {
  const o = okno({ titul: 'Útržek mapy', predmet: 'vlastiveda', trida: 'hkompas' });
  o.zadani('Útržek je celý otočený! <b>Otáčej ho, až písmeno S na růžici ukáže nahoru</b> – tam je na kompasu sever.');
  const stred = el('div', 'kpstred');
  stred.innerHTML = `<div class="kpkompas"><svg viewBox="-50 -50 100 100"><circle r="46" fill="#fffaf0" stroke="#8a5530" stroke-width="4"/>
    <path d="M0-38L8 0 0 6-8 0z" fill="#e2553f"/><path d="M0 38L8 0 0-6-8 0z" fill="#6b6585"/>
    <text y="-24" text-anchor="middle" font-size="14" font-weight="800">S</text><text y="34" text-anchor="middle" font-size="14" font-weight="800">J</text>
    <text x="30" y="5" text-anchor="middle" font-size="14" font-weight="800">V</text><text x="-30" y="5" text-anchor="middle" font-size="14" font-weight="800">Z</text></svg><small>kompas</small></div>
    <div class="kputrzek"><svg viewBox="-110 -80 220 160"><path d="M-100-66L86-74 104-20 96 70-96 74-106 10z" fill="#f3dea5" stroke="#c9a56a" stroke-width="4"/>
      <path d="M-50 40 Q-30 0 0-6 T 10-46" fill="none" stroke="#e2553f" stroke-width="5" stroke-dasharray="9 7"/>
      <path d="M-2-46 l12-18 12 18" fill="none" stroke="#e2553f" stroke-width="6" stroke-linejoin="round"/>
      <path d="M40-60 l10-16 10 16z M60-60 l12-20 12 20z" fill="#9fb4c9"/><circle cx="-50" cy="40" r="8" fill="#5a3a22"/>
      <g transform="translate(-74 -44)"><circle r="18" fill="#fffaf0" stroke="#8a5530" stroke-width="2"/><path d="M0-15L4 0 0 3-4 0z" fill="#e2553f"/><text y="-17" text-anchor="middle" font-size="11" font-weight="800">S</text></g></svg></div>`;
  const tl = el('div', 'kptlacitka');
  const vl = el('button', 'btn', '↺ otočit'), vp = el('button', 'btn', 'otočit ↻'); tl.append(vl, vp);
  stred.append(tl); o.plocha.append(stred);
  const utrzek = stred.querySelector('.kputrzek');
  let uhel = [90, 180, 270][Math.random() * 3 | 0], chyby = 0;
  const kresli = () => { utrzek.style.transform = `rotate(${uhel}deg)`; };
  kresli();
  await new Promise(ok => {
    const otoc = d => { uhel = (uhel + d + 360) % 360; kresli(); if (uhel === 0) { vl.disabled = vp.disabled = true; zapis('vlastiveda', 'kompas', true, ''); o.bublina('Teď je mapa natočená k severu!', 'ok', 1600); setTimeout(ok, 1600); } };
    vl.onclick = () => otoc(-90); vp.onclick = () => otoc(90); vp._test = true;
  });
  tl.remove();
  o.zadani('Trasa vede od tečky (jeskyně) ke šipce. <b>Kterým směrem Mrak odletěl?</b>');
  const volby = el('div', 'kpvolby'); stred.append(volby);
  await new Promise(ok => {
    for (const k of zamichej(Object.keys(SVET))) {
      const b = el('button', 'opkarta', `<b>${k}</b> ${SVET[k]}`); b._test = k === 'S';
      b.onclick = async () => {
        if (k === 'S') { zapis('vlastiveda', 'kompas', true, ''); b.classList.add('ok'); srdce(b, 4, '🧭'); await cekej(1200); ok(); return; }
        chyby++; zapis('vlastiveda', 'kompas', false, `trasa → ${SVET[k]}`); zatres(b); b.disabled = true;
        o.bublina('Podívej se, kam míří šipka na konci trasy. Nahoře je sever, dole jih, vpravo východ, vlevo západ.', 'chyba', 3200);
      };
      volby.append(b);
    }
  });
  return hotovo(o, 'Mrak letí na SEVER!', chyby);
}
