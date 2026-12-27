/* ============================== the railway from Tashkent South to Chinorkent: course, heights, what one stands on ==============================
   s counts along the main track from the platforms of the South station (units of half a metre), o is the distance to its right. Loops are second tracks with the same s.
   Course and platforms: OpenStreetMap contributors (ODbL); times of the trains: tashtrans.uz, timetable of December 2026 */
const TRK = (() => {
  const D = RAILD, un = (a, m) => { const o = new Float32Array(a.length); let v = 0; for (let i = 0; i < a.length; i++) o[i] = (v += a[i]) / m; return o; }, T = { D, N: D.n, d: D.d, br: D.br };
  const A = { X: un(D.x, 8), Z: un(D.z, 8), id: 0 }; A.n = A.X.length; A.S = new Float32Array(A.n); for (let i = 0; i < A.n; i++) A.S[i] = Math.min(D.n, i * D.d); const Y = un(D.y, 20);
  const L = T.L = [A, ...D.l.map((l, i) => { const o = { X: un(l.x, 8), Z: un(l.z, 8), S: un(l.s, 4), id: i + 1 }; o.n = o.X.length; o.s0 = o.S[0]; o.s1 = o.S[o.n - 1]; return o; })]; A.s0 = 0; A.s1 = D.n;
  /* a value of a smooth line through even points */
  const cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  T.y = s => { const q = Math.max(0, Math.min(A.n - 1.001, s / D.d)), i = Math.floor(q); return cr(Y[Math.max(0, i - 1)], Y[i], Y[i + 1], Y[Math.min(A.n - 1, i + 2)], q - i); };
  const seg = (l, s) => { if (l === A) return Math.max(0, Math.min(A.n - 2, Math.floor(s / D.d))); let a = 0, b = l.n - 1; while (b - a > 1) { const m = (a + b) >> 1; l.S[m] <= s ? a = m : b = m; } return a; };
  /* place on a track: [x, z, direction x, direction z] */
  T.at = (l, s, o = [0, 0, 0, 0]) => { const i = seg(l, s), t = (s - l.S[i]) / (l.S[i + 1] - l.S[i] || 1), h = Math.max(0, i - 1), k = Math.min(l.n - 1, i + 2), X = l.X, Z = l.Z, u = Math.max(-.5, Math.min(1.5, t)); o[0] = cr(X[h], X[i], X[i + 1], X[k], u); o[1] = cr(Z[h], Z[i], Z[i + 1], Z[k], u); const e = .04; let dx = cr(X[h], X[i], X[i + 1], X[k], u + e) - o[0], dz = cr(Z[h], Z[i], Z[i + 1], Z[k], u + e) - o[1]; const m = Math.hypot(dx, dz) || 1; o[2] = dx / m; o[3] = dz / m; return o; };
  T.loop = s => { for (let i = 1; i < L.length; i++) if (s >= L[i].s0 && s <= L[i].s1) return L[i]; return null; };
  T.off = (l, s, o, r = [0, 0, 0, 0]) => { T.at(l, s, r); const x = r[2], z = r[3]; r[0] -= z * o; r[1] += x * o; return r; };        // o to the right, seen along s
  /* ---------- where is a point? ---------- */
  const G = 100, GR = new Map(); for (const l of L) for (let i = 0; i < l.n - 1; i++) { const m = 62, a = Math.min(l.X[i], l.X[i + 1]) - m, b = Math.max(l.X[i], l.X[i + 1]) + m, c = Math.min(l.Z[i], l.Z[i + 1]) - m, d = Math.max(l.Z[i], l.Z[i + 1]) + m; for (let u = Math.floor(a / G); u <= Math.floor(b / G); u++) for (let v = Math.floor(c / G); v <= Math.floor(d / G); v++) { const k = u * 8192 + v, g = GR.get(k); g ? g.push(l.id, i) : GR.set(k, [l.id, i]); } }
  const HIT = [{ s: 0, o: 0, d: 0, l: A }, { s: 0, o: 0, d: 0, l: A }];
  /* the nearest place on the main track and on the loop beside it; number of tracks found */
  T.near = (x, z) => { const g = GR.get(Math.floor(x / G) * 8192 + Math.floor(z / G)); if (!g) return 0; HIT[0].d = HIT[1].d = 1e9; for (let q = 0; q < g.length; q += 2) { const l = L[g[q]], i = g[q + 1], dx = l.X[i + 1] - l.X[i], dz = l.Z[i + 1] - l.Z[i], n = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - l.X[i]) * dx + (z - l.Z[i]) * dz) / n)), ex = x - l.X[i] - dx * t, ez = z - l.Z[i] - dz * t, d = ex * ex + ez * ez, h = HIT[l === A ? 0 : 1]; if (d < h.d) { h.d = d; h.l = l; h.s = l.S[i] + (l.S[i + 1] - l.S[i]) * t; h.o = (dx * ez - dz * ex) / Math.sqrt(n); } } let k = 0; for (const h of HIT) if (h.d < 1e8) { h.d = Math.sqrt(h.d); h.e = Math.abs(h.o) < h.d - .5; k++; } return k; }; T.hit = HIT;
  T.dist = (x, z) => { const n = T.near(x, z); return n ? Math.min(HIT[0].d, HIT[1].d) : 1e9; };
  /* the parts of an old line that the new track does not replace */
  T.cut = P => { const o = []; let run = []; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], dx = P[i][0] - a, dz = P[i][1] - b, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 12)); for (let k = 0; k < n; k++) { const p = [a + dx * k / n, b + dz * k / n], q = [a + dx * (k + 1) / n, b + dz * (k + 1) / n]; if (T.dist((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) < 3.6) { if (run.length > 1) o.push(run); run = []; } else { if (!run.length) run.push(p); if (k === n - 1) run.push(P[i]); else if (n > 1) run.end = q; if (k < n - 1 && T.dist(q[0] + dx / n / 2, q[1] + dz / n / 2) < 3.6) run.push(q); } } } if (run.length > 1) o.push(run); return o; };
  T.own = P => { let c = 0, n = 0; for (let i = 1; i < P.length; i++) { n++; if (T.dist((P[i][0] + P[i - 1][0]) / 2, (P[i][1] + P[i - 1][1]) / 2) < 3.6) c++; } return c > n * .5; };
  /* ---------- stations and level crossings ---------- */
  T.BED = .3; T.RAIL = .66; T.PLAT = 2.95;           // sleepers, top of the rails, platforms: above the course
  const PE = 3.95; T.PE = PE;
  T.st = D.st.map(([name, short, s, pf], i) => ({ i, name, short, s, y: T.y(s), pf: pf.map(([l, side, a, b, w]) => { const lp = l === 'b' ? T.loop(s) : A; return { l: lp, side, a, b, w, i }; }) }));
  /* forecourts: more paving behind a platform, from o0 on */
  T.st[0].pf.push({ l: A, side: -1, a: 760, b: 1060, w: 22.4, o0: PE + 17, i: 0, yard: true });
  T.st[13].pf.push({ l: T.loop(85740), side: -1, a: 85660, b: 85820, w: 28.4, o0: PE + 13, i: 13, yard: true });
  T.pl = T.st.flatMap(s => s.pf); for (const p of T.pl) { p.r = 52; p.st = T.st[p.i]; p.o0 = p.o0 || PE; }
  T.x = D.x0.filter(([s]) => !T.pl.some(p => s > p.a - 14 && s < p.b + 14)).map(([s, w, cls, h], i) => { const p = T.at(A, s), u = Math.atan2(p[2], p[3]), a = h - u, sn = Math.abs(Math.sin(a)); const o = { i, s, w, cls, h, hw: w / 2 / Math.max(.45, sn) + .6, ct: Math.max(-1.6, Math.min(1.6, -Math.cos(a) / (Math.sin(a) || 1e-3))), p, lp: T.loop(s), dn: 0 }; o.x = p[0]; o.z = p[1]; o.f = Math.max(0, T.y(s) - HT(p[0], p[1])); return o; });
  T.ft = D.ft.filter(([s]) => !T.pl.some(p => !p.yard && p.w > 8 && s > p.a && s < p.b)).map(([s, w, h]) => ({ s, w, h, hw: w / 2 + 1 }));
  const XG = new Map(); for (const x of T.x) for (let k = Math.floor((x.s - 90) / 200); k <= Math.floor((x.s + 90) / 200); k++) XG.set(k, [...(XG.get(k) || []), x]);
  T.plate = (s, o) => { const g = XG.get(Math.floor(s / 200)); if (g) for (const x of g) if (Math.abs(s - x.s - o * x.ct) < x.hw) return x; return null; };
  const BG = new Map(); for (const b of D.br) for (let k = Math.floor(b[0] / 200); k <= Math.floor(b[1] / 200); k++) BG.set(k, [...(BG.get(k) || []), b]);
  T.bridge = (s, m = 0) => { const g = BG.get(Math.floor(s / 200)); if (g) for (const b of g) if (s > b[0] - m && s < b[1] + m) return b; return null; };
  /* how far a bank reaches out; high ones in the city stand on walls */
  T.wide = (h, x) => h > 5 && x > 9000 ? 1 : Math.min(20, 1.4 * h);
  const ramp0 = (d, h) => 1 - Math.max(0, Math.min(1, (d - 5) / (4 + h * 8)));
  /* the surface at a point, counted from the ground there; T.solid: is there earth below it? */
  T.solid = false; T.kind = 0;
  T.ht = (x, z, y = 1e9) => {
    const n = T.near(x, z); if (!n) return null; let m = null, so = false, kd = 0; const g = HT(x, z), put = (h, s, k) => { if (h < .04) return; if (m === null || (h <= y + 1.6 ? m > y + 1.6 || h > m : m > y + 1.6 && h < m)) { m = h; so = s; kd = k; } };
    for (const h of HIT) { if (h.d > 60) continue; const l = h.l, a = Math.abs(h.o); if (h.e && l !== A) continue; const Y0 = T.y(h.s) + T.BED - g, b = T.bridge(h.s);
      if (!h.e) { if (a < 4.4) put(Y0, !b, 1); else if (!b && Y0 > .1) { const w = T.wide(Y0, x); if (a < 4.4 + w) put(Y0 * (1 - (a - 4.4) / w), Y0 < 5, 1); } else if (b && a < 5) put(Y0, false, 1); const q = a < 60 ? T.plate(h.s, h.o) : null; if (q && !b) { const f = ramp0(a, Math.max(0, Y0)); if (f > 0) put((Y0 + .3) * f, true, 2); } }
      if (l === A || !h.e) for (const p of T.pl) { if (p.l !== l || h.s < p.a - p.r || h.s > p.b + p.r) continue; const o = h.o * p.side; if (o < p.o0 || o > p.o0 + p.w) continue; const H = T.y(Math.max(p.a, Math.min(p.b, h.s))) + T.PLAT - g; if (h.s >= p.a && h.s <= p.b) put(H, false, 3); else { const d = h.s < p.a ? p.a - h.s : h.s - p.b, o1 = o - p.o0, w = Math.min(6, p.w); if (!p.yard && o1 > p.w - w - .01) { const h1 = H - d / 2.9; if (h1 > .05) put(h1, false, 4); } } }
    }
    T.solid = so; T.kind = kd; return m;
  };
  /* the slab on a level crossing lifts the street a little */
  T.bump = (x, z) => { if (!T.near(x, z) || Math.min(HIT[0].d, HIT[1].d) > 40) return 0; const h = T.ht(x, z, 3); return h !== null && (T.kind === 2 || T.kind === 1) && h < 4 ? h : 0; };
  /* houses and trees that would stand on the line or on a platform */
  T.taken = (x, z, r = 0) => { if (!T.near(x, z)) return false; for (const h of HIT) { if (h.d > 60) continue; if (h.d < 6 + r) return true; for (const p of T.pl) if (p.l === h.l && h.s > p.a - 20 && h.s < p.b + 20) { const o = h.o * p.side; if (o > 0 && o < p.o0 + p.w + 1 + r) return true; } } return false; };
  /* bodies of station houses: [x, z, half length, half depth, cos, sin] */
  T.house = [[0, 906, -62, 112, 18, 'south'], [2, 14000, -52, 92, 17, 'north'], [13, 85740, -69, 50, 13, 'chirchiq'], [23, 151432, 17.2, 34, 4.4, 'xoja'], [1, 5030, 12, 26, 3.4, 'small'], [4, 31142, -20, 13, 5, 'small'], [8, 53526, 20, 15, 5.5, 'small'], [9, 65828, 22, 22, 6.5, 'white'], [10, 71130, -21, 13, 5, 'small'], [11, 77420, -61, 30, 11, 'white'], [12, 82782, -21, 13, 5, 'small'], [15, 100060, 40, 20, 6.5, 'small'], [17, 111910, -20, 14, 5, 'small'], [18, 116458, -34, 18, 6, 'white'], [19, 124084, 25, 26, 7.5, 'red'], [20, 127600, -20.5, 15, 4.4, 'red'], [22, 142110, 21, 13, 5, 'small']].map(([i, s, o, hl, hd, k]) => { const p = T.off(A, s, o), sd = Math.sign(o); return Object.assign([p[0], p[1], hl, hd, p[2], -p[3]], { i, s, o, k, hl, hd, sd, dx: p[2], dz: p[3], y: T.y(s) + T.PLAT }); });
  T.gone = (x, z) => T.taken(x, z, 0) || T.house.some(b => { const dx = x - b[0], dz = z - b[1]; return Math.abs(dx * b[4] - dz * b[5]) < b[2] + 3 && Math.abs(dx * b[5] + dz * b[4]) < b[3] + 3; });
  /* a place on the platform of a station, looking at the track */
  T.spot = i => { const st = T.st[i], p = st.pf.find(p => !p.yard && p.w >= 5) || st.pf[0], s = Math.max(p.a + 5, Math.min(p.b - 5, st.s + 8)), a = T.at(p.l, s, [0, 0, 0, 0]), q = p.side * (p.o0 + Math.min(3.2, p.w * .5)), x = a[0] - a[3] * q, z = a[1] + a[2] * q; return [x, T.y(s) + T.PLAT - HT(x, z) + .1, z, Math.atan2(x - a[0], z - a[1])]; };
  T.here = null; T.rail = null; return T;
})();
