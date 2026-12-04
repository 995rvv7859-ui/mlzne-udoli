/* Kameny přes řeku: v každé řadě kamenů je jen jeden pevný – ten se správným výsledkem (nebo správně napsaným slovem).
   Klepnutí na kámen → hrdinka skočí; špatný kámen se potopí → žbluňk a hrdinka se vrátí na předchozí místo. */
import { zvuk } from '../zvuk.js';
import { ctx, okno, hotovo, zapis, el, spriteCanvas, cekej } from './zaklad.js';
import { priklad, rusive, ZNAK, napovedaMat, vyjmenovana, zamichej, pick } from '../ucivo.js';

const RADY = 3;

/* jedna řada = otázka + 3 kameny */
function rada(S, predmet) {
  if (predmet === 'cestina') {
    const [w] = vyjmenovana(S.nast, 1);
    const PAR2 = { i: 'ý', y: 'í', í: 'y', ý: 'i' };
    const treti = w.zac + PAR2[w.spr] + w.kon;
    return {
      otazka: `Skoč na kámen se slovem napsaným správně: <i>${w.pred}<b>___</b>${w.za}</i>`,
      kameny: zamichej([w.slovo, w.spatne, treti].map((t, i) => ({ t, ok: i === 0 }))),
      popis: `${w.pred}${w.zac}_${w.kon}${w.za}`, napoveda: 'Je to vyjmenované slovo, nebo slovo příbuzné? Pak se píše y.', spravne: w.slovo,
    };
  }
  const p = priklad(S.nast);
  return {
    otazka: `Skoč na kámen s výsledkem: <b>${p.a} ${ZNAK[p.op]} ${p.b}</b>`,
    kameny: zamichej([p.v, ...rusive(p, 2)].map((t, i) => ({ t, ok: i === 0 }))),
    popis: `${p.a} ${ZNAK[p.op]} ${p.b}`, napoveda: napovedaMat(p), spravne: p.zn,
  };
}

export async function kameny({ predmet, titul = 'Kameny přes řeku', zadani, kry = false, konec = 'Jsi na druhém břehu!' } = {}) {
  const S = ctx.S;
  if (!predmet) {
    const moz = [S.nast.predmety.mat && 'matika', S.nast.predmety.cj && 'cestina'].filter(Boolean);
    predmet = pick(moz.length ? moz : ['matika']);
  }
  const o = okno({ titul, predmet, trida: 'hkameny' + (kry ? ' hkry' : '') });
  o.zadani(zadani || 'Přes řeku vedou kameny, ale jen jeden v každé řadě je pevný. <b>Klepni na ten správný.</b>');
  const reka = el('div', 'kreka');
  reka.innerHTML = '<div class="kbreh kbreh1"></div><div class="kvoda"></div><div class="kbreh kbreh2"></div>';
  const otazka = el('div', 'kotazka');
  const hrd = el('div', 'khrdinka'); hrd.append(spriteCanvas(ctx.hrdinka(), 150));
  reka.append(hrd);
  o.plocha.append(reka); o.plocha.before(otazka);
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);

  /* rozmístění: řady kamenů jdou zleva doprava přes řeku */
  const radky = [];
  for (let r = 0; r < RADY; r++) {
    const sl = el('div', 'kradka');
    reka.append(sl); radky.push(sl);
  }
  const poz = (x, y) => { hrd.style.left = x + '%'; hrd.style.top = y + '%'; };
  const breh1 = [8, 52], breh2 = [92, 52];
  const X = r => 30 + r * 20, Y = i => 22 + i * 28;
  poz(...breh1);

  let r = 0, chyby = 0, pokus = 0, akt, kde = breh1, zamceno = false, klik, hotovy;
  const skok = async (x, y) => {
    hrd.classList.remove('kskok'); void hrd.offsetWidth; hrd.classList.add('kskok');
    poz(x, y); await cekej(470); zvuk('pust', { vyska: 0.7 }); await cekej(50);
  };
  const ukazRadu = () => {
    akt = rada(S, predmet); if (kry) akt.otazka = akt.otazka.replace('na kámen', 'na kru'); pokus = 0; napov.hidden = true;
    otazka.innerHTML = `<span class="kcislo">${r + 1}/${RADY}</span> ${akt.otazka}`;
    const sl = radky[r]; sl.textContent = '';
    akt.kameny.forEach((k, i) => {
      const b = el('button', 'kkamen' + (predmet === 'cestina' ? ' kslovo' : ''), `<span>${k.t}</span>`);
      b.style.left = X(r) + '%'; b.style.top = Y(i) + '%';
      b.onclick = () => klik(k, b, i); b._test = k.ok;
      sl.append(b);
    });
    radky.forEach((x, i) => x.classList.toggle('kaktivni', i === r));
  };
  return new Promise(h => {
    hotovy = h;
    klik = async (k, b, i) => {
      if (zamceno) return; zamceno = true;
      const x = X(r), y = Y(i);
      await skok(x, y);
      if (k.ok) {
        zapis(predmet, kry ? 'kry' : 'kameny', true, ''); zvuk('spravne');
        b.classList.add('kpevny'); radky[r].querySelectorAll('.kkamen').forEach(z => z !== b && z.classList.add('kpryc'));
        kde = [x, y]; r++;
        if (r === RADY) {
          await cekej(250); await skok(...breh2);
          hotovy(await hotovo(o, konec, chyby)); return;
        }
        ukazRadu(); zamceno = false; return;
      }
      /* žbluňk */
      chyby++; pokus++;
      zapis(predmet, kry ? 'kry' : 'kameny', false, `${akt.popis} (skočila na ${k.t})`);
      b.classList.add('ktone'); hrd.classList.add('kmokra'); zvuk('zbluk');
      const s = el('div', 'kzblunk', 'Žbluňk!'); s.style.left = x + '%'; s.style.top = y + '%'; reka.append(s);
      await cekej(900);
      s.remove(); hrd.classList.remove('kmokra');
      await skok(...kde);
      b.classList.remove('ktone'); b.classList.add('kpryc');
      if (pokus >= 2) { napov.innerHTML = '<b>Nápověda:</b> ' + akt.napoveda; napov.hidden = false; }
      if (pokus >= 2 && [...radky[r].querySelectorAll('.kkamen:not(.kpryc)')].length === 1) {
        napov.innerHTML = `Správně je <b>${akt.spravne}</b>. Zkus ještě jednu řadu:`; napov.hidden = false;
        await cekej(2200); const z = napov.innerHTML; ukazRadu(); napov.innerHTML = z; napov.hidden = false;
      }
      zamceno = false;
    };
    ukazRadu();
  });
}
