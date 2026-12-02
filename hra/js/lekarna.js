/* Lékárna: třídění bylin (přírodověda) a výroba léků do zásoby podle receptury (matika).
   Na várku je potřeba bylina z batohu: jitrocel (sirup, mast) nebo heřmánek (kapky). Léky pak spotřebuje ranní vizita v ošetřovně. */
import { byliny, receptura, RECEPTURY } from './hadanky/lekarna.js';
import { LEKY } from './osetrovna.js';

const BYL = { jitrocel: 'jitrocel', bylinka: 'heřmánek' };
export function vytvor(H) {
  const S = H.S;
  async function vyrob() {
    const k = await H.rekni(null, 'Který lék vyrobíš do zásoby?', [...Object.entries(RECEPTURY).map(([k, r]) => ({ t: `${r.n} (${BYL[r.bylina]}: máš ${S.inv[r.bylina] || 0})` })), { t: 'Nic' }]);
    const id = Object.keys(RECEPTURY)[k]; if (!id) return;
    const R = RECEPTURY[id];
    if (!S.inv[R.bylina]) { await H.rekni(null, `Na ${R.n.toLowerCase()} potřebuješ ${BYL[R.bylina]}. ${R.bylina === 'jitrocel' ? 'Jitrocel roste u cest na louce – po dvou dnech zase doroste.' : 'Heřmánek roste na louce a na záhonu.'}`, [{ t: 'Rozumím' }]); return; }
    H.pozadiHadanky('i_lekarna');
    const v = await H.hadanka(receptura)({ lek: id });
    S.inv[R.bylina]--; H.osetrovna.zasoba(); S.lekarna[id] = (S.lekarna[id] || 0) + v.kusu; H.hud(); H.ulozit();
    H.toast(`V zásobě přibylo ${v.kusu}× ${LEKY[id]}.`, 3200);
  }
  async function trid() {
    if (S.lekarna.byliny === S.den) { H.toast('Byliny jsou pro dnešek roztříděné. Zítra přinesou nové.'); return; }
    H.pozadiHadanky('i_lekarna');
    await H.hadanka(byliny, 20, 2)();
    S.lekarna.byliny = S.den; H.pridej('bylinka', 1); H.ulozit();
    H.toast('Za roztřídění sis vzala svazek heřmánku.', 3000);
  }
  return {
    mista: () => [
      { x: 35, y: 30, t: 'Svazky bylin', s: S.lekarna.byliny === S.den ? 'Dnes hotovo' : 'Roztřiď – na co pomáhají', pozor: S.lekarna.byliny !== S.den, zpet: true, f: trid },
      { x: 52, y: 70, t: 'Pracovní stůl', s: 'Vyrobit lék podle receptury', zpet: true, f: vyrob },
      { x: 17, y: 50, t: 'Police s léky', s: 'Co je v zásobě', zustan: true, f: () => H.osetrovna.lekarnicka() },
    ],
  };
}
