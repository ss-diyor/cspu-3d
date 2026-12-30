const DAM = CITY.DAM;
const pairsOf = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
/* ============================== relief: open elevation data turned into right triangles of fitting size (RTIN) ==============================
   Game logic (walls, walking, driving) counts height from the ground under you; HT(x, z) is the real height of that ground, added when things are drawn. */
const TR = (() => {
  const N = CITY.HN, S = 13, O = -92496, W = N + 1, D = new Uint8Array(128); { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; for (let i = 0; i < 64; i++) D[A.charCodeAt(i)] = i; }
  const hb = CITY.HB, hd = CITY.HD, cap = hb.length * 6; let bi = 0, di = 0, vn = 0, ln = 0, nn = 0, cn = 0;
  const num = () => { let v = 0, s = 0, c; do { c = D[hd.charCodeAt(di++)]; v |= (c & 31) << s; s += 5; } while (c & 32); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  const kid = new Int32Array(cap), VX = new Uint16Array(cap), VZ = new Uint16Array(cap), VH = new Int32Array(cap), T = new Uint32Array(cap * 2), TC = new Uint16Array(cap), HK = new Int32Array(1 << 20).fill(-1), HM = (1 << 20) - 1;
  const at = k => { let q = Math.imul(k, 0x9E3779B1) >>> 12; while (HK[q] >= 0) { const v = HK[q]; if (VZ[v] * W + VX[v] === k) return q; q = (q + 1) & HM; } return q; }, put = (x, z, h) => { const q = at(z * W + x); HK[q] = vn; VX[vn] = x; VZ[vn] = z; VH[vn] = h; return vn++; };
  const c0 = put(0, 0, CITY.HC[0]), c1 = put(N, N, CITY.HC[1]), c2 = put(N, 0, CITY.HC[2]), c3 = put(0, N, CITY.HC[3]), K = [], CD = 9, FD = 18, FT = []; let R2 = 0;
  K.push([c1, c0, c2, -1, 0, 0], [c0, c1, c3, -2, 0, 0]);
  while (K.length) {
    let [a, b, c, up, dp, ch] = K.pop(); const n = nn++; if (up >= 0) kid[up] = n; else if (up === -1) R2 = n; if (dp === CD) ch = cn++; if (dp === FD) FT.push(ch, a, b, c);
    const k = bi++; if (D[hb.charCodeAt(k / 6 | 0)] >> (5 - k % 6) & 1) { const mx = (VX[a] + VX[b]) >> 1, mz = (VZ[a] + VZ[b]) >> 1, q = at(mz * W + mx); let m = HK[q]; if (m < 0) m = put(mx, mz, ((VH[a] + VH[b]) >> 1) + num()); K.push([b, c, m, n, dp + 1, ch], [c, a, m, -3, dp + 1, ch]); }
    else { if (dp < CD) ch = cn++; if (dp < FD) FT.push(ch, a, b, c); kid[n] = -1 - ln; T[ln * 3] = a; T[ln * 3 + 1] = b; T[ln * 3 + 2] = c; TC[ln++] = ch; }
  }
  /* smooth normals */
  const NV = new Float32Array(vn * 3); for (let i = 0; i < ln; i++) { const a = T[i * 3], b = T[i * 3 + 1], c = T[i * 3 + 2], ux = (VX[a] - VX[c]) * S, uz = (VZ[a] - VZ[c]) * S, uy = (VH[a] - VH[c]) / 10, vx = (VX[b] - VX[c]) * S, vz = (VZ[b] - VZ[c]) * S, vy = (VH[b] - VH[c]) / 10; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const s = (y < 0 ? -1 : 1) / Math.sqrt(Math.hypot(x, y, z)); x *= s; y *= s; z *= s; for (const v of [a, b, c]) { NV[v * 3] += x; NV[v * 3 + 1] += y; NV[v * 3 + 2] += z; } }
  for (let i = 0; i < vn; i++) { const l = 127 / Math.hypot(NV[i * 3], NV[i * 3 + 1], NV[i * 3 + 2]); NV[i * 3] *= l; NV[i * 3 + 1] *= l; NV[i * 3 + 2] *= l; }
  /* the triangle over a point; s and t run along its two short sides */
  let ls = 0, lt = 0; const find = (x, z) => {
    let gx = (x - O) / S, gz = (z - O) / S; gx = gx < 0 ? 0 : gx > N ? N : gx; gz = gz < 0 ? 0 : gz > N ? N : gz; let n = 0, ax = 0, az = 0, bx = N, bz = N, cx = 0, cz = N; if (gx > gz) { n = R2; ax = N; az = N; bx = 0; bz = 0; cx = N; cz = 0; }
    while (kid[n] >= 0) { const mx = (ax + bx) / 2, mz = (az + bz) / 2; if ((gx - mx) * (bx - ax) + (gz - mz) * (bz - az) > 0) { n = kid[n]; ax = bx; az = bz; bx = cx; bz = cz; } else { n++; bx = ax; bz = az; ax = cx; az = cz; } cx = mx; cz = mz; }
    const l = (ax - cx) ** 2 + (az - cz) ** 2; ls = ((gx - cx) * (ax - cx) + (gz - cz) * (az - cz)) / l; lt = ((gx - cx) * (bx - cx) + (gz - cz) * (bz - cz)) / l; return -1 - kid[n];
  };
  const H = (x, z) => { const i = find(x, z) * 3, h = VH[T[i + 2]]; return (h + (VH[T[i]] - h) * ls + (VH[T[i + 1]] - h) * lt) / 10; };
  /* cut flat triangles along the edges of the relief, so that they lie on it exactly */
  let P = new Float32Array(3e5), Q = new Int8Array(4e5), I = new Uint32Array(3e5), pn = 0, qn = 0; const pool = Array.from({ length: 30 }, () => [new Float64Array(80), new Float64Array(80)]);
  const grow = () => { if (pn * 3 + 120 > P.length) { const p = new Float32Array(P.length * 2); p.set(P); P = p; const q = new Int8Array(Q.length * 2); q.set(Q); Q = q; } if (qn + 120 > I.length) { const i = new Uint32Array(I.length * 2); i.set(I); I = i; } };
  let X0 = 0, Z0 = 0;
  function rec(n, ax, az, bx, bz, cx, cz, g, k, d) {
    while (kid[n] >= 0) {
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, ex = bx - ax, ez = bz - az; let lo = 0, hi = 0; const e = 1e-7 * (Math.abs(ex) + Math.abs(ez)); for (let i = 0; i < k; i += 2) { const f = (g[i] - mx) * ex + (g[i + 1] - mz) * ez; if (f > e) hi = 1; else if (f < -e) lo = 1; }
      if (hi && lo) { const [L, R] = pool[d]; let l = 0, r = 0; for (let i = 0; i < k; i += 2) { const j = i + 2 < k ? i + 2 : 0, x = g[i], z = g[i + 1], u = g[j], v = g[j + 1], f = (x - mx) * ex + (z - mz) * ez, h = (u - mx) * ex + (v - mz) * ez; if (f >= 0) { R[r++] = x; R[r++] = z; } if (f <= 0) { L[l++] = x; L[l++] = z; } if (f > 0 && h < 0 || f < 0 && h > 0) { const t = f / (f - h), p = x + (u - x) * t, q = z + (v - z) * t; R[r++] = p; R[r++] = q; L[l++] = p; L[l++] = q; } }
        if (r > 5) rec(kid[n], bx, bz, cx, cz, mx, mz, R, r, d + 1); if (l < 6) return; g = L; k = l; d++; n++; bx = ax; bz = az; ax = cx; az = cz; }
      else if (hi) { n = kid[n]; ax = bx; az = bz; bx = cx; bz = cz; } else { n++; bx = ax; bz = az; ax = cx; az = cz; }
      cx = mx; cz = mz;
    }
    let ar = 0; for (let i = 2; i + 2 < k; i += 2) ar += Math.abs((g[i] - g[0]) * (g[i + 3] - g[1]) - (g[i + 1] - g[1]) * (g[i + 2] - g[0])); if (ar < 4e-6) return;
    grow(); const i = (-1 - kid[n]) * 3, A = T[i], B = T[i + 1], C = T[i + 2], hc = VH[C], ha = VH[A] - hc, hb = VH[B] - hc, l = (ax - cx) ** 2 + (az - cz) ** 2, s0 = pn;
    for (let q = 0; q < k; q += 2) { const x = g[q], z = g[q + 1], s = ((x - cx) * (ax - cx) + (z - cz) * (az - cz)) / l, t = ((x - cx) * (bx - cx) + (z - cz) * (bz - cz)) / l; P[pn * 3] = O + x * S - X0; P[pn * 3 + 1] = (hc + ha * s + hb * t) / 10; P[pn * 3 + 2] = O + z * S - Z0; for (let j = 0; j < 3; j++) Q[pn * 4 + j] = NV[C * 3 + j] * (1 - s - t) + NV[A * 3 + j] * s + NV[B * 3 + j] * t; pn++; if (q > 2) { I[qn++] = s0; I[qn++] = pn - 2; I[qn++] = pn - 1; } }
  }
  const geoOf = (p0 = 0, q0 = 0) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P.slice(p0 * 3, pn * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q.slice(p0 * 4, pn * 4), 4, true)); const ix = pn - p0 < 65536 ? new Uint16Array(qn - q0) : new Uint32Array(qn - q0); for (let i = q0; i < qn; i++) ix[i - q0] = I[i] - p0; g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere(); return g; };
  /* t: flat list of x, z, faces already looking up */
  const begin = (x0, z0) => { pn = qn = 0; X0 = x0; Z0 = z0; };
  function add(t, i0 = 0, i1 = t.length) { const g = new Float64Array(6); for (let i = i0; i < i1; i += 6) { let up = 0, dn = 0; for (let j = 0; j < 6; j += 2) { const a = Math.max(0, Math.min(N, (t[i + j] - O) / S)), b = Math.max(0, Math.min(N, (t[i + j + 1] - O) / S)); g[j] = a; g[j + 1] = b; if (a > b) up = 1; else if (a < b) dn = 1; }
      if (up && dn) { const h = new Float64Array(12), f = new Float64Array(12); let l = 0, r = 0; for (let q = 0; q < 6; q += 2) { const j = (q + 2) % 6, x = g[q], z = g[q + 1], u = g[j], v = g[j + 1], a = x - z, b = u - v; if (a >= 0) { h[r++] = x; h[r++] = z; } if (a <= 0) { f[l++] = x; f[l++] = z; } if (a > 0 && b < 0 || a < 0 && b > 0) { const w = a / (a - b), p = x + (u - x) * w; h[r++] = p; h[r++] = p; f[l++] = p; f[l++] = p; } } if (r > 5) rec(R2, N, N, 0, 0, N, 0, h, r, 0); if (l > 5) rec(0, 0, 0, N, N, 0, N, f, l, 0); }
      else if (up) rec(R2, N, N, 0, 0, N, 0, g, 6, 0); else rec(0, 0, 0, N, N, 0, N, g, 6, 0); } }
  const drape = (t, x0, z0) => { const p = pn, q = qn, a = X0, b = Z0; X0 = x0; Z0 = z0; add(t); const g = geoOf(p, q); pn = p; qn = q; X0 = a; Z0 = b; return g; };                 // another piece may be half done: it is left as it was
  /* the land itself in square pieces */
  function meshes(mat) {
    const L = Array.from({ length: cn }, () => []), LF = Array.from({ length: cn }, () => []); for (let i = 0; i < ln; i++) L[TC[i]].push(T[i * 3], T[i * 3 + 1], T[i * 3 + 2]); for (let i = 0; i < FT.length; i += 4) LF[FT[i]].push(FT[i + 1], FT[i + 2], FT[i + 3]); FT.length = 0; const id = new Int32Array(vn), st = new Int32Array(vn).fill(-1), out = []; let k = 0;
    const make = l => { k++; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; const V = []; for (const v of l) { if (st[v] !== k) { st[v] = k; id[v] = V.length; V.push(v); a = Math.min(a, VX[v]); b = Math.max(b, VX[v]); c = Math.min(c, VZ[v]); d = Math.max(d, VZ[v]); } }
      const x0 = O + (a + b) / 2 * S, z0 = O + (c + d) / 2 * S, p = new Float32Array(V.length * 3), q = new Int8Array(V.length * 4), ix = V.length < 65536 ? new Uint16Array(l.length) : new Uint32Array(l.length); V.forEach((v, i) => { p[i * 3] = O + VX[v] * S - x0; p[i * 3 + 1] = VH[v] / 10; p[i * 3 + 2] = O + VZ[v] * S - z0; for (let j = 0; j < 3; j++) q[i * 4 + j] = NV[v * 3 + j]; });
      for (let n = 0; n < l.length; n += 3) { const e = l[n], f = l[n + 1], g = l[n + 2], w = (VX[e] - VX[g]) * (VZ[f] - VZ[g]) - (VZ[e] - VZ[g]) * (VX[f] - VX[g]) < 0; ix[n] = id[g]; ix[n + 1] = id[w ? e : f]; ix[n + 2] = id[w ? f : e]; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.position.set(x0, 0, z0); m.receiveShadow = true; m.renderOrder = -200; m.name = 'land'; m.userData.r = m.userData.own = 1; m.userData.half = Math.max(b - a, d - c) * S * .7; return m; };
    // far away a simpler version of each piece is enough, except where the lake must keep its level
    L.forEach((l, i) => { if (!l.length) return; const m = make(l), f = LF[i]; out.push(m); if (f.length < l.length * .6 && !l.some(v => VH[v] === DAM.lake * 10)) { const q = make(f); q.visible = false; q.userData.fine = m; out.push(q); } });
    return out;
  }
  return { H, drape, begin, add, end: () => { const g = geoOf(); pn = qn = 0; return g; }, meshes, n: ln, O, S, N };
})();
const HT = TR.H;
/* once the graphics card has its copy, the page need not keep its own */
const freed = function () { this.array = null; }, release = o => { if (o.isInstancedMesh) { o.instanceMatrix.onUpload(freed); if (o.instanceColor) o.instanceColor.onUpload(freed); } else if (o.userData.own) { for (const n in o.geometry.attributes) o.geometry.attributes[n].onUpload(freed); if (o.geometry.index) o.geometry.index.onUpload(freed); } };
/* lowest and highest ground under a rectangle turned by r */
function under(x, z, w, d, r) { const c = Math.cos(r), s = Math.sin(r); let a = HT(x, z), b = a; for (const i of [-.5, .5]) for (const j of [-.5, .5]) { const u = i * w, v = j * d, h = HT(x + u * c + v * s, z - u * s + v * c); if (h < a) a = h; if (h > b) b = h; } return [a, b]; }

/* ============================== bridges that stand clear of the ground, and the dam: things to drive on above the ground ============================== */
const damAt = (x, z) => { const a = x - DAM.p0[0], b = z - DAM.p0[1]; return [a * DAM.u[0] + b * DAM.u[1], a * DAM.n[0] + b * DAM.n[1]]; }, damW = (s, t) => [DAM.p0[0] + DAM.u[0] * s + DAM.n[0] * t, DAM.p0[1] + DAM.u[1] * s + DAM.n[1] * t];
const damY = t => { const p = DAM.prof; let i = 1; while (i < p.length - 1 && p[i][0] < t) i++; const [a, b] = p[i - 1], [c, d] = p[i]; return b + (d - b) * (t - a) / (c - a); };
const DECKS = [], CUTS = new Map(); let DECK_AT = null, deckSolid = false;
const lens = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; };
function subLine(P, a, b) { const L = lens(P), o = [], pt = s => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; }; o.push(pt(a)); L.forEach((l, i) => { if (l > a + .5 && l < b - .5) o.push(P[i]); }); o.push(pt(b)); return o; }
/* the parts of street k that lie on the ground */
function groundParts(k, P) { const c = CUTS.get(k); if (!c) return [P]; const L = lens(P), n = L[L.length - 1], o = []; let s = 0; for (const [a, b] of c) { if (a - s > 1) o.push(subLine(P, s, a)); s = b; } if (n - s > 1) o.push(subLine(P, s, n)); return o; }
for (const [k, a, b, y0, y1] of CITY.BR) { if (k < 0) continue; let c = CUTS.get(k); if (!c) CUTS.set(k, c = []); c.push([a, b]); c.sort((p, q) => p[0] - q[0]); const rail = k < 0, r = rail ? CITY.RL[-1 - k] : CITY.R[k], P = subLine(pairsOf(rail ? r : r.slice(3)), a, b), L = lens(P); let q = [1e9, -1e9, 1e9, -1e9]; for (const [x, z] of P) q = [Math.min(q[0], x), Math.max(q[1], x), Math.min(q[2], z), Math.max(q[3], z)]; const w = rail ? 9 : [28, 28, 17, 14, 11, 9, 8, 4, 3.4, 4][r[0]]; DECKS.push({ k, P, L, n: L[L.length - 1], y0, y1, w, W: w / 2 + (w > 9 ? 2.6 : .5), rail, cls: rail ? 9 : r[0], a: q[0], b: q[1], c: q[2], d: q[3] }); }
/* height of a bridge or of the dam above the ground at this point, or null */
const HULLC = { value: new THREE.Vector4(1e7, 1e7, 0, 1) };   // where the hull of the carrier lies: no lake inside it
let AVDECK = null;              // decks of the aircraft carrier (43_ship_av)
let HOLD = null;                // floors and ramps of aircraft that carry vehicles (42_hold)
let PIT = null, DECK2 = null, RAILDK = null;                    // streets on several levels in Tashkent (21_tash_levels)
function deckAt(x, z, y = 1e9) {
  if (HOLD !== null) { const h = HOLD.deck(x, z, y); if (h !== null) { deckSolid = true; return h; } }
  let m = null; deckSolid = false; if (x < -53800 && x > -56400 && z < -49200 && z > -51000) { const [s, t] = damAt(x, z); if (s > -4 && s < DAM.L + 4 && t > 2 && t < 660) { const y = damY(t) - HT(x, z); if (y > 0) { m = y; deckSolid = true; } } }
  for (const D of DECKS) { if (x < D.a - D.W || x > D.b + D.W || z < D.c - D.W || z > D.d + D.W) continue; for (let i = 1; i < D.P.length; i++) { const [ax, az] = D.P[i - 1], dx = D.P[i][0] - ax, dz = D.P[i][1] - az, l = dx * dx + dz * dz || 1, t = ((x - ax) * dx + (z - az) * dz) / l; if (t < -.02 || t > 1.02) continue; const o = Math.abs((x - ax) * dz - (z - az) * dx) / Math.sqrt(l); if (o > D.W) continue; const y = deckY(D, D.L[i - 1] + t * Math.sqrt(l)) - HT(x, z); if (m === null || y > m) { m = y; deckSolid = false; } } }
  if (m === null && DECK2 !== null && x > 5000) m = DECK2(x, z, y);
  if (RAILDK !== null) { const s = deckSolid, r = RAILDK(x, z, y); if (r !== null && (m === null || (r <= y + 1.6 ? m > y + 1.6 || r > m : m > y + 1.6 && r < m))) { deckSolid = TRK.solid; return r; } deckSolid = s; }
  return m;
}
const deckY = (D, s) => D.y0 + (D.y1 - D.y0) * Math.max(0, Math.min(1, s / D.n));
/* what carries you at this point when you are at height y (all counted from the ground) */
const floorY = (x, z, y) => { const g = groundAt(x, z, y), d = deckAt(x, z, y); return d !== null && d > g && d < y + (deckSolid ? 4 : 1.1) ? d : g; };
