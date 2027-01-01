/* ============================== the city around: streets, buildings, canal and power line from OpenStreetMap ============================== */
const BOUNDS = pairsOf(CITY.bounds);
const ROAD_W = [28, 28, 17, 14, 11, 9, 8, 4, 3.4, 4];
const CX = (s, i, k) => { const v = parseInt(s, 36); return i < CITY.n1[k] ? v - 20000 : i < CITY.n2[k] ? v - 42000 : v * 2 - 93000; };                                  // packed coordinates of houses and trees, three generations of the map
let ROAD0 = 0; const CITY_B = [], CITY_R = [];                   // kept for the minimap and for the place name under your feet
function cityGround() {
  tourismGround();
  for (const a of CITY.A) {
    const P = pairsOf(a.slice(1)); if ((a[0] === 'w' || a[0] === 'g') && P[0][0] < -34500) { let lo = 1e9, hi = -1e9; for (const p of P) { const h = HT(p[0], p[1]); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > 26 || a[0] === 'w') continue; }   // on the hillsides the land shows itself, only the trees are added
    if (a[0] === 'w') poly('wood', P); else if (a[0] === 'g') poly('green', P); else if (a[0] === 'a') poly('field', P); else if (a[0] === 'n') poly('yard', P);
    else if (a[0] === 's') { poly('green', P); ribbonLoop('mark', P, 0.6); } else if (a[0] === 'p') poly('walk', P); else if (a[0] === 'k') poly('road', P);
    else if (a[0] === 'i') { const lk = P[0][0] < -47000 && P.some(p => Math.abs(HT(...p) - DAM.lake) < .4); poly(lk ? 'lake' : 'water', P); WATER.push(withBox(P)); } else if (a[0] === 'v') poly('gravel', P); else if (a[0] === 'r') continue; else if (a[0] === 'b') poly('sand', P); else if (a[0] === 't') { poly('green', P); ribbonLoop('accent', P, 7); } else if (a[0] === 'f') disc('walk', a[1], a[2], 12);
  }
  for (const r of CITY.RV || []) { const P = pairsOf(r.slice(1)); poly('river', P); WATER.push(RIV.add(P, r[0] / 10)); }
  for (const a of CITY.AW) { const P = pairsOf(a.slice(1)); if (!a[0]) { poly('lot', P); continue; } ribbon('road', P, a[0], a[0] < 60); CITY_R.push({ w: a[0], ...withBox(P), name: a[0] > 60 ? 'Uchish-qoʻnish yoʻlagi' : undefined, cls: 10, runway: a[0] > 60 }); if (a[0] > 60) runwayMarks(P, a[0]); else dashes('mark', P, .5, 8, 0); }
  aero.ground(); poligon.ground(); nuqta.ground();
  CITY.RL.forEach((l, k) => { const P = pairsOf(l); for (const Q of TRK.flat(P)) ribbon('ballast', Q, 8); for (const Q of TRK.cut(P)) { dashes('sleeper', Q, 5, 0.7, 1.7); for (const s of [-1.5, 1.5]) ribbon('rail', offset(Q, s), 0.28, false); } CITY_R.push({ w: 8, ...withBox(P), name: undefined, cls: 9, rail: true }); });
  CITY.R.forEach((r, k) => { if (r[0] < 5) for (const Q of groundParts(k, pairsOf(r.slice(3)))) ribbon('kerb', Q, ROAD_W[r[0]] + 0.7); });
  ROAD0 = CITY_R.length;                                  // where the streets begin in the list
  CITY.R.forEach((r, k) => {
    const w = ROAD_W[r[0]], P0 = pairsOf(r.slice(3)), foot = r[0] >= 6, dirt = r[0] === 8, wild = r[0] < 5 && P0[0][0] < -34500; CITY_R.push({ w, ...withBox(P0), name: CITY.names[r[1]] || undefined, cls: r[0] });
    if (pierRoad(CITY_R[CITY_R.length - 1])) return;       // the boat station has its own planks
    for (const P of groundParts(k, P0)) {
      if (foot) ribbon(dirt ? 'path' : 'walk', P, w); else { if (r[0] < 5) ribbon(wild && r[0] < 4 ? 'yard' : 'walk', P, w + (w > 20 ? 9 : wild ? 5 : 6)); ribbon('road', P, w); }
      if (r[0] < 3) dashes('mark', P, 0.5, 6, 8); if (r[0] < 2) for (const s of [-1, 1]) ribbon('mark', offset(P, s * (w / 2 - 1.2)), 0.35, false);
    }
  });
}
/* runway: centre line, edge lines, threshold bars, touchdown blocks, edge lights */
function runwayMarks([A, B], w) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], at = (s, o) => [A[0] + u[0] * s - u[1] * o, A[1] + u[1] * s + u[0] * o], bar = (s0, s1, o, t) => ribbon('mark', [at(s0, o), at(s1, o)], t, false);
  dashes('mark', [at(260, 0), at(L - 260, 0)], 1.8, 60, 40); for (const o of [-1, 1]) bar(0, L, o * (w / 2 - 3), 1.8);
  for (const [s, d] of [[12, 1], [L - 12, -1]]) { for (let k = 0; k < 6; k++) for (const o of [-1, 1]) bar(s, s + d * 60, o * (5 + k * 6), 3.4); for (const o of [-1, 1]) { bar(s + d * 300, s + d * 390, o * 18, 9); bar(s + d * 560, s + d * 600, o * 18, 6); } }
  for (let s = 0; s <= L; s += 70) for (const o of [-1, 1]) { const [x, z] = at(s, o * (w / 2 + 3)); W.ground.sph(x, .5, z, .7, .8, .7, 'LAMP'); LAMPS.push({ x, z, r: 9 }); }
}
const WATER = [];
const withBox = P => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, z] of P) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } return { P, a, b, c, d }; };
const nearBox = (o, x, z, r) => x > o.a - r && x < o.b + r && z > o.c - r && z < o.d + r;
const ribbonLoop = (n, P, w) => ribbon(n, P[0][0] === P[P.length - 1][0] ? P : [...P, P[0]], w, false);
const offset = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / L * d, p[1] + (b[0] - a[0]) / L * d]; });

/* ============================== city facades: one bay per tile, with relief, glossy panes and a different life behind every window ============================== */
function facadeMat(kind, vc = kind !== 4) {
  const S = 512, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d'); }, x = mk(), o = mk(); let sd = 77 + kind; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const rgb = (h, g, b) => `rgb(${h},${g},${b})`;                                       // o: R height, G roughness, B glass
  x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, S, S); o.fillStyle = rgb(150, 225, 0); o.fillRect(0, 0, S, S);
  for (let k = 0; k < 9000; k++) { x.fillStyle = r() < .5 ? 'rgba(120,112,100,.07)' : 'rgba(255,255,255,.12)'; const w = 1 + r() * 3; x.fillRect(r() * S, r() * S, w, w); }
  const box = (a, b, c, d, col, h, ro = 200) => { x.fillStyle = col; x.fillRect(a, b, c, d); o.fillStyle = rgb(h, ro, 0); o.fillRect(a, b, c, d); };
  const win = (a, b, c, d, fr, sur, bars = 1) => {
    if (sur) box(a - 18, b - 18, c + 36, d + 34, sur, 175); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(a - 10, b + d + 12, c + 20, 9); box(a - 14, b + d + 4, c + 28, 10, '#d9d6cf', 215, 150); box(a - 7, b - 7, c + 14, d + 14, fr, 95, 90);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(a - 7, b - 7, c + 14, 6); const g = x.createLinearGradient(a, b, a + c * .5, b + d); g.addColorStop(0, '#56646e'); g.addColorStop(.55, '#2c3740'); g.addColorStop(1, '#1b242b'); x.fillStyle = g; x.fillRect(a, b, c, d); o.fillStyle = rgb(60, 18, 255); o.fillRect(a, b, c, d);
    for (let k = 1; k <= bars; k++) box(a + c * k / (bars + 1) - 4, b, 8, d, fr, 90, 90); box(a, b + d * .3, c / (bars + 1), 7, fr, 90, 90);
  };
  if (kind === 0) { win(52, 120, 150, 240, '#e9e9e6', null); box(268, 330, 214, 128, '#d4cbbb', 255, 210); x.fillStyle = 'rgba(0,0,0,.13)'; for (let k = 0; k < 9; k++) x.fillRect(280 + k * 22, 338, 5, 112); win(284, 100, 182, 216, '#e9e9e6', null, 2); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(268, 458, 214, 12); x.fillStyle = 'rgba(60,55,48,.5)'; x.fillRect(0, 0, S, 4); x.fillRect(0, 0, 4, S); box(8, 200, 26, 34, '#e8e8e6', 250, 160); }
  else if (kind === 1) { win(140, 116, 232, 240, '#eceae6', null, 2); x.fillStyle = 'rgba(60,55,48,.28)'; for (let k = 0; k < 8; k++) x.fillRect(0, k * 64, S, 2); }
  else if (kind === 2) { win(72, 104, 140, 280, '#efeeea', '#c9a884'); win(304, 104, 140, 280, '#efeeea', '#c9a884'); x.fillStyle = 'rgba(90,80,66,.35)'; for (let k = 0; k < 8; k++) x.fillRect(0, k * 64, S, 2); }
  else if (kind === 3) { win(92, 70, 328, 340, '#d9dadb', null, 2); x.fillStyle = 'rgba(90,80,66,.25)'; for (let k = 0; k < 6; k++) x.fillRect(0, k * 85, S, 2); }
  else if (kind === 5) { for (let k = 0; k < 32; k++) { x.fillStyle = k % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.12)'; x.fillRect(k * 16, 0, 8, S); o.fillStyle = rgb(k % 2 ? 110 : 190, 130, 0); o.fillRect(k * 16, 0, 16, S); } win(28, 84, 456, 92, '#9aa0a4', null, 5); }
  else if (kind === 6) { x.fillStyle = '#c9ced2'; x.fillRect(0, 0, S, S); for (let i = 0; i < 3; i++) for (const [b, d] of [[24, 96], [138, 350]]) win(14 + i * 170, b, 146, d, '#6d757c', null, 0); }
  else { x.fillStyle = 'rgba(70,62,52,.45)'; x.fillRect(0, 430, S, 82); win(80, 140, 124, 176, '#efede8', null); win(318, 140, 124, 176, '#efede8', null); }
  const t = [x, o].map((c, i) => { const q = new THREE.CanvasTexture(c.canvas); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 8; if (!i) q.colorSpace = THREE.SRGBColorSpace; return q; });
  return realize(new THREE.MeshStandardMaterial({ map: t[0], vertexColors: vc, side: kind === 4 ? THREE.FrontSide : THREE.DoubleSide, envMapIntensity: 1 }), 0, { key: 'facade' + (kind === 4 && vc ? 'v' : kind === 6 ? 'g' : ''), wx: 1, uniforms: { uF: { value: t[1] } }, fhead: 'uniform sampler2D uF;\n', frag: `{
    vec3 o = texture2D(uF, vMapUv).rgb; vec2 bay = floor(vMapUv); float g = smoothstep(.3, .7, o.b), n = hash2(bay + floor(vWP.xz * .01)), near = 1. / (1. + length(vViewPosition) * .01); vec2 u = vec2(dot(vWP.xz, normalize(vec2(-vWN.z, vWN.x) + 1e-4)), vWP.y);
    vec4 b = texture2D(uN, u * .06), s = texture2D(uN, vec2(u.x * .14, u.y * .013)); vec3 w = diffuseColor.rgb * (.86 + .2 * b.g) * (1. - .1 * smoothstep(.55, .9, s.g)) * (1. - .2 * smoothstep(${kind === 4 ? '.9' : '.62'}, ${kind === 4 ? '0.' : '-.24'}, vMapUv.y));
    vec3 p = sampledDiffuseColor.rgb * ${kind === 6 ? '(1.1 + .5 * n)' : '(.5 + .9 * n)'}; float cur = ${kind === 6 ? '0.' : 'step(.62, hash2(bay * 1.7 + 3.))'}; p = mix(p, vec3(.42, .39, .34) * (.6 + .5 * hash2(bay + 9.)), cur * .55 * step(fract(hash2(bay) * 7.) * .5 + .1, fract(vMapUv.y)));
    diffuseColor.rgb = mix(w, p, g); sR = mix(o.g, .05, g); sM = 0.; { vec2 q = bay * 1.31 + floor(vWP.xz * .011) + 5.; float on = step(1. - uLit${kind === 6 ? ' * .6' : ''}, hash2(q)); sE = g * on * (.6 + 1.1 * hash2(q + 2.)) * (1. - .45 * cur); sEc = mix(vec3(1., .66, .34), vec3(1., .88, .70), hash2(q + 7.)); } sH = o.r * .22 * near; }`, nrm: '\n #ifdef USE_ENVMAP\n #endif\n' });
}
const PAL = [['#CFC3AE', '#C2B294', '#B3A488', '#CBC8C0', '#B99A80', '#B0ACA2'], ['#D6CFC0', '#C2B49B', '#A9745A', '#C9C5BB', '#B5A98F'], ['#D8C8A6', '#D4C5A2'], ['#D9D1C0', '#CBBC9C', '#CFCCC4'], ['#A9AEB2', '#979FA6', '#B8B2A4', '#A38A72']];
/* hip roof written straight into a shared buffer */
function hipInto(g, f, x0, x1, z0, z1, y, pitch, col) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, al = x1 - x0 >= z1 - z0, hl = (al ? x1 - x0 : z1 - z0) / 2, hd = (al ? z1 - z0 : x1 - x0) / 2, h = hd * Math.tan(pitch * D2R), r = hl - hd, t = hd / Math.cos(pitch * D2R) / 1.6, c = linOf(col);
  const A = [-hl, 0, hd], B = [hl, 0, hd], C1 = [r, h, 0], D1 = [-r, h, 0], E = [hl, 0, -hd], G = [-hl, 0, -hd], a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  const put3 = (p, q) => { const [wx, wz] = al ? f.w(cx + p[0], cz + p[2]) : f.w(cx + p[2], cz - p[0]); q.set(wx, y + p[1], wz); };
  for (const [p, q, s, u] of [[A, B, C1, [-hl, 0, hl, 0, r, t]], [A, C1, D1, [-hl, 0, r, t, -r, t]], [E, G, D1, [hl, 0, -hl, 0, -r, t]], [E, D1, C1, [hl, 0, -r, t, r, t]], [G, A, D1, [-hd, 0, hd, 0, 0, t]], [B, E, C1, [hd, 0, -hd, 0, 0, t]]]) {
    put3(p, a); put3(q, b); put3(s, d); g.p.push(...a, ...b, ...d); g.u.push(...u); const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(); for (let i = 0; i < 3; i++) { g.n.push(n.x, n.y, n.z); g.c.push(...c); }
  }
}
function mosque(x, z, top) {
  const fr = new F('ground', x, 0, z); fr.cyl(0, top, 0, 18, 7, '#EFE8DA'); fr.sph(0, top + 7, 0, 35, 37, 35, '#2FA39A'); fr.cyl(0, top + 25, 0, 0.35, 5, C.gold); fr.sph(0, top + 30.5, 0, 2, 2, 2, C.gold);
  for (const a of [-36, 36]) { const X = a, Z = 36; fr.cyl(X, 0, Z, 3.4, 62, '#EFE8DA'); fr.cyl(X, 46, Z, 4.8, 1.6, '#D9C79C'); fr.cyl(X, 62, Z, 4.2, 1.4, '#D9C79C'); fr.cone(X, 63.4, Z, 3.8, 11, '#2FA39A'); }
}
/* parapets where a road or a path runs over water */
/* what stands near a point: lists by 400-unit cells */
const cellIdx = L => { const M = new Map(), S = 400, p = 64; for (const o of L) for (let i = Math.floor((o.a - p) / S); i <= Math.floor((o.b + p) / S); i++) for (let j = Math.floor((o.c - p) / S); j <= Math.floor((o.d + p) / S); j++) { const k = i * 8192 + j, a = M.get(k); a ? a.push(o) : M.set(k, [o]); } const none = []; return (x, z) => M.get(Math.floor(x / S) * 8192 + Math.floor(z / S)) || none; };
let ROADS_AT, BLD_AT, WATER_AT;
function bridges() {
  ROADS_AT = cellIdx(CITY_R); BLD_AT = cellIdx(CITY_B); WATER_AT = cellIdx(WATER);
  for (const r of CITY_R) { if (r.rail || pierRoad(r)) continue;
    const on = r.P, wet = (x, z) => WATER_AT(x, z).some(w => nearBox(w, x, z, 0) && inPoly(x, z, w.P));
    for (let i = 0; i + 1 < on.length; i++) { const [ax, az] = on[i], [bx, bz] = on[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 8)), st = L / n; if (L < 1 || !(L > 100 ? WATER : WATER_AT((ax + bx) / 2, (az + bz) / 2)).some(w => nearBox(w, (ax + bx) / 2, (az + bz) / 2, L / 2))) continue;
      const f = new F('ground', ax, 0, az, Math.atan2(-(bz - az), bx - ax)); f.up = null;
      for (let k = 0; k < n; k++) { const m = (k + 0.5) * st, q = f.w(m, 0); if (!wet(...q) || deckAt(...q) !== null) continue;
        for (const s of [-1, 1]) { const o = s * (r.w / 2 + 0.3), p = f.w(m, o); if (!wet(...p) || ROADS_AT(p[0], p[1]).some(e => e !== r && nearBox(e, p[0], p[1], e.w) && segDist(p[0], p[1], e.P) < e.w / 2)) continue;
          f.box(m - st / 2, 0, o - 0.25, m + st / 2, 1.9, o + 0.25, '#D8D5CC'); f.box(m - st / 2, 1.9, o - 0.4, m + st / 2, 2.2, o + 0.4, '#8E9499'); addCol(p[0], 1.1, p[1], st / 2, 1.1, 0.4, f.c, f.s); } } } }
}
/* street lamps along the larger streets; their light is a pool on the ground */
function streetLamps() {
  const T = [], q = new THREE.Quaternion();
  for (const r of CITY_R) { if (r.rail || r.cls > 4 || r.a < -35500 && r.cls > 1 && !(BLD_AT((r.a + r.b) / 2, (r.c + r.d) / 2).length)) continue; const gap = r.cls < 4 ? 66 : 104, H = r.cls < 2 ? 18 : r.cls < 4 ? 15 : 12; let left = gap * 0.4, side = 1;
    for (let i = 0; i + 1 < r.P.length; i++) { const [ax, az] = r.P[i], [bx, bz] = r.P[i + 1], L = Math.hypot(bx - ax, bz - az); let s = left; for (; s < L; s += gap) { side = r.cls < 2 ? side : -side; for (const e of r.cls < 2 ? [-1, 1] : [side]) { const o = e * (r.w / 2 + 1.6), x = ax + (bx - ax) * s / L - (bz - az) / L * o, z = az + (bz - az) * s / L + (bx - ax) / L * o;
      if (ROADS_AT(x, z).some(k => k !== r && k.cls < 6 && nearBox(k, x, z, k.w) && segDist(x, z, k.P) < k.w / 2 + 1) || scSite(x, z) || BLD_AT(x, z).some(b => nearBox(b, x, z, 2) && inPoly(x, z, b.P)) || WATER_AT(x, z).some(w => nearBox(w, x, z, 0) && inPoly(x, z, w.P)) || inPoly(x, z, CAMPUS) || deckAt(x, z) !== null) continue;
      T.push([x, z, Math.atan2(-(bz - az), bx - ax) + (e > 0 ? Math.PI : 0), H]); LAMPS.push({ x: x + (bz - az) / L * e * 3, z: z - (bx - ax) / L * e * 3, r: H * 1.75 }); addCol(x, 0, z, 0.25, 8, 0.25); } } left = s - L; } }
  const pole = mergeGeometries([new THREE.CylinderGeometry(0.1, 0.17, 1, 6, 1, true).translate(0, 0.5, 0), new THREE.BoxGeometry(0.12, 0.008, 3.2).translate(0, 0.995, 1.6)]), head = new THREE.BoxGeometry(0.55, 0.014, 1.3).translate(0, 0.986, 3), pm = realize(new THREE.MeshStandardMaterial({ color: '#7f868b' }), K.metal), C0 = S => pieces.sort(S, T, t => t);
  for (const [g, m, far, S] of [[pole, pm, 1500, 700], [head, LAMPM, 6000, 1400]]) { const st = pieces.set(S, far, 0, (l, X, Z) => { const im = new THREE.InstancedMesh(g, m, l.length); l.forEach((t, i) => im.setMatrixAt(i, _m.compose(_p.set(t[0] - X, HT(t[0], t[1]), t[1] - Z), q.setFromAxisAngle(YAX, t[2] + Math.PI), _s.set(1, t[3], 1)))); im.position.set(X, 0, Z); im.computeBoundingSphere(); im.castShadow = g === pole; return [im]; }); st.glow = g === head; for (const [i, j, l] of C0(S)) pieces.put(st, i, j, l); }   // by day nobody sees a lamp from afar
}
function cityBuildings() {
  const JOBS = []; let nb = 0, sd0 = 0;               // each building draws itself into the buffers of its square, later
  const quad = (g, a, b, y0, y1, u, v, col) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, c = linOf(col);
    const V = [[a, y0, 0, 0], [b, y0, u, 0], [b, y1, u, v], [a, y0, 0, 0], [b, y1, u, v], [a, y1, 0, v]];
    for (const [p, y, s, t] of V) { g.p.push(p[0], y, p[1]); g.u.push(s, t); g.c.push(...c); g.n.push(nx, 0, nz); }
  };
  for (const b of CITY.B) {
    if (nb++ === CITY.n0[0]) { sd0 = seed; seed = 4711; }
    const [lv, kind, ni] = b, P = pairsOf(b.slice(3)); let area = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area += p[0] * q[1] - q[0] * p[1]; }); if (area < 0) P.reverse();
    const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cz = P.reduce((s, p) => s + p[1], 0) / P.length, y0 = groundAt(cx, cz), fh = kind === 4 ? 9 : kind >= 2 ? 6.6 : 5.8, bay = [12, 7, 9, 8, 16][kind], top = y0 + 1.4 + lv * fh, col = pick(PAL[kind]); let g0 = HT(cx, cz), g1 = g0; for (const p of P) { const h = HT(p[0], p[1]); g0 = Math.min(g0, h); g1 = Math.max(g1, h); } const up = g0 + (g1 - g0) * .6, rel = up - HT(cx, cz);
    if (deckAt(cx, cz) !== null && deckSolid) continue;
    if (TRK.gone(cx, cz) || RIV.gone.has(nb - 1)) { if (P.length === 4 && lv < 9 && kind !== 4 && kind !== 2) pick([1]); continue; }      // room for the railway; the dice roll on, so that nothing else changes
    if (inPoly(-640, -560, P)) { CITY_B.push({ ...withBox(P), name: T1_NAME, cx, cz, uni: true }); tourismBuilding(); continue; }
    CITY_B.push({ ...withBox(P), name: CITY.names[ni], cx, cz, uni: kind === 2, top: top + 3.5 + rel });
    const job = [cx, cz, []]; JOBS.push(job); job[2].push(put => { const g = put(kind), pl = put('plain'); P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.5) return; const n = L < bay * 0.6 ? 0.1 : Math.max(1, Math.round(L / bay));
      quad(g, q, p, up + y0 + 1.4, up + top, n, lv, col); quad(pl, q, p, g0 - .6, up + y0 + 1.4, 1, 1, C.stone); quad(pl, q, p, up + top, up + top + 1, 1, 1, kind === 0 ? '#D9D5CB' : kind === 4 ? '#8E9499' : C.white); }); });
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.5) return;
      const ang = Math.atan2(-(q[1] - p[1]), q[0] - p[0]), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, ix = (q[1] - p[1]) / L * -0.6, iz = (q[0] - p[0]) / L * 0.6;
      addCol(mx + ix, y0 - 9, mz + iz, L / 2, top + rel, 0.6, Math.cos(ang), Math.sin(ang));
    });
    const e1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), e2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]);
    if (P.length === 4 && lv < 9 && kind !== 4) {
      const f = new F('ground', P[0][0], 0, P[0][1], Math.atan2(-(P[1][1] - P[0][1]), P[1][0] - P[0][0])); f.up = up;
      { const q = f.sub(e1 / 2, 0, e2 / 2, e1 >= e2 ? 0 : Math.PI / 2); CITY_B[CITY_B.length - 1].hip = [q.ox, q.oz, Math.cos(q.rot), Math.sin(q.rot), Math.max(e1, e2) / 2 + 1, Math.min(e1, e2) / 2 + 1, up + top + .8, Math.tan(20 * D2R)]; }
      { const rc = kind === 2 ? '#743831' : pick(['#6E4236', '#6B7074', '#7A3A32', '#7C8083']); job[2].push(put => hipInto(put('hip'), f, -1, e1 + 1, -1, e2 + 1, up + top + 0.8, 20, rc)); }
      if (kind === 0) { const long = e1 > e2, L = Math.max(e1, e2), D = Math.min(e1, e2), t = f.as(LOD_TRIM); for (let s = 16; s < L - 8; s += 32) { const a = long ? [s - 3, D] : [D, s - 3]; t.box(a[0], y0, a[1], a[0] + (long ? 6 : 3), y0 + 0.5, a[1] + (long ? 3 : 6), C.lbg, { gap: 0, ghost: true }); t.box(a[0], y0 + 4.6, a[1], a[0] + (long ? 6 : 3), y0 + 5, a[1] + (long ? 3 : 6), C.dbg, { gap: 0, ghost: true }); t.box(a[0] + (long ? 2 : 0), y0 + 0.5, a[1] + (long ? 0 : 2), a[0] + (long ? 4 : 0.2), y0 + 4.2, a[1] + (long ? 0.2 : 4), '#5B4032', { gap: 0, ghost: true }); } }
    } else {
      CITY_B[CITY_B.length - 1].flat = up + top + .6; job[2].push(put => { const f = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []), c = linOf(kind === 2 ? '#743831' : kind === 0 ? '#8C8D8A' : '#7D8083'), r = put('roof');
      for (const t0 of f) { const [a, b, d] = t0, t = (P[b][1] - P[a][1]) * (P[d][0] - P[a][0]) - (P[b][0] - P[a][0]) * (P[d][1] - P[a][1]) > 0 ? t0 : [a, d, b]; for (const i of t) { r.p.push(P[i][0], up + top + 0.6, P[i][1]); r.u.push(P[i][0] / 2, P[i][1] / 2); r.c.push(...c); r.n.push(0, 1, 0); } } });
      if (lv >= 5) { addCol(cx, top + rel, cz, 3, top + rel + 5, 3); const q = [[cx - 3, cz - 3], [cx + 3, cz - 3], [cx + 3, cz + 3], [cx - 3, cz + 3]]; job[2].push(put => q.forEach((a, i) => quad(put('plain'), q[(i + 1) % 4], a, up + top + 0.6, up + top + 5, 1, 1, C.lbg))); }
      if ((CITY.names[ni] || '').includes('markaziy jom')) mosque(cx, cz, top + rel);
    }
  }
  seed = sd0; const ms = {}, matOf = k => ms[k] || (ms[k] = k === 'plain' || k === 'roof' ? realize(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }), K.concrete) : k === 'hip' ? roofBase({ vertexColors: true }) : facadeMat(+k === 4 ? 5 : +k));
  const st = pieces.set(3200, 6000, 18, (l, X, Z) => { const acc = {}, put = k => acc[k] || (acc[k] = { p: [], u: [], c: [], n: [] }); for (const j of l) for (const f of j[2]) f(put); const out = [];
    for (const k in acc) { const g = acc[k], n = g.p.length / 3, p = new Float32Array(n * 3), nr = new Int8Array(n * 4), co = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { p[i * 3] = g.p[i * 3] - X; p[i * 3 + 1] = g.p[i * 3 + 1]; p[i * 3 + 2] = g.p[i * 3 + 2] - Z; for (let q = 0; q < 3; q++) { nr[i * 4 + q] = Math.round(g.n[i * 3 + q] * 127); co[i * 4 + q] = Math.round(g.c[i * 3 + q] * 255); } co[i * 4 + 3] = 255; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); geo.setAttribute('color', new THREE.BufferAttribute(co, 4, true)); geo.setAttribute('normal', new THREE.BufferAttribute(nr, 4, true)); geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, matOf(k)); m.position.set(X, 0, Z); m.castShadow = m.receiveShadow = true; out.push(m); } return out; });
  pieces.town(st); for (const [i, j, l] of pieces.sort(3200, JOBS, e => e)) pieces.put(st, i, j, l);
}
/* private houses and trees: instanced, in big chunks with a simple version for the distance */
const FARC = [], TREEM = [], TREEG = [];
const b36 = s => parseInt(s, 36);
/* every tree of the map, sorted into squares of 700 m, 175 m and 87 m, so that any of them is found at once */
const TREES = (() => {
  const T = { n: 0 }, M = new Map(), key = (i, j) => (i + 2048) * 4096 + j + 2048, bin = (x, z, i, j) => { const a = Math.floor((x - i * 1400) / 175), b = Math.floor((z - j * 1400) / 175); return ((a >> 1) * 4 + (b >> 1)) * 4 + (a & 1) * 2 + (b & 1); };
  const store = (i, j, c) => { const k = key(i, j), e = M.get(k); e ? e.push(c) : M.set(k, [c]); T.n += c.n; if (T.far) { if (farOf(i, j)) pieces.redo((x, z) => Math.floor(x / 2800) === i >> 1 && Math.floor(z / 2800) === j >> 1, T.all); } };
  /* in the distance four squares are drawn together */
  const farOf = (i, j) => { const p = pieces.get(T.far, i >> 1, j >> 1); if (!p) pieces.put(T.far, i >> 1, j >> 1, [[i, j]]); else if (!p.d.some(q => q[0] === i && q[1] === j)) p.d.push([i, j]); return p; };
  /* a file: list of squares, then x, z (within the square), kind and size of every tree */
  T.add = b => { const v = new DataView(b.buffer, b.byteOffset), nc = v.getUint32(0, true), n = v.getUint32(4, true), H = 8 + nc * 8; let s = 0; for (let q = 0; q < nc; q++) { const i = v.getInt16(8 + q * 4, true), j = v.getInt16(10 + q * 4, true), m = v.getUint32(8 + nc * 4 + q * 4, true), X = new Float64Array(m), Z = new Float64Array(m), S = new Float32Array(m), Q = new Uint8Array(m), R = new Uint32Array(65); for (let t = 0; t < m; t++) { const e = s + t; X[t] = i * 1400 + b[H + e] + b[H + 2 * n + e] * 256; Z[t] = j * 1400 + b[H + n + e] + b[H + 3 * n + e] * 256; const k = b[H + 4 * n + e]; Q[t] = k & 7; S[t] = TRK.taken(X[t], Z[t], .5) || RIV.wet(X[t], Z[t]) ? 0 : .8 + (k >> 3) / 31 * .55; R[bin(X[t], Z[t], i, j) + 1]++; } for (let t = 0; t < 64; t++) R[t + 1] += R[t]; store(i, j, { X, Z, S, Q, R, n: m, Y: null }); s += m; } };
  /* trees planted by hand on the campuses */
  T.extra = L => { for (const [i, j, l] of pieces.sort(1400, L, e => [e.x, e.z])) { l.sort((a, b) => bin(a.x, a.z, i, j) - bin(b.x, b.z, i, j)); const R = new Uint32Array(65); for (const e of l) R[bin(e.x, e.z, i, j) + 1]++; for (let t = 0; t < 64; t++) R[t + 1] += R[t]; store(i, j, { X: Float64Array.from(l, e => e.x), Z: Float64Array.from(l, e => e.z), Y: Float32Array.from(l, e => e.y), S: Float32Array.from(l, e => e.s), Q: Uint8Array.from(l, e => e.sp), R, n: l.length }); } };
  const none = [], cut = (i, j, a, b) => { const l = M.get(key(i, j)); if (!l) return null; let o = null; for (const c of l) if (c.R[b] > c.R[a]) (o = o || []).push([c, c.R[a], c.R[b]]); return o; }, at = { 175: (i, j) => { const I = i >> 3, J = j >> 3, a = i & 7, b = j & 7, k = ((a >> 1) * 4 + (b >> 1)) * 4 + (a & 1) * 2 + (b & 1); return cut(I, J, k, k + 1); }, 350: (i, j) => { const k = ((i & 3) * 4 + (j & 3)) * 4; return cut(i >> 2, j >> 2, k, k + 4); } };
  /* three versions of a tree; the shader shows exactly one of them, by distance */
  T.sets = (r1, r2) => { const q = new THREE.Quaternion(), col = new THREE.Color(), make = lv => (d, X, Z) => { if (lv === 2) d = d.flatMap(q => cut(q[0], q[1], 0, 64) || none); const n = [0, 0, 0, 0, 0, 0], im = []; for (const [c, a, b] of d) for (let t = a; t < b; t++) n[c.Q[t]]++; n.forEach((m, sp) => { if (m) { im[sp] = new THREE.InstancedMesh(TREEG[sp][lv], TREEM[lv], m); n[sp] = 0; } });
      for (const [c, a, b] of d) for (let t = a; t < b; t++) { const x = c.X[t], z = c.Z[t], s = c.S[t], sp = c.Q[t], h = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1, v = .8 + h * .4, i = n[sp]++; im[sp].setMatrixAt(i, _m.compose(_p.set(x - X, (c.Y ? c.Y[t] : 0) + HT(x, z) - (sp === 5 ? .3 : 0), z - Z), q.setFromAxisAngle(YAX, h * 40), _s.set(s * (.9 + .2 * h), s, s * (1.1 - .2 * h)))); im[sp].setColorAt(i, col.setRGB(v * (.94 + .16 * ((h * 7) % 1)), v, v * .92)); }
      const out = im.filter(Boolean); im.forEach((m, sp) => { m.position.set(X, 0, Z); m.computeBoundingSphere(); m.castShadow = lv === 0 || lv === 1 && sp < 5; m.receiveShadow = true; }); return out; };
    T.all = [pieces.set(175, r1 + 131, 0, make(0), at[175]), pieces.set(350, r2 + 262, 0, make(1), at[350]), T.far = pieces.set(2800, 5000, 14, make(2))]; for (const k of M.keys()) { const i = Math.floor(k / 4096) - 2048, j = k % 4096 - 2048; farOf(i, j); } };
  /* trees around a point: [x, ground, z, size, kind] */
  T.near = (x, z, R) => { const o = []; for (let i = Math.floor((x - R) / 175); i <= Math.floor((x + R) / 175); i++) for (let j = Math.floor((z - R) / 175); j <= Math.floor((z + R) / 175); j++) for (const [c, a, b] of at[175](i, j) || none) for (let t = a; t < b; t++) if (Math.abs(c.X[t] - x) < R && Math.abs(c.Z[t] - z) < R && c.S[t] > 0) o.push([c.X[t], c.Y ? c.Y[t] : 0, c.Z[t], c.S[t], c.Q[t]]); return o; };
  return T;
})();
function scatter() {
  const CH = 350, cells = new Map(), cell = (x, z, S = CH) => { const k = S + ':' + Math.floor(x / S) + ',' + Math.floor(z / S); let c = cells.get(k); if (!c) cells.set(k, c = { S, h: [] }); return c; };
  for (let i = 0; i < CITY.H.length; i += 12) { if (RIV.goneH.has(i / 12)) continue; const s = CITY.H, x = CX(s.substr(i, 3), i / 12, 0), z = CX(s.substr(i + 3, 3), i / 12, 0); cell(x, z, i < CITY.n0[1] * 12 ? CH : 1100).h.push([x, z, b36(s.substr(i + 6, 2)) / 1295 * Math.PI * 2, b36(s.substr(i + 8, 2)), b36(s[i + 10]), b36(s[i + 11])]); }
  riverGreen(); seed = 1649618229; TREES.add(TREES0); TREES.extra(EXTRA);   // where the dice stood when every tree was still thrown here
  const wallG = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), uv = wallG.attributes.uv; for (let i = 0; i < 8; i++) uv.setX(i, uv.getX(i) * 2); for (let i = 16; i < 24; i++) uv.setX(i, uv.getX(i) * 2);
  const roofG = (() => { const g = new THREE.BufferGeometry(), a = [-.5, 0, .5], b = [.5, 0, .5], c = [.28, 1, 0], d = [-.28, 1, 0], e = [.5, 0, -.5], f = [-.5, 0, -.5]; g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, a, c, d, e, f, d, e, d, c, f, a, d, b, e, c].flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 14, 0, 11, 4, 0, 0, 11, 4, 3, 4, 14, 0, 0, 0, 3, 4, 14, 0, 3, 4, 11, 4, 0, 0, 10, 0, 5, 4, 10, 0, 0, 0, 5, 4], 2)); g.computeVertexNormals(); return g; })();
  const plinthM = realize(new THREE.MeshStandardMaterial({ color: '#8d877c' }), K.stone), wallM = facadeMat(4), roofM = roofBase({}), none = 0;
  const col = new THREE.Color(), q = new THREE.Quaternion();
  const HS = [CH * 2, 2200].map(S => pieces.town(pieces.set(S, 3900 + S * .75, 18, (hh, X, Z) => { const out = [], add = (g, m, list, fn) => { if (!list.length) return; const im = new THREE.InstancedMesh(g, m, list.length); list.forEach((e, i) => fn(im, e, i)); im.position.set(X, 0, Z); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; out.push(im); };
    for (const e of hh) { const [a, b] = under(e.h[0], e.h[1], e.h[3], e.h[4], e.h[2]); e.lo = a; e.y = b - a > .9 ? a + (b - a) * .6 : a; } const at = (e, y, sx, sy, sz) => _m.compose(_p.set(e.h[0] - X, y, e.h[1] - Z), q.setFromAxisAngle(YAX, e.h[2]), _s.set(sx, sy, sz)), H = l => l === 1 ? 5.6 : l * 5.6;
    add(wallG, wallM, hh, (im, e, i) => { im.setMatrixAt(i, at(e, e.y, e.h[3], H(e.h[5]), e.h[4])); im.setColorAt(i, col.set(e.c)); }); add(roofG, roofM, hh, (im, e, i) => { im.setMatrixAt(i, at(e, e.y + H(e.h[5]), e.h[3] + 1.6, e.h[5] > 3 ? 3.4 : 4.4, e.h[4] + 1.6)); im.setColorAt(i, col.set(e.r)); }); add(wallG, plinthM, hh.filter(e => e.y > e.lo + .3), (im, e, i) => im.setMatrixAt(i, at(e, e.lo - .6, e.h[3] + .5, e.y - e.lo + .75, e.h[4] + .5))); return out; })));
  const HB = new Map();                                  // squares of 350 keep the dice of the colours as they were, four of them are drawn together
  let sd2 = 0; for (const c of cells.values()) {
    if (c.S > CH && !sd2) { sd2 = seed; seed = 2718; }
    const hh = c.h.map(h => ({ h, c: pick(['#D9D0BE', '#C7B592', '#B99170', '#DAD7CF', '#B4AB98', '#A46F56']), r: pick(['#6E4236', '#6B7074', '#7F352E', '#7C8083', '#58665A', '#7A5236']) })).filter(e => e.h[5]); for (const e of hh) { const [x, z, r, w, d, l] = e.h; addCol(x, -6, z, w / 2, l === 1 ? 5.6 : l * 5.6, d / 2, Math.cos(r), Math.sin(r)); }
    if (hh.length) { const S = c.S * 2, x = Math.floor(hh[0].h[0] / S), z = Math.floor(hh[0].h[1] / S), k = S + ':' + x + ',' + z, o = HB.get(k); if (o) o[3].push(...hh); else HB.set(k, [S > 700 ? 1 : 0, x, z, hh]); }
  }
  for (const [q, x, z, l] of HB.values()) pieces.put(HS[q], x, z, l);
  if (sd2) seed = sd2;
  const T1R = coarse ? 60 : 130, T2R = coarse ? 300 : 520, m0 = leafMat(1, 0, T1R), m1 = leafMat(1, T1R, T2R), m2 = leafMat(0, T2R, 1e5); TREEM.push(m0, m1, m2); for (let sp = 0; sp < 6; sp++) TREEG.push([0, 1, 2].map(q => treeGeo(sp, q)));
  TREES.sets(T1R, T2R);
}
/* power lines from the map; the pylon by the gate is one of them. All pylons share one geometry */
function powerLines() {
  const H = 46, boxes = [], bb = (x0, y0, z0, x1, y1, z1) => boxes.push(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)), wd = t => 3 * (1 - t) + 0.5 * t;
  for (let k = 0; k < 6; k++) { const m = (wd(k / 6) + wd((k + 1) / 6)) / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) bb(a * m - 0.2, H * k / 6, b * m - 0.2, a * m + 0.2, H * (k + 1) / 6, b * m + 0.2); }
  for (let k = 1; k < 6; k++) { const w = wd(k / 6), y = H * k / 6; for (const s of [-1, 1]) { bb(-w, y - 0.12, s * w - 0.12, w, y + 0.12, s * w + 0.12); bb(s * w - 0.12, y - 0.12, -w, s * w + 0.12, y + 0.12, w); } }
  const arms = [[33, 6.8], [38, 8.8], [43, 5.8]]; for (const [y, w] of arms) bb(-0.25, y, -w - 0.2, 0.25, y + 0.5, w + 0.2);
  const T = [], WR = new Map(); let pts;
  for (const l of CITY.PL) { const P = pairsOf(l), F0 = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; return new F('ground', p[0], 0, p[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0])); });
    F0.forEach((f, i) => { T.push(f); addCol(f.ox, 0, f.oz, 3, 20, 3, f.c, f.s); const g = F0[i + 1]; if (!g) return; { const k = Math.floor((f.ox + g.ox) / 5000) + ',' + Math.floor((f.oz + g.oz) / 5000); pts = WR.get(k); if (!pts) WR.set(k, pts = []); }
      for (const [y, w] of arms) for (const s of [-1, 1]) { const A = f.w(0, s * w), B = g.w(0, s * w), sag = Math.min(26, 5 + Math.hypot(A[0] - B[0], A[1] - B[1]) * .012); let pr = null; for (let k = 0; k <= 10; k++) { const t = k / 10, c = [A[0] + (B[0] - A[0]) * t, y - 1.5 - Math.sin(t * Math.PI) * sag + f.up + (g.up - f.up) * t, A[1] + (B[1] - A[1]) * t]; if (pr) pts.push(...pr, ...c); pr = c; } } }); }
  const PG = mergeGeometries(boxes), PMt = realize(new THREE.MeshStandardMaterial({ color: '#8D949A' }), K.metal), TC = new Map(); for (const f of T) { const k = Math.floor(f.ox / 2500) + ',' + Math.floor(f.oz / 2500); TC.has(k) ? TC.get(k).push(f) : TC.set(k, [f]); }
  for (const [k, l] of TC) { const im = new THREE.InstancedMesh(PG, PMt, l.length), [a, b] = k.split(',').map(Number); l.forEach((f, i) => im.setMatrixAt(i, _m.compose(_p.set(f.ox, f.up, f.oz), f.q, _s.set(1, 1, 1)))); im.computeBoundingSphere(); im.userData.r = 1; im.castShadow = true; LAYERS.ground.g.add(im); FARC.push({ x: (a + .5) * 2500, z: (b + .5) * 2500, o: im, far: 6500 }); }
  const LM = new THREE.LineBasicMaterial({ color: '#3a4046', transparent: true, opacity: 0.5 }); for (const [k, l] of WR) { const [a, b] = k.split(',').map(Number), X = (a + .5) * 2500, Z = (b + .5) * 2500, g = new THREE.BufferGeometry(); for (let i = 0; i < l.length; i += 3) { l[i] -= X; l[i + 2] -= Z; } g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); g.computeBoundingSphere(); const m = new THREE.LineSegments(g, LM); m.position.set(X, 0, Z); LAYERS.ground.g.add(m); FARC.push({ x: X, z: Z, o: m, far: 5200 }); }
}

/* ============================== horizon: real mountains, hills, sky ============================== */
const farScene = new THREE.Scene(), farCam = new THREE.PerspectiveCamera(38, 1, 0.05, 400);
function smoothNoise(a, b) { const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, s = t => t * t * (3 - 2 * t); return (h(i, j) * (1 - s(u)) + h(i + 1, j) * s(u)) * (1 - s(v)) + (h(i, j + 1) * (1 - s(u)) + h(i + 1, j + 1) * s(u)) * s(v); }
const ridge = (a, b) => { let s = 0, k = 1; for (let o = 0; o < 4; o++) { s += (1 - Math.abs(smoothNoise(a, b) * 2 - 1)) * k; k *= 0.5; a = a * 2.07 + 5.2; b = b * 2.03 + 1.3; } return s / 1.875; };
/* rows: compass bearing, columns: distance; heights packed two base-36 digits × 5 m + 400 m */
function relief(rows, az0, step, edges, up, vp, hz) {
  const dec = rows.split(' ').map(r => { const o = []; for (let i = 0; i + 1 < r.length; i += 2) o.push(b36(r.substr(i, 2)) * 5 + 400); return o; }), nD = edges.length - 1, H0 = 613.9, A = (dec.length - 1) * up + 1, B = (nD - 1) * vp + 1;
  const dist = edges.slice(0, -1).map((e, i) => Math.sqrt(e * edges[i + 1])), pos = [], hgt = [], idx = [];
  const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const at = (i, j) => dec[Math.max(0, Math.min(dec.length - 1, i))][Math.max(0, Math.min(nD - 1, j))];
  for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) {
    const i = Math.floor(a / up), u = a / up - i, j = Math.floor(b / vp), v = b / vp - j, row = k => cub(at(k, j - 1), at(k, j), at(k, j + 1), at(k, j + 2), v);
    let h = cub(row(i - 1), row(i), row(i + 1), row(i + 2), u), d = dist[j] * Math.pow((dist[j + 1] || dist[j]) / dist[j], v), az = az0 + a * step / up; const [dx, dz] = dirOf(az);
    if (hz) h += (ridge(dx * d * 0.45 + 40, dz * d * 0.45 + 40) - 0.62) * Math.min(420, Math.max(0, h - 700) * 0.3);
    hgt.push(h); const ux = dx * d * 2000, uz = dz * d * 2000, ins = Math.max(Math.min(ux + 92496, 14000 - ux, uz + 92496, 14000 - uz), Math.min(ux - 9000, 84000 - ux, uz - 1000, 57000 - uz)), nearK = ins > 12000 ? 0 : 1, dip = ins > 0 && nearK ? .09 : 0; /* inside the playable square the ground is flat, so the relief rises only beyond it */
    pos.push(dx * d, ((h - H0) / 1000 - d * d / (2 * 6371) * 0.87) * nearK - dip - .7 * (1 - nearK) - (b ? 0 : .6), dz * d);   // the inner rim goes into the ground, no sky below the hills
    if (a && b) { const p = a * B + b; idx.push(p - B - 1, p - B, p, p - B - 1, p, p - 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nn = g.attributes.normal, col = [], c = new THREE.Color(), snow = new THREE.Color('#F6F9FC'), rock = new THREE.Color('#76695D'), dry = new THREE.Color('#9C8F66'), grn = new THREE.Color('#6F7D4C'), haze = new THREE.Color(HAZE);
  for (let i = 0; i < hgt.length; i++) {
    const s = nn.getY(i) < 0 ? -1 : 1, nx = nn.getX(i) * s, ny = nn.getY(i) * s, nz = nn.getZ(i) * s, h = hgt[i], x = pos[i * 3], z = pos[i * 3 + 2], d = Math.hypot(x, z), slope = 1 - ny, w = smoothNoise(x * 1.7 + 9, z * 1.7 + 9);
    c.copy(grn).lerp(dry, THREE.MathUtils.smoothstep(h, 700, 1300)).lerp(rock, Math.max(THREE.MathUtils.smoothstep(h, 1500, 2300), THREE.MathUtils.smoothstep(slope, 0.2, 0.45) * 0.8));
    c.lerp(snow, THREE.MathUtils.smoothstep(h + (w - 0.5) * 500 - slope * 500, 1950, 2500));
    const lit = 0.42 + 0.72 * Math.max(0, nx * SUNV.x + ny * SUNV.y + nz * SUNV.z); c.multiplyScalar(lit); { const lo = 1 - THREE.MathUtils.smoothstep(pos[i * 3 + 1], 0, .75); c.lerp(haze, Math.max(1 - Math.exp(-d / 58), Math.max(farHaze(d * 2000), 0.9 * (1 - Math.exp(-d / 40))) * lo)); } col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  farScene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false })));
}
function buildHorizon() {
  const hor = new THREE.Color(HAZE), o = new THREE.Color(); farScene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 64, 40), skyMat(false))); farScene.children[0].renderOrder = -10;
  // far plain between the city and the mountains
  const gr = new THREE.RingGeometry(2.4, 120, 90, 24).rotateX(-Math.PI / 2), gp = gr.attributes.position, gc = [], land = new THREE.Color('#7E8A62');
  for (let i = 0; i < gp.count; i++) { const d = Math.hypot(gp.getX(i), gp.getZ(i)); gp.setY(i, -0.09 - d * d / 12742 * 0.87); o.copy(land).lerp(hor, Math.max(farHaze(d * 2000), 0.9 * (1 - Math.exp(-d / 40)))); gc.push(o.r, o.g, o.b); }
  gr.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); farScene.add(new THREE.Mesh(gr, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
  const e1 = []; for (let i = 0; i <= 14; i++) e1.push(7 * Math.pow(15, i / 14)); relief(MTN.M, -16, 1, e1, 4, 5, true);
}
