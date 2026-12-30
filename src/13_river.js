/* ============================== along the river: the two power stations that hold its water, stones and bushes on the banks, fish pens ============================== */
const RIVB = [];                                          // stones: x, z, size, turn
/* bushes and small trees on the steep banks, thicker near the water; called before the trees are sorted */
function riverGreen() {
  let sd = 90210; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const road = cellIdx(CITY_R), house = cellIdx(CITY_B), clear = (x, z, q) => !RIV.wet(x, z) && !road(x, z).some(e => nearBox(e, x, z, e.w) && segDist(x, z, e.P) < e.w / 2 + q) && !house(x, z).some(b => nearBox(b, x, z, 6) && inPoly(x, z, b.P));
  for (const w of RIV.shapes) { if (w.t) continue; for (const [a, b] of RIV.shore(w)) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1) continue; const nx = -dz / l, nz = dx / l, sg = RIV.wet((a[0] + b[0]) / 2 + nx * 2, (a[1] + b[1]) / 2 + nz * 2) ? -1 : 1;
    for (let s = r() * 26; s < l; s += 12 + r() * 30) { const X = a[0] + dx * s / l, Z = a[1] + dz * s / l; if (r() < .8) { const o = 2 + r() * 11, x = X + nx * sg * o, z = Z + nz * sg * o; if (!RIV.wet(x, z)) RIVB.push([x, z, .5 + r() * r() * 2.6, r() * 6.28]); }
      if (w.dp && r() < .45) continue; const n = r() < .5 ? 1 : 2; for (let k = 0; k < n; k++) { const o = 15 + r() * r() * 62, x = X + nx * sg * o + (r() - .5) * 12, z = Z + nz * sg * o + (r() - .5) * 12; if (clear(x, z, 5)) EXTRA.push({ sp: r() < .74 ? 5 : 2, x, z, y: 0, s: .75 + r() * .8 }); } } } }
}
function riverSide() {
  const gh = { ghost: true }, W1 = '#D6D2C7', W2 = '#BDB8AD', W3 = '#CFCBC1', GL = '#31475A', DK = '#2F3237';
  /* a power station in the river: gates and crane on the water side, the hall, the outlets below it */
  const plant = (tail, hall, road, a, b, n, L, D, H, top, low, name) => {
    let rot = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); { const s = Math.sin(rot), c = Math.cos(rot); if ((tail[0] - road[0]) * s + (tail[1] - road[1]) * c < 0) rot += Math.PI; } const f = new F('ground', hall[0], 0, hall[1], rot); f.up = top; const loc = p => { const x = p[0] - f.ox, z = p[1] - f.oz; return [x * f.c - z * f.s, x * f.s + z * f.c]; }, vt = loc(tail)[1], vr = loc(road)[1], d = low - top, h2 = L / 2;
    // the block that carries the hall, with the outlets where the water comes out
    f.box(-h2 - 8, d - 10, vr + 9, h2 + 8, -1.5, vt - 2, W2); f.box(-h2 - 9, -1.5, vr + 9, h2 + 9, .4, vt - 1, W1); const m = L / n; for (let i = 0; i < n; i++) { const x = -h2 + m * i; for (const q of [.12, .54]) f.box(x + m * q, d - 2, vt - 2.2, x + m * (q + .34), d + 9, vt - 1.7, DK, gh); f.box(x - 1.6, d - 6, vt - 2, x + 1.6, -4, vt + 5, W3); } f.box(h2 - 1.6, d - 6, vt - 2, h2 + 1.6, -4, vt + 5, W3); f.box(-h2, -7, vt - 2, h2, -4.6, vt + 6, W3, gh);
    for (let x = -h2; x < h2 - 4; x += 8) f.box(x, .4, vt - 1.7, x + .3, 2.6, vt - 1.4, '#E6E2D8', gh); f.box(-h2 - 8, 2.4, vt - 1.75, h2 + 8, 2.7, vt - 1.35, '#E6E2D8', gh);
    // hall
    const z0 = -D / 2, z1 = D / 2; f.box(-h2, .4, z0, h2, H, z1, W1); f.box(-h2 - 1.5, H, z0 - 1.5, h2 + 1.5, H + 2.4, z1 + 1.5, '#ECEAE3'); for (let i = 0; i < n * 3; i++) { const w = L / (n * 3), x = -h2 + w * i; for (const s of [-1, 1]) { const z = s * D / 2; f.box(x + w * .16, 6, Math.min(z, z + s * .25), x + w * .84, H - 7, Math.max(z, z + s * .25), GL, gh); for (const y of [.36, .66]) f.box(x + w * .16, 6 + (H - 13) * y, Math.min(z, z + s * .45), x + w * .84, 6.7 + (H - 13) * y, Math.max(z, z + s * .45), W1, gh); f.box(x - .8, .4, Math.min(z, z + s * 1.1), x + .8, H, Math.max(z, z + s * 1.1), '#C9C3B5', gh); } }
    for (const y of [H - 5.4]) f.box(-h2 - .2, y, z0 - .3, h2 + .2, y + 1.3, z1 + .3, '#2F6FB0', gh);
    // water side: piers and lifting gates, a gantry crane over them
    const g0 = vr - 13, g1 = vr - 40; for (let i = 0; i <= n * 2; i++) { const x = -h2 + L * i / (n * 2); f.box(x - 1.8, -34, g1, x + 1.8, 5.6, g0, W3); if (i < n * 2) { f.box(x + 1.8, -9, g1 + 9, x + L / (n * 2) - 1.8, 4.4, g1 + 10.4, '#5E6A72', gh); f.box(x + 1.8, 4.4, g1 + 4, x + L / (n * 2) - 1.8, 5.6, g0, W2); } } f.box(-h2 - 2, 5.6, g1 + 2, h2 + 2, 6.4, g0 + .5, W1);
    for (const x of [-14, 14]) for (const z of [g1 + 4, g0 - 3]) f.box(x - 1, 6.4, z - 1, x + 1, 30, z + 1, '#C9A227'); for (const x of [-15, 13]) f.box(x, 30, g1 + 1, x + 2, 32.4, g0, '#C9A227', gh); f.box(-15, 32.4, g1 + 9, 15, 34.6, g1 + 12, '#C9A227', gh); f.box(-6, 32.4, g1 + 8, 6, 37, g1 + 16, '#B8942A', gh);
    // walls that lead the water away
    for (const s of [-1, 1]) f.box(s * (h2 + 4) - 1.6, d - 8, vt - 2, s * (h2 + 4) + 1.6, d + 13, vt + 62, W3); for (let x = -h2 + 20; x < h2; x += 44) { const [X, Z] = f.w(x, vt + 4); LAMPS.push({ x: X, z: Z, r: 24 }); }
    CITY_B.push({ ...withBox([f.w(-h2, z0), f.w(h2, z0), f.w(h2, z1), f.w(-h2, z1)]), name, cx: hall[0], cz: hall[1], uni: false, top: H });
  };
  plant([-43407.6, -35920.6], [-43428, -35971], [-43443.5, -36019.4], [-43842.3, -35569.3], [-43302.6, -36172.9], 3, 168, 50, 33, 257.4, 189.5, 'Xoʻjakent GESi');
  plant([-35474.9, -27552.4], [-35482, -27602], [-35504.2, -27635.4], [-36101.1, -27429.1], [-35041.6, -27790.0], 3, 152, 36, 27, 190.2, 137.5, 'Gʻazalkent GESi');
  /* floating pens in rows, as on the satellite picture of the upper reservoir */
  const pens = (a, b, n) => { const rot = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const t = (i + .5) / n, f = new F('ground', a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, rot); if (!RIV.wet(f.ox, f.oz)) continue; for (const s of [-1, 1]) { const z = s * 12; for (const [x0, x1, z0, z1] of [[-9, 9, z - 9, z - 7.8], [-9, 9, z + 7.8, z + 9], [-9, -7.8, z - 9, z + 9], [7.8, 9, z - 9, z + 9]]) f.box(x0, -.5, z0, x1, .7, z1, '#8D9499'); for (const x of [-8.4, 8.4]) for (const q of [z - 8.4, z + 8.4]) f.box(x - .1, .7, q - .1, x + .1, 2.6, q + .1, '#C9CED2', gh); } f.box(-l / n / 2, .3, -1.4, l / n / 2, .95, 1.4, '#B98A58'); } };
  pens(...RIV.PEN[0], 26); pens(...RIV.PEN[1], 19);
  /* stones on the strand */
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .8 + .35 * Math.abs(Math.sin(x * 7.1 + y * 5.3) * Math.cos(z * 6.7)); p.setXYZ(i, x * k, y * k * .62, z * k * .86); } g.computeVertexNormals(); const mt = realize(new THREE.MeshStandardMaterial({ color: '#8f8a7e' }), K.concrete), q = new THREE.Quaternion(), cl = new THREE.Color();
  const st = pieces.set(600, 1100, 0, (l, X, Z) => { const im = new THREE.InstancedMesh(g, mt, l.length); l.forEach((t, i) => { im.setMatrixAt(i, _m.compose(_p.set(t[0] - X, HT(t[0], t[1]) + t[2] * .12, t[1] - Z), q.setFromAxisAngle(YAX, t[3]), _s.set(t[2], t[2], t[2]))); const v = .7 + (t[3] * 7.7 % 1) * .5; im.setColorAt(i, cl.setRGB(v, v * .97, v * .92)); }); im.position.set(X, 0, Z); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; return [im]; }); for (const [i, j, l] of pieces.sort(600, RIVB, t => t)) pieces.put(st, i, j, l);
}
