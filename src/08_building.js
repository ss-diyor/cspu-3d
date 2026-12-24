/* ============================== main building: real footprint 132 × 19 m, back wing 22 × 30 m (OpenStreetMap) ============================== */
const POD = 2.4, FH = 6.4;
const base = i => POD + i * FH;
const FL = ['f1', 'f2', 'f3', 'f4'];
const XL = -129, XR = 135, ZB = -19, ZF = 19, BZ = -78, BW = 22;   // facade ends, back/front wall, back wing end and half width
const DZ = 7, DR = 20.5;                                          // glass drum: centre and radius
const GX0 = XL, GZ0 = BZ, GW = XR - XL, GH = 28 - BZ;
const gi = (x, z) => (z - GZ0) * GW + (x - GX0);
const inG = (x, z) => x >= GX0 && x < GX0 + GW && z >= GZ0 && z < GZ0 + GH;
function paint(g, x0, x1, z0, z1, v) { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (inG(x, z)) g[gi(x, z)] = v; }
const inDrum = (x, z) => z >= ZF && Math.hypot(x + 0.5, z + 0.5 - DZ) <= DR;
const inDrumN = (x, z) => z < ZF ? true : inDrum(x, z);
const DRUM_CELLS = [], DRUM_EDGE = [];
for (let z = ZF; z < 28; z++) for (let x = -20; x < 20; x++) if (inDrum(x, z)) {
  DRUM_CELLS.push([x, z]);
  if (!inDrumN(x + 1, z) || !inDrumN(x - 1, z) || !inDrumN(x, z + 1)) DRUM_EDGE.push([x, z]);
}
DRUM_EDGE.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const DX = Math.max(...DRUM_CELLS.map(c => c[0])) + 1;             // half width of the glass front

/* paired windows, as on the photo; every pair takes 5 studs */
const PAIR_R = [25, 34, 42, 51, 60, 68, 77, 86, 94, 103, 112, 126], PAIR_L = [-30, -39, -47, -56, -65, -73, -82, -91, -99, -109, -125];
const PAIR_B = [-75, -66, -57, -48, -39, -30];
const pairs = l => l.flatMap(a => [[a, a + 2, 1, 4], [a + 3, a + 5, 1, 4]]);
/* rooms on both sides of the corridor: [x0, x1, door] */
const ROOMS_R = [[22, 48, 34], [49, 74, 56], [75, 100, 88], [101, 120, 110]], ROOMS_L = [[-48, -22, -36], [-74, -49, -58], [-100, -75, -90], [-114, -101, -109]];
const XWALL = [48, 74, 100, 120, -49, -75, -101, -115];

function slabGrid(i) {
  const g = new Array(GW * GH).fill(null), corr = '#EDEBE4', edge = '#9C6B45', room = i === 0 ? '#C9A57A' : '#C9BFAE';
  paint(g, XL, XR, ZB, ZF, C.lbg); paint(g, -BW, BW, BZ, ZB, C.lbg);
  for (const [x, z] of DRUM_CELLS) g[gi(x, z)] = C.white;
  paint(g, -21, 21, -18, ZF, C.white);
  for (const [a, b] of [[XL + 1, -22], [22, XR - 1]]) {
    paint(g, a, b, -18, -4, room); paint(g, a, b, 4, 18, room);
    paint(g, a, b, -4, 4, corr); paint(g, a, b, -3, -2, edge); paint(g, a, b, 2, 3, edge);
  }
  paint(g, -21, 21, BZ + 1, ZB, i < 2 ? '#CDBE9F' : i === 2 ? '#5E6268' : 'D');
  if (i === 0) for (let z = -6; z < 27; z++) for (let x = -21; x < 21; x++) {       // patterned atrium floor
    if (z >= ZF && !inDrum(x, z)) continue;
    const dx = Math.abs(x + 0.5), dz = Math.abs(z + 0.5 - 6), d = Math.max(dx, dz), m = dx + dz;
    let c = null;
    if (d === 11.5) c = C.rBrown; else if (m === 12 || m === 13) c = C.black; else if (d < 3) c = C.nougat; else if (m === 7) c = C.rBrown;
    else if (((x + z) & 1) && (d > 11.5 || m > 13)) c = '#E9E3D6';
    if (c) g[gi(x, z)] = c;
  }
  if (i === 1) { paint(g, -11, 11, -4, 15, 'V'); paint(g, -8, 8, -66, -34, 'V'); }
  if (i > 0) { paint(g, -9, 9, -18, -7, 'S'); paint(g, 124, 134, -17, -5, 'S'); paint(g, -128, -118, -17, -5, 'S'); }
  return g;
}
const SLABS = [];
function buildSlab(i) {
  const g = slabGrid(i), fr = W[FL[i]], y = base(i); SLABS[i] = g;
  emitGreedy(fr, GW, GH, GX0, GZ0, (a, b) => g[b * GW + a], y + 0.28, y + 0.4, {});
  emitGreedy(fr, GW, GH, GX0, GZ0, (a, b) => { const v = g[b * GW + a]; return v && v[0] === '#' ? (i === 0 ? C.stone : '#F7F7F5') : null; }, y, y + 0.28, G0);
  // glass railings around the openings and the girih band of the atrium
  const at = (x, z) => inG(x, z) ? g[gi(x, z)] : null, rf = WI[FL[i]];
  const rail = (axis, c, s, dir, hall) => {
    const a = dir > 0 ? c - 0.2 : c + 0.05, y0 = y + 0.4;
    abox(rf, axis, s, y0, a, s + 1, y0 + 1.7, a + 0.15, C.glassClear, { gap: 0.01 });
    abox(rf, axis, s, y0 + 1.7, a - 0.08, s + 1, y0 + 1.95, a + 0.23, C.rBrown, G0);
    if (hall) for (let k = 0; k < 2; k++) abox(rf, axis, s + k * 0.5, y - 0.6, dir > 0 ? c : c - 0.08, s + k * 0.5 + 0.5, y + 0.4, dir > 0 ? c + 0.08 : c, (s + k) & 1 ? C.black : C.white, { gap: 0.03, ghost: true });
  };
  for (let z = GZ0; z < 28; z++) for (let x = GX0; x < GX0 + GW; x++) {
    const v = at(x, z); if (!v || v[0] !== '#' || v === C.lbg) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = at(x + dx, z + dz); if (n !== 'V' && n !== 'S') continue;
      if (n === 'S' && z === -7 && dz === -1 && (i < 3 || Math.abs(x + 0.5) > 5)) continue;          // main stairs
      if (n === 'S' && (x === 123 || x === -118) && dz === 0 && (i < 3 || z < -11)) continue;       // end stairs
      if (dx) rail('z', dx > 0 ? x + 1 : x, z, dx, n === 'V' && z > -10); else rail('x', dz > 0 ? z + 1 : z, x, dz, n === 'V' && z > -10);
    }
  }
}

/* ============================== walls per floor ============================== */
const SUR = { sur: '#C49B70' };
function buildFloorShell(i) {
  const fr = W[FL[i]], y0 = base(i) + 0.4, yb = base(i), wy = y0 + 1.2;
  const front = [...pairs(PAIR_L), ...pairs(PAIR_R)], back = front.filter(o => o[0] > -114 && Math.abs(o[0] + 1) > BW);
  wall(fr, 'x', 18, XL, -DX, y0, 5, C.tan, front); wall(fr, 'x', 18, DX, XR, y0, 5, C.tan, front);
  wall(fr, 'x', ZB, XL, -BW, y0, 5, C.tan, back); wall(fr, 'x', ZB, BW, XR, y0, 5, C.tan, back);
  for (const [a, b] of front) windowAt(fr, 'x', 18, a, b, wy, 3.6, SUR);
  for (const [a, b] of back) windowAt(fr, 'x', ZB, a, b, wy, 3.6, SUR);
  // facade ends: corridor door on the ground floor, windows above
  const ends = [[-12, -10, 1, 4], [7, 9, 1, 4], [12, 14, 1, 4], i === 0 ? [-2, 2, 0, 3] : [-1, 1, 1, 4]];
  for (const x of [XL, XR - 1]) {
    wall(fr, 'z', x, ZB + 1, 18, y0, 5, C.tan, ends);
    for (const [a, b, r0] of ends) if (r0) windowAt(fr, 'z', x, a, b, wy, 3.6, SUR); else doorAt(fr, 'z', x, a, b, y0, false);
  }
  // belt courses, corner and entrance pilasters
  for (const [a, b] of [[XL - 0.35, -DX], [DX, XR + 0.35]]) fr.box(a, yb, ZF, b, yb + 0.4, ZF + 0.35, C.white, G0);
  for (const [a, b] of [[XL - 0.35, -BW], [BW, XR + 0.35]]) fr.box(a, yb, ZB - 0.35, b, yb + 0.4, ZB, C.white, G0);
  fr.box(XL - 0.35, yb, ZB, XL, yb + 0.4, ZF, C.white, G0); fr.box(XR, yb, ZB, XR + 0.35, yb + 0.4, ZF, C.white, G0);
  for (const [a, b] of [[XL, XL + 2], [-22, -20], [20, 22], [XR - 2, XR]]) fr.box(a, yb + 0.4, ZF, b, yb + FH, ZF + 0.3, C.darkTan, { gap: 0.02 });
  // glass drum
  const mull = fr.as(LOD_TRIM);
  for (const [x, z] of DRUM_EDGE) {
    const door = i === 0 && z >= 26 && x >= -3 && x < 3;
    fr.solid(x, door ? y0 + 4 : y0, z, x + 1, y0 + 6, z + 1);
  }
  { // smooth curved glass with slim frames
    const R0 = 21.15, half = Math.acos((ZF - DZ) / R0), n = 26, d = 2 * half / n, w = 2 * R0 * Math.sin(d / 2);
    for (let k = 0; k < n; k++) { const a = -half + (k + 0.5) * d, x = Math.sin(a) * R0, z = DZ + Math.cos(a) * R0, q = qAxis('y', a), dr = i === 0 && Math.abs(x) < 3.2, b0 = dr ? 4 : 0;
      fr.add('box', C.glassDrum, x, y0 + (b0 + 6) / 2, z, w, 6 - b0, 0.08, q); for (const y of dr ? [4, 5.95] : [0.05, 3, 5.95]) mull.add('box', '#2F3237', x, y0 + y, z, w, 0.12, 0.2, q); }
    for (let k = 0; k <= n; k++) { const a = -half + k * d, x = Math.sin(a) * R0, dr = i === 0 && Math.abs(x) < 2.6; mull.add('box', '#2F3237', x, y0 + (dr ? 5 : 3), DZ + Math.cos(a) * R0, 0.14, dr ? 2 : 6, 0.24, qAxis('y', a), true); }
  }
  // back wing: library on floors 1-2, assembly hall on floors 3-4 (from the arrows of the virtual tour)
  const sideW = pairs(PAIR_B), endW = i < 2 ? pairs([-18, -9, 4, 13]) : [];
  wall(fr, 'z', -BW, BZ + 1, ZB, y0, 5, C.tan, sideW); wall(fr, 'z', BW - 1, BZ + 1, ZB, y0, 5, C.tan, sideW);
  wall(fr, 'x', BZ, -BW, BW, y0, 5, C.tan, endW);
  for (const [a, b] of sideW) { windowAt(fr, 'z', -BW, a, b, wy, 3.6, SUR); windowAt(fr, 'z', BW - 1, a, b, wy, 3.6, SUR); }
  for (const [a, b] of endW) windowAt(fr, 'x', BZ, a, b, wy, 3.6, SUR);
  fr.box(-BW - 0.35, yb, BZ - 0.35, -BW, yb + 0.4, ZB, C.white, G0); fr.box(BW, yb, BZ - 0.35, BW + 0.35, yb + 0.4, ZB, C.white, G0);
  fr.box(-BW, yb, BZ - 0.35, BW, yb + 0.4, BZ, C.white, G0);
  const dd = i < 3 ? [[-15, -12, 0, 3], [12, 15, 0, 3]] : [];
  wall(fr, 'x', ZB, -BW, BW, y0, 5, C.white, dd);
  for (const [a, b] of dd) doorAt(fr, 'x', ZB, a, b, y0, false);
  // hall ↔ wings, corridor walls, rooms, end stairs
  wall(fr, 'z', -22, -18, 18, y0, 5, C.white, [[-3, 3, 0, 4]]); wall(fr, 'z', 21, -18, 18, y0, 5, C.white, [[-3, 3, 0, 4]]);
  const dR = ROOMS_R.map(r => [r[2], r[2] + 2, 0, 3]), dL = ROOMS_L.map(r => [r[2], r[2] + 2, 0, 3]);
  wall(fr, 'x', -4, 22, XR - 1, y0, 5, C.cream, [...dR, [121, 124, 0, 4]]); wall(fr, 'x', 3, 22, XR - 1, y0, 5, C.cream, [...dR, [126, 128, 0, 3]]);
  wall(fr, 'x', -4, XL + 1, -22, y0, 5, C.cream, [...dL, [-118, -115, 0, 4]]); wall(fr, 'x', 3, XL + 1, -22, y0, 5, C.cream, [...dL, [-124, -122, 0, 3]]);
  for (const [a, b] of [...dR, ...dL]) { doorAt(fr, 'x', -4, a, b, y0, false); doorAt(fr, 'x', 3, a, b, y0, false); }
  for (const x of XWALL) { wall(fr, 'z', x, -18, -4, y0, 5, C.cream); wall(fr, 'z', x, 4, 18, y0, 5, C.cream); }
  if (i < 3) { endStairs(FL[i], y0, 124, 1); endStairs(FL[i], y0, -118, -1); mainStairs(FL[i], y0); }
  // corridor pictures, benches, fire cabinets
  const inn = WI[FL[i]];
  for (const s of [1, -1]) for (const a of [27, 41, 64, 80, 94, 116]) {
    const x = s > 0 ? a : -a - 2;
    inn.box(x, y0 + 2.2, 2.85, x + 2, y0 + 3.6, 3, C.black, G0); inn.box(x + 0.15, y0 + 2.35, 2.8, x + 1.85, y0 + 3.45, 2.85, pick(BOOKS), G0);
    if (a % 4 === 1) inn.box(x, y0, -2.95, x + 4, y0 + 0.9, -2.1, C.rBrown, { gap: 0.02 });
  }
  inn.box(68, y0, -3, 69, y0 + 2, -2.6, C.red, { gap: 0.02 }); inn.box(-69, y0, -3, -68, y0 + 2, -2.6, C.red, { gap: 0.02 });
}
/* central stairs: one wide flight up to a landing, then two flights back (scene 2 of the tour) */
function mainStairs(ln, y) {
  const fr = W[ln];
  stairRun(fr, 'z', -1, -7, -4, 4, y);
  fr.box(-9, y + 2.7, -18, 9, y + 3.2, -11.8, '#D3C8B3', { gap: 0.01 });
  stairRun(fr, 'z', 1, -11.8, -9, -4.6, y + 3.2); stairRun(fr, 'z', 1, -11.8, 4.6, 9, y + 3.2);
}
function endStairs(ln, y, x, dir) {
  const fr = W[ln], a = x + dir * 4.8, b = x + dir * 10;
  stairRun(fr, 'x', dir, x, -10.6, -5, y);
  fr.box(Math.min(a, b), y + 2.7, -17, Math.max(a, b), y + 3.2, -5, '#D3C8B3', { gap: 0.01 });
  stairRun(fr, 'x', -dir, a, -17, -11.4, y + 3.2);
}

/* ============================== furniture ============================== */
function table(fr, x0, z0, x1, z1, y, top = C.white, leg = '#8E9499', h = 1.6) {
  fr.box(x0, y + h - 0.12, z0, x1, y + h, z1, top);
  for (const x of [x0 + 0.25, x1 - 0.45]) for (const [p, q] of [[z0 + 0.15, z0 + 0.27], [z1 - 0.27, z1 - 0.15]]) fr.box(x, y, p, x + 0.12, y + h - 0.12, q, leg, { ghost: true });
}
function chair(fr, x, z, y, rot, col = C.black) {
  const f = fr.sub(x, y, z, rot), g = { gap: 0, ghost: true }, M = '#8E9499';
  f.box(-0.42, 0.86, -0.4, 0.42, 0.98, 0.42, col, G0); f.box(-0.38, 1.3, -0.46, 0.38, 1.95, -0.38, col, g); f.box(-0.05, 0.9, -0.47, 0.05, 1.5, -0.42, M, g);
  f.box(-0.05, 0.12, -0.05, 0.05, 0.88, 0.05, M, g); f.box(-0.42, 0.06, -0.05, 0.42, 0.14, 0.05, M, g); f.box(-0.05, 0.06, -0.42, 0.05, 0.14, 0.42, M, g);
}
function monitor(fr, x, z, y, rot) {
  const f = fr.sub(x, y, z, rot);
  f.box(-0.1, 0, -0.1, 0.1, 0.35, 0.1, C.black, G0);
  f.box(-0.65, 0.3, -0.06, 0.65, 1.15, 0.05, C.black, G0); f.box(-0.58, 0.36, 0.05, 0.58, 1.09, 0.08, '#2E4A66', G0);
  f.box(-0.5, 0, 0.4, 0.5, 0.06, 0.75, '#3A3D42', G0);
}
function plant(fr, x, z, y, big = true) {
  const r = big ? 0.6 : 0.4, t = y + (big ? 1.2 : 0.8);
  fr.cyl(x, y, z, r, big ? 1.2 : 0.8, big ? C.white : C.rBrown);
  for (let k = 0; k < (big ? 16 : 8); k++) { const a = k * 2.4, q = (big ? .55 : .35) * Math.sqrt((k % 8) / 8), s = big ? 1.1 : .75; fr.add('sprig', 'L', x + Math.cos(a) * q, t + (big ? k * .13 : k * .08), z + Math.sin(a) * q, s, s, s, qAxis('y', a), true); }
}
function sofa(fr, x, z, y, len, rot, col) {
  const f = fr.sub(x, y, z, rot), h = len / 2;
  f.box(-h, 0, -1, h, 0.8, 1, col, { gap: 0.02 }); f.box(-h, 0.8, -1, h, 2, -0.4, col, { gap: 0.02 });
  f.box(-h, 0.8, -0.4, -h + 0.5, 1.4, 1, col, { gap: 0.02 }); f.box(h - 0.5, 0.8, -0.4, h, 1.4, 1, col, { gap: 0.02 });
}
function shelf(fr, x0, z0, x1, z1, y, h = 4.2) {
  fr.box(x0, y, z0, x1, y + h, z1, '#2B2D31', { gap: 0.02 });
  const ax = (x1 - x0) >= (z1 - z0) ? 'x' : 'z', [a0, a1, c0, c1] = ax === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  for (let lv = 0; lv < 4; lv++) for (let s = a0 + 0.15; s < a1 - 0.6;) {
    const w = 0.35 + rnd() * 0.5, bh = 0.6 + rnd() * 0.3, yy = y + 0.3 + lv * (h - 0.4) / 4;
    abox(fr, ax, s, yy, c0 - 0.07, Math.min(s + w, a1 - 0.1), yy + bh, c1 + 0.07, pick(BOOKS), { gap: 0, ghost: true }); s += w + 0.05;
  }
}
function girihColumn(fr, x, z, y) {
  fr.box(x - 0.7, y, z - 0.7, x + 0.7, y + 6, z + 0.7, C.white, { gap: 0.02 });
  for (let k = 0; k < 4; k++) fr.box(x - 0.75, y + 1.4 + k * 0.9, z - 0.75, x + 0.75, y + 2 + k * 0.9, z + 0.75, C.black, { gap: 0.02, ghost: true });
}
/* ordinary classroom: board at the far-x end, three columns of desks with benches */
function classroom(fr, x0, x1, z0, z1, y) {
  const w = z1 - z0, top = pick(['#D9B98A', '#E7DCC8', '#CFA977']);
  fr.box(x0 + 0.05, y + 1.7, z0 + w * 0.25, x0 + 0.2, y + 4.1, z0 + w * 0.75, pick(['#2E5E46', '#F2F4F5']), G0);
  table(fr, x0 + 2, z0 + w * 0.32, x0 + 3.4, z0 + w * 0.6, y, top);
  for (let x = x0 + 6; x < x1 - 2.5; x += 3.2) for (let k = 0; k < 3; k++) {
    const zc = z0 + 0.8 + k * (w - 1.2) / 3;
    table(fr, x, zc, x + 1.1, zc + 3.4, y, top); fr.box(x + 1.5, y, zc + 0.1, x + 2.1, y + 0.9, zc + 3.3, top, { gap: 0.02 });
  }
}
function computerRoom(fr, x0, x1, z0, z1, y, side) {
  const zc = (z0 + z1) / 2, tx0 = x0 + 6, tx1 = x1 - 2;
  table(fr, tx0, zc - 1.8, tx1, zc, y); table(fr, tx0, zc, tx1, zc + 1.8, y);
  for (let x = tx0 + 1; x < tx1 - 0.5; x += 2) {
    monitor(fr, x, zc - 0.6, y + 1.6, Math.PI); monitor(fr, x, zc + 0.6, y + 1.6, 0);
    chair(fr, x, zc - 2.5, y, 0); chair(fr, x, zc + 2.5, y, Math.PI);
  }
  const wz = side === 'front' ? z1 - 1.6 : z0 + 0.4;
  for (let x = x0 + 6; x < x1 - 2; x += 3) table(fr, x, wz, x + 2.2, wz + 1.2, y);
  fr.box(x0 + 0.05, y + 1.8, zc - 3, x0 + 0.25, y + 4.1, zc + 3, C.white, G0); fr.box(x0 + 0.25, y + 1.9, zc - 2.9, x0 + 0.3, y + 4, zc + 2.9, '#EEF2F5', G0);
  const pf = fr.sub(x0 + 2.4, y, zc - 5, Math.PI / 2);
  pf.box(-0.8, 0, -0.5, -0.6, 2, 0.5, C.dbg, G0); pf.box(0.6, 0, -0.5, 0.8, 2, 0.5, C.dbg, G0);
  pf.box(-1.8, 1.8, -0.12, 1.8, 3.9, 0.12, C.black, G0); pf.box(-1.65, 1.92, 0.12, 1.65, 3.78, 0.14, C.screen, G0);
  table(fr, x0 + 1.5, zc + 2.6, x0 + 4, zc + 4.2, y);
  for (let k = 0; k < 7; k++) fr.box(x1 - 0.12, y + 2.4 + (k % 2) * 0.9, zc - 4 + k * 1.2, x1 - 0.02, y + 3.1 + (k % 2) * 0.9, zc - 3.3 + k * 1.2, pick([C.yellow, C.red, C.blue, C.green, C.orange]), G0);
}

/* ============================== interiors ============================== */
function interiors() {
  for (let i = 0; i < 4; i++) {
    const fr = WI[FL[i]], y = base(i) + 0.4;
    for (const [list, right] of [[ROOMS_R, 1], [ROOMS_L, 0]]) list.forEach(([a, b], k) => {
      for (const [z0, z1, garden] of [[-18, -4, 1], [4, 18, 0]]) {
        const comp = i === 0 && right && ((garden && k > 0) || (!garden && k === 0));   // rooms 112, 113, 114 (garden) and 100 (street)
        comp ? computerRoom(fr, a, b, z0, z1, y, garden ? 'back' : 'front') : classroom(fr, a, b, z0, z1, y);
      }
    });
  }
  hall1(); hall2(); hall3(); library(); assembly();
}
function hall1() {
  const fr = WI.f1, y = base(0) + 0.4;
  for (const x of [-12, 12]) for (const z of [-5, 16]) girihColumn(fr, x, z, y);
  fr.box(-20, y, 9, -14, y + 1.7, 10.2, C.white, { gap: 0.02 }); fr.box(-20.1, y + 1.7, 8.9, -13.9, y + 1.95, 10.3, C.rBrown, G0);
  for (let x = -19.6; x < -14.5; x += 0.9) fr.box(x, y + 0.4, 8.9, x + 0.45, y + 1.2, 8.98, C.black, G0);
  fr.box(6, y, 17, 7.4, y + 1.9, 18, C.white, { gap: 0.02 });
  sofa(fr, 17, -8, y, 5, 0, C.orange); sofa(fr, 19.8, -12, y, 4, -Math.PI / 2, C.orange); sofa(fr, -17, -8, y, 5, 0, C.orange);
  for (const [x, z] of [[-19.8, 16.5], [19.8, 16.5], [-19.8, -16.5], [19.8, 6], [-8, 23], [8, 23]]) plant(fr, x, z, y);
}
function hall2() {
  const fr = WI.f2, y = base(1) + 0.4;
  for (const x of [-12, 12]) for (const z of [-5, 16]) girihColumn(fr, x, z, y);
  sofa(fr, 19.8, 8, y, 6, -Math.PI / 2, C.dkRed); sofa(fr, 19.8, 14, y, 4, -Math.PI / 2, C.dkRed); sofa(fr, -19.8, 9, y, 6, Math.PI / 2, '#4D5258');
  sofa(fr, 0, 24, y, 6, Math.PI, '#4D5258');
  for (const [x, z] of [[-19.8, 16.8], [19.8, 17.2], [-19.8, -16.8], [19.8, -16.8], [-9, 21], [9, 21]]) plant(fr, x, z, y, false);
  for (const s of [-1, 1]) { fr.box(s * 20.95 - 0.05, y + 2.2, 8, s * 20.95 + 0.05, y + 3.8, 11, C.black, G0); fr.box(s * 20.88 - 0.05, y + 2.35, 8.2, s * 20.88 + 0.05, y + 3.65, 10.8, pick(BOOKS), G0); }
  // chandelier under the ceiling of the two-storey atrium
  const cy = base(2) - 1.6, L = WI.f3;
  L.cyl(0, cy, 5.5, 1.5, 0.3, C.white, { q: new THREE.Quaternion() }); L.cyl(0, cy - 0.2, 5.5, 1.1, 0.2, C.lamp, { q: new THREE.Quaternion() }); L.cyl(0, cy + 0.3, 5.5, 0.1, 1.3, C.steel, { q: new THREE.Quaternion() });
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; L.sph(Math.cos(a) * 2.8, cy - 0.1, 5.5 + Math.sin(a) * 2.8, 0.45, 0.45, 0.45, C.lamp); L.add('box', C.steel, Math.cos(a) * 2.1, cy + 0.12, 5.5 + Math.sin(a) * 2.1, 1.3, 0.06, 0.06, qAxis('y', -a)); }
}
function hall3() {
  const fr = WI.f3, y = base(2) + 0.4, f4 = WI.f4, y4 = base(3) + 0.4;
  for (const x of [-12, 12]) for (const z of [-5, 16]) { fr.box(x - 0.7, y, z - 0.7, x + 0.7, y + 6, z + 0.7, C.white, { gap: 0.02 }); f4.box(x - 0.7, y4, z - 0.7, x + 0.7, y4 + 6, z + 0.7, C.white, { gap: 0.02 }); }
  for (const x of [-9, -3, 3, 9]) sofa(fr, x, 21 + (Math.abs(x) < 5 ? 3 : 0), y, 3, Math.PI, C.mdBlue);
  for (const s of [-1, 1]) { fr.box(s * 17 - 3, y, -8, s * 17 + 3, y + 1.8, -6.6, C.white, { gap: 0.02 }); for (let k = 0; k < 6; k++) fr.box(s * 17 - 2.8 + k, y + 0.6, -6.6, s * 17 - 2.3 + k, y + 1.2, -6.52, k % 2 ? C.black : C.white, G0); }
  for (const [x, z] of [[-19.8, 16.8], [19.8, 16.8], [-19.8, -16.6], [19.8, -16.6]]) { plant(fr, x, z, y); plant(f4, x, z, y4); }
  for (const x of [-6, 2]) f4.box(x, y4, 6, x + 4, y4 + 0.9, 7, C.rBrown, { gap: 0.02 });
}
function library() {
  const a = WI.f1, b = WI.f2, y1 = base(0) + 0.4, y2 = base(1) + 0.4;
  for (const x of [-9, 9]) for (const z of [-67, -56, -45, -33]) { a.box(x - 0.7, y1, z - 0.7, x + 0.7, y1 + 6, z + 0.7, C.white, { gap: 0.02 }); b.box(x - 0.7, y2, z - 0.7, x + 0.7, y2 + 6, z + 0.7, C.white, { gap: 0.02 }); }
  // lattice book display between the two doors, on both floors
  for (const [fr, y] of [[a, y1], [b, y2]]) for (const x0 of [-7, 0.3]) {
    fr.box(x0, y, -20, x0 + 6.7, y + 4.4, -19.1, C.rBrown, { gap: 0.02 });
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const cx = x0 + 0.7 + c * 1.05 + (r % 2) * 0.5; if (cx < x0 + 6.3) fr.add('box', pick([C.blue, C.mdBlue, C.dkGreen, C.green, C.yellow, '#3F6FA5']), cx, y + 0.6 + r * 0.8, -20.05, 0.55, 0.55, 0.1, qAxis('z', Math.PI / 4)); }
  }
  // ground floor: reading tables on one side, shelves on the other (scene 6)
  for (let z = -72; z < -26; z += 5.2) {
    table(a, -19, z, -11.5, z + 2.2, y1, '#5A4636', C.black);
    for (const x of [-17.5, -15.2, -13]) { chair(a, x, z - 0.6, y1, 0); chair(a, x, z + 2.8, y1, Math.PI); }
  }
  for (let z = -73; z < -27; z += 3.6) shelf(a, 11.5, z, 19.5, z + 0.8, y1);
  table(a, -4, -27, 4, -25.2, y1, C.white, C.white, 1.8); chair(a, -1.5, -28, y1, 0); chair(a, 1.5, -28, y1, 0);
  // gallery: white tables along both rows of windows (scenes 7-8)
  for (let z = -73; z < -31; z += 5.2) for (const x of [-18.5, 12]) { table(b, x, z, x + 6.5, z + 2, y2); for (const d of [1.2, 3.2, 5.2]) chair(b, x + d, z + 2.7, y2, Math.PI, '#3B4048'); }
  for (const x of [-6, -1.5, 3]) { table(b, x, -73, x + 3, -71, y2); chair(b, x + 1.5, -70.3, y2, Math.PI, '#3B4048'); }
  for (const [x, z] of [[-19.8, -21], [19.8, -21], [-6, -32], [6, -32]]) plant(b, x, z, y2);
}
const TIER_H = r => Math.max(0, r - 2) * 0.3;
function assembly() {
  const fr = WI.f3, y = base(2) + 0.4, y4 = base(3) + 0.4, CUR = '#7A3B1E';
  fr.box(-21, y, -77, 21, y + 1.2, -66, C.rBrown, { gap: 0.02 }); fr.box(-21, y, -66, 21, y + 1.2, -65.8, '#5A2B18', G0);
  fr.box(17.5, y, -65.8, 20.8, y + 0.6, -64.6, C.rBrown, G0); fr.box(-20.8, y, -65.8, -17.5, y + 0.6, -64.6, C.rBrown, G0);
  fr.box(-9, y + 2.6, -77, 9, y + 11, -76.7, '#2B2D31', G0); fr.box(-8.7, y + 2.9, -76.7, 8.7, y + 10.7, -76.6, C.screen, G0);
  for (const s of [-1, 1]) { fr.box(s * 19 - 2, y + 1.2, -67.4, s * 19 + 2, y + 12, -66.6, CUR, { gap: 0.02 }); fr.box(s * 13 - 0.6, y + 1.2, -68.5, s * 13 + 0.6, y + 3.6, -67.3, C.black, { gap: 0.02 }); }
  fr.box(-17, y + 10.4, -67.5, 17, y + 12, -66.8, CUR, { gap: 0.02 });
  fr.box(10, y + 1.2, -71, 11.6, y + 3.4, -70, C.rBrown, { gap: 0.02 }); table(fr, -6, -72, 6, -70.4, y + 1.2, '#7A3B1E', C.brown);
  for (let x = -5; x <= 5; x += 2) chair(fr, x, -73, y + 1.2, 0, C.dkRed);
  for (let r = 0, z = -62; r < 16; r++, z += 2.2) {
    const h = TIER_H(r); if (h) fr.box(-15.5, y, z - 0.6, 15.5, y + h, z + 1.6, '#5E6268', { gap: 0.02 });
    for (const x0 of [-14.8, 1.8]) for (let k = 0; k < 13; k++) {
      const x = x0 + k; fr.box(x + 0.08, y + h, z, x + 0.92, y + h + 1, z + 0.9, C.beige, { gap: 0.01 }); fr.box(x + 0.08, y + h + 1, z + 0.75, x + 0.92, y + h + 2.2, z + 1.05, '#C8AE82', { gap: 0.01 });
    }
  }
  for (const [f, yy] of [[WI.f3, y], [WI.f4, y4]]) for (const a of PAIR_B) for (const x of [-20.95, 20.65]) {
    f.box(x, yy + 0.3, a - 1.2, x + 0.3, yy + 5.6, a - 0.1, CUR, { gap: 0.02 }); f.box(x, yy + 0.3, a + 5.1, x + 0.3, yy + 5.6, a + 6.2, CUR, { gap: 0.02 });
    f.box(x, yy + 5, a - 1.3, x + 0.3, yy + 5.8, a + 6.3, CUR, { gap: 0.02 });
  }
}
function ceilingLamps() {
  const solid = (j, x, z) => j >= 4 ? ((x > XL && x < XR - 1 && z > ZB && z < 18) || (Math.abs(x) < 21 && z > BZ && z < ZB)) : (v => v && v[0] === '#' && v !== C.lbg)(SLABS[j][gi(x, z)]);
  for (let k = 0; k < 4; k++) for (let z = -74; z < 18; z += 5) for (let x = -126; x < 134; x += 5) {
    if (!inG(x, z) || !solid(k, x, z)) continue;
    let j = k + 1; while (j < 4 && !solid(j, x, z)) { if (SLABS[j][gi(x, z)] === 'S') { j = 9; break; } j++; }
    if (j > 4) continue;
    WI[j === 4 ? 'roof' : FL[j]].box(x - 0.6, base(j) - 0.1, z - 0.6, x + 0.6, base(j) - 0.01, z + 0.6, C.lamp, { gap: 0, ghost: true });
  }
}

/* ============================== roof, portico, attic band ============================== */
const ROOF = '#6F3A34';
function buildRoof() {
  const fr = W.roof, y = base(4);
  fr.box(XL, y, ZB, XR, y + 0.4, ZF, '#F7F7F5', G0); fr.box(-BW, y, BZ, BW, y + 0.4, ZB, '#F7F7F5', G0);
  for (const deg of [-50, -30, -10, 10, 30, 50]) {
    const a = deg * D2R, cx = 22.4 * Math.sin(a), cz = DZ + 22.4 * Math.cos(a);
    fr.box(cx - 1.1, POD - 0.4, cz - 1.1, cx + 1.1, POD + 1.2, cz + 1.1, C.stone, { gap: 0.02 });
    fr.cyl(cx, POD + 1.2, cz, 1.05, 0.4, '#E9D6A8'); fr.cyl(cx, POD + 1.6, cz, 0.85, BAND_Y0 - POD - 2.8, '#E9D6A8');
    fr.cyl(cx, BAND_Y0 - 1.2, cz, 1.05, 0.5, '#E9D6A8'); fr.box(cx - 1.15, BAND_Y0 - 0.7, cz - 1.15, cx + 1.15, BAND_Y0, cz + 1.15, '#F1E3BE', { gap: 0.02 });
  }
  buildBand();
  hipRoof(fr, XL - 1, XR + 1, ZB - 1, ZF + 1, y + 0.4, 20, ROOF, { panels: true, skip: [-30, 26] });
  hipRoof(fr, -BW - 1, BW + 1, BZ - 1, ZF + 0.6, y + 0.4, 17.6, ROOF, { panels: true });
}
const BAND_Y0 = 21.6, BAND_Y1 = 31.6, BAND_R = 23.8;
/* the name of the university is lit at night */
const SIGN = { key: 'sign', keepR: true, frag: 'sEc = diffuseColor.rgb * vec3(1., .86, .66); sE = .38;' };
function buildBand() {
  const g = LAYERS.roof.g, H = BAND_Y1 - BAND_Y0, half = Math.acos((ZF - DZ) / BAND_R), st = -half, arc = 2 * half;
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 384;
  const x = cv.getContext('2d');
  x.fillStyle = '#F6F3EC'; x.fillRect(0, 0, 2048, 384); x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(0, 0, 2048, 14); x.fillRect(0, 370, 2048, 14);
  x.fillStyle = '#1F3570'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 116px Georgia, "Times New Roman", serif';
  x.fillText('CHIRCHIQ DAVLAT', 1024, 135, 1300); x.fillText('PEDAGOGIKA UNIVERSITETI', 1024, 265, 1720);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const white = new THREE.MeshStandardMaterial({ color: '#F6F3EC', roughness: 0.45 });
  const cyl = (r, h, open, m, yy) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, open, st, arc), m); s.position.set(0, yy, DZ); s.castShadow = s.receiveShadow = true; g.add(s); return s; };
  cyl(BAND_R, H, true, realize(new THREE.MeshStandardMaterial({ map: tex }), 0, SIGN), BAND_Y0 + H / 2);
  cyl(BAND_R + 0.35, 0.6, false, white, BAND_Y1 + 0.3); cyl(BAND_R - 0.06, 0.4, false, white, BAND_Y0 + 0.2);
  cyl(BAND_R + 0.3, 0.4, true, new THREE.MeshStandardMaterial({ color: '#E3D3B0', roughness: 0.5 }), BAND_Y0 + 0.2);
  const bx = Math.sin(half) * BAND_R;
  for (const s of [-1, 1]) W.roof.box(s * bx - 0.8, BAND_Y0, ZF - 1, s * bx + 0.8, BAND_Y1 + 0.6, ZF + 1, '#F6F3EC', G0);
}
/* metal roof tiles: colour and relief */
const roofPair = (() => {
  const mk = f => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'), im = x.createImageData(256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const v = f(i / 256, j / 256), k = (j * 256 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v * 255; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const wave = u => 0.5 + 0.5 * Math.cos(u * 6.2832 * 3), step = v => ((v * 3) % 1), h = (u, v) => 0.25 + 0.45 * wave(u) + 0.3 * step(v), c = mk((u, v) => (0.80 + 0.14 * wave(u)) * (step(v) > 0.94 ? 0.62 : 1) * (0.94 + 0.06 * step(v))); c.colorSpace = THREE.SRGBColorSpace; return [c, mk(h)];
})();
const roofTex = roofPair[0], ROOF_MATS = {};
const roofBase = o => realize(new THREE.MeshStandardMaterial({ map: roofPair[0], bumpMap: roofPair[1], bumpScale: 5, side: THREE.DoubleSide, ...o }), K.roof);
const roofMat = col => ROOF_MATS[col] || (ROOF_MATS[col] = roofBase({ color: col }));
/* pitched (hip) roof in any frame, ridge along the longer side, optional solar panels */
const HIPS = [];                                         // every pitched roof as [centre x, z, cos, sin, half length, half width, eaves, slope]: what one can stand on
function hipRoof(fr, x0, x1, z0, z1, y, pitch, col, o = {}) {
  const along = (x1 - x0) >= (z1 - z0), L = along ? x1 - x0 : z1 - z0, D = along ? z1 - z0 : x1 - x0;
  const th = pitch * D2R, hl = L / 2, hd = D / 2, h = hd * Math.tan(th), k = 1 / Math.cos(th), r = hl - hd, P = [], U = [];
  const tri = (a, b, c, ua, ub, uc) => { P.push(...a, ...b, ...c); U.push(...ua, ...ub, ...uc); };
  const A = [-hl, 0, hd], B = [hl, 0, hd], Cc = [r, h, 0], Dd = [-r, h, 0], E = [hl, 0, -hd], Fp = [-hl, 0, -hd], top = hd * k / 1.6;
  tri(A, B, Cc, [-hl, 0], [hl, 0], [r, top]); tri(A, Cc, Dd, [-hl, 0], [r, top], [-r, top]);
  tri(E, Fp, Dd, [hl, 0], [-hl, 0], [-r, top]); tri(E, Dd, Cc, [hl, 0], [-r, top], [r, top]);
  tri(Fp, A, Dd, [-hd, 0], [hd, 0], [0, top]); tri(B, E, Cc, [hd, 0], [-hd, 0], [0, top]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.computeVertexNormals();
  const f = fr.sub((x0 + x1) / 2, y, (z0 + z1) / 2, along ? 0 : Math.PI / 2), mesh = new THREE.Mesh(geo, roofMat(col));
  mesh.position.set(f.ox, f.oy, f.oz); mesh.rotation.y = f.rot; mesh.castShadow = mesh.receiveShadow = true; fr.L.g.add(mesh); HIPS.push([f.ox, f.oz, Math.cos(f.rot), Math.sin(f.rot), hl, hd, f.oy + HT(f.ox, f.oz), Math.tan(th)]);
  if (o.plain) return;
  f.box(-r - 0.3, h - 0.25, -0.35, r + 0.3, h + 0.2, 0.35, '#8E3A36', G0);
  f.box(-hl, -0.45, hd - 0.35, hl, 0.05, hd, C.white, G0); f.box(-hl, -0.45, -hd, hl, 0.05, -hd + 0.35, C.white, G0);
  f.box(-hl, -0.45, -hd, -hl + 0.35, 0.05, hd, C.white, G0); f.box(hl - 0.35, -0.45, -hd, hl, 0.05, hd, C.white, G0);
  if (o.panels) for (const side of [1, -1]) for (const rr of hd * k > 14 ? [0.26, 0.56] : [0.4]) {
    const s = hd * k * rr, q = s * Math.cos(th), lim = hl - q - 3;
    for (let x = -lim; x <= lim; x += 5) {
      const lx = x + (x0 + x1) / 2; if (o.skip && lx > o.skip[0] && lx < o.skip[1]) continue;
      const zz = side * (hd - q), yy = s * Math.sin(th) + 0.12, qq = qAxis('x', side * th);
      f.add('box', '#C9CED3', x, yy - 0.06, zz, 3.4, 0.1, 5, qq); f.add('box', '#16233C', x, yy, zz, 3.2, 0.12, 4.8, qq);
    }
  }
}
/* left wing, 56 × 17 m, joined by a short passage; exterior only */
function leftWing() {
  const fr = W.f1, x0 = -129, x1 = -95, z0 = -136, z1 = -23, y0 = POD + 0.4, S2 = { ...SUR, glass: '#4A6A86' };
  fr.box(x0, 0, z0, x1, POD, z1, C.stone, { gap: 0.02 }); fr.box(-122, 0, z1, -116, POD, ZB, C.stone, { gap: 0.02 });
  for (let i = 0; i < 2; i++) {
    const y = y0 + i * FH, side = pairs([-131, -120, -109, -98, -87, -76, -65, -54, -43, -32]), end = i ? pairs([-125, -104]) : [...pairs([-125, -104]), [-115, -109, 0, 4]];
    wall(fr, 'z', x0, z0 + 1, z1 - 1, y, i ? 5 : 5, C.tan, side); wall(fr, 'z', x1 - 1, z0 + 1, z1 - 1, y, 5, C.tan, side);
    wall(fr, 'x', z0, x0, x1, y, 5, C.tan, end); wall(fr, 'x', z1 - 1, x0, x1, y, 5, C.tan);
    for (const [a, b] of side) { windowAt(fr, 'z', x0, a, b, y + 1.2, 3.6, S2); windowAt(fr, 'z', x1 - 1, a, b, y + 1.2, 3.6, S2); }
    for (const [a, b, r] of end) if (r) windowAt(fr, 'x', z0, a, b, y + 1.2, 3.6, S2); else fr.box(a, y, z0 + 0.4, b, y + 4.8, z0 + 0.6, '#3B5670', G0);
    fr.box(x0 - 0.35, y - 0.4, z0 - 0.35, x1 + 0.35, y, z1 + 0.2, C.white, G0);
  }
  fr.box(-122, POD, z1, -116, y0 + FH + 5.2, ZB, C.tan, { gap: 0.02 });
  hipRoof(W.roof, x0 - 1, x1 + 1, z0 - 1, z1 + 1, y0 + 2 * FH - 0.3, 22, ROOF);
}
