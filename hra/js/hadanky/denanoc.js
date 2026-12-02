/* Den a noc (noční quest u jezevce / netopýra). Přírodověda:
   režim 'aktivita' – 1) roztřídit zvířata na denní a noční (tažení do půlky Den / Noc),
                      2) nočním zvířatům přiřadit, čím se v noci orientují (oči, uši, čich, ozvěna);
   režim 'potrava'  – nočním zvířatům přinést, co jedí. */
import { ctx, okno, hotovo, zapis, el, srdce, spriteCanvas, tahatelny, zatres, cekej } from './zaklad.js';
import { zamichej } from '../ucivo.js';

/* banka: prostředí podle rodičovského nastavení (les / louka / voda) */
export const ZVIRATA = [
  { id: 'sova', n: 'sova', noc: true, smysl: 'oci', jidlo: 'mys', pr: 'les', sp: 'sova_zdravy' },
  { id: 'netopyr', n: 'netopýr', noc: true, smysl: 'ozvena', jidlo: 'hmyz', pr: 'les', sp: 'netopyr' },
  { id: 'jezek', n: 'ježek', noc: true, smysl: 'cich', jidlo: 'zizala', pr: 'louka', sp: 'jezek_zdravy' },
  { id: 'jezevec', n: 'jezevec', noc: true, smysl: 'cich', jidlo: 'zizala', pr: 'les', sp: 'jezevec' },
  { id: 'liska', n: 'liška', noc: true, smysl: 'usi', jidlo: 'mys', pr: 'les', sp: 'liska', em: '🦊' },
  { id: 'mura', n: 'můra', noc: true, smysl: 'cich', jidlo: 'nektar', pr: 'louka', em: '🦋', pozn: 'noční motýl' },
  { id: 'veverka', n: 'veverka', noc: false, pr: 'les', sp: 'veverka_sama', em: '🐿️' },
  { id: 'bobr', n: 'bobr', noc: true, smysl: 'cich', jidlo: 'kura', pr: 'voda', sp: 'bobr' },
  { id: 'vcela', n: 'včela', noc: false, pr: 'louka', em: '🐝' },
  { id: 'motyl', n: 'motýl', noc: false, pr: 'louka', em: '🦋' },
  { id: 'jesterka', n: 'ještěrka', noc: false, pr: 'louka', em: '🦎' },
  { id: 'kachna', n: 'kachna', noc: false, pr: 'voda', em: '🦆' },
  { id: 'skrivan', n: 'skřivan', noc: false, pr: 'louka', em: '🐦' },
];
export const SMYSLY = {
  oci: { n: 'velké oči', p: 'vidí i za šera', em: '👁️' },
  usi: { n: 'citlivé uši', p: 'slyší myš v trávě', em: '👂' },
  cich: { n: 'výborný čich', p: 'vyčenichá potravu', em: '👃' },
  ozvena: { n: 'ozvěna', p: 'pípá a poslouchá, odkud se zvuk vrátí', em: '🔊' },
};
export const POTRAVA = {
  mys: { n: 'myš', em: '🐭' }, hmyz: { n: 'hmyz', em: '🦟' }, zizala: { n: 'žížala', em: '🪱' },
  nektar: { n: 'nektar z květů', em: '🌸' }, kura: { n: 'kůra a větvičky', em: '🪵' },
};

const karta = (z, vyska = 86) => {
  const k = el('div', 'dkarta');
  const s = z.sp && (ctx.sprite(z.sp) || ctx.sprite(z.sp.replace('_zdravy', '')));
  if (s) k.append(spriteCanvas(s, vyska)); else k.append(el('span', 'dem', z.em));
  k.append(el('b', '', z.n));
  return k;
};

function vyberZvirat(S, n) {
  const pr = S.nast.pr, ok = z => pr[z.pr] !== false;
  const nocni = z => z.noc && z.id !== 'bobr' && z.id !== 'mura';   // bobr je za soumraku, můra by se pletla s motýlem
  const noc = zamichej(ZVIRATA.filter(z => nocni(z) && ok(z))), den = zamichej(ZVIRATA.filter(z => !z.noc && ok(z)));
  const nn = zamichej(ZVIRATA.filter(nocni)), dd = zamichej(ZVIRATA.filter(z => !z.noc));
  const vez = (a, zal, k) => [...a, ...zal.filter(z => !a.includes(z))].slice(0, k);
  return zamichej([...vez(noc, nn, n), ...vez(den, dd, n)]);
}

export async function denanoc({ rezim = 'aktivita', jmeno = 'Bručoun' } = {}) {
  const S = ctx.S;
  const o = okno({ titul: rezim === 'potrava' ? 'Noční hostina' : 'Den a noc', predmet: 'priroda', trida: 'hdenanoc' });
  const napov = el('p', 'hnapoveda'); napov.hidden = true; o.plocha.after(napov);
  let chyby = 0, pokusy = 0;
  const spatne = (popis, text, nap) => {
    chyby++; pokusy++; zapis('priroda', 'denanoc', false, popis); o.bublina(text, 'chyba');
    if (pokusy >= 2 && nap) { napov.innerHTML = '<b>Nápověda:</b> ' + nap; napov.hidden = false; }
  };

  if (rezim === 'aktivita') {
    /* ---------- 1. třídění den / noc ---------- */
    const zvirata = vyberZvirat(S, 3);
    o.zadani(`${jmeno}: „Někdo je vzhůru ve dne, někdo v noci.“ Přetáhni každé zvíře tam, kdy je <b>vzhůru a shání potravu</b>.`);
    const pole = el('div', 'dpole'), den = el('div', 'dpul den', '<h3>☀️ Ve dne</h3><div class="dobs"></div>'), noc = el('div', 'dpul noc', '<h3>🌙 V noci</h3><div class="dobs"></div>');
    den.dataset.cil = 'den'; noc.dataset.cil = 'noc';
    const zasob = el('div', 'dzasob');
    pole.append(den, noc); o.plocha.append(zasob, pole);
    await new Promise(dal => {
      let zbyva = zvirata.length;
      for (const z of zvirata) {
        const k = karta(z, 70); k._test = z.noc ? 'noc' : 'den';
        tahatelny(k, { pusten: async t => {
          const kam = t.dataset.cil; if (kam !== 'den' && kam !== 'noc') return false;
          if ((kam === 'noc') === z.noc) {
            zapis('priroda', 'denanoc', true, ''); k.dataset.zamceno = 1; k.classList.add('ok'); t.querySelector('.dobs').append(k); srdce(t, 3, '★');
            if (--zbyva === 0) setTimeout(dal, 900); return true;
          }
          spatne(`${z.n}: ${z.noc ? 'noční' : 'denní'} zvíře`, z.noc ? `${z.n[0].toUpperCase() + z.n.slice(1)} ve dne spí.` : `${z.n[0].toUpperCase() + z.n.slice(1)} v noci spí.`,
            'Noční zvířata mají často velké oči, velké uši nebo výborný čich. Sova, netopýr, ježek, jezevec a liška loví za tmy.');
          zatres(k); return false;
        } });
        zasob.append(k);
      }
    });
    /* ---------- 2. čím se orientují ---------- */
    napov.hidden = true; pokusy = 0;
    const nocni = [...noc.querySelectorAll('.dkarta')].map(k => zvirata.find(z => z.n === k.querySelector('b').textContent));
    o.zadani('V noci je tma. Čím si každé noční zvíře pomáhá? Přetáhni <b>schopnost</b> ke zvířeti.');
    o.plocha.textContent = '';
    const radky = el('div', 'dradky'), schop = el('div', 'dschop');
    o.plocha.append(radky, schop);
    await new Promise(dal => {
      let zbyva = nocni.length;
      for (const z of nocni) {
        const r = el('div', 'dradek'); r.append(karta(z, 64));
        const cil = el('div', 'dslot', '?'); cil.dataset.cil = z.id; cil._test = z.smysl; r.append(cil); radky.append(r);
      }
      for (const [id, s] of Object.entries(SMYSLY)) {
        const t = el('div', 'dtoken', `<span>${s.em}</span><b>${s.n}</b>`); t.dataset.s = id;
        tahatelny(t, { pusten: async c => {
          const z = nocni.find(x => x.id === c.dataset.cil); if (!z || c.classList.contains('ok')) return false;
          if (z.smysl === id) {
            zapis('priroda', 'denanoc', true, ''); c.classList.add('ok'); c.innerHTML = `<span>${s.em}</span><b>${s.n}</b><small>${s.p}</small>`; srdce(c, 3, '★');
            if (--zbyva === 0) setTimeout(dal, 1000); return false;
          }
          spatne(`${z.n}: ${SMYSLY[z.smysl].n} (dala ${s.n})`, `To ${z.n} moc nepoužívá.`,
            'Sova má obrovské oči. Netopýr pípá a poslouchá ozvěnu. Ježek a jezevec čenichají v zemi. Liška slyší myš pod sněhem.');
          zatres(c); return false;
        } });
        schop.append(t);
      }
    });
  } else {
    /* ---------- potrava nočních zvířat ---------- */
    const nocni = zamichej(ZVIRATA.filter(z => z.noc && z.id !== 'bobr' && z.id !== 'liska')).slice(0, 4);
    o.zadani('Noční zvířata mají hlad. Přines každému, <b>co jí</b>.');
    const radky = el('div', 'dradky'), schop = el('div', 'dschop');
    o.plocha.append(radky, schop);
    await new Promise(dal => {
      let zbyva = nocni.length;
      for (const z of nocni) {
        const r = el('div', 'dradek'); r.append(karta(z, 64));
        const cil = el('div', 'dslot', '?'); cil.dataset.cil = z.id; cil._test = z.jidlo; r.append(cil); radky.append(r);
      }
      for (const id of zamichej([...new Set(nocni.map(z => z.jidlo)), 'kura'])) {
        const s = POTRAVA[id], t = el('div', 'dtoken', `<span>${s.em}</span><b>${s.n}</b>`);
        tahatelny(t, { pusten: async c => {
          const z = nocni.find(x => x.id === c.dataset.cil); if (!z || c.classList.contains('ok')) return false;
          if (z.jidlo === id) { zapis('priroda', 'denanoc', true, ''); c.classList.add('ok'); c.innerHTML = `<span>${s.em}</span><b>${s.n}</b>`; srdce(c, 3, '♥'); if (--zbyva === 0) setTimeout(dal, 1000); return false; }
          spatne(`${z.n} jí ${POTRAVA[z.jidlo].n} (dala ${s.n})`, `${z.n[0].toUpperCase() + z.n.slice(1)} ${s.n} nejí.`, 'Sova loví myši, netopýr chytá hmyz v letu, ježek a jezevec vyhrabávají žížaly, můra saje nektar.');
          zatres(c); return false;
        } });
        schop.append(t);
      }
    });
  }
  return hotovo(o, rezim === 'potrava' ? 'Všichni jsou nasycení!' : 'Teď víš, kdo bdí v noci!', chyby);
}
