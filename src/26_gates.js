/* ============================== gates whose leaves turn: by key on foot, or pushed open by a vehicle ============================== */
const gates = (() => {
  const T = { all: [], skip: false }, LIM = 1.72, OPEN = 1.54;
  /* collects boxes of one leaf in its own axes: x from the hinge to the free edge, z towards the street */
  const leaf = (G, s, X0, L, top, draw) => {
    const B = new Map(), put = (kind, col, x, y, z, sx, sy, sz, q) => { const plain = col[0] === '#', k = kind + '|' + (plain ? 'O' : col); let a = B.get(k); if (!a) B.set(k, a = { m: [], c: [], k: [] }); _m.compose(_p.set(x, y, z), q || _q.identity(), _s.set(sx, sy, sz)); a.m.push(..._m.elements); if (plain) { a.c.push(...linOf(col)); a.k.push(clsOf(col)); } };
    let hr = 0; draw({ box: (x0, y0, z0, x1, y1, z1, c) => { const h = .004 + .003 * ((hr++ * .618) % 1); put('box', c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0 + h, y1 - y0 + h, z1 - z0 + h); }, bar: (c, x, y, z, sx, sy, sz, a) => put('box', c, x, y, z, sx, sy, sz, qAxis('z', a)), dia: (c, x, y, z, w) => put('box', c, x, y, z, w, w, .08, qAxis('z', Math.PI / 4)), cyl: (c, x, y, z, r, h) => put('cyl', c, x, y, z, 2 * r, h, 2 * r), out: s < 0 ? 1 : -1 });
    const g = new THREE.Group(), [hx, hz] = G.w(s * X0, 0); g.position.set(hx, HT(hx, hz), hz); LAYERS.ground.g.add(g);
    for (const [k, a] of B) { const [kind, mk] = k.split('|'); let geo = GEO[kind]; if (mk === 'O') { const q = new THREE.BufferGeometry(); q.index = geo.index; for (const n in geo.attributes) q.setAttribute(n, geo.attributes[n]); q.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(a.k), 1)); geo = q; } const m = new THREE.InstancedMesh(geo, mat(mk), a.m.length / 16); m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(a.m), 16); if (mk === 'O') m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(a.c), 3); m.computeBoundingSphere(); m.receiveShadow = true; g.add(m); }
    return { g, s, hx, hz, L, top, base: G.rot + (s < 0 ? 0 : Math.PI), a: 0, w: 0, to: null, hot: 0 };
  };
  const rot = (l, a = l.a) => l.base - l.s * a;                                        // a > 0 swings into the yard
  const make = (name, G, X0, L, top, draw, a0) => { const t = { name, G, X0, x: G.ox, z: G.oz, L: [-1, 1].map(s => leaf(G, s, X0, L, top, draw)), want: a0 ? 1 : 0 }; for (const l of t.L) { l.a = a0; l.g.rotation.y = rot(l); } T.all.push(t); };
  /* the main gate */
  const ironLeaf = f => {
    const h = d => 6.4 + Math.sqrt(1 - ((8 - d) / 10) ** 2) * 2;
    for (let d = .2; d <= 7.7; d += .5) f.box(d - .06, .2, -.06, d + .06, h(d), .06, C.black); for (const d of [.06, 7.66]) f.box(d - .1, .15, -.1, d + .1, h(d) + .1, .1, C.black);
    for (const y of [.3, 1.8, 5.6]) f.box(0, y, -.1, 7.74, y + .2, .1, C.black); for (let d = 1; d < 7.5; d += 1) f.dia(C.gold, d, 1.05, 0, .6); for (const y of [1, 5]) f.cyl(C.black, 0, y, 0, .16, .5); f.box(7.3, 3.3, -.2, 7.5, 3.9, .2, C.gold);
  };
  make('main', new F('ground', 0, 0, 58, 0), 7.8, 7.74, 8.3, ironLeaf, OPEN); make('maktab', SC.sub(0, 0, 60), 7.8, 7.74, 8.3, ironLeaf, OPEN);
  /* Turizm fakulteti, 1-bino */
  make('tur', T1.sub(-99, 0, 4.8, -Math.PI / 2), 8.9, 8.84, 9.5, f => {
    const IR = '#3B2422', arch = e => 7.4 + Math.sqrt(Math.max(0, 1 - (e / 9) ** 2)) * 2.4, E = 8.9;
    for (const e of [.16, 8.8]) f.box(E - e - .12, .3, -.12, E - e + .12, arch(e), .12, IR); for (const y of [.4, 1.3, 2.2, 6.6]) f.box(0, y, -.1, 8.82, y + .2, .1, IR); for (let e = .7; e < 8.7; e += .6) f.box(E - e - .06, .4, -.07, E - e + .06, arch(e), .07, IR);
    for (let k = 0; k < 9; k++) { const a = .08 + k * .98, b = a + .98, y0 = arch(a), y1 = arch(b); f.bar(IR, E - (a + b) / 2, (y0 + y1) / 2, 0, Math.hypot(.98, y1 - y0) + .08, .24, .2, Math.atan2(y0 - y1, .98)); }
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) f.bar('#CFC8BC', E - (.95 + k * 1.7), 5.2, .13 * f.out, .09, 1.7, .06, s * .9); for (const y of [1.6, 6]) f.cyl(IR, 0, y, 0, .17, .5); f.box(8.35, 3.4, -.2, 8.6, 4, .2, '#8b8f93');
  }, 0);
  /* leaf as a thin box; vehicles as turned boxes */
  const tip = (l, a, d) => { const r = rot(l, a); return [l.hx + Math.cos(r) * d, l.hz - Math.sin(r) * d]; };
  const over = (l, a, o, m) => { const s = Math.sin(o.h), c = Math.cos(o.h); for (let d = .3; d <= l.L; d += .37) { const [x, z] = tip(l, a, d), dx = x - o.x, dz = z - o.z; if (Math.abs(dx * s + dz * c) < o.len / 2 + m && Math.abs(dx * c - dz * s) < o.w / 2 + m) return d; } return 0; };
  const close = (x, z, r) => T.all.filter(t => Math.abs(x - t.x) < r && Math.abs(z - t.z) < r);
  const touch = (l, a, x, z, m) => { const r = rot(l, a), dx = x - l.hx, dz = z - l.hz, u = dx * Math.cos(r) - dz * Math.sin(r), v = dx * Math.sin(r) + dz * Math.cos(r); return u > -.1 - m && u < l.L + m && Math.abs(v) < .13 + m ? (v < 0 ? -1 : 1) : 0; };
  T.hit = (x, fy, z, h) => { if (T.skip) return null; let top = null; for (const t of close(x, z, 24)) for (const l of t.L) if (fy + .02 < l.top && touch(l, l.a, x, z, PR - .05)) top = l.top; return top; };
  /* a vehicle wants to stand at o: push the leaves out of its way; true when a leaf cannot give way any more */
  T.push = (o, v) => {
    for (const t of close(o.x, o.z, 30)) for (const l of t.L) { const d = over(l, l.a, o, .14); if (!d) continue; let q = null; for (let k = .02; k < 2 * LIM && q === null; k += .02) for (const e of [1, -1]) if (Math.abs(l.a + e * k) <= LIM && !over(l, l.a + e * k, o, .15)) { q = [e, k]; break; }
      if (!q || q[1] > .5) return true; l.a += q[0] * q[1]; l.w = q[0] * Math.max(.35, Math.min(4.2, v / Math.max(3.5, d) * 1.25)); l.to = null; l.g.rotation.y = rot(l); T.hitV = Math.max(T.hitV || 0, l.hot > 0 ? 0 : v); l.hot = .7; t.want = Math.abs(l.a) > .1 || Math.abs(l.w) > .5 ? 1 : t.want; }
    return false;
  };
  T.near = () => { let b = null, m = 7; const p = walk.p; if (p.y > 3) return null; for (const t of close(p.x, p.z, 26)) { const dx = p.x - t.x, dz = p.z - t.z, u = dx * t.G.c - dz * t.G.s, v = dx * t.G.s + dz * t.G.c; let d = Math.hypot(Math.max(0, Math.abs(u) - t.X0), v); for (const l of t.L) for (const k of [.5, 1]) { const [x, z] = tip(l, l.a, l.L * k); d = Math.min(d, Math.hypot(p.x - x, p.z - z) + .5); } if (d < m) { m = d; b = t; } } T.d = m; return b; };
  /* open away from whoever stands there, unless a vehicle is parked on that side */
  T.toggle = t => {
    if (t.want) { t.want = 0; for (const l of t.L) l.to = 0; } else { const dx = walk.p.x - t.x, dz = walk.p.z - t.z, v = dx * t.G.s + dz * t.G.c; let e = v < 0 ? -1 : 1; const bar = e => drive.all.some(o => t.L.some(l => [.3, .6, .9, 1.2, 1.5].some(a => over(l, e * a, o, .2)))); if (bar(e) && !bar(-e)) e = -e; t.want = 1; for (const l of t.L) l.to = e * OPEN; }
    audio.gate('creak', 0, t.x, t.z);
  };
  T.tick = dt => {
    if (T.hitV) { audio.gate('clang', T.hitV, walk.p.x, walk.p.z); T.hitV = 0; }
    for (const t of T.all) for (const l of t.L) {
      l.hot -= dt; if (l.to === null && !l.w) continue; let n;
      if (l.to !== null) { const e = l.to - l.a, w = Math.sign(e) * Math.min(1.15, .12 + Math.abs(e) * 2.2); l.w += Math.max(-2.2 * dt, Math.min(2.2 * dt, w - l.w)); n = l.a + l.w * dt; if (Math.abs(e) < .012 || (l.to - n) * e < 0) { n = l.to; if (!l.to && l.s > 0) audio.gate('shut', 0, t.x, t.z); l.to = null; l.w = 0; } }
      else { l.w *= Math.exp(-1.25 * dt); if (Math.abs(l.w) < .03) l.w = 0; n = l.a + l.w * dt; if (Math.abs(n) > LIM) { n = Math.sign(n) * LIM; if (Math.abs(l.w) > 1) audio.gate('clang', Math.abs(l.w) * 3, t.x, t.z); l.w *= -.22; } }
      if (drive.all.some(o => Math.abs(o.x - l.hx) < 16 && Math.abs(o.z - l.hz) < 16 && over(l, n, o, .12) && !over(l, l.a, o, .02))) { l.w = l.to === null ? l.w * -.2 : 0; continue; }
      // the leaf moves a person standing in its way aside, and waits when there is no room
      const p = walk.p; if (walk.on && !drive.on && p.y < l.top && touch(l, n, p.x, p.z, PR)) { const e = touch(l, l.a, p.x, p.z, 3) || 1, r = rot(l, n), dx = p.x - l.hx, dz = p.z - l.hz, k = e * (.14 + PR) - (dx * Math.sin(r) + dz * Math.cos(r)), X = p.x + Math.sin(r) * k, Z = p.z + Math.cos(r) * k; T.skip = true; const free = hitTop(X, p.y + .3, Z, 2.8) === null && !drive.hit(X, Z, p.y); T.skip = false; if (!free || Math.abs(k) > 1.2) { l.w = 0; continue; } p.x = X; p.z = Z; }
      l.a = n; l.g.rotation.y = rot(l);
    }
  };
  return T;
})();
