/* ============================== the gondola lift of Chinorkent: course, heights, room for its houses ==============================
   s counts from the lower station up the hill (units of half a metre), o is the distance to the right of the middle line.
   Course, stations and masts: OpenStreetMap contributors (ODbL). Length 1661 m, rise 472 m, 5 m/s, cabins for ten: yearbook 2023 of the maker.
   Heights of the masts are my own reckoning: a cabin always keeps at least four metres of air below it where it leaves the stations */
const ROPE = (() => {
  const A = { x: -52305.2, z: -45057 }, d = { x: .909945, z: -.4147289 }, R = { r: null, A, d, O: 6.1, HANG: 9, F: [321, 1230.4] };
  /* two places with axes of their own: u to the east, v to the north */
  const site = (x, z, y) => ({ x, z, y, w: (u, v) => [x - .3426 * u - .93950 * v, z - .93950 * u + .3426 * v], l: (X, Z) => { const a = X - x, b = Z - z; return [-.3426 * a - .93950 * b, -.93950 * a + .3426 * b]; } });
  R.lo = site(-52276.1, -45095, 308.8); R.hi = site(-49414.9, -46382.5, 1230); R.hi.y2 = 1239; R.hi.y3 = 1246;
  /* supports: place, height of the rope, kind (0 mouth of a station, 1 mast) */
  R.S = [[60, 330, 0], [67, 333.2, 1], [159, 378.8, 1], [563, 559.4, 1], [605, 564.8, 1], [986, 745, 1], [1499, 883.1, 1], [1963, 1023.5, 1], [2471, 1087.3, 1], [3123, 1240.4, 1], [3139, 1240.8, 1], [3160, 1239.4, 0]]; const S = R.S, K = 2.6e-5;
  R.y = s => { let i = 0; while (i < S.length - 2 && s > S[i + 1][0]) i++; const [a, p] = S[i], [b, q] = S[i + 1], L = b - a, t = (s - a) / L; return p + (q - p) * t - 4 * K * L * L * t * (1 - t); };
  R.at = (s, o = 0) => [A.x + d.x * s - d.z * o, A.z + d.z * s + d.x * o];
  R.near = (x, z) => { const a = x - A.x, b = z - A.z; return [a * d.x + b * d.z, b * d.x - a * d.z]; };        // s, o
  const box = (l, P) => P.some(([a, b, c, e]) => l[0] > a && l[0] < b && l[1] > c && l[1] < e), LO = [[-150, 72, -40, 152]], HI = [[-78, 130, -124, 56], [-80, 50, -190, -120]];
  /* old houses here give way; so do trees, and those that would touch a cabin or stand on a mast */
  const gone0 = TRK.gone, taken0 = TRK.taken; TRK.gone = (x, z) => gone0(x, z) || Math.abs(x - R.lo.x) < 300 && Math.abs(z - R.lo.z) < 300 && box(R.lo.l(x, z), [[-76, 32, -30, 96]]) || Math.abs(x - R.hi.x) < 300 && Math.abs(z - R.hi.z) < 300 && box(R.hi.l(x, z), [[-40, 110, -110, 40]]);
  TRK.taken = (x, z, r) => { if (taken0(x, z, r)) return true; if (x > -48900 || x < -52500 || z > -44900 || z < -46700) return false; const [s, o] = R.near(x, z); if (s > 40 && s < 3180 && Math.abs(o) < 13) return true; return box(R.lo.l(x, z), LO) || box(R.hi.l(x, z), HI); };
  /* lamps that light the ground, trees planted by hand: planes and firs in front of the house, young firs on the hill */
  const pool = (g, l, r) => { for (const [u, v] of l) { const q = g.w(u, v); LAMPS.push({ x: q[0], z: q[1], r }); } }, tree = (g, l) => { for (const [sp, u, v, s] of l) { const q = g.w(u, v); plantTree(sp, q[0], q[1], 0, s); } };
  pool(R.lo, [[-90, 104], [-69, 104], [-48, 104], [-27, 104], [-6, 104], [15, 104], [-54, 94], [11, 94], [-22, 88]], 15); pool(R.hi, [[-31, -60], [7, -60], [33, -60], [-31, -113], [0, -113], [31, -113], [-44, 40], [-68, -6], [40, 36], [62, 14], [-40, -138], [30, -138], [36, -64], [100, -50], [100, -90]], 15);
  tree(R.lo, [[0, -104, 116, 1.75], [2, -76, 114, .62], [1, -60, 113, .5], [2, -44, 114, .66], [1, 2, 113, .48], [2, 14, 114, .62], [1, 26, 113, .55], [2, 34, 98, .6]]);
  tree(R.hi, [[1, -24, -61.4, .34], [2, -14.6, -61, .42], [1, 14, -61.4, .36], [2, 22, -61, .4], [1, 30, -61.4, .33], [1, -46, -14, .42], [1, -52, 0, .36], [1, -46, 14, .4], [2, -40, 28, .45], [1, 30, 30, .4], [2, 44, 14, .5], [1, 34, 4, .36], [1, -46, -40, .45], [1, -50, -58, .4], [2, -44, -84, .5], [1, -10, -138, .4], [1, 40, -150, .42], [2, 44, -170, .5]]);
  return R;
})();
