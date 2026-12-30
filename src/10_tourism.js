/* ============================== Turizm fakulteti, 1-bino (Istiqbol street): outline from the map, facade and gate from photos ==============================
   local axes: x along the street, z away from it; the curved entrance stands in the inner corner and looks at the gate */
const T1 = new F('ground', -628, 0, -650, -0.26331), T1C = [1.5, 79.5], T1D = T1.sub(T1C[0], 0, T1C[1], -Math.PI * 0.75), T1Y = 2.4;
const t1Local = (x, z) => { const a = x + 628, b = z + 650; return [a * T1.c - b * T1.s, a * T1.s + b * T1.c]; };
const t1Site = (x, z) => { const [u, v] = t1Local(x, z); return u > -101 && u < 121 && v > -15 && v < 154; };
const T1_NAME = 'Turizm fakulteti, 1-bino';
function tourismGround() {
  const L = P => P.map(p => T1.w(...p));
  poly('green', L([[-101, -15], [121, -15], [121, 154], [-101, 154]]));
  poly('walk', L([[-3, -6], [119, -6], [119, 0], [-3, 0]])); poly('walk', L([[-86, 72], [-50, 72], [-50, 80], [-86, 80]]));
  const island = L([[-98, 11.6], [-60, 17], [-52.6, 22], [-52, 26], [-65, 55], [-98, 60]]); ribbon('mark', [...island, island[0]], 0.7, false);
  poly('road', [T1D.w(-24, 50), T1D.w(24, 50), T1D.w(20, 73), T1D.w(-20, 73)]);
}
function tourismBuilding() {
  const fr = T1, WALL = '#F0E4C9', MAR = '#6E2A30', SURR = '#B79B78', GL = '#4E6A82', NR = 13, y0 = T1Y + 1.2, top = y0 + NR * 1.2, tr = fr.as(LOD_TRIM), fine = fr.as(LOD_FINE);
  /* one outer wall with two rows of windows; out = which side is outside, side = +1/-1 */
  const face = (axis, fixed, a0, a1, out) => {
    const L = [], op = []; for (let a = a0 + 3, k = 0; a + 4 <= a1 - 2; a += k % 3 === 2 ? 11 : 9, k++) L.push([a, k % 3 === 2 ? 3 : 4]);
    for (const [a, w] of L) op.push([a, a + w, 1, 5], [a, a + w, 7, 11]);
    wall(fr, axis, fixed, a0, a1, y0, NR, WALL, op);
    const o = out > 0 ? fixed + 1 : fixed, bx = (f, s0, y1, s1, y2, d0, d1, c) => { const p = o + out * d0, q = o + out * d1; abox(f, axis, s0, y1, Math.min(p, q), s1, y2, Math.max(p, q), c, G0); };
    bx(fr, a0, 0, a1, y0, 0, 0.35, MAR);                                                  // dark red base
    L.forEach(([a, w], i) => {
      for (const r of [1, 7]) {
        const y = y0 + r * 1.2; windowAt(fr, axis, fixed, a, a + w, y, 4.8, { frame: C.white, sur: SURR, glass: GL });
        bx(tr, a - 0.7, y + 5.05, a + w + 0.7, y + 5.4, 0, 0.45, SURR); bx(tr, a - 0.6, y - 0.4, a + w + 0.6, y - 0.05, 0, 0.45, SURR);
        if (w === 4) bx(tr, a + 2.55, y + 0.25, a + 2.7, y + 4.6, -0.5, -0.35, C.white);
        if ((i * 7 + r) % 5 < 2) { bx(tr, a + w + 1.2, y + 0.4, a + w + 2.9, y + 1.7, 0.15, 0.85, '#F4F4F1'); bx(fine, a + w + 1.35, y + 0.55, a + w + 2.3, y + 1.55, 0.85, 0.9, '#5B6166'); }
      }
      if (i % 3 === 1) bx(tr, a + w + 3.4, 0.4, a + w + 3.75, top, 0, 0.35, MAR);          // down pipes
    });
  };
  face('x', 0, 0, 119, -1); face('z', 118, 1, 41, 1); face('x', 40, 29, 118, 1); face('z', 28, 41, 76, 1); face('x', 76, 29, 110, -1); face('z', 110, 76, 105, 1); face('x', 104, 95, 110, 1);
  face('z', 94, 105, 152, 1); face('x', 151, -82, 94, 1); face('z', -82, 80, 151, -1); face('x', 79, -82, -29, -1); face('z', 0, 1, 48, -1);
  // eaves and low dark red roofs
  for (const [a, b, c, d] of [[0, 119, 0, 41], [0, 29, 24, 96], [-82, 95, 79, 152], [66, 111, 76, 105]]) { fr.box(a - 0.9, top, c - 0.9, b + 0.9, top + 0.5, d + 0.9, C.white, { gap: 0.02 }); fr.box(a - 1.1, top + 0.5, c - 1.1, b + 1.1, top + 1, d + 1.1, MAR, { gap: 0.02 }); }
  const RC = '#7C2F36'; hipRoof(fr, -1, 120, -1, 42, top + 1, 14, RC, { panels: true, skip: [-200, 44] }); hipRoof(fr, 0, 29, 22, 118, top + 1, 14, RC); hipRoof(fr, -83, 96, 78.5, 153, top + 1, 12, RC); hipRoof(fr, 50, 112, 75, 106, top + 1, 14, RC);
  entrance(top, MAR, SURR); tourismGate(MAR);
  // thujas with whitewashed trunks, hedges and roses
  const thuja = (u, v, h = 1) => { const [x, z] = fr.w(u, v); plantTree(3, x, z, 0, h * 0.95); };
  for (let u = -94; u <= -66; u += 7) { thuja(u, 15.5 + (u + 94) * 0.09, 1 + ((u * 7) % 3) * 0.06); thuja(u, 55.5 - (u + 94) * 0.03, 1.1); }
  for (const [u, v] of [[-59, 21], [-60, 37], [-66, 47], [-88, 74], [-78, 74], [-67, 74], [-40, 2], [-31, 2], [-22, 2]]) thuja(u, v, 0.95);
  for (let u = -84; u <= -62; u += 11) thuja(u, 35, 1.15);
  for (let k = 0; k < 16; k++) { const u = -13 + (k % 4) * 2.6, v = 6 + Math.floor(k / 4) * 1.9 - (k % 4), f = fr.as(LOD_TRIM); f.box(u, 0, v, u + 2.2, 1.6 + (k % 3) * 0.4, v + 1.7, '#3F7F3A', { studs: true }); for (let j = 0; j < 3; j++) f.sph(u + 0.5 + j * 0.6, 1.9 + (k % 3) * 0.4, v + 0.4 + (j % 2) * 0.8, 0.55, 0.5, 0.55, j % 2 ? '#D8437A' : '#E86A97'); }
  for (let u = 4; u < 114; u += 10) tr.box(u, 0, -4.6, u + 8, 1.5, -2.8, '#3F7F3A', { studs: true });
}
/* curved glass, six columns, faceted white canopy with the university name, raised terrace with steps */
function entrance(top, MAR, SURR) {
  for (const [x, z] of [[-30, 36], [-12, 45], [12, 45], [30, 36], [-26, 58], [26, 58]]) { const [a, b] = T1D.w(x, z); LAMPS.push({ x: a, z: b, r: 20 }); } for (const [u, v] of [[-90, 0], [-60, 40], [-80, 66], [20, -8], [60, -8], [100, -8]]) { const [a, b] = T1.w(u, v); LAMPS.push({ x: a, z: b, r: 18 }); }
  const D = T1D, g = LAYERS.ground.g, R = 32, RB = 42.5, y0 = T1Y, yb = top - 3.6, yt = top + 2.2, arc = Math.PI / 2;
  const place = (m, y = 0) => { m.position.set(D.ox, y, D.oz); m.rotation.y = D.rot; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const P = a => [Math.sin(a * D2R) * RB, Math.cos(a * D2R) * RB], V = [-45, -25, -8.5, 8.5, 25, 45].map(P);
  // glass wall
  const tex = (() => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d'), l = x.createLinearGradient(0, 0, 1024, 0); [[0, '#16202F'], [.2, '#1B2C45'], [.33, '#4A97DC'], [.5, '#74BDF2'], [.67, '#4A97DC'], [.8, '#1B2C45'], [1, '#16202F']].forEach(s => l.addColorStop(...s)); x.fillStyle = l; x.fillRect(0, 0, 1024, 512);
    const v = x.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(14,22,38,.75)'); v.addColorStop(.22, 'rgba(14,22,38,.05)'); v.addColorStop(.7, 'rgba(14,22,38,0)'); v.addColorStop(1, 'rgba(24,44,34,.7)'); x.fillStyle = v; x.fillRect(0, 0, 1024, 512);
    x.fillStyle = '#0D1626'; for (let i = 0; i <= 14; i++) x.fillRect(i * 1024 / 14 - 2, 0, 4, 512); for (let j = 0; j <= 5; j++) x.fillRect(0, j * 512 / 5 - 2, 1024, 4);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  place(new THREE.Mesh(new THREE.CylinderGeometry(R, R, yb - y0, 42, 1, true, -arc / 2, arc), realize(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.05, metalness: 0.55, envMapIntensity: 1.3 }), 0, { key: 'drum', wx: 1, keepR: true, frag: '{ vec2 q = vMapUv * vec2(14., 5.), d = abs(fract(q) - .5); sEc = mix(vec3(1., .74, .44), vec3(1., .86, .64), vMapUv.y); sE = .30 * uMain * (.75 + .5 * hash2(floor(q))) * step(max(d.x, d.y * 1.02), .46); }' })), (y0 + yb) / 2);
  for (let k = 0; k < 14; k++) { const a = (-45 + (k + 0.5) * 90 / 14) * D2R, [wx, wz] = D.w(Math.sin(a) * (R - 0.5), Math.cos(a) * (R - 0.5)), r = D.rot + a; addCol(wx, y0, wz, 1.85, yb, 0.5, Math.cos(r), Math.sin(r)); }
  // doors
  const t = D.as(LOD_TRIM), Z = R + 0.05; D.box(-3.4, y0, Z - 0.3, 3.4, y0 + 5.6, Z + 0.1, '#EDEFF0', G0); D.box(-3, y0 + 0.1, Z + 0.1, 3, y0 + 5.2, Z + 0.16, '#26384C', G0);
  for (const x of [-3, -0.15, 2.7]) t.box(x, y0, Z + 0.16, x + 0.3, y0 + 5.2, Z + 0.3, C.white, G0); for (const y of [y0 + 0.1, y0 + 4]) t.box(-3, y, Z + 0.16, 3, y + 0.25, Z + 0.3, C.white, G0); for (const x of [-0.6, 0.4]) t.box(x, y0 + 1.7, Z + 0.3, x + 0.2, y0 + 2.9, Z + 0.45, '#8E9499', G0);
  // canopy
  const white = realize(new THREE.MeshStandardMaterial({ color: '#E6E5E0' }), 0);
  const slab = (k, a, b, m) => { const s = new THREE.Shape(); s.moveTo(0, 0); V.forEach(p => s.lineTo(p[0] * k, -p[1] * k)); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: b - a, bevelEnabled: false }).rotateX(-Math.PI / 2); return place(new THREE.Mesh(e, m), a); };
  slab(1, yb, yt, white); slab(1.022, yt, yt + 0.6, white); slab(1.016, yb, yb + 0.45, white); slab(1.012, yt - 1, yt - 0.8, white);
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 160; const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 88px Arial, "Helvetica Neue", sans-serif';
  const txt = 'CHIRCHIQ DAVLAT PEDAGOGIKA UNIVERSITETI'; x.fillStyle = 'rgba(40,50,62,.55)'; x.fillText(txt, 1027, 86, 1800); x.fillStyle = '#7F909F'; x.fillText(txt, 1024, 82, 1800);
  const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8; const pos = [], uv = [], len = V.slice(1).map((p, i) => Math.hypot(p[0] - V[i][0], p[1] - V[i][1])), sum = len.reduce((a, b) => a + b, 0), hh = sum * 160 / 2048 / 2, ym = (yb + yt) / 2; let s = 0;
  len.forEach((l, i) => { const k = 1.004, a = V[i].map(v => v * k), b = V[i + 1].map(v => v * k), u0 = s / sum, u1 = (s += l) / sum; for (const [p, y, u, v] of [[a, -hh, u0, 0], [b, -hh, u1, 0], [b, hh, u1, 1], [a, -hh, u0, 0], [b, hh, u1, 1], [a, hh, u0, 1]]) { pos.push(p[0], y, p[1]); uv.push(u, v); } });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); lg.computeVertexNormals(); place(new THREE.Mesh(lg, realize(new THREE.MeshStandardMaterial({ map: tt, transparent: true }), 0, { key: 'sign2', keepR: true, frag: 'sEc = vec3(.75, .88, 1.); sE = 1.1;' })), ym).castShadow = false;
  // raised roof part behind the canopy
  D.box(-21, top + 0.6, 4, 21, top + 4.6, 21, '#EFE6D2', { gap: 0.02 }); D.box(-22, top + 4.6, 3, 22, top + 5.2, 22, MAR, { gap: 0.02 });
  // columns: dark red base, fluted shaft, capital
  for (const a of [-39, -24.5, -8.5, 8.5, 24.5, 39]) { const [cx, cz] = [Math.sin(a * D2R) * 40.3, Math.cos(a * D2R) * 40.3]; D.box(cx - 0.95, y0, cz - 0.95, cx + 0.95, y0 + 1.5, cz + 0.95, MAR, G0); D.cyl(cx, y0 + 1.5, cz, 0.72, yb - y0 - 2.3, '#EFE5CF'); for (let k = 0; k < 10; k++) t.box(cx + Math.sin(k * 0.628) * 0.7 - 0.06, y0 + 1.7, cz + Math.cos(k * 0.628) * 0.7 - 0.06, cx + Math.sin(k * 0.628) * 0.7 + 0.06, yb - 1, cz + Math.cos(k * 0.628) * 0.7 + 0.06, '#DCCFB2', { gap: 0, ghost: true }); D.box(cx - 1, yb - 0.8, cz - 1, cx + 1, yb, cz + 1, '#E9DDC3', G0); }
  // terrace
  const tile = canvasTex(128, (c, n) => { c.fillStyle = '#C3C1BC'; c.fillRect(0, 0, n, n); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#B3B0AA' : '#C9C6C0'; c.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(i * 32 + 9, j * 32 + 9, 14, 14); } }); tile.repeat.set(1 / 6, 1 / 6);
  const sh = new THREE.Shape(); [[0, 0], [-41, 41], [-30, 52], [30, 52], [41, 41]].forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1])); sh.closePath();
  place(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: y0, bevelEnabled: false }).rotateX(-Math.PI / 2), [realize(new THREE.MeshStandardMaterial({ map: tile }), K.concrete), realize(new THREE.MeshStandardMaterial({ color: '#8E4B3C' }), K.brick)])).castShadow = false;
  for (let z = 0; z < 52; z += 2) { const h = Math.min(z + 2, 82 - z), [a, b] = D.w(0, z + 1); addCol(a, 0, b, h, y0, 1, D.c, D.s); }
  for (let k = 0; k < 6; k++) D.box(-24, 0, 52 + k * 0.95, 24, y0 - k * 0.4, 52.95 + k * 0.95, k % 2 ? '#A6604E' : '#985444', { gap: 0.01 });
  for (const q of [-1, 1]) { D.box(Math.min(q * 24, q * 25.2), 0, 52, Math.max(q * 24, q * 25.2), y0 + 0.5, 57.7, '#8E4B3C', { gap: 0.02 });
    const rail = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), f = D.sub(ax, y0, az, Math.atan2(-(bz - az), bx - ax)).as(LOD_TRIM), n = Math.round(L / 3); for (let i = 0; i <= n; i++) f.box(i * L / n - 0.09, 0, -0.09, i * L / n + 0.09, 2, 0.09, '#5B6066', { gap: 0, ghost: true }); for (const y of [0.7, 1.3, 1.95]) f.box(0, y, -0.07, L, y + 0.14, 0.07, '#7B8187', { gap: 0, ghost: true }); const [mx, mz] = f.w(L / 2, 0); addCol(mx, y0, mz, L / 2, y0 + 2.1, 0.12, f.c, f.s); };
    rail(q * 40.5, 41, q * 30, 51.5); rail(q * 30, 51.6, q * 25.4, 51.6); }
}
/* the gate on the side street: lattice posts, white arch, iron leaves, guard house with the open side door */
function tourismGate(MAR) {
  const G = T1.sub(-99, 0, 4.8, -Math.PI / 2), ft = G.as(LOD_TRIM), fn = G.as(LOD_FINE), IR = '#3B2422';
  const bar = (f, x0, y, x1, y1, w = 0.07, z = 0) => f.box(x0, y, z - w, x1, y1, z + w, IR, { gap: 0, ghost: true });
  for (const px of [-10.6, 9]) { addCol(...(p => [p[0], 0, p[1]])(G.w(px + 0.8, 0)), 0.8, 9.4, 0.8, G.c, G.s); for (const a of [0, 1.35]) for (const b of [-0.8, 0.55]) G.box(px + a, 0, b, px + a + 0.25, 9.2, b + 0.25, IR, { gap: 0, ghost: true }); for (let y = 0.2; y < 9; y += 0.8) for (const s of [-1, 1]) { fn.add('box', IR, px + 0.8, y + 0.4, 0.68, 0.1, 1.75, 0.06, qAxis('z', s * 1.0), true); fn.add('box', IR, px + 0.8, y + 0.4, -0.68, 0.1, 1.75, 0.06, qAxis('z', s * 1.0), true); } G.box(px + 0.3, 0, -0.5, px + 1.3, 9, 0.5, '#5A3A35', { gap: 0, ghost: true }); G.box(px - 0.1, 9.2, -1, px + 1.7, 9.6, 1, MAR, { gap: 0, ghost: true }); }
  const N = 18; for (let k = 0; k < N; k++) { const a = Math.PI * (k + 0.5) / N, L = Math.PI * 8.2 / N * 1.35, X = -Math.cos(a) * 9.8, Y = 9.4 + Math.sin(a) * 5, th = Math.atan2(5 * Math.cos(a), 9.8 * Math.sin(a)); G.add('box', '#F1F1EE', X, Y, 0, L, 1.3, 1.6, qAxis('z', th), true); G.add('box', MAR, X - Math.sin(th) * 0.75, Y + Math.cos(th) * 0.75, 0, L, 0.22, 1.8, qAxis('z', th), true); }
  // the two leaves turn: gates.js
  // guard house; the narrow door between it and the post stays open
  G.box(14.6, 0, -9, 24.6, 7.4, 2.4, '#D9DADA', { gap: 0.02 }); G.box(14.4, 0, -9.2, 24.8, 0.8, 2.6, '#C9B48A', { gap: 0.02 }); ft.box(17, 2.8, 2.4, 21.5, 5.8, 2.55, '#3F5568', G0); for (const x of [17, 19.15, 21.3]) ft.box(x, 2.8, 2.55, x + 0.2, 5.8, 2.65, C.white, G0);
  G.box(10.2, 7.4, -10.4, 26, 7.9, 4.4, C.white, { gap: 0.02, ghost: true }); hipRoof(G, 9.8, 26.4, -10.8, 4.8, 7.9, 22, '#7C2F36');
  for (const x of [11, 14]) bar(G, x - 0.14, 0, x + 0.14, 7.4, 0.14); for (let d = 0.3; d < 2.9; d += 0.42) ft.box(11.05, 0.3, -d - 0.05, 11.15, 5.8 + Math.sqrt(Math.max(0, 1 - ((d - 1.5) / 1.6) ** 2)) * 0.7, -d + 0.05, IR, { gap: 0, ghost: true }); for (const y of [0.4, 1.6, 5]) ft.box(11, y, -3, 11.2, y + 0.18, 0, IR, { gap: 0, ghost: true });
  // iron fence with ivy along both streets
  const run = (a, b, ivy) => { const p = T1.w(...a), q = T1.w(...b); fenceRun(p[0], p[1], q[0], q[1]); if (!ivy) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = new F('ground', p[0], 0, p[1], Math.atan2(-(q[1] - p[1]), q[0] - p[0])); for (let x = 0; x < L - 2; x += 4) { const h = 2.8 + ((x * 13) % 7) * 0.22; f.box(x, 0, 0.35, Math.min(L, x + 4), h, 1.9, (x / 4) % 3 ? '#3C7A38' : '#4C8D42', { gap: 0.02, studs: true }); } };
  run([-99, -14], [-99, -5.8], true); run([-60, -14], [-99, -14], true); run([119, -14], [-60, -14]); run([119, -14], [119, -1]); run([-99, 29.6], [-99, 58], true); run([-99, 74], [-99, 152], true); run([-99, 152], [-83, 152]);
}
