/* A* na 8 směrů. Šikmý krok nesmí „říznout roh“ (oba sousední pravoúhlé dílky musí být průchodné). */
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/**
 * @param nx,ny rozměr mapy
 * @param cena (x,y) => cena vstupu na políčko (Infinity = neprůchodné)
 * @param ok   (x,y) => smí se tam plánovat (odkryté)
 * @returns [{x,y,c}] bez startu; c = cena kroku; cílové políčko může být neprůchodné (objekt) – pak je v cestě s c=Infinity
 */
export function najdiCestu(nx, ny, sx, sy, tx, ty, cena, ok) {
  const N = nx * ny, at = (x, y) => y * nx + x;
  const g = new Float32Array(N).fill(Infinity), z = new Int32Array(N).fill(-1), zav = new Uint8Array(N);
  const cil = at(tx, ty), cilBlok = !isFinite(cena(tx, ty));
  const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return 2 * (Math.max(dx, dy) + 0.5 * Math.min(dx, dy)); };
  // binární halda
  const H = [], F = [];
  const push = (i, f) => { H.push(i); F.push(f); let k = H.length - 1; while (k) { const p = (k - 1) >> 1; if (F[p] <= F[k]) break; [H[p], H[k]] = [H[k], H[p]]; [F[p], F[k]] = [F[k], F[p]]; k = p; } };
  const pop = () => { const r = H[0], lh = H.pop(), lf = F.pop(); if (H.length) { H[0] = lh; F[0] = lf; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < H.length && F[a] < F[m]) m = a; if (b < H.length && F[b] < F[m]) m = b; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; [F[m], F[k]] = [F[k], F[m]]; k = m; } } return r; };
  const s = at(sx, sy); g[s] = 0; push(s, h(sx, sy));
  const pruch = (x, y) => x >= 0 && y >= 0 && x < nx && y < ny && ok(x, y) && isFinite(cena(x, y));
  while (H.length) {
    const i = pop(); if (zav[i]) continue; zav[i] = 1;
    if (i === cil) break;
    const x = i % nx, y = (i / nx) | 0;
    for (const [dx, dy] of DIRS) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue;
      const j = at(X, Y), jeCil = j === cil;
      if (!jeCil && !pruch(X, Y)) continue;
      if (jeCil && !ok(X, Y)) continue;
      if (dx && dy && !(pruch(x + dx, y) && pruch(x, y + dy))) continue;
      const c = jeCil && cilBlok ? 0.001 : cena(X, Y) * (dx && dy ? 1.5 : 1);
      if (g[i] + c < g[j]) { g[j] = g[i] + c; z[j] = i; push(j, g[j] + h(X, Y)); }
    }
  }
  if (!isFinite(g[cil])) return null;
  const out = []; let k = cil;
  while (k !== s) { const x = k % nx, y = (k / nx) | 0, p = z[k], px = p % nx, py = (p / nx) | 0;
    out.push({ x, y, c: k === cil && cilBlok ? Infinity : cena(x, y) * (x !== px && y !== py ? 1.5 : 1) }); k = p; }
  return out.reverse();
}

/* BFS dosažitelnost (pro test, že mapa je průchozí) */
export function dosah(nx, ny, sx, sy, pruch) {
  const seen = new Uint8Array(nx * ny), q = [[sx, sy]]; seen[sy * nx + sx] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of DIRS) { const X = x + dx, Y = y + dy;
    if (X < 0 || Y < 0 || X >= nx || Y >= ny || seen[Y * nx + X] || !pruch(X, Y)) continue;
    if (dx && dy && !(pruch(x + dx, y) && pruch(x, y + dy))) continue; seen[Y * nx + X] = 1; q.push([X, Y]); } }
  return seen;
}
